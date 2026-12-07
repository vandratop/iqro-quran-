import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookHeart, X, ArrowRight } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { getDailyDua } from '../../utils/dailyDua';
import { getLocalDateKey } from '../../hooks/useReadingProgress';
import { triggerHaptic } from '../../utils/haptics';

const DISMISS_PREFIX = 'iqro_daily_dua_toast_dismissed_';

const DailyDuaToast: React.FC = () => {
  const { t, isRTL } = useTranslation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const dailyDua = useMemo(() => getDailyDua(), []);
  const todayDismissKey = useMemo(() => `${DISMISS_PREFIX}${getLocalDateKey()}`, []);

  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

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
    if (!isVisible || isPaused) return;
    const autoDismissTimer = window.setTimeout(() => {
      setIsVisible(false);
    }, 18000);
    return () => window.clearTimeout(autoDismissTimer);
  }, [isVisible, isPaused]);

  const dismissToast = (persistSession: boolean = true) => {
    setIsVisible(false);
    if (persistSession) {
      try {
        sessionStorage.setItem(todayDismissKey, 'true');
      } catch {
        // Ignore storage errors
      }
    }
  };

  const handleOpenDailyDua = () => {
    triggerHaptic('tap');
    dismissToast(true);
    const widgetEl = document.getElementById('daily-dua-widget');
    if (widgetEl) {
      widgetEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    } else {
      navigate('/doa');
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          role="status"
          aria-live="polite"
          aria-label={t('dailyDuaToastLabel' as TranslationKeys)}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, x: isRTL ? -28 : 28, y: 12 }
          }
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, x: isRTL ? -28 : 28, y: 8 }
          }
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className={`fixed bottom-5 z-40 w-[calc(100vw-2rem)] max-w-sm ${
            isRTL ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
          }`}
        >
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <BookHeart size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-emerald-dark dark:text-emerald-light truncate">
                    {t('dailyDuaToastLabel' as TranslationKeys)}
                  </p>
                  {dailyDua.source && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {t(`doa_${dailyDua.id}_source` as TranslationKeys)}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => dismissToast(true)}
                aria-label={t('close' as TranslationKeys)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                {t(`doa_${dailyDua.id}_title` as TranslationKeys)}
              </p>
              <p
                dir="rtl"
                className="font-arabic text-base text-right text-emerald-dark dark:text-emerald-300 line-clamp-1 leading-relaxed"
              >
                {dailyDua.arabic}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleOpenDailyDua}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-dark text-white text-xs font-bold hover:bg-opacity-90 transition min-h-[38px] whitespace-nowrap"
              >
                <span>{t('openDailyDuaBtn' as TranslationKeys)}</span>
                <ArrowRight size={14} className={isRTL ? 'rotate-180' : ''} />
              </button>

              <Link
                to="/doa"
                onClick={() => dismissToast(true)}
                className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-dark dark:hover:text-emerald-light hover:underline px-2 py-2 min-h-[38px] inline-flex items-center whitespace-nowrap"
              >
                {t('allDuasLink' as TranslationKeys)}
              </Link>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default DailyDuaToast;
