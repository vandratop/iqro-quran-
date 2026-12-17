import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookHeart, X, ArrowRight, Play, Pause, Volume2 } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { getDailyDua } from '../../utils/dailyDua';
import { formatHonorifics } from '../../utils/honorifics';
import { getLocalDateKey } from '../../hooks/useReadingProgress';
import { triggerHaptic } from '../../utils/haptics';
import { resolveAccentLocale, speakWithWebSpeech, stopWebSpeech } from '../../utils/webSpeech';

const DISMISS_PREFIX = 'iqro_daily_dua_toast_dismissed_';

const DailyDuaToast: React.FC = () => {
  const { t, isRTL, currentLanguage } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const dailyDua = useMemo(() => getDailyDua(), []);
  const todayDismissKey = useMemo(() => `${DISMISS_PREFIX}${getLocalDateKey()}`, []);

  const [isVisible, setIsVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [playingMode, setPlayingMode] = useState<'arabic' | 'latin' | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(todayDismissKey) === 'true') {
        return;
      }
    } catch {
      // Ignore storage read errors
    }

    const showTimer = window.setTimeout(() => {
      setIsVisible(true);
    }, 450);

    return () => window.clearTimeout(showTimer);
  }, [todayDismissKey]);

  useEffect(() => {
    return () => {
      stopWebSpeech();
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopWebSpeech();
        setPlayingMode(null);
        setIsModalOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isModalOpen]);

  const dismissChip = () => {
    stopWebSpeech();
    setPlayingMode(null);
    setIsVisible(false);
    setIsModalOpen(false);
    try {
      sessionStorage.setItem(todayDismissKey, 'true');
    } catch {
      // Ignore storage errors
    }
  };

  const handleOpenModal = () => {
    triggerHaptic('tap');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    stopWebSpeech();
    setPlayingMode(null);
    setIsModalOpen(false);
  };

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
    <>
      <AnimatePresence>
        {isVisible && !isModalOpen && (
          <motion.div
            role="region"
            aria-label={t('dailyDuaToastLabel' as TranslationKeys)}
            style={{ zoom: 1 }}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.96 }
            }
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed bottom-5 z-40 flex items-center gap-1 rounded-full bg-emerald-dark text-white shadow-xl border border-emerald-light/40 p-1.5 ${
              isRTL ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
            }`}
          >
            <button
              type="button"
              onClick={handleOpenModal}
              className="inline-flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-full hover:bg-white/10 transition text-start"
            >
              <span className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
                <BookHeart size={17} />
              </span>
              <span className="flex flex-col leading-tight pr-1">
                <span className="text-xs font-extrabold whitespace-nowrap">
                  {t('dailyDuaToastLabel' as TranslationKeys)}
                </span>
                <span className="text-[11px] text-emerald-100 whitespace-nowrap max-w-[170px] truncate">
                  {t(`doa_${dailyDua.id}_title` as TranslationKeys)}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={dismissChip}
              aria-label={t('close' as TranslationKeys)}
              className="p-2 rounded-full text-emerald-100 hover:text-white hover:bg-white/15 transition shrink-0"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isModalOpen && (
          <div
            style={{ zoom: 1 }}
            dir={isRTL ? 'rtl' : 'ltr'}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t('dailyDuaToastLabel' as TranslationKeys)}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            />

            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-full max-w-lg max-h-[88dvh] overflow-y-auto bg-soft-white dark:bg-dark-blue-card rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <BookHeart size={22} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-dark dark:text-emerald-light">
                      {t('dailyDuaToastLabel' as TranslationKeys)}
                    </p>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                      {t(`doa_${dailyDua.id}_title` as TranslationKeys)}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  aria-label={t('close' as TranslationKeys)}
                  className="p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 space-y-3">
                {dailyDua.source && (
                  <div className="flex justify-end">
                    <span className="text-xs font-bold bg-emerald-light/25 text-emerald-dark dark:text-emerald-light px-3 py-1 rounded-full">
                      {t(`doa_${dailyDua.id}_source` as TranslationKeys)}
                    </span>
                  </div>
                )}

                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-2xl sm:text-3xl text-right text-slate-900 dark:text-white leading-[2.45] py-2 break-words"
                >
                  {dailyDua.arabic}
                </p>

                <p className="text-sm italic text-emerald-700 dark:text-emerald-300 leading-relaxed">
                  {dailyDua.latin}
                </p>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  "{formatHonorifics(t(`doa_${dailyDua.id}_translation` as TranslationKeys))}"
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleTogglePlayArabic()}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition min-h-[42px] ${
                      playingMode === 'arabic'
                        ? 'bg-emerald-dark text-white'
                        : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-dark dark:text-emerald-light hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                    }`}
                  >
                    {playingMode === 'arabic' ? <Pause size={15} /> : <Play size={15} />}
                    <span>{t('audio' as TranslationKeys)}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleTogglePlayLatin()}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition min-h-[42px] ${
                      playingMode === 'latin'
                        ? 'bg-gold-dark text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Volume2 size={15} />
                    <span>{t('latin' as TranslationKeys)}</span>
                  </button>
                </div>

                <Link
                  to="/doa"
                  onClick={handleCloseModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-dark text-white text-xs sm:text-sm font-bold hover:bg-opacity-90 transition min-h-[42px]"
                >
                  <span>{t('allDuasLink' as TranslationKeys)}</span>
                  <ArrowRight size={15} className={isRTL ? 'rotate-180' : ''} />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default DailyDuaToast;
