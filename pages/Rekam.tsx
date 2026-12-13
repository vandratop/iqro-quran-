
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, StopCircle, Trash2, Download, Loader2, AlertCircle, Headphones, MessageSquareText, Play, Pause, X, FileText, LogIn } from 'lucide-react';
import { encodeAudio, decodeAudio, decodeAudioData } from '../services/geminiService';
import { useTranslation, TranslationKeys, languages } from '../contexts/LanguageContext';
import { analyzeRecitation, processAudioForGemini, RecitationAnalysisResponse } from '../services/vocalStudioService';
import { useApiHealth } from '../contexts/ApiHealthContext';
import AudioTranscribePanel from '../components/AudioTranscribePanel';
import AudioWaveform from '../components/AudioWaveform';
import { triggerHaptic } from '../utils/haptics';
import { safePlayMedia } from '../utils/mediaPlayback';
import { addSetoranHistoryEntry } from '../utils/setoranHistory';
import SystemStatusStrip from '../components/ui/SystemStatusStrip';
import RecordingTipsButton from '../components/ui/RecordingTipsButton';
import { saveRecordingOffline } from '../utils/offlineRecordingStore';
import { useFirebase } from '../contexts/FirebaseContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import { isGoogleOrGmailUser } from '../utils/aiQuotaAuth';

