import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Mic,
  StopCircle,
  Trash2,
  Download,
  Loader2,
  AlertCircle,
  MessageSquareText,
  Play,
  Pause,
  FileText,
  Languages,
  Volume2,
  BookmarkPlus,
} from 'lucide-react';
import { encodeAudio, decodeAudio, decodeAudioData, translateTexts } from '../../services/geminiService';
import { useTranslation, TranslationKeys, languages } from '../../contexts/LanguageContext';
import { analyzeRecitation, processAudioForGemini, RecitationAnalysisResponse } from '../../services/vocalStudioService';
import { useApiHealth } from '../../contexts/ApiHealthContext';
import AudioTranscribePanel from '../AudioTranscribePanel';
import AudioWaveform from '../AudioWaveform';
import { triggerHaptic } from '../../utils/haptics';
import { safePlayMedia } from '../../utils/mediaPlayback';
import { mapLanguageToBcp47, speakWithWebSpeech } from '../../utils/webSpeech';
import { addSetoranHistoryEntry } from '../../utils/setoranHistory';
import SystemStatusStrip from '../ui/SystemStatusStrip';
import RecordingTipsButton from '../ui/RecordingTipsButton';
import { saveRecordingOffline } from '../../utils/offlineRecordingStore';
import { useFirebase } from '../../contexts/FirebaseContext';
import { useUserAccount } from '../../contexts/UserAccountContext';
import { formatGeminiUiError, getGeminiAuthMode, isGoogleOrGmailUser } from '../../utils/authHelpers';
import { getVerifiedGeminiAuthToken } from '../../utils/geminiAuthHeaders';

interface VoiceStudioPanelProps {
  onSaveNote: (kind: 'translation', title: string, summary: string) => Promise<void>;
}

