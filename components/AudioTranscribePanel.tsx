import React, { useState, useRef, useEffect } from 'react';
import { Mic, StopCircle, Loader2, Copy, Check, Trash2, FileText, AlertCircle, Play, Pause } from 'lucide-react';
import { transcribeAudio } from '../services/geminiService';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';

const AudioTranscribePanel: React.FC = () => {
  const { t } = useTranslation();
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [languageHint, setLanguageHint] = useState<string>('');
  const [transcriptionText, setTranscriptionText] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      stopVisualizer();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
      }
      audioPlayerRef.current?.pause();
    };
  }, [recordedUrl]);

  const stopVisualizer = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const startVisualizer = (stream: MediaStream) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    audioCtxRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const draw = () => {
      animFrameRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);
      const canvasCtx = canvas.getContext('2d');
      if (!canvasCtx) return;
      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / dataArray.length) * 2.5;
      let x = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const barHeight = dataArray[i] / 2;
        canvasCtx.fillStyle = '#036666';
        canvasCtx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 1;
      }
    };
    draw();
  };

  const startRecording = async () => {
    setErrorMessage(null);
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    setIsPlayingAudio(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      startVisualizer(stream);

      const preferredMime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : undefined;
      const recorder = preferredMime ? new MediaRecorder(stream, { mimeType: preferredMime }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stopVisualizer();
        stream.getTracks().forEach((track) => track.stop());
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);

        setIsTranscribing(true);
        try {
          const base64Audio = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              if (typeof reader.result === 'string') {
                resolve(reader.result.split(',')[1]);
              } else {
                reject(new Error('Failed to encode audio.'));
              }
            };
            reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
            reader.readAsDataURL(blob);
          });

          const text = await transcribeAudio(base64Audio, mimeType, languageHint || undefined);
          setTranscriptionText(text);
        } catch (err: any) {
          console.error('Audio transcription error:', err);
          setErrorMessage(err?.message || t('transcriptionErrorMsg' as TranslationKeys));
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch (err: any) {
      console.error('Microphone access error:', err);
      setErrorMessage(t('failedToAccessMic' as TranslationKeys));
      setIsRecording(false);
      stopVisualizer();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleCopy = async () => {
    if (!transcriptionText) return;
    try {
      await navigator.clipboard.writeText(transcriptionText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleClear = () => {
    setTranscriptionText('');
    setErrorMessage(null);
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    setIsPlayingAudio(false);
  };

  const togglePlayRecorded = () => {
    if (!audioPlayerRef.current || !recordedUrl) return;
    if (isPlayingAudio) {
      audioPlayerRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioPlayerRef.current.src = recordedUrl;
      audioPlayerRef.current.play().catch(console.error);
      setIsPlayingAudio(true);
    }
  };

  const containsArabic = /[\u0600-\u06FF]/.test(transcriptionText);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 md:p-10 shadow-xl border border-slate-100 dark:border-slate-700 text-center space-y-6">
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
          {t('transcribeInstruction' as TranslationKeys)}
        </p>

        <div className="max-w-xs mx-auto text-left">
          <label
            htmlFor="transcribe-language-select"
            className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
          >
            {t('transcribeLanguageLabel' as TranslationKeys)}
          </label>
          <select
            id="transcribe-language-select"
            value={languageHint}
            onChange={(e) => setLanguageHint(e.target.value)}
            disabled={isRecording || isTranscribing}
            className="w-full p-2.5 rounded-xl bg-gray-100 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-dark"
          >
            <option value="">{t('transcribeLangAuto' as TranslationKeys)}</option>
            <option value="Arabic">{t('transcribeLangArabic' as TranslationKeys)}</option>
            <option value="Indonesian">{t('transcribeLangIndonesian' as TranslationKeys)}</option>
            <option value="English">{t('transcribeLangEnglish' as TranslationKeys)}</option>
          </select>
        </div>

        <div
          className={`w-28 h-28 mx-auto rounded-full flex items-center justify-center transition-all duration-300 ${
            isRecording
              ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/40'
              : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'
          }`}
        >
          {isTranscribing ? (
            <Loader2 size={42} className="animate-spin text-emerald-600" />
          ) : (
            <Mic size={42} className={isRecording ? 'text-white' : ''} />
          )}
        </div>

        <canvas
          ref={canvasRef}
          width="300"
          height="70"
          className="mx-auto block rounded-lg bg-gray-50 dark:bg-gray-700/60"
        />

        {isTranscribing && (
          <p className="text-sm font-semibold text-emerald-dark dark:text-emerald-light animate-pulse">
            {t('transcribingAudio' as TranslationKeys)}
          </p>
        )}

        <button
          type="button"
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isTranscribing}
          className={`px-8 py-4 rounded-2xl font-black text-base transition-all transform hover:scale-105 active:scale-95 flex items-center gap-3 mx-auto shadow-lg min-h-[44px] disabled:opacity-50 ${
            isRecording
              ? 'bg-slate-900 text-white'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
          }`}
        >
          {isTranscribing ? (
            <Loader2 size={22} className="animate-spin" />
          ) : isRecording ? (
            <>
              <StopCircle size={22} fill="currentColor" />
              <span>{t('stopAndTranscribe' as TranslationKeys)}</span>
            </>
          ) : (
            <>
              <Mic size={22} />
              <span>{t('startTranscribeRecording' as TranslationKeys)}</span>
            </>
          )}
        </button>

        {errorMessage && (
          <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-xl flex items-center justify-center gap-2 text-sm max-w-md mx-auto">
            <AlertCircle size={18} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Transcription Output Card */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold flex items-center gap-2 text-slate-900 dark:text-white">
            <FileText size={20} className="text-emerald-600 dark:text-emerald-400" />
            <span>{t('transcriptionResultTitle' as TranslationKeys)}</span>
          </h3>

          <div className="flex items-center gap-2">
            {recordedUrl && (
              <>
                <audio
                  ref={audioPlayerRef}
                  onEnded={() => setIsPlayingAudio(false)}
                  onPause={() => setIsPlayingAudio(false)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={togglePlayRecorded}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-600 min-h-[36px]"
                >
                  {isPlayingAudio ? <Pause size={14} /> : <Play size={14} />}
                  <span>{isPlayingAudio ? t('pause' as TranslationKeys) : t('play' as TranslationKeys)}</span>
                </button>
              </>
            )}

            {transcriptionText && (
              <>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 min-h-[36px]"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>
                    {copied
                      ? t('copiedText' as TranslationKeys)
                      : t('copyTranscription' as TranslationKeys)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/40 min-h-[36px]"
                >
                  <Trash2 size={14} />
                  <span>{t('clearTranscription' as TranslationKeys)}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {transcriptionText ? (
          <div
            dir={containsArabic ? 'rtl' : 'ltr'}
            className={`p-4 rounded-xl bg-gray-50 dark:bg-slate-900/60 border border-gray-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap ${
              containsArabic ? 'font-arabic text-2xl text-right leading-[2.3]' : 'text-base'
            }`}
          >
            {transcriptionText}
          </div>
        ) : (
          <p className="text-center py-8 text-slate-400 text-sm">
            {t('noTranscriptionOutput' as TranslationKeys)}
          </p>
        )}
      </div>
    </div>
  );
};

export default AudioTranscribePanel;
