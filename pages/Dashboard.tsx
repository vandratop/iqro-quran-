import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { fetchAllSurahs } from '../services/quranService';
import { LoadingSpinner } from '../components/ui/Feedback';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { HeartHandshake, Coins, ArrowRight, BookOpen, Mic, Award } from 'lucide-react';
import { useLastLearning } from '../hooks/useLastLearning';
import SystemStatusStrip from '../components/ui/SystemStatusStrip';
import { triggerHaptic } from '../utils/haptics';
import PopupDisplay from '../components/ui/PopupDisplay';
import ReflectionOfTheDay from '../components/dashboard/ReflectionOfTheDay';
import LearningProgressWidget from '../components/dashboard/LearningProgressWidget';
import DailyQuranQuiz from '../components/dashboard/DailyQuranQuiz';
import ReadingStreakTracker from '../components/dashboard/ReadingStreakTracker';
import DailyGoalWidget from '../components/dashboard/DailyGoalWidget';
import DailyDuaToast from '../components/dashboard/DailyDuaToast';
import SyncStatusWidget from '../components/dashboard/SyncStatusWidget';

const BISMILLAH_ARABIC = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const COLORS = ['#036666', '#D4AF37']; // Emerald and Gold

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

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
    <div className="space-y-6 sm:space-y-8 w-full min-w-0 max-w-6xl mx-auto">
      <div className="text-center px-2 space-y-1">
        <p
          dir="rtl"
          lang="ar"
          className="font-arabic text-2xl sm:text-3xl md:text-4xl text-emerald-dark dark:text-emerald-light leading-[2.45] break-words"
        >
          {BISMILLAH_ARABIC}
        </p>
        <p className="text-xs sm:text-sm font-medium text-emerald-dark/80 dark:text-emerald-light/85">
          {t('appSlogan' as TranslationKeys)}
        </p>
      </div>

      {/* 1. Primary Hero Action: Lanjutkan Belajar Terakhir + Akses Cepat Setoran & Analisis Suara */}
      <section
        aria-label={t('continueLastLearningBtn' as TranslationKeys)}
        className="rounded-2xl bg-gradient-to-br from-emerald-dark via-[#045252] to-slate-900 text-white p-5 sm:p-7 shadow-xl border border-emerald-400/25 overflow-hidden min-w-0"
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
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm sm:text-base shadow-lg transition min-h-[48px]"
            >
              <BookOpen className="w-5 h-5 shrink-0" />
              <span>{t('continueLastLearningBtn' as TranslationKeys)}</span>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </Link>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            to="/setoran-berhadiah"
            onClick={() => triggerHaptic('tap')}
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition min-h-[48px]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Award className="w-5 h-5 text-amber-300 shrink-0" />
              <span className="font-bold text-sm text-white truncate">
                {t('quickAccessSetoran' as TranslationKeys)}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-light shrink-0" />
          </Link>
          <Link
            to="/rekam"
            onClick={() => triggerHaptic('tap')}
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition min-h-[48px]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Mic className="w-5 h-5 text-emerald-light shrink-0" />
              <span className="font-bold text-sm text-white truncate">
                {t('quickAccessRecord' as TranslationKeys)}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-light shrink-0" />
          </Link>
        </div>
      </section>

      {/* 2. Audio, Microphone & AI Quota Status Indicators */}
      <SystemStatusStrip />

      {/* 3. Refleksi Hari Ini (Top Green Box replacing Ayat Pilihan Hari Ini) */}
      <ReflectionOfTheDay />

      <SyncStatusWidget />

      <DailyGoalWidget />

      <LearningProgressWidget />

      <ReadingStreakTracker />

      <DailyQuranQuiz />

      <div className="bg-white dark:bg-dark-blue-card p-4 sm:p-6 rounded-2xl shadow-md overflow-hidden min-w-0">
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
            <div className="text-center md:text-left">
              <h3 className="text-lg font-semibold">{t('surahType' as TranslationKeys)}</h3>
              <p className="text-gray-600 dark:text-gray-300">{t('totalSurahs' as TranslationKeys)} 114 {t('surahSuffix' as TranslationKeys)}</p>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-center md:justify-start space-x-2">
                  <div className="w-4 h-4 rounded-full bg-[#036666]"></div>
                  <span>{t('makkiyah' as TranslationKeys)}: {stats.find(s => s.name === t('makkiyah' as TranslationKeys))?.value} {t('surahSuffix' as TranslationKeys)}</span>
                </div>
                <div className="flex items-center justify-center md:justify-start space-x-2">
                  <div className="w-4 h-4 rounded-full bg-[#D4AF37]"></div>
                  <span>{t('madaniyah' as TranslationKeys)}: {stats.find(s => s.name === t('madaniyah' as TranslationKeys))?.value} {t('surahSuffix' as TranslationKeys)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <PopupDisplay />

      {/* Bottom Donation Banner for IQRO Quran WebApp Development */}
      <section
        aria-label={t('dashboardDonationBannerTitle' as TranslationKeys)}
        className="rounded-2xl bg-gradient-to-br from-[#4f1d7a] via-[#6b21a8] to-emerald-dark text-white p-5 sm:p-6 shadow-lg border border-purple-400/20 overflow-hidden min-w-0"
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
            <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed max-w-2xl">
              {t('dashboardDonationBannerDesc' as TranslationKeys)}
            </p>
          </div>
          <div className="shrink-0">
            <Link
              to="/donation"
              onClick={() => triggerHaptic('tap')}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#3b125c] font-bold text-sm shadow-md transition min-h-[44px]"
            >
              <Coins className="w-4 h-4 shrink-0" />
              <span>{t('dashboardDonationBannerCta' as TranslationKeys)}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      <DailyDuaToast />
    </div>
  );
};

export default Dashboard;
