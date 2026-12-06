import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Award,
  BookOpenCheck,
  GraduationCap,
  ArrowRight,
  FileDown,
  Loader2,
  CheckCircle2,
  AlertCircle,
  User,
  History,
  Mic,
} from 'lucide-react';
import { iqroData } from '../../data/iqroData';
import { useIqroProgress } from '../../hooks/useIqroProgress';
import { useReadingProgress, TOTAL_QURAN_SURAHS } from '../../hooks/useReadingProgress';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { fetchAllSurahs } from '../../services/quranService';
import { exportElementToPdf } from '../../services/progressReportService';
import { triggerHaptic } from '../../utils/haptics';
import {
  getSetoranHistory,
  SetoranHistoryItem,
  SETORAN_HISTORY_EVENT,
} from '../../utils/setoranHistory';
import LearningProgressPdfTemplate, { LearningProgressReportData } from './LearningProgressPdfTemplate';

const STUDENT_NAME_KEY = 'user_name_for_certificate';
const QUIZ_XP_KEY = 'quran_quiz_xp';
const MUROTAL_CATALOG_CACHE_KEY = 'murotal_catalog_cache_v1';

function readCachedSurahNames(): Record<number, string> {
  try {
    const raw = localStorage.getItem(MUROTAL_CATALOG_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : parsed?.surahs;
    if (!Array.isArray(list)) return {};
    const map: Record<number, string> = {};
    list.forEach((s: { number?: number; englishName?: string }) => {
      if (typeof s?.number === 'number' && typeof s?.englishName === 'string') {
        map[s.number] = s.englishName;
      }
    });
    return map;
  } catch {
    return {};
  }
}

function readQuizXp(): number {
  try {
    const val = Number(localStorage.getItem(QUIZ_XP_KEY));
    return Number.isFinite(val) && val >= 0 ? val : 0;
  } catch {
    return 0;
  }
}

const LearningProgressWidget: React.FC = () => {
  const { t, currentLanguage } = useTranslation();
  const { calculateLevelCompletion } = useIqroProgress();
  const {
    readSurahs,
    totalSurahsRead,
    surahCompletionPercentage,
    currentStreak,
    longestStreak,
    totalActiveDays,
    dailyGoal,
  } = useReadingProgress();

  const [studentName, setStudentName] = useState<string>(() => {
    try {
      return localStorage.getItem(STUDENT_NAME_KEY) || '';
    } catch {
      return '';
    }
  });
  const [surahNameMap, setSurahNameMap] = useState<Record<number, string>>(readCachedSurahNames);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportStatus, setExportStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [setoranHistory, setSetoranHistory] = useState<SetoranHistoryItem[]>(getSetoranHistory);
  const pdfTemplateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncHistory = () => setSetoranHistory(getSetoranHistory());
    window.addEventListener(SETORAN_HISTORY_EVENT, syncHistory);
    window.addEventListener('storage', syncHistory);
    window.addEventListener('iqro-sync-updated', syncHistory);
    return () => {
      window.removeEventListener(SETORAN_HISTORY_EVENT, syncHistory);
      window.removeEventListener('storage', syncHistory);
      window.removeEventListener('iqro-sync-updated', syncHistory);
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (readSurahs.length === 0) return;
    if (Object.keys(surahNameMap).length >= TOTAL_QURAN_SURAHS) return;

    fetchAllSurahs()
      .then((surahs) => {
        if (!active || !Array.isArray(surahs)) return;
        const map: Record<number, string> = {};
        surahs.forEach((s) => {
          map[s.number] = s.englishName;
        });
        setSurahNameMap(map);
      })
      .catch(() => {
        // Offline / fallback cleanly uses #N format
      });

    return () => {
      active = false;
    };
  }, [readSurahs.length, surahNameMap]);

  const handleStudentNameChange = (value: string) => {
    setStudentName(value);
    try {
      localStorage.setItem(STUDENT_NAME_KEY, value);
    } catch {
      // Ignore storage errors
    }
  };

  const { iqroChartData, iqroReportLevels, overallIqroPercent, completedIqroLevels } = useMemo(() => {
    let totalCompletedItems = 0;
    let totalItemsAllLevels = 0;
    let fullLevels = 0;

    const chartData = iqroData.map((level) => {
      const completion = calculateLevelCompletion(level.level, level.sections);
      const percent = Math.round(completion.percentage);
      totalCompletedItems += completion.completedItems;
      totalItemsAllLevels += completion.totalItems;
      if (percent >= 100 && completion.totalItems > 0) {
        fullLevels += 1;
      }
      return {
        level: level.level,
        name: `Iqro ${level.level}`,
        percentage: percent,
        completedItems: completion.completedItems,
        totalItems: completion.totalItems,
      };
    });

    const overall =
      totalItemsAllLevels > 0
        ? Math.round((totalCompletedItems / totalItemsAllLevels) * 100)
        : 0;

    return {
      iqroChartData: chartData,
      iqroReportLevels: chartData,
      overallIqroPercent: overall,
      completedIqroLevels: fullLevels,
    };
  }, [calculateLevelCompletion]);

  const surahChartData = useMemo(() => {
    const remaining = Math.max(0, TOTAL_QURAN_SURAHS - totalSurahsRead);
    return [
      { name: t('surahsReadLabel' as TranslationKeys), value: totalSurahsRead },
      { name: t('remainingSurahs' as TranslationKeys), value: remaining },
    ];
  }, [totalSurahsRead, t]);

  const achievementBadge = useMemo(() => {
    if (totalSurahsRead >= TOTAL_QURAN_SURAHS || completedIqroLevels === iqroData.length) {
      return {
        label: t('achievementMaster' as TranslationKeys),
        color: 'bg-gold-dark/15 text-gold-dark dark:bg-gold-light/20 dark:text-gold-light border-gold-dark/30',
      };
    }
    if (totalSurahsRead >= 30 || overallIqroPercent >= 50) {
      return {
        label: t('achievementDedicated' as TranslationKeys),
        color: 'bg-emerald-dark/15 text-emerald-dark dark:bg-emerald-light/20 dark:text-emerald-light border-emerald-dark/30',
      };
    }
    if (totalSurahsRead >= 5 || overallIqroPercent >= 15) {
      return {
        label: t('achievementActive' as TranslationKeys),
        color: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
      };
    }
    return {
      label: t('achievementStarter' as TranslationKeys),
      color: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600',
    };
  }, [totalSurahsRead, completedIqroLevels, overallIqroPercent, t]);

  const reportData: LearningProgressReportData = useMemo(() => {
    let generatedDateLabel: string;
    try {
      generatedDateLabel = new Date().toLocaleDateString(
        currentLanguage === 'id' ? 'id-ID' : currentLanguage,
        { dateStyle: 'long' }
      );
    } catch {
      generatedDateLabel = new Date().toLocaleDateString();
    }

    const goalUnitText =
      dailyGoal.unit === 'pages'
        ? t('goalUnitPages' as TranslationKeys)
        : t('goalUnitSurahs' as TranslationKeys);

    const readSurahLabels = readSurahs.map((num) =>
      surahNameMap[num] ? `#${num} ${surahNameMap[num]}` : `Surah #${num}`
    );

    return {
      studentName: studentName.trim(),
      generatedDateLabel,
      achievementLabel: achievementBadge.label,
      overallIqroPercent,
      iqroLevels: iqroReportLevels,
      readSurahLabels,
      totalSurahsRead,
      totalSurahs: TOTAL_QURAN_SURAHS,
      surahCompletionPercentage,
      currentStreak,
      longestStreak,
      totalActiveDays,
      dailyGoalSummary: `${dailyGoal.target} ${goalUnitText}`,
      quizTotalXp: readQuizXp(),
    };
  }, [
    currentLanguage,
    dailyGoal.target,
    dailyGoal.unit,
    t,
    readSurahs,
    surahNameMap,
    studentName,
    achievementBadge.label,
    overallIqroPercent,
    iqroReportLevels,
    totalSurahsRead,
    surahCompletionPercentage,
    currentStreak,
    longestStreak,
    totalActiveDays,
  ]);

  const handleExportPdf = async () => {
    if (isExportingPdf || !pdfTemplateRef.current) return;
    setIsExportingPdf(true);
    setExportStatus(null);
    try {
      const slugName = studentName.trim()
        ? `-${studentName.trim().toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}`
        : '';
      const dateSlug = new Date().toISOString().slice(0, 10);
      await exportElementToPdf({
        element: pdfTemplateRef.current,
        filename: `IQRO-Learning-Progress${slugName}-${dateSlug}.pdf`,
      });
      triggerHaptic('success');
      setExportStatus({
        type: 'success',
        text: t('exportPdfSuccess' as TranslationKeys),
      });
    } catch (err) {
      console.error('Failed to export PDF progress report:', err);
      triggerHaptic('error');
      setExportStatus({
        type: 'error',
        text: t('exportPdfError' as TranslationKeys),
      });
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <section
      aria-label={t('learningProgress' as TranslationKeys)}
      className="bg-white dark:bg-dark-blue-card p-4 sm:p-6 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 space-y-5 sm:space-y-6 min-w-0 overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center shrink-0">
            <Award size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-emerald-dark dark:text-white leading-tight">
              {t('learningProgress' as TranslationKeys)}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t('learningProgressSubtitle' as TranslationKeys)}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border ${achievementBadge.color}`}
        >
          <Award size={14} />
          <span>{achievementBadge.label}</span>
        </span>
      </div>

      {/* Export Report Toolbar */}
      <div className="bg-gray-50/90 dark:bg-slate-800/60 rounded-xl p-4 border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex-1 min-w-[200px]">
          <label
            htmlFor="learning-report-student-name"
            className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1.5"
          >
            {t('studentNameLabel' as TranslationKeys)}
          </label>
          <div className="relative">
            <User
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
            <input
              id="learning-report-student-name"
              type="text"
              value={studentName}
              onChange={(e) => handleStudentNameChange(e.target.value)}
              placeholder={t('studentNamePlaceholder' as TranslationKeys)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-dark min-h-[42px]"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportPdf}
          disabled={isExportingPdf}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs sm:text-sm font-bold shadow-sm transition min-h-[42px] disabled:opacity-60 shrink-0"
        >
          {isExportingPdf ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <FileDown size={16} />
          )}
          <span>
            {isExportingPdf
              ? t('exportingPdfBtn' as TranslationKeys)
              : t('exportPdfBtn' as TranslationKeys)}
          </span>
        </button>
      </div>

      {exportStatus && (
        <div
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
            exportStatus.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-900/25 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              : 'bg-red-50 dark:bg-red-900/25 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800'
          }`}
        >
          {exportStatus.type === 'success' ? (
            <CheckCircle2 size={15} className="shrink-0" />
          ) : (
            <AlertCircle size={15} className="shrink-0" />
          )}
          <span>{exportStatus.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch min-w-0">
        {/* Iqro Levels Completion Bar Chart */}
        <div className="lg:col-span-2 bg-gray-50/80 dark:bg-slate-800/60 rounded-xl p-3.5 sm:p-4 border border-gray-100 dark:border-gray-700 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <GraduationCap size={18} className="text-emerald-dark dark:text-emerald-light" />
              <span>{t('iqroCompletionRates' as TranslationKeys)}</span>
            </h3>
            <span className="text-xs font-bold text-emerald-dark dark:text-emerald-light">
              {t('overallIqroProgress' as TranslationKeys)}: {overallIqroPercent}%
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={iqroChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(3, 102, 102, 0.08)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 shadow-lg text-xs">
                        <p className="font-bold text-emerald-dark dark:text-emerald-light">{item.name}</p>
                        <p className="text-gray-700 dark:text-gray-300 mt-0.5">
                          {item.percentage}% ({item.completedItems}/{item.totalItems}{' '}
                          {t('itemsCompleted' as TranslationKeys)})
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="percentage" radius={[8, 8, 0, 0]} maxBarSize={42}>
                  {iqroChartData.map((entry, idx) => (
                    <Cell
                      key={`iqro-bar-${idx}`}
                      fill={entry.percentage >= 100 ? '#D4AF37' : '#036666'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex justify-end">
            <Link
              to="/iqro"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-dark dark:text-emerald-light hover:underline min-h-[36px]"
            >
              <span>{t('continueIqro' as TranslationKeys)}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Surahs Read Donut Chart */}
        <div className="bg-gray-50/80 dark:bg-slate-800/60 rounded-xl p-3.5 sm:p-4 border border-gray-100 dark:border-gray-700 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <BookOpenCheck size={18} className="text-gold-dark dark:text-gold-light" />
              <span>{t('surahsReadLabel' as TranslationKeys)}</span>
            </h3>
            <span className="text-xs font-bold text-gold-dark dark:text-gold-light">
              {surahCompletionPercentage}%
            </span>
          </div>

          <div className="relative h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={surahChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={72}
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill="#036666" />
                  <Cell fill="#cbd5e1" />
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [`${value} ${t('surahSuffix' as TranslationKeys)}`, name]}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-emerald-dark dark:text-white leading-none">
                {totalSurahsRead}
              </span>
              <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 mt-1">
                {t('of114Surahs' as TranslationKeys)}
              </span>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between text-xs text-gray-600 dark:text-gray-300">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#036666] inline-block" />
              <span>
                {totalSurahsRead} {t('surahSuffix' as TranslationKeys)}
              </span>
            </div>
            <Link
              to="/mushaf"
              className="inline-flex items-center gap-1 font-bold text-emerald-dark dark:text-emerald-light hover:underline min-h-[36px]"
            >
              <span>{t('continueReading' as TranslationKeys)}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* Per-Volume Iqro 1-6 Progress Bars + Recent Setoran History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 min-w-0">
        {/* Iqro Jilid 1-6 Visual Progress Bars */}
        <div className="bg-gray-50/80 dark:bg-slate-800/60 rounded-xl p-4 border border-gray-100 dark:border-gray-700 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <GraduationCap size={17} className="text-emerald-dark dark:text-emerald-light shrink-0" />
              <span>{t('iqroPerVolumeProgress' as TranslationKeys)}</span>
            </h3>
            <span className="text-xs font-black tabular-nums text-emerald-dark dark:text-emerald-light">
              {overallIqroPercent}%
            </span>
          </div>

          <div className="space-y-2.5">
            {iqroChartData.map((vol) => (
              <Link
                key={vol.level}
                to={`/iqro/${vol.level}`}
                className="block group rounded-lg p-2 -mx-2 hover:bg-white dark:hover:bg-slate-900/70 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1">
                  <span className="font-bold text-gray-800 dark:text-gray-100 group-hover:text-emerald-dark dark:group-hover:text-emerald-light">
                    {vol.name}
                  </span>
                  <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 tabular-nums">
                    {vol.completedItems}/{vol.totalItems} ({vol.percentage}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={vol.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={vol.name}
                  className="w-full h-2.5 rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      vol.percentage >= 100 ? 'bg-amber-500' : 'bg-emerald-600'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, vol.percentage))}%` }}
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Target Hafalan & Riwayat Singkat Hasil Setoran */}
        <div className="bg-gray-50/80 dark:bg-slate-800/60 rounded-xl p-4 border border-gray-100 dark:border-gray-700 flex flex-col justify-between space-y-3 min-w-0">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                <History size={17} className="text-gold-dark dark:text-gold-light shrink-0" />
                <span>{t('setoranHistoryTitle' as TranslationKeys)}</span>
              </h3>
              <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 tabular-nums">
                {t('memorizationGoalSummary' as TranslationKeys)}: {totalSurahsRead}/{TOTAL_QURAN_SURAHS}
              </span>
            </div>

            {setoranHistory.length === 0 ? (
              <div className="py-6 px-3 text-center rounded-xl bg-white dark:bg-slate-900/50 border border-dashed border-gray-200 dark:border-gray-700 space-y-3">
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  {t('setoranHistoryEmpty' as TranslationKeys)}
                </p>
                <Link
                  to="/setoran-berhadiah"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-dark hover:bg-opacity-90 text-white text-xs font-bold transition min-h-[44px]"
                >
                  <Mic size={14} />
                  <span>{t('setoranStartBtn' as TranslationKeys)}</span>
                </Link>
              </div>
            ) : (
              <ul className="space-y-2">
                {setoranHistory.slice(0, 4).map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white dark:bg-slate-900/70 border border-gray-100 dark:border-gray-700"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                          {item.title}
                        </p>
                        <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 shrink-0">
                          {item.mode === 'local'
                            ? t('setoranModeLocal' as TranslationKeys)
                            : t('setoranModeAi' as TranslationKeys)}
                        </span>
                      </div>
                      {item.feedbackPreview && (
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                          {item.feedbackPreview}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-xs font-black tabular-nums ${
                          item.score >= 80
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : item.score >= 50
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {item.score}%
                      </span>
                      {item.badge && (
                        <Award
                          size={15}
                          className={
                            item.badge === 'gold'
                              ? 'text-amber-500'
                              : item.badge === 'silver'
                              ? 'text-slate-400'
                              : 'text-amber-700'
                          }
                        />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-1 flex justify-end">
            <Link
              to="/setoran-berhadiah"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-dark dark:text-emerald-light hover:underline min-h-[36px]"
            >
              <span>{t('setoranStartBtn' as TranslationKeys)}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* Off-screen Printable PDF Template */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-99999px',
          top: 0,
          pointerEvents: 'none',
          opacity: 1,
        }}
      >
        <LearningProgressPdfTemplate ref={pdfTemplateRef} data={reportData} />
      </div>
    </section>
  );
};

export default LearningProgressWidget;
