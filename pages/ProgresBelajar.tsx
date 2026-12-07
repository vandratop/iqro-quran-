import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, ArrowLeft } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import LearningProgressWidget from '../components/dashboard/LearningProgressWidget';
import DailyGoalWidget from '../components/dashboard/DailyGoalWidget';
import ReadingStreakTracker from '../components/dashboard/ReadingStreakTracker';

const ProgresBelajar: React.FC = () => {
  const { t, isRTL } = useTranslation();

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center shrink-0">
            <BarChart3 size={24} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-emerald-dark dark:text-white leading-tight">
              {t('progresBelajarTitle' as TranslationKeys)}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {t('learningProgressSubtitle' as TranslationKeys)}
            </p>
          </div>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-dark-blue-card border border-gray-200 dark:border-gray-700 text-xs sm:text-sm font-bold text-emerald-dark dark:text-emerald-light hover:bg-gray-50 dark:hover:bg-slate-800 transition shadow-sm min-h-[44px]"
        >
          <ArrowLeft size={16} className={isRTL ? 'rotate-180' : ''} />
          <span>{t('backToDashboard' as TranslationKeys)}</span>
        </Link>
      </div>

      <LearningProgressWidget />
      <DailyGoalWidget />
      <ReadingStreakTracker />
    </div>
  );
};

export default ProgresBelajar;
