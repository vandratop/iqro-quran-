import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Sparkles, Video, MessageSquare, CalendarClock, ArrowLeft } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';

const GuruNgaji: React.FC = () => {
  const { t, isRTL } = useTranslation();

  const features = [
    {
      icon: Video,
      text: t('guruNgajiFeature1' as TranslationKeys),
    },
    {
      icon: MessageSquare,
      text: t('guruNgajiFeature2' as TranslationKeys),
    },
    {
      icon: CalendarClock,
      text: t('guruNgajiFeature3' as TranslationKeys),
    },
  ];

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-3xl mx-auto py-6 sm:py-10 pb-20">
      <div className="bg-white dark:bg-dark-blue-card rounded-3xl shadow-md border border-emerald-100 dark:border-slate-700 overflow-hidden">
        <div className="bg-gradient-to-br from-emerald-dark to-emerald-light p-6 sm:p-10 text-white text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-amber-200 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles size={14} />
            <span>{t('guruNgajiComingSoonBadge' as TranslationKeys)}</span>
          </div>

          <div className="mx-auto w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center shadow-inner">
            <GraduationCap size={36} className="text-white" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t('guruNgajiTitle' as TranslationKeys)}
          </h1>

          <p className="text-sm sm:text-base text-emerald-50/95 max-w-xl mx-auto leading-relaxed">
            {t('guruNgajiSubtitle' as TranslationKeys)}
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid gap-3.5">
            {features.map((feat, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3.5 p-4 rounded-2xl bg-soft-white dark:bg-slate-800/70 border border-gray-100 dark:border-gray-700"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center shrink-0">
                  <feat.icon size={20} />
                </div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200 leading-relaxed pt-1">
                  {feat.text}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-sm font-bold shadow-sm transition min-h-[44px]"
            >
              <ArrowLeft size={16} className={isRTL ? 'rotate-180' : ''} />
              <span>{t('backToDashboard' as TranslationKeys)}</span>
            </Link>
            <Link
              to="/iqro"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-50 dark:bg-slate-800 text-emerald-dark dark:text-emerald-light border border-emerald-200 dark:border-slate-700 text-sm font-bold hover:bg-emerald-100 dark:hover:bg-slate-700 transition min-h-[44px]"
            >
              <span>{t('learnIqro' as TranslationKeys)}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuruNgaji;
