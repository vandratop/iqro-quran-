import React, { useMemo } from 'react';
import { Flame, Trophy, Calendar, CheckCircle2, PlusCircle } from 'lucide-react';
import { useReadingProgress, getLocalDateKey } from '../../hooks/useReadingProgress';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { triggerHaptic } from '../../utils/haptics';

const WEEKS_TO_SHOW = 12;
const DAYS_PER_WEEK = 7;

interface HeatmapCell {
  dateKey: string;
  count: number;
  isToday: boolean;
  isFuture: boolean;
  monthLabel: string;
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const DAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function getIntensityClass(count: number, isFuture: boolean): string {
  if (isFuture) return 'bg-transparent border-transparent';
  if (count <= 0) return 'bg-gray-100 dark:bg-slate-800 border-gray-200/70 dark:border-slate-700';
  if (count === 1) return 'bg-emerald-200 dark:bg-emerald-900/70 border-emerald-300 dark:border-emerald-700';
  if (count === 2) return 'bg-emerald-500 dark:bg-emerald-600 border-emerald-600 dark:border-emerald-500';
  return 'bg-emerald-dark dark:bg-emerald-400 border-emerald-dark dark:border-emerald-300';
}

const ReadingStreakTracker: React.FC = () => {
  const { t, currentLanguage } = useTranslation();
  const {
    readingActivity,
    markReadingActivity,
    currentStreak,
    longestStreak,
    totalActiveDays,
    todayLogged,
  } = useReadingProgress();

  const { weeks, monthHeaders, dayLabels } = useMemo(() => {
    const today = new Date();
    const todayKey = getLocalDateKey(today);
    const locale = currentLanguage === 'id' ? 'id-ID' : currentLanguage;

    let monthFormatter: Intl.DateTimeFormat;
    let dayFormatter: Intl.DateTimeFormat;
    try {
      monthFormatter = new Intl.DateTimeFormat(locale, { month: 'short' });
      dayFormatter = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    } catch {
      monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short' });
      dayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
    }

    const getMonthLabel = (d: Date) => {
      try {
        return monthFormatter.format(d);
      } catch {
        return MONTH_SHORT[d.getMonth()];
      }
    };

    // Align grid so Monday is row 0 and Sunday is row 6
    const jsDay = today.getDay(); // 0=Sun..6=Sat
    const mondayBasedTodayIndex = (jsDay + 6) % 7; // 0=Mon..6=Sun

    const endOfCurrentWeek = new Date(today);
    endOfCurrentWeek.setDate(today.getDate() + (6 - mondayBasedTodayIndex));

    const totalDays = WEEKS_TO_SHOW * DAYS_PER_WEEK;
    const startDate = new Date(endOfCurrentWeek);
    startDate.setDate(endOfCurrentWeek.getDate() - (totalDays - 1));

    const localizedDays = Array.from({ length: DAYS_PER_WEEK }).map((_, idx) => {
      const refDate = new Date(startDate);
      refDate.setDate(startDate.getDate() + idx);
      try {
        return dayFormatter.format(refDate);
      } catch {
        return DAY_LABELS[idx];
      }
    });

    const gridWeeks: HeatmapCell[][] = [];
    const headers: { weekIndex: number; label: string }[] = [];
    let lastMonth = -1;

    for (let w = 0; w < WEEKS_TO_SHOW; w++) {
      const column: HeatmapCell[] = [];
      for (let d = 0; d < DAYS_PER_WEEK; d++) {
        const cellDate = new Date(startDate);
        cellDate.setDate(startDate.getDate() + w * DAYS_PER_WEEK + d);
        const key = getLocalDateKey(cellDate);
        const isFuture = key > todayKey;
        const mLabel = getMonthLabel(cellDate);

        if (d === 0 && cellDate.getMonth() !== lastMonth) {
          headers.push({ weekIndex: w, label: mLabel });
          lastMonth = cellDate.getMonth();
        }

        column.push({
          dateKey: key,
          count: isFuture ? 0 : readingActivity[key] || 0,
          isToday: key === todayKey,
          isFuture,
          monthLabel: mLabel,
        });
      }
      gridWeeks.push(column);
    }

    return { weeks: gridWeeks, monthHeaders: headers, dayLabels: localizedDays };
  }, [readingActivity, currentLanguage]);

  return (
    <section
      aria-label={t('readingStreakTitle' as TranslationKeys)}
      className="bg-white dark:bg-dark-blue-card p-4 sm:p-6 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 space-y-5 min-w-0 overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Flame size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-emerald-dark dark:text-white leading-tight">
              {t('readingStreakTitle' as TranslationKeys)}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t('readingStreakSubtitle' as TranslationKeys)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            markReadingActivity();
            triggerHaptic('success');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition min-h-[44px] ${
            todayLogged
              ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
              : 'bg-emerald-dark text-white hover:opacity-90 shadow-sm'
          }`}
        >
          {todayLogged ? <CheckCircle2 size={16} /> : <PlusCircle size={16} />}
          <span>
            {todayLogged
              ? t('todayReadingLogged' as TranslationKeys)
              : t('logTodayReading' as TranslationKeys)}
          </span>
        </button>
      </div>

      {/* Streak KPI Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 min-w-0">
        <div className="bg-gray-50 dark:bg-slate-800/70 rounded-xl p-2.5 sm:p-3.5 border border-gray-100 dark:border-gray-700 min-w-0">
          <div className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400">
            <Flame size={14} className="text-amber-500 shrink-0" />
            <span className="truncate">{t('currentStreakLabel' as TranslationKeys)}</span>
          </div>
          <p className="text-base sm:text-xl font-black text-emerald-dark dark:text-white mt-1 tabular-nums">
            {currentStreak}{' '}
            <span className="text-[10px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400">
              {t('daysSuffix' as TranslationKeys)}
            </span>
          </p>
        </div>

        <div className="bg-gray-50 dark:bg-slate-800/70 rounded-xl p-2.5 sm:p-3.5 border border-gray-100 dark:border-gray-700 min-w-0">
          <div className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400">
            <Trophy size={14} className="text-gold-dark shrink-0" />
            <span className="truncate">{t('longestStreakLabel' as TranslationKeys)}</span>
          </div>
          <p className="text-base sm:text-xl font-black text-emerald-dark dark:text-white mt-1 tabular-nums">
            {longestStreak}{' '}
            <span className="text-[10px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400">
              {t('daysSuffix' as TranslationKeys)}
            </span>
          </p>
        </div>

        <div className="bg-gray-50 dark:bg-slate-800/70 rounded-xl p-2.5 sm:p-3.5 border border-gray-100 dark:border-gray-700 min-w-0">
          <div className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400">
            <Calendar size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">{t('activeDaysLabel' as TranslationKeys)}</span>
          </div>
          <p className="text-base sm:text-xl font-black text-emerald-dark dark:text-white mt-1 tabular-nums">
            {totalActiveDays}{' '}
            <span className="text-[10px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400">
              {t('daysSuffix' as TranslationKeys)}
            </span>
          </p>
        </div>
      </div>

      {/* Calendar Heat Map */}
      <div className="bg-gray-50/70 dark:bg-slate-800/40 rounded-xl p-3 sm:p-4 border border-gray-100 dark:border-gray-700 w-full min-w-0">
        <div className="w-full min-w-0">
          {/* Month labels */}
          <div className="flex items-center mb-1.5 pl-7 sm:pl-9">
            <div className="grid grid-cols-12 gap-1 sm:gap-1.5 flex-1 min-w-0 text-[9px] sm:text-[10px] font-bold text-gray-500 dark:text-gray-400">
              {Array.from({ length: WEEKS_TO_SHOW }).map((_, wIdx) => {
                const header = monthHeaders.find((h) => h.weekIndex === wIdx);
                return <div key={wIdx} className="truncate">{header ? header.label : ''}</div>;
              })}
            </div>
          </div>

          <div className="flex gap-1.5 sm:gap-2 min-w-0">
            {/* Day labels */}
            <div className="grid grid-rows-7 gap-1 sm:gap-1.5 text-[9px] sm:text-[10px] font-semibold text-gray-400 dark:text-gray-500 w-6 sm:w-7 shrink-0">
              {dayLabels.map((label, idx) => (
                <div key={idx} className="h-3.5 sm:h-4 md:h-5 flex items-center truncate">
                  {idx % 2 === 0 ? label : ''}
                </div>
              ))}
            </div>

            {/* 12-week x 7-day grid */}
            <div className="grid grid-cols-12 gap-1 sm:gap-1.5 flex-1 min-w-0">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-1 sm:gap-1.5 min-w-0">
                  {week.map((cell) => (
                    <div
                      key={cell.dateKey}
                      title={
                        cell.isFuture
                          ? ''
                          : `${cell.dateKey}: ${cell.count} ${t('heatmapActivities' as TranslationKeys)}`
                      }
                      aria-label={
                        cell.isFuture
                          ? undefined
                          : `${cell.dateKey}: ${cell.count} ${t('heatmapActivities' as TranslationKeys)}`
                      }
                      className={`h-3.5 sm:h-4 md:h-5 w-full rounded-[3px] sm:rounded-[4px] border transition-transform ${
                        !cell.isFuture ? 'hover:scale-110' : ''
                      } ${getIntensityClass(cell.count, cell.isFuture)} ${
                        cell.isToday ? 'ring-2 ring-gold-dark ring-offset-1 dark:ring-offset-slate-900' : ''
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-end gap-1.5 mt-3 text-[11px] text-gray-500 dark:text-gray-400">
            <span>{t('heatmapLess' as TranslationKeys)}</span>
            <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px] border bg-gray-100 dark:bg-slate-800 border-gray-200 dark:border-slate-700" />
            <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px] border bg-emerald-200 dark:bg-emerald-900/70 border-emerald-300 dark:border-emerald-700" />
            <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px] border bg-emerald-500 dark:bg-emerald-600 border-emerald-600 dark:border-emerald-500" />
            <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px] border bg-emerald-dark dark:bg-emerald-400 border-emerald-dark dark:border-emerald-300" />
            <span>{t('heatmapMore' as TranslationKeys)}</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReadingStreakTracker;
