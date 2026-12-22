import React, { useEffect, useRef, useState } from 'react';
import { Volume2, Play, Square, Mic, RotateCcw, Trash2, AlertCircle } from 'lucide-react';

interface MakhrajPracticeLabProps {
  letterId: string;
  activeSpeechTarget: 'arabic_slow' | 'arabic_normal' | 'guide' | null;
  onPlayArabicSlow: () => void;
  onPlayArabicNormal: () => void;
  onPlayGuide: () => void;
  onReplayAnimation: () => void;
  labels: {
    stepListen: string;
    stepObserve: string;
    stepPractice: string;
    listenSlowArabic: string;
    listenNormalArabic: string;
    listenGuide: string;
    speaking: string;
    replayAnim: string;
    recordStart: string;
    recordStop: string;
    playMine: string;
    stopMine: string;
    deleteMine: string;
    recordingHint: string;
    micDenied: string;
    aiDisclaimer: string;
    compareTip: string;
  };
}

const EqualizerBars: React.FC = () => (
  <span className="inline-flex items-end gap-[2px] h-3.5 w-3.5 shrink-0" aria-hidden="true">
    <span className="w-[3px] bg-current rounded-full animate-bounce" style={{ height: '65%', animationDuration: '0.55s' }} />
    <span className="w-[3px] bg-current rounded-full animate-bounce" style={{ height: '100%', animationDuration: '0.7s', animationDelay: '0.12s' }} />
    <span className="w-[3px] bg-current rounded-full animate-bounce" style={{ height: '50%', animationDuration: '0.6s', animationDelay: '0.24s' }} />
  </span>
);

const MakhrajPracticeLab: React.FC<MakhrajPracticeLabProps> = ({
  letterId,
  activeSpeechTarget,
  onPlayArabicSlow,
  onPlayArabicNormal,
  onPlayGuide,
  onReplayAnimation,
  labels,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [isPlayingMine, setIsPlayingMine] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  // Clean up previous recording when switching letters or unmounting
  useEffect(() => {
    setMicError(null);
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
      setIsPlayingMine(false);
    }
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letterId]);

  useEffect(() => {
    return () => {
      try {
        mediaRecorderRef.current?.stop();
      } catch {
        // Ignore stop errors on unmount
      }
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
    };
  }, []);

  const startRecording = async () => {
    setMicError(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError(labels.micDenied);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      };
      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError(labels.micDenied);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    } catch {
      // Ignore stop errors
    }
    setIsRecording(false);
  };

  const togglePlayMine = () => {
    if (!recordedUrl) return;
    if (isPlayingMine && audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
      setIsPlayingMine(false);
      return;
    }
    const el = new Audio(recordedUrl);
    audioElRef.current = el;
    el.onended = () => setIsPlayingMine(false);
    el.onerror = () => setIsPlayingMine(false);
    setIsPlayingMine(true);
    void el.play().catch(() => setIsPlayingMine(false));
  };

  const deleteRecording = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    setIsPlayingMine(false);
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
  };

  return (
    <div className="space-y-3 pt-2 mb-4">
      {/* 3-Step Lab Bar: Listen · Observe · Practice */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onPlayArabicSlow}
          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold min-h-[64px] transition focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          {activeSpeechTarget === 'arabic_slow' ? <EqualizerBars /> : <Volume2 size={20} />}
          <span className="leading-tight text-center">
            {activeSpeechTarget === 'arabic_slow' ? labels.speaking : labels.stepListen}
          </span>
        </button>
        <button
          type="button"
          onClick={onReplayAnimation}
          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white text-xs sm:text-sm font-bold min-h-[64px] transition focus-visible:ring-2 focus-visible:ring-slate-400"
        >
          <RotateCcw size={20} />
          <span className="leading-tight text-center">{labels.stepObserve}</span>
        </button>
        <button
          type="button"
          onClick={isRecording ? stopRecording : () => void startRecording()}
          className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl text-white text-xs sm:text-sm font-bold min-h-[64px] transition focus-visible:ring-2 focus-visible:ring-sky-400 ${
            isRecording ? 'bg-rose-600 hover:bg-rose-700' : 'bg-sky-700 hover:bg-sky-800'
          }`}
        >
          {isRecording ? <Square size={18} /> : <Mic size={20} />}
          <span className="leading-tight text-center">
            {isRecording ? labels.recordStop : labels.stepPractice}
          </span>
        </button>
      </div>

      {/* Detailed Audio Buttons (Slow Arabic · Normal Arabic · Guide Explanation) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onPlayArabicSlow}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold min-h-[48px] transition"
        >
          {activeSpeechTarget === 'arabic_slow' ? <EqualizerBars /> : <Volume2 size={17} />}
          <span className="whitespace-nowrap">
            {activeSpeechTarget === 'arabic_slow' ? labels.speaking : `${labels.listenSlowArabic} (0.7×)`}
          </span>
        </button>
        <button
          type="button"
          onClick={onPlayArabicNormal}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-sm font-bold min-h-[48px] transition"
        >
          {activeSpeechTarget === 'arabic_normal' ? <EqualizerBars /> : <Volume2 size={17} />}
          <span className="whitespace-nowrap">
            {activeSpeechTarget === 'arabic_normal' ? labels.speaking : `${labels.listenNormalArabic}`}
          </span>
        </button>
        <button
          type="button"
          onClick={onPlayGuide}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white text-sm font-bold min-h-[48px] transition"
        >
          {activeSpeechTarget === 'guide' ? <EqualizerBars /> : <Volume2 size={17} />}
          <span className="whitespace-nowrap">
            {activeSpeechTarget === 'guide' ? labels.speaking : labels.listenGuide}
          </span>
        </button>
      </div>

      {/* Self-Recording Playback & Reference Comparison Row */}
      {(isRecording || recordedUrl || micError) && (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
          {micError && (
            <div className="flex items-start gap-2 text-rose-700 dark:text-rose-300">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{micError}</span>
            </div>
          )}
          {isRecording && (
            <div className="flex items-center justify-between gap-2 text-rose-700 dark:text-rose-300 font-semibold">
              <span className="inline-flex items-center gap-2">
                <EqualizerBars />
                {labels.recordingHint}
              </span>
              <button
                type="button"
                onClick={stopRecording}
                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px]"
              >
                {labels.recordStop}
              </button>
            </div>
          )}
          {recordedUrl && !isRecording && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-600 dark:text-slate-300 font-medium">
                {labels.compareTip}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={togglePlayMine}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-700 text-white font-semibold min-h-[34px]"
                >
                  {isPlayingMine ? <Square size={12} /> : <Play size={12} />}
                  <span>{isPlayingMine ? labels.stopMine : labels.playMine}</span>
                </button>
                <button
                  type="button"
                  onClick={deleteRecording}
                  className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-300 hover:text-rose-600 min-h-[34px] min-w-[34px] flex items-center justify-center"
                  title={labels.deleteMine}
                  aria-label={labels.deleteMine}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
        {labels.aiDisclaimer}
      </p>
    </div>
  );
};

export default MakhrajPracticeLab;
