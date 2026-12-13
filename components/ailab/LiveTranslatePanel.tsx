import React, { useState, useRef, useEffect } from 'react';
import { Languages, Mic, StopCircle, AlertCircle, Volume2, BookmarkPlus, LogIn } from 'lucide-react';
import { decodeAudio, decodeAudioData, encodeAudio } from '../../services/geminiService';
import { languages, useTranslation } from '../../contexts/LanguageContext';
import { mapLanguageToBcp47, speakWithWebSpeech } from '../../utils/webSpeech';
import AudioWaveform from '../AudioWaveform';
import { useFirebase } from '../../contexts/FirebaseContext';
import { useUserAccount } from '../../contexts/UserAccountContext';
import { isGoogleOrGmailUser, resolveAiErrorPresentation } from '../../utils/aiQuotaAuth';

interface LiveTranslatePanelProps {
  onSaveNote: (kind: 'translation', title: string, summary: string) => Promise<void>;
}

type StatusPhase = 'ready' | 'connecting' | 'active' | 'stopped';

const LiveTranslatePanel: React.FC<LiveTranslatePanelProps> = ({ onSaveNote }) => {
  const { t, currentLanguage, isRTL } = useTranslation();
  const { firebaseUser, isSigningIn, signInWithGoogle } = useFirebase();
  const { currentAccount } = useUserAccount();
  const isGoogleUser = isGoogleOrGmailUser(firebaseUser, currentAccount);

  const [targetLang, setTargetLang] = useState('ar');
  const [voiceName, setVoiceName] = useState('mirror');
  const [isActive, setIsActive] = useState(false);
  const [statusPhase, setStatusPhase] = useState<StatusPhase>('ready');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [requiresGoogleLogin, setRequiresGoogleLogin] = useState(false);
  const [inputTranscript, setInputTranscript] = useState('');
  const [outputTranscript, setOutputTranscript] = useState('');
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isGoogleUser && requiresGoogleLogin) {
      setErrorMsg(null);
      setRequiresGoogleLogin(false);
    }
  }, [isGoogleUser, requiresGoogleLogin]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const playingSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);

  const statusText =
    statusPhase === 'connecting'
      ? t('aiLabTransStatusConnecting')
      : statusPhase === 'active'
      ? t('aiLabTransStatusActive')
      : statusPhase === 'stopped'
      ? t('aiLabTransStatusStopped')
      : t('aiLabTransStatusReady');

  const stopSession = () => {
    for (const s of playingSourcesRef.current.values()) {
      try {
        s.stop();
      } catch {}
    }
    playingSourcesRef.current.clear();
    nextStartTimeRef.current = 0;

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (wsRef.current) {
      try {
        if (wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'stop' }));
        }
        wsRef.current.close();
      } catch {}
      wsRef.current = null;
    }
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setMicStream(null);

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    setIsActive(false);
    setStatusPhase('stopped');
  };

  useEffect(() => {
    outputCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
      sampleRate: 24000,
    });
    return () => {
      stopSession();
      outputCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const startSession = async () => {
    setErrorMsg(null);
    setRequiresGoogleLogin(false);
    setInputTranscript('');
    setOutputTranscript('');
    setStatusPhase('connecting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setMicStream(stream);

      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000,
      });
      inputCtxRef.current = inputCtx;

      if (outputCtxRef.current && outputCtxRef.current.state === 'suspended') {
        await outputCtxRef.current.resume().catch(() => {});
      }

      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${wsProtocol}//${window.location.host}/api/gemini/live-translate`);
      wsRef.current = ws;

      let pipelineStarted = false;
      const startMicPipe = () => {
        if (pipelineStarted || !inputCtxRef.current || !streamRef.current) return;
        pipelineStarted = true;
        const source = inputCtxRef.current.createMediaStreamSource(streamRef.current);
        const processor = inputCtxRef.current.createScriptProcessor(4096, 1, 1);
        sourceRef.current = source;
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const inputData = e.inputBuffer.getChannelData(0);
          const int16 = new Int16Array(inputData.length);
          for (let i = 0; i < inputData.length; i++) {
            const clamped = Math.max(-1, Math.min(1, inputData[i]));
            int16[i] = clamped * 32767;
          }
          const base64Audio = encodeAudio(new Uint8Array(int16.buffer));
          ws.send(JSON.stringify({ type: 'audio', data: base64Audio }));
        };

        source.connect(processor);
        processor.connect(inputCtxRef.current.destination);
      };

      setIsActive(true);

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'start',
            targetLanguageCode: targetLang,
            voiceName,
            isGoogleUser,
          })
        );
      };

      ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'ready') {
            setStatusPhase('active');
            startMicPipe();
          } else if (msg.type === 'inputTranscript' && msg.text) {
            setInputTranscript((prev) => prev + msg.text);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            setOutputTranscript((prev) => prev + msg.text);
          } else if (msg.type === 'audio' && msg.data && outputCtxRef.current) {
            const outCtx = outputCtxRef.current;
            if (outCtx.state === 'suspended') {
              await outCtx.resume().catch(() => {});
            }
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
            const buffer = await decodeAudioData(decodeAudio(msg.data), outCtx, 24000, 1);
            const source = outCtx.createBufferSource();
            source.buffer = buffer;
            source.connect(outCtx.destination);
            source.addEventListener('ended', () => {
              playingSourcesRef.current.delete(source);
            });
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            playingSourcesRef.current.add(source);
          } else if (msg.type === 'interrupted') {
            for (const s of playingSourcesRef.current.values()) {
              try {
                s.stop();
              } catch {}
            }
            playingSourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          } else if (msg.type === 'error') {
            const presentation = resolveAiErrorPresentation({
              error: msg,
              isGoogleUser,
              t,
              fallbackKey: 'aiLabTransErrFailed',
            });
            setErrorMsg(presentation.message);
            setRequiresGoogleLogin(presentation.requiresGoogleLogin);
            stopSession();
          }
        } catch (err) {
          console.warn('Live Translate parse error:', err);
        }
      };

      ws.onerror = () => {
        setErrorMsg(t('aiLabTransErrWs'));
        stopSession();
      };

      ws.onclose = () => {
        setIsActive(false);
      };
    } catch (err: any) {
      setErrorMsg(err?.message || t('aiLabTransErrMic'));
      stopSession();
    }
  };

  const handleSaveTranslation = async () => {
    if (!inputTranscript && !outputTranscript) return;
    setIsSaving(true);
    try {
      const langLabel = languages.find((l) => l.code === targetLang)?.name || targetLang;
      await onSaveNote(
        'translation',
        t('aiLabTransNoteTitlePrefix', { lang: langLabel }),
        `${t('aiLabTransNoteSourceLabel')}:\n${inputTranscript || '-'}\n\n${t('aiLabTransNoteTargetLabel')} (${langLabel}):\n${outputTranscript || '-'}`
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-5">
      <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              {t('aiLabTransTargetLabel')}
            </label>
            <select
              value={targetLang}
              disabled={isActive}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-semibold"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              {t('aiLabTransVoiceLabel')}
            </label>
            <select
              value={voiceName}
              disabled={isActive}
              onChange={(e) => setVoiceName(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-semibold"
            >
              <option value="mirror">{t('aiLabTransVoiceMirror')}</option>
              <option value="Kore">{t('aiLabTransVoiceKore')}</option>
              <option value="Zephyr">{t('aiLabTransVoiceZephyr')}</option>
              <option value="Puck">{t('aiLabTransVoicePuck')}</option>
              <option value="Charon">{t('aiLabTransVoiceCharon')}</option>
            </select>
          </div>
        </div>

        <AudioWaveform
          mode="live"
          stream={micStream}
          height={68}
          label={t('aiLabTransWaveLabel')}
          idleLabel={t('aiLabTransWaveIdle')}
        />

        <div className="text-center space-y-3">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
            {statusText}
          </p>
          <button
            type="button"
            onClick={isActive ? stopSession : () => void startSession()}
            className={`px-6 py-3.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2.5 shadow-md min-h-[44px] transition ${
              isActive
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'bg-emerald-dark text-white hover:opacity-90'
            }`}
          >
            {isActive ? (
              <>
                <StopCircle size={20} />
                <span>{t('aiLabTransBtnStop')}</span>
              </>
            ) : (
              <>
                <Mic size={20} />
                <span>{t('aiLabTransBtnStart')}</span>
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <AlertCircle size={16} className="shrink-0" />
              <span className="break-words">{errorMsg}</span>
            </div>
            {requiresGoogleLogin && !isGoogleUser && (
              <button
                type="button"
                disabled={isSigningIn}
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-dark text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 shrink-0"
              >
                <LogIn size={13} />
                <span>{isSigningIn ? t('authGoogleSigningIn') : t('authGoogleLoginBtn')}</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              <Mic size={14} />
              <span>{t('aiLabTransInputHeading')}</span>
            </div>
            {inputTranscript && (
              <button
                type="button"
                onClick={() =>
                  void speakWithWebSpeech({
                    text: inputTranscript.slice(0, 500),
                    lang: mapLanguageToBcp47(currentLanguage),
                    isArabic: currentLanguage === 'ar',
                  })
                }
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200"
                title={t('aiLabBtnListen')}
              >
                <Volume2 size={13} />
                <span>{t('aiLabBtnListen')}</span>
              </button>
            )}
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap min-h-[80px]">
            {inputTranscript || t('aiLabTransInputEmpty')}
          </p>
        </div>

        <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-dark dark:text-emerald-light">
              <Volume2 size={14} />
              <span>{t('aiLabTransOutputHeading', { lang: targetLang.toUpperCase() })}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {outputTranscript && (
                <button
                  type="button"
                  onClick={() =>
                    void speakWithWebSpeech({
                      text: outputTranscript.slice(0, 500),
                      lang: mapLanguageToBcp47(targetLang),
                      isArabic: targetLang === 'ar',
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200"
                  title={t('aiLabBtnListen')}
                >
                  <Volume2 size={13} />
                  <span>{t('aiLabBtnListen')}</span>
                </button>
              )}
              {(inputTranscript || outputTranscript) && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleSaveTranslation()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold"
                >
                  <BookmarkPlus size={13} />
                  <span>{isSaving ? t('aiLabBtnSaving') : t('aiLabBtnSave')}</span>
                </button>
              )}
            </div>
          </div>
          <p
            dir={targetLang === 'ar' || targetLang === 'ur' || targetLang === 'fa' ? 'rtl' : 'ltr'}
            className={`text-slate-800 dark:text-slate-100 whitespace-pre-wrap min-h-[80px] ${
              targetLang === 'ar' ? 'font-arabic text-xl leading-[2.2]' : 'text-sm'
            }`}
          >
            {outputTranscript || (
              <span className="inline-flex items-center gap-1.5 text-slate-400 text-xs">
                <Languages size={14} /> {t('aiLabTransOutputEmpty')}
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LiveTranslatePanel;
