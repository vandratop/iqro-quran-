import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookHeart, Play, Pause, ArrowRight, Loader2 } from 'lucide-react';
import { DOA_LIST } from '../../constants';
import { formatHonorifics } from '../../utils/honorifics';
import { generateSpeech, AudioPlaybackControls } from '../../services/geminiService';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';

const DailyDuaWidget: React.FC = () => {
  const { t } = useTranslation();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const playbackRef = useRef<AudioPlaybackControls | null>(null);

  const dailyDua = useMemo(() => {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
    const index = (dayOfYear + now.getFullYear()) % DOA_LIST.length;
    return DOA_LIST[index] || DOA_LIST[0];
  }, []);

  useEffect(() => {
    return () => {
      playbackRef.current?.stop();
    };
  }, []);

  const handleTogglePlay = async () => {
    if (isPlaying) {
      playbackRef.current?.stop();
      playbackRef.current = null;
      setIsPlaying(false);
      return;
    }

    try {
      setIsLoadingAudio(true);
      const playback = await generateSpeech(dailyDua.arabic, 'Arabic', 'Kore', true);
      const controlsObj = playback.play();
      playbackRef.current = controlsObj;
      setIsPlaying(true);
      controlsObj.controls.onended = () => {
        setIsPlaying(false);
        playbackRef.current = null;
      };
      controlsObj.controls.onpaused = () => {
        setIsPlaying(false);
      };
    } catch (err) {
      console.warn('Failed to play daily dua audio:', err);
      setIsPlaying(false);
    } finally {
      setIsLoadingAudio(false);
    }
  };

  return (
    <section
      aria-label={t('dailyDuaTitle' as TranslationKeys)}
      className="bg-white dark:bg-dark-blue-card p-6 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <BookHeart size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-emerald-dark dark:text-white leading-tight">
              {t('dailyDuaTitle' as TranslationKeys)}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t('dailyDuaSubtitle' as TranslationKeys)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleTogglePlay}
          disabled={isLoadingAudio}
          className="inline-flex items-center justify-center p-2.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-dark dark:text-emerald-light hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition min-h-[44px] min-w-[44px]"
          aria-label={
            isPlaying
              ? t('pauseDuaAudio' as TranslationKeys)
              : t('playDuaAudio' as TranslationKeys)
          }
        >
          {isLoadingAudio ? (
            <Loader2 size={18} className="animate-spin" />
          ) : isPlaying ? (
            <Pause size={18} />
          ) : (
            <Play size={18} />
          )}
        </button>
      </div>

      <div className="p-4 sm:p-5 rounded-xl bg-soft-white dark:bg-slate-800/60 border border-gray-100 dark:border-gray-700/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {dailyDua.title}
          </h3>
          {dailyDua.source && (
            <span className="text-xs font-bold bg-emerald-light/25 text-emerald-dark dark:text-emerald-light px-3 py-1 rounded-full">
              {dailyDua.source}
            </span>
          )}
        </div>

        <p
          className="font-arabic text-2xl sm:text-3xl text-right text-slate-900 dark:text-white leading-loose py-2"
          dir="rtl"
        >
          {dailyDua.arabic}
        </p>

        <p className="text-xs sm:text-sm italic text-emerald-700 dark:text-emerald-400">
          {dailyDua.latin}
        </p>

        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          "{formatHonorifics(dailyDua.translation)}"
        </p>
      </div>

      <div className="flex justify-end">
        <Link
          to="/doa"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-dark text-white text-sm font-bold hover:bg-opacity-90 transition shadow-sm min-h-[44px]"
        >
          <span>{t('learnMoreBtn' as TranslationKeys)}</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
};

export default DailyDuaWidget;
