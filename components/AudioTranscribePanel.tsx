import React, { useState, useRef, useEffect } from 'react';
import { Mic, StopCircle, Loader2, Copy, Check, Trash2, FileText, AlertCircle, Play, Pause } from 'lucide-react';
import { transcribeAudioWithStatus } from '../services/geminiService';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import AudioWaveform from './AudioWaveform';
import { safePlayMedia } from '../utils/mediaPlayback';
import RecordingTipsButton from './ui/RecordingTipsButton';

const HINT_TO_RECOGNITION_LANG: Record<string, string> = {
  Arabic: 'ar-SA',
  Indonesian: 'id-ID',
  English: 'en-US',
};

const AudioTranscribePanel: React.FC = () => {
  const { t, currentLanguage } = useTranslation();
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [languageHint, setLanguageHint] = useState<string>('');
  const [transcriptionText, setTranscriptionText] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeMicStream, setActiveMicStream] = useState<MediaStream | null>(null);
  const [audioPlayerEl, setAudioPlayerEl] = useState<HTMLAudioElement | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const speechRecognitionRef = useRef<any>(null);
  const localTranscriptRef = useRef<string>('');

  useEffect(() => {
    return () => {
      setActiveMicStream(null);
      try {
        speechRecognitionRef.current?.stop();
      } catch {}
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

  const startLocalSpeechRecognition = () => {
    localTranscriptRef.current = '';
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition ||
      (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).webkitSpeechRecognition;
    if (!SpeechRec) return;

    try {
      const recognition = new SpeechRec();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang =
        (languageHint && HINT_TO_RECOGNITION_LANG[languageHint]) ||
        (currentLanguage === 'ar' ? 'ar-SA' : currentLanguage === 'id' ? 'id-ID' : navigator.language || 'id-ID');

      let finalText = '';
      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i]?.[0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalText += `${transcript} `;
          } else {
            interim += transcript;
          }
        }
        localTranscriptRef.current = `${finalText}${interim}`.trim();
      };
      recognition.onerror = () => {
        // Silently ignore browser speech recognition permission/network quirks
      };
      recognition.start();
      speechRecognitionRef.current = recognition;
    } catch {
      speechRecognitionRef.current = null;
    }
  };

  const stopLocalSpeechRecognition = () => {
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch {}
      speechRecognitionRef.current = null;
    }
  };

  const startRecording = async () => {
    setErrorMessage(null);
    setInfoNotice(null);
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    setRecordedBlob(null);
    setIsPlayingAudio(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setActiveMicStream(stream);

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
        stopLocalSpeechRecognition();
        setActiveMicStream(null);
        stream.getTracks().forEach((track) => track.stop());
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setRecordedBlob(blob);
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

          const result = await transcribeAudioWithStatus(base64Audio, mimeType, languageHint || undefined);
          if (!result.unavailable) {
            setTranscriptionText(result.transcription);
          } else {
            // Brief wait so SpeechRecognition flushes any trailing final utterance
            await new Promise((r) => setTimeout(r, 250));
            const localText = localTranscriptRef.current.trim();
            if (localText) {
              setTranscriptionText(localText);
              setInfoNotice(t('usingLocalRecorder' as TranslationKeys));
            } else {
              setInfoNotice(t('automaticallyUsingLocalRecorder' as TranslationKeys));
            }
          }
        } catch (err: any) {
          console.warn('Audio transcription fallback triggered:', err?.message || err);
          const localText = localTranscriptRef.current.trim();
          if (localText) {
            setTranscriptionText(localText);
          } else {
            setErrorMessage(err?.message || t('transcriptionErrorMsg' as TranslationKeys));
          }
        } finally {
          setIsTranscribing(false);
        }
      };

      startLocalSpeechRecognition();
      recorder.start();
      setIsRecording(true);
    } catch (err: any) {
      console.warn('Microphone access error:', err?.message || err);
      setErrorMessage(t('failedToAccessMic' as TranslationKeys));
      setIsRecording(false);
      setActiveMicStream(null);
    }
  };

  const stopRecording = () => {
    stopLocalSpeechRecognition();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setActiveMicStream(null);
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
    setInfoNotice(null);
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    setRecordedBlob(null);
    setIsPlayingAudio(false);
  };

  const togglePlayRecorded = () => {
    if (!audioPlayerRef.current || !recordedUrl) return;
    if (isPlayingAudio) {
      audioPlayerRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      if (audioPlayerRef.current.src !== recordedUrl) {
        audioPlayerRef.current.src = recordedUrl;
      }
      setIsPlayingAudio(true);
      void safePlayMedia(audioPlayerRef.current, (err) => {
        console.error(err);
        setIsPlayingAudio(false);
      });
    }
  };

  const containsArabic = /[\u0600-\u06FF]/.test(transcriptionText);

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 shadow-xl border border-slate-100 dark:border-slate-700 text-center space-y-5 sm:space-y-6 min-w-0 overflow-hidden">
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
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

        <div className="flex flex-col items-center gap-3">
          <div
            className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center transition-colors ${
              isRecording
                ? 'bg-red-600 shadow-lg shadow-red-600/35'
                : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'
            }`}
          >
            {isTranscribing ? (
              <Loader2 className="w-9 h-9 sm:w-10 sm:h-10 animate-spin text-emerald-600" />
            ) : (
              <Mic className={`w-9 h-9 sm:w-10 sm:h-10 ${isRecording ? 'text-white' : ''}`} />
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
          className="max-w-lg mx-auto text-left"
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
          className={`px-5 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-black text-sm sm:text-base max-w-full transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 mx-auto shadow-lg min-h-[44px] disabled:opacity-50 ${
            isRecording
              ? 'bg-slate-900 text-white'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
          }`}
        >
          {isTranscribing ? (
            <Loader2 size={22} className="animate-spin shrink-0" />
          ) : isRecording ? (
            <>
              <StopCircle size={22} fill="currentColor" className="shrink-0" />
              <span>{t('stopAndTranscribe' as TranslationKeys)}</span>
            </>
          ) : (
            <>
              <Mic size={22} className="shrink-0" />
              <span>{t('startTranscribeRecording' as TranslationKeys)}</span>
            </>
          )}
        </button>

        {infoNotice && (
          <div className="p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm max-w-md mx-auto">
            <AlertCircle size={18} className="shrink-0" />
            <span className="break-words min-w-0">{infoNotice}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm max-w-md mx-auto">
            <AlertCircle size={18} className="shrink-0" />
            <span className="break-words min-w-0">{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Transcription Output Card */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-100 dark:border-slate-700 space-y-4 min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold flex items-center gap-2 text-slate-900 dark:text-white min-w-0">
            <FileText size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="break-words">{t('transcriptionResultTitle' as TranslationKeys)}</span>
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            {recordedUrl && (
              <>
                <audio
                  ref={(el) => {
                    audioPlayerRef.current = el;
                    setAudioPlayerEl(el);
                  }}
                  src={recordedUrl}
                  onPlay={() => setIsPlayingAudio(true)}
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

        {recordedUrl && recordedBlob && (
          <AudioWaveform
            mode="blob"
            audioBlob={recordedBlob}
            mediaElement={audioPlayerEl}
            height={58}
            label={t('waveformPlayback' as TranslationKeys)}
            hint={t('waveformClickToSeek' as TranslationKeys)}
          />
        )}

        {transcriptionText ? (
          <div
            dir={containsArabic ? 'rtl' : 'ltr'}
            className={`p-4 rounded-xl bg-gray-50 dark:bg-slate-900/60 border border-gray-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap break-words ${
              containsArabic ? 'font-arabic text-xl sm:text-2xl text-right leading-[2.3]' : 'text-sm sm:text-base'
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
