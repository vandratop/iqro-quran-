import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookHeart, Play, Pause, ArrowRight, Volume2 } from 'lucide-react';
import { getDailyDua } from '../../utils/dailyDua';
import { formatHonorifics } from '../../utils/honorifics';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { resolveAccentLocale, speakWithWebSpeech, stopWebSpeech } from '../../utils/webSpeech';

interface DailyDuaWidgetProps {
  hideFooterLink?: boolean;
}

const DailyDuaWidget: React.FC<DailyDuaWidgetProps> = ({ hideFooterLink = false }) => {
  const { t, currentLanguage } = useTranslation();
  const [playingMode, setPlayingMode] = useState<'arabic' | 'latin' | null>(null);

  const dailyDua = useMemo(() => getDailyDua(), []);

  useEffect(() => {
    return () => {
      stopWebSpeech();
    };
  }, []);

  const handleTogglePlayArabic = async () => {
    if (playingMode === 'arabic') {
      stopWebSpeech();
      setPlayingMode(null);
      return;
    }

    await speakWithWebSpeech({
      text: dailyDua.arabic,
      isArabic: true,
      lang: 'ar-SA',
      rate: 0.88,
      onStart: () => setPlayingMode('arabic'),
      onEnd: () => setPlayingMode(null),
    });
  };

  const handleTogglePlayLatin = async () => {
    if (playingMode === 'latin') {
      stopWebSpeech();
      setPlayingMode(null);
      return;
    }

    const locale = await resolveAccentLocale({ selectedLangCode: currentLanguage });
    await speakWithWebSpeech({
      text: dailyDua.latin,
      isArabic: false,
      lang: locale,
      rate: 0.94,
      onStart: () => setPlayingMode('latin'),
      onEnd: () => setPlayingMode(null),
    });
  };

  return (
    <section
      id="daily-dua-widget"
      aria-label={t('dailyDuaTitle' as TranslationKeys)}
      className="bg-white dark:bg-dark-blue-card p-4 sm:p-6 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 space-y-4 scroll-mt-24 min-w-0 overflow-hidden"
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleTogglePlayLatin()}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition min-h-[44px] ${
              playingMode === 'latin'
                ? 'bg-gold-dark text-white animate-pulse'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
            aria-label={`${t('latin' as TranslationKeys)} ${t('audio' as TranslationKeys)}`}
          >
            <Volume2 size={16} />
            <span>{t('latin' as TranslationKeys)}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleTogglePlayArabic()}
            className="inline-flex items-center justify-center p-2.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-dark dark:text-emerald-light hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition min-h-[44px] min-w-[44px]"
            aria-label={
              playingMode === 'arabic'
                ? t('pauseDuaAudio' as TranslationKeys)
                : t('playDuaAudio' as TranslationKeys)
            }
          >
            {playingMode === 'arabic' ? <Pause size={18} /> : <Play size={18} />}
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 rounded-xl bg-soft-white dark:bg-slate-800/60 border border-gray-100 dark:border-gray-700/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {t(`doa_${dailyDua.id}_title` as TranslationKeys)}
          </h3>
          {dailyDua.source && (
            <span className="text-xs font-bold bg-emerald-light/25 text-emerald-dark dark:text-emerald-light px-3 py-1 rounded-full">
              {t(`doa_${dailyDua.id}_source` as TranslationKeys)}
            </span>
          )}
        </div>

        <p
          className="font-arabic text-xl sm:text-2xl md:text-3xl text-right text-slate-900 dark:text-white leading-loose py-2 break-words"
          dir="rtl"
        >
          {dailyDua.arabic}
        </p>

        <p className="text-xs sm:text-sm italic text-emerald-700 dark:text-emerald-400">
          {dailyDua.latin}
        </p>

        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          "{formatHonorifics(t(`doa_${dailyDua.id}_translation` as TranslationKeys))}"
        </p>
      </div>

      {!hideFooterLink && (
        <div className="flex justify-end">
          <Link
            to="/doa"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-dark text-white text-sm font-bold hover:bg-opacity-90 transition shadow-sm min-h-[44px]"
          >
            <span>{t('learnMoreBtn' as TranslationKeys)}</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </section>
  );
};

export default DailyDuaWidget;