const Rekam: React.FC = () => { // Renamed from RecordingModule to Rekam for consistency with pages
  const { t, currentLanguage } = useTranslation();
  const { firebaseUser, isSigningIn, signInWithGoogle } = useFirebase();
  const { currentAccount } = useUserAccount();
  const isGoogleUser = isGoogleOrGmailUser(firebaseUser, currentAccount);
  const { isVocalStudioApiHealthy, setVocalStudioApiHealthy, triggerApiHealthCheck } = useApiHealth();
  const [studioMode, setStudioMode] = useState<'live' | 'transcribe'>('live');
  const [requiresGoogleNotice, setRequiresGoogleNotice] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<string>('');
  const [userTranscription, setUserTranscription] = useState<string>('');
  const [modelTranscription, setModelTranscription] = useState<string>('');
  const [voiceName, setVoiceName] = useState<string>('Kore');
  const [liveThinkingLevel, setLiveThinkingLevel] = useState<'MINIMAL' | 'LOW' | 'HIGH'>('LOW');
  const [modelResponseAudio, setModelResponseAudio] = useState<HTMLAudioElement | null>(null);
  const [isPlayingModelAudio, setIsPlayingModelAudio] = useState(false);

  // Refs for Live API WebSocket session
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);

  // Refs for local recording fallback
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [localAudioURL, setLocalAudioURL] = useState<string | null>(null);
  const [localAudioBlob, setLocalAudioBlob] = useState<Blob | null>(null);
  const localAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingLocalAudio, setIsPlayingLocalAudio] = useState(false);
  const [isLocalRecordingFallback, setIsLocalRecordingFallback] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<RecitationAnalysisResponse | null>(null);

  // Audio waveform & playback state
  const [activeMicStream, setActiveMicStream] = useState<MediaStream | null>(null);
  const [localAudioEl, setLocalAudioEl] = useState<HTMLAudioElement | null>(null);

  const startHapticFeedback = (pattern: VibratePattern) => {
    triggerHaptic(pattern);
  };

  // Initialize AudioContext and cleanup on unmount
  useEffect(() => {
    outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    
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

      streamRef.current?.getTracks().forEach(t => t.stop());
      mediaRecorderRef.current?.stream.getTracks().forEach(t => t.stop());
      
      audioContextRef.current?.close();
      outputAudioContextRef.current?.close();
    };
  }, []);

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

  const resetStateForNewSession = useCallback(() => {
    stopAllAudioPlayback();
    setActiveMicStream(null);

    setIsRecording(false);
    setIsProcessing(false);
    setFeedback('');
    setUserTranscription('');
    setModelTranscription('');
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
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    audioContextRef.current?.close().catch(() => {});
    audioContextRef.current = null;
  }, [stopAllAudioPlayback]);

  // --- Server-Bridged Gemini Live API Logic ---
  const startLiveSession = async () => {
    if (!isVocalStudioApiHealthy) {
        startLocalRecordingFallback();
        return;
    }
    
    resetStateForNewSession();
    startHapticFeedback([50]);

    try {
      setIsRecording(true);
      setIsProcessing(true);
      setFeedback(t('connectingToAI' as TranslationKeys));

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setActiveMicStream(stream);

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextRef.current = audioContext;

      if (outputAudioContextRef.current && outputAudioContextRef.current.state === 'suspended') {
        await outputAudioContextRef.current.resume().catch(() => {});
      }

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
        ws.send(JSON.stringify({
          type: 'start',
          systemInstruction: t('recordingSystemInstruction' as TranslationKeys),
          voiceName,
          isGoogleUser,
          ...(liveThinkingLevel !== 'MINIMAL' ? { thinkingLevel: liveThinkingLevel } : {}),
        }));
      };

      ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === 'ready') {
            setFeedback(t('startReadingQuran' as TranslationKeys));
            setIsProcessing(false);
            startAudioPipeline();
          } else if (msg.type === 'inputTranscription' && msg.text) {
            setUserTranscription(prev => prev + msg.text);
          } else if (msg.type === 'outputTranscription' && msg.text) {
            setModelTranscription(prev => prev + msg.text);
          } else if (msg.type === 'audio' && msg.data && outputAudioContextRef.current) {
            startHapticFeedback([50, 50, 50]);
            const outputAudioContext = outputAudioContextRef.current;
            if (outputAudioContext.state === 'suspended') {
              await outputAudioContext.resume().catch(() => {});
            }
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
            try {
              const audioBuffer = await decodeAudioData(
                decodeAudio(msg.data),
                outputAudioContext,
                24000,
                1,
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
              console.error("Error decoding or playing model audio:", audioError);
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
            if (msg.type === 'error') {
              console.warn("Live API fallback triggered:", msg.code || 'error');
            }
            if (msg.requiresGoogleLogin && !isGoogleUser) {
              setRequiresGoogleNotice(true);
            }
            isFallingBack = true;
            setFeedback(
              msg.requiresGoogleLogin && !isGoogleUser
                ? t('aiQuotaGoogleLoginRequired')
                : t('usingLocalRecorder' as TranslationKeys)
            );
            setVocalStudioApiHealthy(false);
            stopLiveSession();
            startHapticFeedback([100, 30, 100]);
            startLocalRecordingFallback();
          }
        } catch (err) {
          console.warn("Error processing Live WebSocket message:", err);
        }
      };

      ws.onerror = () => {
        console.warn("Live WebSocket unavailable; switching to local recorder.");
        isFallingBack = true;
        setFeedback(t('usingLocalRecorder' as TranslationKeys));
        setVocalStudioApiHealthy(false);
        stopLiveSession();
        startHapticFeedback([100, 30, 100]);
        startLocalRecordingFallback();
      };

      ws.onclose = () => {
        if (isFallingBack) return;
        console.log("Live API closed.");
        setIsRecording(false);
        setIsProcessing(false);
        setFeedback(t('recordingAnalysisComplete' as TranslationKeys));
        setUserTranscription('');
        setActiveMicStream(null);
        startHapticFeedback([100, 30, 100]);
      };

    } catch (err: any) {
      console.error(err);
      setIsRecording(false);
      setIsProcessing(false);
      setFeedback(t('failedToAccessMic' as TranslationKeys));
      setActiveMicStream(null);
      startHapticFeedback([100, 30, 100]);
      setVocalStudioApiHealthy(false);
      startLocalRecordingFallback();
    }
  };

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
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setIsRecording(false);
    setIsProcessing(false);
    setActiveMicStream(null);
    startHapticFeedback([100, 30, 100]);
  };


  // --- Local Recording Fallback Logic ---
  const startLocalRecordingFallback = async () => {
    resetStateForNewSession();
    setIsLocalRecordingFallback(true);
    setFeedback(t('usingLocalRecorder' as TranslationKeys));
    startHapticFeedback([50]); // Haptic feedback on start recording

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
        stream.getTracks().forEach(t => t.stop());
        startHapticFeedback([100, 30, 100]); // Haptic feedback on stop

        setIsProcessing(true);
        setFeedback(t('aiGeneratingFeedback' as TranslationKeys));
        try {
          const base64Audio = await processAudioForGemini(blob);
          const cleanLang = languages.find(l => l.code === currentLanguage)?.name?.split('(')[0].trim() || 'English';
          const analysis = await analyzeRecitation({
            audioBase64: base64Audio,
            mimeType: blob.type || 'audio/webm',
            languageHint: 'Arabic',
            responseLanguage: cleanLang,
            isGoogleUser,
          });
          setAnalysisResult(analysis);
          if (analysis.requiresGoogleLogin && !isGoogleUser) {
            setRequiresGoogleNotice(true);
          } else {
            setRequiresGoogleNotice(false);
          }
          const localizedFb = analysis.feedbackKey
            ? t(analysis.feedbackKey as TranslationKeys, analysis.feedbackParams)
            : analysis.feedback;
          setFeedback(localizedFb);

          if (analysis.error) {
            setVocalStudioApiHealthy(false);
            setFeedback(
              analysis.requiresGoogleLogin && !isGoogleUser
                ? t('aiQuotaGoogleLoginRequired')
                : t('failedToAnalyzeRecording' as TranslationKeys)
            );
          } else {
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

          startHapticFeedback([50, 50, 50]);
        } catch (error) {
          console.warn("Error analyzing local recording:", error);
          setFeedback(t('failedToAnalyzeRecording' as TranslationKeys));
          setVocalStudioApiHealthy(false);
          if (blob.size > 0) {
            void saveRecordingOffline({
              blob,
              level: 0,
              pageIndex: 0,
              itemId: `rekam_${Date.now()}`,
              arabicText: '',
              latinText: '',
              source: 'rekam',
              title: t('recordingStudio' as TranslationKeys),
            });
          }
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
      console.error("Error starting local recording:", err);
      setFeedback(t('failedToAccessMic' as TranslationKeys));
      setIsRecording(false);
      setIsLocalRecordingFallback(false);
      setActiveMicStream(null);
      startHapticFeedback([100, 30, 100]); // Haptic feedback on error
    }
  };

  const stopLocalRecordingFallback = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setActiveMicStream(null);
    }
  };

  const handleResetLocalRecording = () => {
      stopAllAudioPlayback();
      setLocalAudioURL(null);
      setLocalAudioBlob(null);
      setFeedback('');
      setIsLocalRecordingFallback(false);
      setAnalysisResult(null);
      setVocalStudioApiHealthy(true); // Assume healthy on manual reset from local fallback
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
        void safePlayMedia(localAudioPlayerRef.current, (e) => {
          console.error("Error playing local audio:", e);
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
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const outputAudioContext = outputAudioContextRef.current;
      nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);

      const audioBuffer = await decodeAudioData(
        decodeAudio(base64Audio),
        outputAudioContext,
        24000,
        1,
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
    } catch (e) {
      console.error("Error playing model audio:", e);
      setFeedback(t('failedToPlayAIAudio' as TranslationKeys));
      setIsPlayingModelAudio(false);
    }
  };


  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-500 pb-12 min-w-0">
      <div className="text-center px-1">
        <h1 className="text-2xl sm:text-3xl font-black mb-2 break-words">{t('recordingStudio' as TranslationKeys)}</h1>
        <p className="text-sm sm:text-base text-slate-500">{t('recordInstructionAI' as TranslationKeys)}</p>
      </div>

      {/* Mode Switcher: Live AI Feedback vs Microphone Audio Transcription */}
      <div className="flex justify-center min-w-0">
        <div className="inline-flex flex-wrap justify-center max-w-full p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 gap-1">
          <button
            type="button"
            onClick={() => setStudioMode('live')}
            className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition min-h-[44px] ${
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
            className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition min-h-[44px] ${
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
        <AudioTranscribePanel />
      ) : (
        <>
      <div className="bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 shadow-xl border border-slate-100 dark:border-slate-700 text-center min-w-0 overflow-hidden">
        <div className="flex flex-col items-center gap-3 mb-6 sm:mb-8">
          <div className={`w-24 h-24 sm:w-32 sm:h-32 rounded-full flex items-center justify-center transition-colors ${isRecording ? 'bg-red-600 shadow-lg shadow-red-600/35' : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'}`}>
             {isProcessing ? <Loader2 className="w-10 h-10 sm:w-12 sm:h-12 animate-spin text-emerald-600" /> : <Mic className={`w-10 h-10 sm:w-12 sm:h-12 ${isRecording ? 'text-white' : ''}`} />}
          </div>
          <RecordingTipsButton />
        </div>

        {/* Audio Waveform Visualizer */}
        <AudioWaveform
          mode="live"
          stream={activeMicStream}
          height={76}
          label={t('waveformLiveMic' as TranslationKeys)}
          idleLabel={t('waveformReadyHint' as TranslationKeys)}
          className="max-w-lg mx-auto mt-4 mb-6 text-left"
        />

        <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
           <p className={`text-lg sm:text-xl font-bold ${isRecording ? 'text-red-500' : 'text-slate-900 dark:text-white'}`}>
             {isRecording ? t('listening' as TranslationKeys) : t('readyToRecord' as TranslationKeys)}
           </p>
           <p className="text-sm sm:text-base text-slate-500 italic max-w-sm mx-auto break-words">{feedback || t('pressToStartRecording' as TranslationKeys)}</p>
           {!isLocalRecordingFallback && (
             <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
               <select
                 aria-label="Suara AI"
                 value={voiceName}
                 disabled={isRecording || isProcessing}
                 onChange={(e) => setVoiceName(e.target.value)}
                 className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
               >
                 <option value="Kore">Suara Kore</option>
                 <option value="Zephyr">Suara Zephyr</option>
                 <option value="Puck">Suara Puck</option>
                 <option value="Charon">Suara Charon</option>
                 <option value="Fenrir">Suara Fenrir</option>
               </select>
               <select
                 aria-label="Mode Respons Live"
                 value={liveThinkingLevel}
                 disabled={isRecording || isProcessing}
                 onChange={(e) => setLiveThinkingLevel(e.target.value as 'MINIMAL' | 'LOW' | 'HIGH')}
                 className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
               >
                 <option value="MINIMAL">Cepat (Instan)</option>
                 <option value="LOW">Seimbang (Tajwid)</option>
                 <option value="HIGH">Mendalam (Detail)</option>
               </select>
             </div>
           )}
        </div>

        {!isLocalRecordingFallback ? (
          // FIX: Call startLiveSession without arguments
          <button 
            onClick={isRecording ? stopLiveSession : startLiveSession}
            className={`px-6 sm:px-10 py-3.5 sm:py-4 rounded-2xl font-black text-base sm:text-lg max-w-full transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 mx-auto shadow-lg min-h-[44px] ${isRecording ? 'bg-slate-900 text-white' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
            disabled={isProcessing}
            aria-label={isRecording ? t('stopRecording' as TranslationKeys) : t('startRecording' as TranslationKeys)}
          >
            {isProcessing ? <Loader2 size={24} className="animate-spin" /> : (isRecording ? <><StopCircle size={22} fill="currentColor" className="shrink-0" /> <span>{t('stopRecording' as TranslationKeys)}</span></> : <><Mic size={22} className="shrink-0" /> <span>{t('startRecording' as TranslationKeys)}</span></>)}
          </button>
        ) : ( // Fallback UI
          <button 
            onClick={isRecording ? stopLocalRecordingFallback : startLocalRecordingFallback}
            className={`px-6 sm:px-10 py-3.5 sm:py-4 rounded-2xl font-black text-base sm:text-lg max-w-full transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 mx-auto shadow-lg min-h-[44px] ${isRecording ? 'bg-slate-900 text-white' : 'bg-red-600 text-white hover:bg-red-700'}`}
            aria-label={isRecording ? t('stopRecording' as TranslationKeys) : t('startRecordingLocal' as TranslationKeys)}
          >
            {isProcessing ? <Loader2 size={24} className="animate-spin" /> : (isRecording ? <><StopCircle size={22} fill="currentColor" className="shrink-0" /> <span>{t('stopRecording' as TranslationKeys)}</span></> : <><Mic size={22} className="shrink-0" /> <span>{t('startRecordingLocal' as TranslationKeys)}</span></>)}
          </button>
        )}
        {requiresGoogleNotice && !isGoogleUser && (
            <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40 rounded-lg flex flex-wrap items-center justify-between gap-2.5 text-xs sm:text-sm text-left">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                    <AlertCircle size={18} className="shrink-0" />
                    <span className="break-words">{t('aiQuotaGoogleLoginRequired')}</span>
                </div>
                <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={() => void signInWithGoogle()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-dark text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 shrink-0"
                >
                    <LogIn size={13} />
                    <span>{isSigningIn ? t('authGoogleSigningIn') : t('authGoogleLoginBtn')}</span>
                </button>
            </div>
        )}
        {!isVocalStudioApiHealthy && !isLocalRecordingFallback && (
            <div className="mt-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg flex flex-wrap items-center gap-2 text-xs sm:text-sm text-left">
                <AlertCircle size={20} className="shrink-0" />
                <p className="flex-1 min-w-0 break-words">{t('aiConnectionUnhealthy' as TranslationKeys)}. {t('automaticallyUsingLocalRecorder' as TranslationKeys)}.</p>
                <button 
                    onClick={triggerApiHealthCheck} 
                    className="ml-auto px-3 py-1.5 bg-red-200 dark:bg-red-800 rounded-md text-xs font-semibold hover:bg-red-300 dark:hover:bg-red-700 min-h-[36px] shrink-0"
                    aria-label={t('retryApiConnection' as TranslationKeys)}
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
              <span className="min-w-0 break-words">{isLocalRecordingFallback ? t('localRecording' as TranslationKeys) : t('yourTranscription' as TranslationKeys)}</span>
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
                         <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-2 break-words">
                            {analysisResult?.feedbackKey
                              ? t(analysisResult.feedbackKey as TranslationKeys, analysisResult.feedbackParams)
                              : (analysisResult?.feedback || t('noTranscriptionYet' as TranslationKeys))}
                         </p>
                    </>
                ) : (
                    <p className="text-center py-8 text-slate-400 text-sm">{t('noLocalRecording' as TranslationKeys)}</p>
                )
              ) : userTranscription ? (
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words">{userTranscription}</p>
              ) : (
                <p className="text-center py-8 text-slate-400 text-sm">{t('noTranscriptionYet' as TranslationKeys)}</p>
              )}
              {isLocalRecordingFallback && localAudioURL && (
                <div className="flex justify-center gap-4 pt-4">
                  <button 
                    onClick={handleTogglePlayLocalAudio} 
                    className={`p-3 rounded-full transition-all min-h-[44px] min-w-[44px] flex items-center justify-center ${isPlayingLocalAudio ? 'bg-emerald-600 text-white' : 'bg-gray-200 dark:bg-gray-600'}`}
                    aria-label={isPlayingLocalAudio ? t('pauseLocalRecording' as TranslationKeys) : t('playLocalRecording' as TranslationKeys)}
                  >
                    {isPlayingLocalAudio ? <Pause size={20} /> : <Play size={20} />}
                  </button>
                  <button 
                    onClick={handleDownloadLocalRecording} 
                    className="p-3 bg-emerald-dark rounded-full hover:bg-opacity-90 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
                    aria-label={t('downloadLocalRecording' as TranslationKeys)}
                  >
                      <Download className="h-6 w-6 text-white" />
                  </button>
                  <button 
                    onClick={handleResetLocalRecording} 
                    className="p-3 bg-red-500/10 rounded-full hover:bg-red-500/20 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
                    aria-label={t('resetLocalRecording' as TranslationKeys)}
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
                 <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shadow-lg shadow-emerald-500/50 shrink-0"></div>
                 <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words">{t('aiAnalysisPoint1' as TranslationKeys)}</p>
              </div>
              <div className="flex gap-3">
                 <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shadow-lg shadow-amber-500/50 shrink-0"></div>
                 <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words">{t('aiAnalysisPoint2' as TranslationKeys)}</p>
              </div>
              {modelTranscription && (
                <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-amber-200 dark:border-amber-700/40 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed break-words">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400 mb-1">
                    Respons Suara Ustadz AI
                  </p>
                  <p>{modelTranscription}</p>
                </div>
              )}
              {analysisResult?.modelAudio && (
                <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-700 p-3 rounded-lg mt-4 min-w-0">
                    <button 
                        onClick={() => playModelAudio(analysisResult.modelAudio!)}
                        className={`p-2 rounded-full transition-all min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center ${isPlayingModelAudio ? 'bg-purple-600 text-white' : 'bg-gray-200 dark:bg-gray-600'}`}
                        aria-label={isPlayingModelAudio ? t('pauseModelAudio' as TranslationKeys) : t('playModelAudio' as TranslationKeys)}
                    >
                        {isPlayingModelAudio ? <Pause size={20} /> : <Play size={20} />}
                    </button>
                    <p className="text-sm text-slate-700 dark:text-slate-300 min-w-0 break-words">{t('listenToCorrectPronunciation' as TranslationKeys)}</p>
                </div>
              )}
           </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

export default Rekam;
    