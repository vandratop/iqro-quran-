import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { fetchAllSurahs } from '../services/quranService';
import { LoadingSpinner } from '../components/ui/Feedback';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { HeartHandshake, Heart, ClipboardCheck, ArrowRight, BookOpen, Award, BarChart3 } from 'lucide-react';
import AskIqdSvgIcon from '../components/ui/AskIqdIcon';
import { useLastLearning } from '../hooks/useLastLearning';
import { triggerHaptic } from '../utils/haptics';
import ReflectionOfTheDay from '../components/dashboard/ReflectionOfTheDay';
import DailyDuaToast from '../components/dashboard/DailyDuaToast';
import SyncStatusWidget from '../components/dashboard/SyncStatusWidget';

const BISMILLAH_ARABIC = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const COLORS = ['#036666', '#D4AF37']; // Emerald and Gold

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const { t, isRTL } = useTranslation();

  useEffect(() => {
    const getStats = async () => {
      try {
        setLoading(true);
        const surahs = await fetchAllSurahs();
        const makkiyah = surahs.filter(s => s.revelationType === 'Meccan').length;
        const madaniyah = surahs.filter(s => s.revelationType === 'Medinan').length;
        setStats([
          { name: t('makkiyah' as TranslationKeys), value: makkiyah },
          { name: t('madaniyah' as TranslationKeys), value: madaniyah },
        ]);
      } catch (error) {
        console.error("Failed to fetch surah stats", error);
      } finally {
        setLoading(false);
      }
    };
    getStats();
  }, [t]);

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

      {/* 1. Refleksi Hari Ini (directly under Bismillah / top bar header) */}
      <ReflectionOfTheDay />

      {/* 2. Statistik Al-Qur'an (directly under Refleksi Hari Ini) */}
      <div className="bg-white dark:bg-dark-blue-card p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 min-w-0">
        <h2 className="text-lg sm:text-xl font-bold mb-4 text-emerald-dark dark:text-white">{t('quranStats' as TranslationKeys)}</h2>
        {loading ? (
          <div className="h-56 sm:h-64 flex items-center justify-center"><LoadingSpinner /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center min-w-0">
            <div className="h-56 sm:h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {stats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip wrapperStyle={{ zIndex: 10 }}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center md:text-start">
              <h3 className="text-lg font-semibold">{t('surahType' as TranslationKeys)}</h3>
              <p className="text-gray-600 dark:text-gray-300">{t('totalSurahs' as TranslationKeys)} 114 {t('surahSuffix' as TranslationKeys)}</p>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#036666]"></div>
                  <span>{t('makkiyah' as TranslationKeys)}: {stats.find(s => s.name === t('makkiyah' as TranslationKeys))?.value} {t('surahSuffix' as TranslationKeys)}</span>
                </div>
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#D4AF37]"></div>
                  <span>{t('madaniyah' as TranslationKeys)}: {stats.find(s => s.name === t('madaniyah' as TranslationKeys))?.value} {t('surahSuffix' as TranslationKeys)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Primary Hero Action: Lanjutkan Belajar Terakhir + Akses Cepat Setoran & Analisis Suara */}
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

      {/* 4. Monitor Learning Progress Box Button (replaces Progres Belajar cards on Dashboard) */}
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

      {/* 6. Status Sinkronisasi Offline (directly above Donation Banner) */}
      <SyncStatusWidget />

      {/* 8. Bottom Donation Banner for IQRO Quran App Development */}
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

      {/* 9. Bottom Review Form Banner (directly above bottom nav / footer) */}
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

      <DailyDuaToast />
    </div>
  );
};

export default Dashboard;
