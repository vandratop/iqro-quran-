import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import {
  HeartHandshake,
  Heart,
  ClipboardCheck,
  ArrowRight,
  BookOpen,
  Award,
  BarChart3,
  GraduationCap,
  Mic,
  AudioLines,
  Box,
  BookHeart,
  ScrollText,
} from 'lucide-react';
import AskIqdSvgIcon from '../components/ui/AskIqdIcon';
import { useLastLearning } from '../hooks/useLastLearning';
import { triggerHaptic } from '../utils/haptics';
import ReflectionOfTheDay from '../components/dashboard/ReflectionOfTheDay';
import DailyDuaToast from '../components/dashboard/DailyDuaToast';
import SyncStatusWidget from '../components/dashboard/SyncStatusWidget';

const Makhraj3DPreviewCard = lazy(() => import('../components/dashboard/Makhraj3DPreviewCard'));

interface MakhrajPreviewBoundaryProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
}

interface MakhrajPreviewBoundaryState {
  hasError: boolean;
}

class MakhrajPreviewErrorBoundary extends React.Component<
  MakhrajPreviewBoundaryProps,
  MakhrajPreviewBoundaryState
> {
  declare props: Readonly<MakhrajPreviewBoundaryProps>;
  state: MakhrajPreviewBoundaryState = { hasError: false };

  static getDerivedStateFromError(): MakhrajPreviewBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const BISMILLAH_ARABIC = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

const Dashboard: React.FC = () => {
  const { t, isRTL } = useTranslation();
  const lastLearning = useLastLearning();

  const heroTarget = (() => {
    if (lastLearning.type === 'surah') {
      return {
        to: `/surah/${lastLearning.surahNumber}`,
        contextTitle: `${lastLearning.surahName} · ${t('ayah' as TranslationKeys)} ${lastLearning.ayahNumber}`,
        contextLabel: t('lastLearningSurahLabel' as TranslationKeys),
        arabicSub: lastLearning.arabicName,
      };
    }
    if (lastLearning.type === 'juz') {
      return {
        to: `/juz/${lastLearning.juzNumber}`,
        contextTitle: `${t('juz' as TranslationKeys)} ${lastLearning.juzNumber} · ${t('ayah' as TranslationKeys)} ${lastLearning.ayahNumber}`,
        contextLabel: t('lastLearningJuzLabel' as TranslationKeys),
        arabicSub: undefined,
      };
    }
    return {
      to: `/iqro/${lastLearning.level}`,
      contextTitle: `Iqro ${lastLearning.level} · ${t('pageShortLabel' as TranslationKeys)} ${lastLearning.pageIndex + 1}`,
      contextLabel: t('lastLearningIqroLabel' as TranslationKeys),
      arabicSub: undefined,
    };
  })();

  const mainMenuItems = [
    {
      to: '/iqro',
      icon: BookOpen,
      label: t('dashboardMenuIqroLabel' as TranslationKeys),
      desc: t('dashboardMenuIqroDesc' as TranslationKeys),
    },
    {
      to: '/guru-ngaji',
      icon: GraduationCap,
      label: t('dashboardMenuKelasLabel' as TranslationKeys),
      desc: t('dashboardMenuKelasDesc' as TranslationKeys),
    },
    {
      to: '/mushaf',
      icon: BookOpen,
      label: t('dashboardMenuMushafLabel' as TranslationKeys),
      desc: t('dashboardMenuMushafDesc' as TranslationKeys),
    },
    {
      to: '/setoran-berhadiah',
      icon: Mic,
      label: t('dashboardMenuSetoranLabel' as TranslationKeys),
      desc: t('dashboardMenuSetoranDesc' as TranslationKeys),
    },
    {
      to: '/murotal',
      icon: AudioLines,
      label: t('dashboardMenuMurotalLabel' as TranslationKeys),
      desc: t('dashboardMenuMurotalDesc' as TranslationKeys),
    },
    {
      to: '/iqro/makhraj-3d',
      icon: Box,
      label: t('dashboardMenuMakhraj3dLabel' as TranslationKeys),
      desc: t('dashboardMenuMakhraj3dDesc' as TranslationKeys),
    },
    {
      to: '/doa',
      icon: BookHeart,
      label: t('dashboardMenuDoaLabel' as TranslationKeys),
      desc: t('dashboardMenuDoaDesc' as TranslationKeys),
    },
    {
      to: '/tafsir',
      icon: ScrollText,
      label: t('dashboardMenuTafsirLabel' as TranslationKeys),
      desc: t('dashboardMenuTafsirDesc' as TranslationKeys),
    },
  ];

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-6 sm:space-y-8 w-full min-w-0 max-w-6xl mx-auto">
      {/* Bismillah Header */}
      <div className="text-center px-2">
        <p
          dir="rtl"
          lang="ar"
          className="font-arabic text-2xl sm:text-3xl md:text-4xl text-emerald-dark dark:text-emerald-light leading-[2.45] break-words"
        >
          {BISMILLAH_ARABIC}
        </p>
      </div>

      {/* 1. Primary Hero Action: Lanjutkan Progres - Belajar Iqro + Akses Cepat */}
      <section
        aria-label={t('continueLastLearningBtn' as TranslationKeys)}
        className="rounded-2xl bg-[#036666] dark:bg-[#024d4d] text-white p-5 sm:p-7 shadow-md border border-[#0d9488] min-w-0"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              {t('continueLastLearningBadge' as TranslationKeys)} · {heroTarget.contextLabel}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-white leading-tight">
                {heroTarget.contextTitle}
              </h2>
              {heroTarget.arabicSub && (
                <span
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-xl sm:text-2xl text-emerald-light leading-[2]"
                >
                  {heroTarget.arabicSub}
                </span>
              )}
            </div>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Link
              to={heroTarget.to}
              onClick={() => triggerHaptic('tap')}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm sm:text-base shadow-sm transition-colors min-h-[48px]"
            >
              <BookOpen className="w-5 h-5 shrink-0" />
              <span>{t('continueLastLearningBtn' as TranslationKeys)}</span>
              <ArrowRight className={`w-5 h-5 shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#0d9488] grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            to="/setoran-berhadiah"
            onClick={() => triggerHaptic('tap')}
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#024d4d] dark:bg-[#013b3b] hover:bg-[#013b3b] border border-[#0d9488] transition-colors min-h-[48px]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Award className="w-5 h-5 text-amber-300 shrink-0" />
              <span className="font-bold text-sm text-white truncate">
                {t('quickAccessSetoran' as TranslationKeys)}
              </span>
            </div>
            <ArrowRight className={`w-4 h-4 text-emerald-light shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
          </Link>
          <Link
            to="/ai-lab"
            onClick={() => triggerHaptic('tap')}
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#024d4d] dark:bg-[#013b3b] hover:bg-[#013b3b] border border-[#0d9488] transition-colors min-h-[48px]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <AskIqdSvgIcon className="w-5 h-5 shrink-0" />
              <span className="font-bold text-sm text-white truncate">
                {t('askIqdNav' as TranslationKeys)} — {t('aiLabNav' as TranslationKeys)}
              </span>
            </div>
            <ArrowRight className={`w-4 h-4 text-emerald-light shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
          </Link>
        </div>
      </section>

      {/* 1b. Animated 16:9 Visual 3D Makhraj Preview Box */}
      {(() => {
        const previewFallback = (
          <Link
            to="/iqro/makhraj-3d"
            onClick={() => triggerHaptic('tap')}
            className="group block w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700/80 hover:border-emerald-500 bg-[#0b1117] shadow-md transition-all min-w-0"
          >
            <div className="aspect-video w-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6 text-center">
              <Box className="w-10 h-10 text-emerald-400" />
              <span className="text-sm font-extrabold text-white">
                {t('makhrajModTitle' as TranslationKeys)}
              </span>
            </div>
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 bg-white dark:bg-[#1a2232] flex items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-700/80">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Box className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug truncate">
                    {t('makhrajModTitle' as TranslationKeys)}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug truncate">
                    {t('dashboardMenuMakhraj3dDesc' as TranslationKeys)}
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold shrink-0">
                <span>{t('dashboardMenuMakhraj3dLabel' as TranslationKeys)}</span>
                <ArrowRight className={`w-4 h-4 shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
              </div>
            </div>
          </Link>
        );
        return (
          <MakhrajPreviewErrorBoundary fallback={previewFallback}>
            <Suspense fallback={previewFallback}>
              <Makhraj3DPreviewCard />
            </Suspense>
          </MakhrajPreviewErrorBoundary>
        );
      })()}

      {/* 2. Main Learning Menu (8 feature boxes positioned directly above Refleksi Hari Ini) */}
      <section aria-labelledby="dashboard-main-menu-heading" className="space-y-3 sm:space-y-4 min-w-0">
        <h2
          id="dashboard-main-menu-heading"
          className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight"
        >
          {t('mainLearningMenuHeading' as TranslationKeys)}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {mainMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => triggerHaptic('tap')}
                className="group rounded-2xl bg-white dark:bg-[#1a2232] border border-slate-200 dark:border-slate-700/80 hover:border-emerald-500 dark:hover:border-emerald-400 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all flex flex-col items-start gap-2.5 text-start min-h-[118px]"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 w-full space-y-1">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug break-words">
                    {item.label}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug break-words">
                    {item.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Refleksi Hari Ini */}
      <ReflectionOfTheDay />

      {/* 3. Monitor Learning Progress Box Button */}
      <Link
        to="/progres-belajar"
        onClick={() => triggerHaptic('tap')}
        className="group block w-full bg-white dark:bg-dark-blue-card hover:border-emerald-dark dark:hover:border-emerald-light border-2 border-slate-200 dark:border-slate-700 rounded-2xl p-5 sm:p-6 shadow-sm transition-colors min-w-0"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-slate-800 text-emerald-dark dark:text-emerald-light flex items-center justify-center shrink-0">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-emerald-dark dark:text-white group-hover:underline leading-snug">
                {t('monitorProgressHereBtn' as TranslationKeys)}
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed">
                {t('monitorProgressHereDesc' as TranslationKeys)}
              </p>
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-dark text-white flex items-center justify-center shrink-0 shadow-sm">
            <ArrowRight className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} />
          </div>
        </div>
      </Link>

      {/* 4. Status Sinkronisasi Offline */}
      <SyncStatusWidget />

      {/* 5. Bottom Donation Banner */}
      <section
        aria-label={t('dashboardDonationBannerTitle' as TranslationKeys)}
        className="rounded-2xl bg-[#4f1d7a] text-white p-5 sm:p-6 shadow-md border border-[#6b21a8] min-w-0"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <HeartHandshake className="w-4 h-4 shrink-0" />
              <span>{t('dashboardDonationBannerBadge' as TranslationKeys)}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold leading-snug">
              {t('dashboardDonationBannerTitle' as TranslationKeys)}
            </h2>
            <p className="text-xs sm:text-sm text-purple-100 leading-relaxed max-w-2xl">
              {t('dashboardDonationBannerDesc' as TranslationKeys)}
            </p>
          </div>
          <div className="shrink-0">
            <Link
              to="/donation?tab=socialbuzz"
              onClick={() => triggerHaptic('tap')}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#3b125c] font-bold text-sm shadow-sm transition-colors min-h-[44px]"
            >
              <Heart className="w-4 h-4 shrink-0" />
              <span>{t('dashboardDonationBannerCta' as TranslationKeys)}</span>
              <ArrowRight className={`w-4 h-4 shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Bottom Review Form Banner */}
      <section
        aria-label={t('dashboardReviewBannerTitle' as TranslationKeys)}
        className="rounded-2xl bg-white dark:bg-dark-blue-card p-5 sm:p-6 shadow-md border-2 border-emerald-dark/25 dark:border-emerald-light/30 min-w-0"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-dark dark:text-emerald-light flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
              {t('dashboardReviewBannerTitle' as TranslationKeys)}
            </h2>
          </div>
          <div className="shrink-0">
            <Link
              to="/review"
              onClick={() => triggerHaptic('tap')}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-dark hover:opacity-95 text-white font-bold text-sm shadow-sm transition min-h-[44px]"
            >
              <span>{t('dashboardReviewBannerCta' as TranslationKeys)}</span>
              <ArrowRight className={`w-4 h-4 shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Permanent Public Legal & Support Footer (required without login) */}
      <footer
        aria-label="Legal and support"
        className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-dark-blue-card px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300"
      >
        <div className="font-semibold text-slate-700 dark:text-slate-200 text-center sm:text-start">
          © 2026 IQRO Quran Digital ·{' '}
          <a
            href="mailto:taufikteer@gmail.com"
            className="text-emerald-700 dark:text-emerald-400 hover:underline font-bold"
          >
            taufikteer@gmail.com
          </a>
        </div>
        <nav aria-label="Legal links" className="flex flex-wrap items-center justify-center gap-4">
          <a
            href="https://iqroalquran.vercel.app/privacy.html"
            className="text-emerald-700 dark:text-emerald-400 hover:underline font-bold"
          >
            {t('privacyPolicy' as TranslationKeys) || 'Privacy Policy'}
          </a>
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
          <a
            href="https://iqroalquran.vercel.app/terms.html"
            className="text-emerald-700 dark:text-emerald-400 hover:underline font-bold"
          >
            {t('termsOfService' as TranslationKeys) || 'Terms of Service'}
          </a>
        </nav>
      </footer>

      <DailyDuaToast />
    </div>
  );
};

export default Dashboard;