const VoiceStudioPanel: React.FC<VoiceStudioPanelProps> = ({ onSaveNote }) => {
  const { t, currentLanguage, isRTL } = useTranslation();
  const { firebaseUser } = useFirebase();
  const { currentAccount } = useUserAccount();
  const isGoogleUser = isGoogleOrGmailUser(firebaseUser, currentAccount);
  const authMode = getGeminiAuthMode(firebaseUser, currentAccount);
  const { isVocalStudioApiHealthy, setVocalStudioApiHealthy, triggerApiHealthCheck } = useApiHealth();

  const [studioMode, setStudioMode] = useState<'live' | 'transcribe'>('live');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<string>('');
  const [userTranscription, setUserTranscription] = useState<string>('');
  const [modelTranscription, setModelTranscription] = useState<string>('');
  const [targetTranslationLang, setTargetTranslationLang] = useState<string>(currentLanguage);
  const [voiceName, setVoiceName] = useState<string>('mirror');
  const [liveThinkingLevel, setLiveThinkingLevel] = useState<'MINIMAL' | 'LOW' | 'HIGH'>('LOW');
  const [translatedLiveOutput, setTranslatedLiveOutput] = useState<string>('');
  const [isTranslatingOutput, setIsTranslatingOutput] = useState(false);
  const [isSavingTranslation, setIsSavingTranslation] = useState(false);
  const [modelResponseAudio, setModelResponseAudio] = useState<HTMLAudioElement | null>(null);
  const [isPlayingModelAudio, setIsPlayingModelAudio] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [localAudioURL, setLocalAudioURL] = useState<string | null>(null);
  const [localAudioBlob, setLocalAudioBlob] = useState<Blob | null>(null);
  const localAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingLocalAudio, setIsPlayingLocalAudio] = useState(false);
  const [isLocalRecordingFallback, setIsLocalRecordingFallback] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<RecitationAnalysisResponse | null>(null);

  const [activeMicStream, setActiveMicStream] = useState<MediaStream | null>(null);
  const [localAudioEl, setLocalAudioEl] = useState<HTMLAudioElement | null>(null);

  const targetLangName = useMemo(
    () => languages.find((l) => l.code === targetTranslationLang)?.name || 'English',
    [targetTranslationLang]
  );

  useEffect(() => {
    setTargetTranslationLang(currentLanguage);
  }, [currentLanguage]);

  const liveSourceTextToTranslate = useMemo(() => {
    if (modelTranscription.trim()) return modelTranscription.trim();
    if (userTranscription.trim()) return userTranscription.trim();
    if (analysisResult?.feedbackKey) {
      return t(analysisResult.feedbackKey as TranslationKeys, analysisResult.feedbackParams).trim();
    }
    if (analysisResult?.feedback?.trim()) return analysisResult.feedback.trim();
    return '';
  }, [modelTranscription, userTranscription, analysisResult, t]);

  useEffect(() => {
    if (!liveSourceTextToTranslate) {
      setTranslatedLiveOutput('');
      return;
    }
    let cancelled = false;
    setIsTranslatingOutput(true);
    const timer = window.setTimeout(() => {
      translateTexts({ out: liveSourceTextToTranslate }, targetLangName)
        .then((res) => {
          if (!cancelled) {
            setTranslatedLiveOutput(res?.out || liveSourceTextToTranslate);
          }
        })
        .catch(() => {
          if (!cancelled) setTranslatedLiveOutput(liveSourceTextToTranslate);
        })
        .finally(() => {
          if (!cancelled) setIsTranslatingOutput(false);
        });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [liveSourceTextToTranslate, targetLangName]);

  const stopAllAudioPlayback = useCallback(() => {
    if (modelResponseAudio) modelResponseAudio.pause();
    setModelResponseAudio(null);
    setIsPlayingModelAudio(false);

    if (localAudioPlayerRef.current) localAudioPlayerRef.current.pause();
    setIsPlayingLocalAudio(false);

    for (const source of sourcesRef.current.values()) {
      try {
        source.stop();
      } catch {}
    }
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
  }, [modelResponseAudio]);

  useEffect(() => {
    outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
      sampleRate: 24000,
    });

    return () => {
      stopAllAudioPlayback();
      setActiveMicStream(null);

      if (scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
        scriptProcessorRef.current = null;
      }
      if (mediaSourceRef.current) {
        mediaSourceRef.current.disconnect();
        mediaSourceRef.current = null;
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

      streamRef.current?.getTracks().forEach((track) => track.stop());
      mediaRecorderRef.current?.stream.getTracks().forEach((track) => track.stop());

      audioContextRef.current?.close();
      outputAudioContextRef.current?.close();
    };
  }, [stopAllAudioPlayback]);

  const resetStateForNewSession = useCallback(() => {
    stopAllAudioPlayback();
    setActiveMicStream(null);

    setIsRecording(false);
    setIsProcessing(false);
    setFeedback('');
    setUserTranscription('');
    setModelTranscription('');
    setTranslatedLiveOutput('');
    setIsLocalRecordingFallback(false);
    setLocalAudioURL(null);
    setLocalAudioBlob(null);
    setAnalysisResult(null);

    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (mediaSourceRef.current) {
      mediaSourceRef.current.disconnect();
      mediaSourceRef.current = null;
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
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    audioContextRef.current?.close().catch(() => {});
    audioContextRef.current = null;
  }, [stopAllAudioPlayback]);

  const stopLiveSession = () => {
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (mediaSourceRef.current) {
      mediaSourceRef.current.disconnect();
      mediaSourceRef.current = null;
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
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setIsRecording(false);
    setIsProcessing(false);
    setActiveMicStream(null);
    triggerHaptic([100, 30, 100]);
  };

  const startLocalRecordingFallback = async () => {
    if (!isGoogleUser) {
      setFeedback(t('aiLabGoogleLoginRequired' as TranslationKeys));
      return;
    }
    resetStateForNewSession();
    setIsLocalRecordingFallback(true);
    setFeedback(t('usingLocalRecorder' as TranslationKeys));
    triggerHaptic([50]);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setActiveMicStream(stream);

      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setLocalAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setLocalAudioURL(url);
        audioChunksRef.current = [];
        setFeedback(t('recordingCompleteLocal' as TranslationKeys));
        setIsRecording(false);
        setActiveMicStream(null);
        stream.getTracks().forEach((track) => track.stop());
        triggerHaptic([100, 30, 100]);

        setIsProcessing(true);
        setFeedback(t('aiGeneratingFeedback' as TranslationKeys));
        try {
          const base64Audio = await processAudioForGemini(blob);
          const cleanLang = targetLangName.split('(')[0].trim() || 'English';
          const analysis = await analyzeRecitation({
            audioBase64: base64Audio,
            mimeType: blob.type || 'audio/webm',
            languageHint: 'Arabic',
            responseLanguage: cleanLang,
            authMode,
          });
          setAnalysisResult(analysis);
          const localizedFb = analysis.feedbackKey
            ? t(analysis.feedbackKey as TranslationKeys, analysis.feedbackParams)
            : analysis.feedback;
          const quotaNotice =
            analysis.isFallback && analysis.fallbackReason === 'quota'
              ? !isGoogleUser || analysis.requiresGoogleLogin
                ? t('aiLabGoogleLoginRequired' as TranslationKeys)
                : t('aiLabQuotaBusyRetry' as TranslationKeys)
              : null;

          if (analysis.error) {
            setVocalStudioApiHealthy(false);
            setFeedback(
              formatGeminiUiError(
                analysis.error,
                isGoogleUser,
                t,
                t('failedToAnalyzeRecording' as TranslationKeys)
              )
            );
          } else {
            setFeedback(quotaNotice || localizedFb);
            if (analysis.isFallback) {
              setVocalStudioApiHealthy(false);
            }
            const computedScore = typeof analysis.score === 'number' ? analysis.score : 75;
            const computedBadge: 'gold' | 'silver' | 'bronze' | null =
              computedScore >= 90 ? 'gold' : computedScore >= 70 ? 'silver' : computedScore >= 50 ? 'bronze' : null;
            addSetoranHistoryEntry({
              title: t('recordingStudio' as TranslationKeys),
              score: computedScore,
              badge: computedBadge,
              mode: analysis.isFallback ? 'local' : 'ai',
              feedbackPreview: localizedFb.slice(0, 140),
            });
            if (blob.size > 0) {
              void saveRecordingOffline({
                blob,
                level: 0,
                pageIndex: 0,
                itemId: `rekam_${Date.now()}`,
                arabicText: '',
                latinText: '',
                score: computedScore,
                durationSec: analysis.durationSec,
                source: 'rekam',
                title: t('recordingStudio' as TranslationKeys),
              });
            }
          }
          triggerHaptic([50, 50, 50]);
        } catch (error) {
          console.warn('Error analyzing local recording:', error);
          setFeedback(t('failedToAnalyzeRecording' as TranslationKeys));
          setVocalStudioApiHealthy(false);
        } finally {
          setIsProcessing(false);
        }
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setLocalAudioURL(null);
      setLocalAudioBlob(null);
      setAnalysisResult(null);
      setFeedback(t('localRecordingStarted' as TranslationKeys));
    } catch (err) {
      console.error('Error starting local recording:', err);
      setFeedback(t('failedToAccessMic' as TranslationKeys));
      setIsRecording(false);
      setIsLocalRecordingFallback(false);
      setActiveMicStream(null);
      triggerHaptic([100, 30, 100]);
    }
  };

  const stopLocalRecordingFallback = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setActiveMicStream(null);
    }
  };

  const startLiveSession = async () => {
    if (!isGoogleUser) {
      setFeedback(t('aiLabGoogleLoginRequired' as TranslationKeys));
      return;
    }
    if (!isVocalStudioApiHealthy) {
      void startLocalRecordingFallback();
      return;
    }

    resetStateForNewSession();
    triggerHaptic([50]);

    try {
      setIsRecording(true);
      setIsProcessing(true);
      setFeedback(t('connectingToAI' as TranslationKeys));

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setActiveMicStream(stream);

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000,
      });
      audioContextRef.current = audioContext;

      if (outputAudioContextRef.current && outputAudioContextRef.current.state === 'suspended') {
        await outputAudioContextRef.current.resume().catch(() => {});
      }

      const verifiedToken = await getVerifiedGeminiAuthToken();
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${wsProtocol}//${window.location.host}/api/gemini/live`);
      wsRef.current = ws;

      let audioPipelineStarted = false;
      let isFallingBack = false;

      const startAudioPipeline = () => {
        if (audioPipelineStarted || !audioContextRef.current || !streamRef.current) return;
        audioPipelineStarted = true;

        const source = audioContextRef.current.createMediaStreamSource(streamRef.current);
        const scriptProcessor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
        mediaSourceRef.current = source;
        scriptProcessorRef.current = scriptProcessor;

        scriptProcessor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const inputData = e.inputBuffer.getChannelData(0);
          const l = inputData.length;
          const int16 = new Int16Array(l);
          for (let i = 0; i < l; i++) {
            const clamped = Math.max(-1, Math.min(1, inputData[i]));
            int16[i] = clamped * 32767;
          }
          const base64Audio = encodeAudio(new Uint8Array(int16.buffer));
          ws.send(JSON.stringify({ type: 'audio', data: base64Audio }));
        };

        source.connect(scriptProcessor);
        scriptProcessor.connect(audioContextRef.current.destination);
      };

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'start',
            systemInstruction: `${t('recordingSystemInstruction' as TranslationKeys)} Respond clearly in ${targetLangName}.`,
            voiceName,
            ...(verifiedToken ? { token: verifiedToken, authMode } : { authMode: 'guest' }),
            ...(liveThinkingLevel !== 'MINIMAL' ? { thinkingLevel: liveThinkingLevel } : {}),
          })
        );
      };

      ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === 'ready') {
            setFeedback(t('startReadingQuran' as TranslationKeys));
            setIsProcessing(false);
            startAudioPipeline();
          } else if (msg.type === 'inputTranscription' && msg.text) {
            setUserTranscription((prev) => prev + msg.text);
          } else if (msg.type === 'outputTranscription' && msg.text) {
            setModelTranscription((prev) => prev + msg.text);
          } else if (msg.type === 'audio' && msg.data && outputAudioContextRef.current) {
            triggerHaptic([50, 50, 50]);
            const outputAudioContext = outputAudioContextRef.current;
            if (outputAudioContext.state === 'suspended') {
              await outputAudioContext.resume().catch(() => {});
            }
            nextStartTimeRef.current = Math.max(
              nextStartTimeRef.current,
              outputAudioContext.currentTime
            );
            try {
              const audioBuffer = await decodeAudioData(
                decodeAudio(msg.data),
                outputAudioContext,
                24000,
                1
              );
              const source = outputAudioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputAudioContext.destination);
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
              });

              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current = nextStartTimeRef.current + audioBuffer.duration;
              sourcesRef.current.add(source);

              setFeedback(t('aiGeneratingFeedback' as TranslationKeys));
            } catch (audioError) {
              console.error('Error decoding or playing model audio:', audioError);
              setFeedback(t('failedToPlayAIAudio' as TranslationKeys));
            }
          } else if (msg.type === 'interrupted') {
            for (const source of sourcesRef.current.values()) {
              try {
                source.stop();
              } catch {}
            }
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          } else if (msg.type === 'turnComplete') {
            setFeedback(t('aiFeedbackComplete' as TranslationKeys));
          } else if (msg.type === 'fallback' || msg.type === 'error') {
            isFallingBack = true;
            setFeedback(t('usingLocalRecorder' as TranslationKeys));
            setVocalStudioApiHealthy(false);
            stopLiveSession();
            triggerHaptic([100, 30, 100]);
            void startLocalRecordingFallback();
          }
        } catch (err) {
          console.warn('Error processing Live WebSocket message:', err);
        }
      };

      ws.onerror = () => {
        isFallingBack = true;
        setFeedback(t('usingLocalRecorder' as TranslationKeys));
        setVocalStudioApiHealthy(false);
        stopLiveSession();
        triggerHaptic([100, 30, 100]);
        void startLocalRecordingFallback();
      };

      ws.onclose = () => {
        if (isFallingBack) return;
        setIsRecording(false);
        setIsProcessing(false);
        setFeedback(t('recordingAnalysisComplete' as TranslationKeys));
        setActiveMicStream(null);
        triggerHaptic([100, 30, 100]);
      };
    } catch (err) {
      console.error(err);
      setIsRecording(false);
      setIsProcessing(false);
      setFeedback(t('failedToAccessMic' as TranslationKeys));
      setActiveMicStream(null);
      triggerHaptic([100, 30, 100]);
      setVocalStudioApiHealthy(false);
      void startLocalRecordingFallback();
    }
  };

  const handleResetLocalRecording = () => {
    stopAllAudioPlayback();
    setLocalAudioURL(null);
    setLocalAudioBlob(null);
    setFeedback('');
    setIsLocalRecordingFallback(false);
    setAnalysisResult(null);
    setTranslatedLiveOutput('');
    setVocalStudioApiHealthy(true);
  };

  const handleDownloadLocalRecording = () => {
    if (localAudioURL && localAudioBlob) {
      const a = document.createElement('a');
      a.href = localAudioURL;
      a.download = `bacaan_quran_lokal_${new Date().toISOString()}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleTogglePlayLocalAudio = () => {
    if (localAudioPlayerRef.current && localAudioURL) {
      if (isPlayingLocalAudio) {
        localAudioPlayerRef.current.pause();
        setIsPlayingLocalAudio(false);
      } else {
        localAudioPlayerRef.current.pause();
        localAudioPlayerRef.current.src = localAudioURL;
        setIsPlayingLocalAudio(true);
        void safePlayMedia(localAudioPlayerRef.current, () => {
          setIsPlayingLocalAudio(false);
        });
      }
    }
  };

  const playModelAudio = async (base64Audio: string) => {
    if (isPlayingModelAudio) {
      stopAllAudioPlayback();
      return;
    }

    try {
      if (!outputAudioContextRef.current) {
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
          sampleRate: 24000,
        });
      }
      const outputAudioContext = outputAudioContextRef.current;
      nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);

      const audioBuffer = await decodeAudioData(
        decodeAudio(base64Audio),
        outputAudioContext,
        24000,
        1
      );
      const source = outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outputAudioContext.destination);
      source.addEventListener('ended', () => {
        sourcesRef.current.delete(source);
        setIsPlayingModelAudio(false);
      });

      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current = nextStartTimeRef.current + audioBuffer.duration;
      sourcesRef.current.add(source);
      setIsPlayingModelAudio(true);
    } catch {
      setFeedback(t('failedToPlayAIAudio' as TranslationKeys));
      setIsPlayingModelAudio(false);
    }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-5 min-w-0">
      {/* Sub-mode Switcher: Live Feedback AI vs Audio Transcription */}
      <div className="flex justify-center min-w-0">
        <div className="inline-flex flex-wrap justify-center max-w-full p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 gap-1">
          <button
            type="button"
            onClick={() => setStudioMode('live')}
            className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition min-h-[42px] ${
              studioMode === 'live'
                ? 'bg-emerald-dark text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700'
            }`}
          >
            <Mic size={16} className="shrink-0" />
            <span>{t('liveFeedbackTabTitle' as TranslationKeys)}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (isRecording) stopLiveSession();
              setStudioMode('transcribe');
            }}
            className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition min-h-[42px] ${
              studioMode === 'transcribe'
                ? 'bg-emerald-dark text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700'
            }`}
          >
            <FileText size={16} className="shrink-0" />
            <span>{t('transcribeTabTitle' as TranslationKeys)}</span>
          </button>
        </div>
      </div>

      <SystemStatusStrip compact />

      {studioMode === 'transcribe' ? (
        <AudioTranscribePanel onSaveNote={onSaveNote} />
      ) : (
        <>
          <div className="bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xl border border-slate-100 dark:border-slate-700 text-center min-w-0 overflow-hidden">
            <div className="flex flex-col items-center gap-3 mb-5">
              <div
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center transition-colors ${
                  isRecording
                    ? 'bg-red-600 shadow-lg shadow-red-600/35'
                    : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'
                }`}
              >
                {isProcessing ? (
                  <Loader2 className="w-10 h-10 sm:w-11 sm:h-11 animate-spin text-emerald-600" />
                ) : (
                  <Mic className={`w-10 h-10 sm:w-11 sm:h-11 ${isRecording ? 'text-white' : ''}`} />
                )}
              </div>
              <RecordingTipsButton />
            </div>

            <AudioWaveform
              mode="live"
              stream={activeMicStream}
              height={72}
              label={t('waveformLiveMic' as TranslationKeys)}
              idleLabel={t('waveformReadyHint' as TranslationKeys)}
              className="max-w-lg mx-auto mt-3 mb-5 text-left"
            />

            <div className="space-y-3 mb-5">
              <p className={`text-lg sm:text-xl font-bold ${isRecording ? 'text-red-500' : 'text-slate-900 dark:text-white'}`}>
                {isRecording ? t('listening' as TranslationKeys) : t('readyToRecord' as TranslationKeys)}
              </p>
              <p className="text-sm text-slate-500 italic max-w-md mx-auto break-words">
                {feedback || t('pressToStartRecording' as TranslationKeys)}
              </p>

              {/* Translation Target, Mirror Voice Character & Thinking Mode Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-2xl mx-auto text-start pt-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    {t('aiLabTransTargetLangLabel' as TranslationKeys)}
                  </label>
                  <select
                    aria-label={t('aiLabTransTargetLangLabel' as TranslationKeys)}
                    value={targetTranslationLang}
                    onChange={(e) => setTargetTranslationLang(e.target.value)}
                    disabled={isRecording || isProcessing}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {languages.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    {t('aiLabTransVoiceLabel' as TranslationKeys)}
                  </label>
                  <select
                    aria-label={t('aiLabTransVoiceLabel' as TranslationKeys)}
                    value={voiceName}
                    disabled={isRecording || isProcessing}
                    onChange={(e) => setVoiceName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    <option value="mirror">{t('aiLabTransVoiceMirror' as TranslationKeys)}</option>
                    <option value="Kore">Kore</option>
                    <option value="Zephyr">Zephyr</option>
                    <option value="Puck">Puck</option>
                    <option value="Charon">Charon</option>
                    <option value="Fenrir">Fenrir</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    {t('liveResponseModeLabel' as TranslationKeys)}
                  </label>
                  <select
                    aria-label={t('liveResponseModeLabel' as TranslationKeys)}
                    value={liveThinkingLevel}
                    disabled={isRecording || isProcessing}
                    onChange={(e) => setLiveThinkingLevel(e.target.value as 'MINIMAL' | 'LOW' | 'HIGH')}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    <option value="MINIMAL">{t('liveModeMinimalLabel' as TranslationKeys)}</option>
                    <option value="LOW">{t('liveModeBalancedLabel' as TranslationKeys)}</option>
                    <option value="HIGH">{t('liveModeDeepLabel' as TranslationKeys)}</option>
                  </select>
                </div>
              </div>
            </div>

            {!isLocalRecordingFallback ? (
              <button
                type="button"
                onClick={isRecording ? stopLiveSession : () => void startLiveSession()}
                className={`px-6 sm:px-10 py-3.5 rounded-2xl font-black text-base max-w-full transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 mx-auto shadow-lg min-h-[44px] ${
                  isRecording
                    ? 'bg-slate-900 text-white'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
                disabled={isProcessing}
                aria-label={isRecording ? t('stopRecording' as TranslationKeys) : t('startRecording' as TranslationKeys)}
              >
                {isProcessing ? (
                  <Loader2 size={24} className="animate-spin" />
                ) : isRecording ? (
                  <>
                    <StopCircle size={22} fill="currentColor" className="shrink-0" />
                    <span>{t('stopRecording' as TranslationKeys)}</span>
                  </>
                ) : (
                  <>
                    <Mic size={22} className="shrink-0" />
                    <span>{t('startRecording' as TranslationKeys)}</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={isRecording ? stopLocalRecordingFallback : () => void startLocalRecordingFallback()}
                className={`px-6 sm:px-10 py-3.5 rounded-2xl font-black text-base max-w-full transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 mx-auto shadow-lg min-h-[44px] ${
                  isRecording
                    ? 'bg-slate-900 text-white'
                    : 'bg-red-600 text-white hover:bg-red-700'
                }`}
                aria-label={isRecording ? t('stopRecording' as TranslationKeys) : t('startRecordingLocal' as TranslationKeys)}
              >
                {isProcessing ? (
                  <Loader2 size={24} className="animate-spin" />
                ) : isRecording ? (
                  <>
                    <StopCircle size={22} fill="currentColor" className="shrink-0" />
                    <span>{t('stopRecording' as TranslationKeys)}</span>
                  </>
                ) : (
                  <>
                    <Mic size={22} className="shrink-0" />
                    <span>{t('startRecordingLocal' as TranslationKeys)}</span>
                  </>
                )}
              </button>
            )}

            {!isVocalStudioApiHealthy && !isLocalRecordingFallback && (
              <div className="mt-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg flex flex-wrap items-center gap-2 text-xs sm:text-sm text-left">
                <AlertCircle size={20} className="shrink-0" />
                <p className="flex-1 min-w-0 break-words">
                  {t('aiConnectionUnhealthy' as TranslationKeys)}. {t('automaticallyUsingLocalRecorder' as TranslationKeys)}.
                </p>
                <button
                  type="button"
                  onClick={triggerApiHealthCheck}
                  className="ml-auto px-3 py-1.5 bg-red-200 dark:bg-red-800 rounded-md text-xs font-semibold hover:bg-red-300 dark:hover:bg-red-700 min-h-[36px] shrink-0"
                >
                  {t('retryApiConnection' as TranslationKeys)}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 min-w-0">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-100 dark:border-slate-700 min-w-0 overflow-hidden">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <MessageSquareText size={20} className="text-blue-500 shrink-0" />
                <span className="min-w-0 break-words">
                  {isLocalRecordingFallback ? t('localRecording' as TranslationKeys) : t('yourTranscription' as TranslationKeys)}
                </span>
              </h3>
              <div className="space-y-3 min-w-0">
                {isLocalRecordingFallback ? (
                  localAudioURL ? (
                    <>
                      <audio
                        ref={(el) => {
                          localAudioPlayerRef.current = el;
                          setLocalAudioEl(el);
                        }}
                        src={localAudioURL}
                        controls={false}
                        onPlay={() => setIsPlayingLocalAudio(true)}
                        onPause={() => setIsPlayingLocalAudio(false)}
                        onEnded={() => setIsPlayingLocalAudio(false)}
                        className="hidden"
                      />
                      {localAudioBlob && (
                        <AudioWaveform
                          mode="blob"
                          audioBlob={localAudioBlob}
                          mediaElement={localAudioEl}
                          height={60}
                          label={t('waveformPlayback' as TranslationKeys)}
                          hint={t('waveformClickToSeek' as TranslationKeys)}
                        />
                      )}
                      {analysisResult?.isFallback && analysisResult.fallbackReason === 'quota' && (
                        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
                          <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                          <span className="leading-relaxed font-medium">
                            {!isGoogleUser || analysisResult.requiresGoogleLogin
                              ? t('aiLabGoogleLoginRequired' as TranslationKeys)
                              : t('aiLabQuotaBusyRetry' as TranslationKeys)}
                          </span>
                        </div>
                      )}
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-2 break-words">
                        {analysisResult?.feedbackKey
                          ? t(analysisResult.feedbackKey as TranslationKeys, analysisResult.feedbackParams)
                          : analysisResult?.feedback || t('noTranscriptionYet' as TranslationKeys)}
                      </p>
                      {(analysisResult?.confusedLetters?.length ||
                        analysisResult?.commonErrors?.length ||
                        analysisResult?.harakatNotes ||
                        analysisResult?.pronunciationTips) && (
                        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                          {analysisResult.confusedLetters && analysisResult.confusedLetters.length > 0 && (
                            <p className="leading-snug">
                              <span className="font-bold text-amber-700 dark:text-amber-300">
                                {t('aiRecConfusedLettersLabel' as TranslationKeys)}:{' '}
                              </span>
                              {analysisResult.confusedLetters.join(' · ')}
                            </p>
                          )}
                          {analysisResult.commonErrors && analysisResult.commonErrors.length > 0 && (
                            <p className="leading-snug">
                              <span className="font-bold text-rose-700 dark:text-rose-300">
                                {t('aiRecCommonErrorsLabel' as TranslationKeys)}:{' '}
                              </span>
                              {analysisResult.commonErrors.join(' · ')}
                            </p>
                          )}
                          {analysisResult.harakatNotes && (
                            <p className="leading-snug">
                              <span className="font-bold text-slate-900 dark:text-white">
                                {t('aiRecHarakatNotesLabel' as TranslationKeys)}:{' '}
                              </span>
                              {analysisResult.harakatNotes}
                            </p>
                          )}
                          {analysisResult.pronunciationTips && (
                            <p className="leading-snug">
                              <span className="font-bold text-emerald-700 dark:text-emerald-300">
                                {t('aiRecPronunciationTipsLabel' as TranslationKeys)}:{' '}
                              </span>
                              {analysisResult.pronunciationTips}
                            </p>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-center py-8 text-slate-400 text-sm">
                      {t('noLocalRecording' as TranslationKeys)}
                    </p>
                  )
                ) : userTranscription ? (
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                    {userTranscription}
                  </p>
                ) : (
                  <p className="text-center py-8 text-slate-400 text-sm">
                    {t('noTranscriptionYet' as TranslationKeys)}
                  </p>
                )}

                {isLocalRecordingFallback && localAudioURL && (
                  <div className="flex justify-center gap-4 pt-4">
                    <button
                      type="button"
                      onClick={handleTogglePlayLocalAudio}
                      className={`p-3 rounded-full transition-all min-h-[44px] min-w-[44px] flex items-center justify-center ${
                        isPlayingLocalAudio ? 'bg-emerald-600 text-white' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      {isPlayingLocalAudio ? <Pause size={20} /> : <Play size={20} />}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadLocalRecording}
                      className="p-3 bg-emerald-dark rounded-full hover:bg-opacity-90 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
                    >
                      <Download className="h-6 w-6 text-white" />
                    </button>
                    <button
                      type="button"
                      onClick={handleResetLocalRecording}
                      className="p-3 bg-red-500/10 rounded-full hover:bg-red-500/20 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
                    >
                      <Trash2 className="h-6 w-6 text-red-500" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-amber-500/10 dark:bg-amber-400/5 border border-amber-500/20 rounded-2xl p-4 sm:p-6 min-w-0 overflow-hidden">
              <h3 className="font-bold mb-4 flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <AlertCircle size={20} className="shrink-0" />
                <span className="min-w-0 break-words">{t('aiAnalysis' as TranslationKeys)}</span>
              </h3>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shadow-lg shadow-emerald-500/50 shrink-0" />
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                    {t('aiAnalysisPoint1' as TranslationKeys)}
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shadow-lg shadow-amber-500/50 shrink-0" />
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                    {t('aiAnalysisPoint2' as TranslationKeys)}
                  </p>
                </div>
                {modelTranscription && (
                  <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-amber-200 dark:border-amber-700/40 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed break-words">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400 mb-1">
                      {t('aiUstadzVoiceResponseLabel' as TranslationKeys)}
                    </p>
                    <p>{modelTranscription}</p>
                  </div>
                )}
                {analysisResult?.modelAudio && (
                  <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-700 p-3 rounded-lg mt-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => void playModelAudio(analysisResult.modelAudio!)}
                      className={`p-2 rounded-full transition-all min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center ${
                        isPlayingModelAudio ? 'bg-purple-600 text-white' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      {isPlayingModelAudio ? <Pause size={20} /> : <Play size={20} />}
                    </button>
                    <p className="text-sm text-slate-700 dark:text-slate-300 min-w-0 break-words">
                      {t('listenToCorrectPronunciation' as TranslationKeys)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Live Translation Output Box ("Translation results appear here") */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-100 dark:border-slate-700 space-y-3 min-w-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <Languages size={17} className="shrink-0" />
                <span>
                  {t('aiLabTransOutputHeading' as TranslationKeys, { lang: targetLangName })}
                </span>
              </h3>
              {translatedLiveOutput && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void speakWithWebSpeech({
                        text: translatedLiveOutput,
                        lang: mapLanguageToBcp47(targetTranslationLang),
                        isArabic: targetTranslationLang === 'ar',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-600 min-h-[34px]"
                  >
                    <Volume2 size={14} />
                    <span>{t('aiLabBtnListen' as TranslationKeys)}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSavingTranslation}
                    onClick={async () => {
                      setIsSavingTranslation(true);
                      try {
                        await onSaveNote(
                          'translation',
                          `${t('liveFeedbackTabTitle' as TranslationKeys)} (${targetLangName})`,
                          `${liveSourceTextToTranslate}\n->\n${translatedLiveOutput}`
                        );
                      } finally {
                        setIsSavingTranslation(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-100 min-h-[34px] disabled:opacity-50"
                  >
                    <BookmarkPlus size={14} />
                    <span>
                      {isSavingTranslation
                        ? t('aiLabBtnSaving' as TranslationKeys)
                        : t('save' as TranslationKeys)}
                    </span>
                  </button>
                </div>
              )}
            </div>

            <div
              dir={targetTranslationLang === 'ar' || targetTranslationLang === 'fa' || targetTranslationLang === 'ur' ? 'rtl' : 'ltr'}
              className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/40 min-h-[96px] text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap break-words"
            >
              {isTranslatingOutput ? (
                <span className="inline-flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                  <Loader2 size={14} className="animate-spin" />
                  {t('translating' as TranslationKeys)}...
                </span>
              ) : translatedLiveOutput ? (
                translatedLiveOutput
              ) : (
                <span className="text-slate-400 text-sm italic">
                  {t('aiLabTransOutputEmpty' as TranslationKeys)}
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default VoiceStudioPanel;
