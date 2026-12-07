import { useState, useEffect, useCallback, useMemo } from 'react';

const SURAHS_READ_KEY = 'quran_surahs_read';
const READING_ACTIVITY_KEY = 'quran_reading_activity';
const DAILY_GOAL_KEY = 'quran_daily_goal';
const DAILY_STATS_KEY = 'quran_daily_stats';
const PROGRESS_EVENT = 'quran-reading-progress-updated';
export const TOTAL_QURAN_SURAHS = 114;

export type DailyGoalUnit = 'pages' | 'surahs';

export interface DailyGoal {
  unit: DailyGoalUnit;
  target: number;
}

interface DailyStatsEntry {
  surahs: number[];
  pages: number;
}

const DEFAULT_DAILY_GOAL: DailyGoal = { unit: 'surahs', target: 1 };

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function readStoredSurahs(): number[] {
  try {
    const raw = localStorage.getItem(SURAHS_READ_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed
          .map((n) => Number(n))
          .filter((n) => Number.isInteger(n) && n >= 1 && n <= TOTAL_QURAN_SURAHS)
      )
    ).sort((a, b) => a - b);
  } catch {
    return [];
  }
}

function readStoredActivity(): Record<string, number> {
  try {
    const raw = localStorage.getItem(READING_ACTIVITY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && v > 0) {
        clean[k] = Math.floor(v);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function readStoredDailyGoal(): DailyGoal {
  try {
    const raw = localStorage.getItem(DAILY_GOAL_KEY);
    if (!raw) return DEFAULT_DAILY_GOAL;
    const parsed = JSON.parse(raw);
    const unit: DailyGoalUnit = parsed?.unit === 'pages' ? 'pages' : 'surahs';
    const target = Number(parsed?.target);
    if (!Number.isFinite(target) || target < 1) return { unit, target: 1 };
    return { unit, target: Math.min(200, Math.round(target)) };
  } catch {
    return DEFAULT_DAILY_GOAL;
  }
}

function readStoredDailyStats(): Record<string, DailyStatsEntry> {
  try {
    const raw = localStorage.getItem(DAILY_STATS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: Record<string, DailyStatsEntry> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === 'object') {
        const entry = v as Partial<DailyStatsEntry>;
        clean[k] = {
          surahs: Array.isArray(entry.surahs)
            ? Array.from(new Set(entry.surahs.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= TOTAL_QURAN_SURAHS)))
            : [],
          pages: typeof entry.pages === 'number' && entry.pages > 0 ? Math.floor(entry.pages) : 0,
        };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateKey(dt);
}

export const useReadingProgress = () => {
  const [readSurahs, setReadSurahs] = useState<number[]>(readStoredSurahs);
  const [readingActivity, setReadingActivity] = useState<Record<string, number>>(readStoredActivity);
  const [dailyGoal, setDailyGoalState] = useState<DailyGoal>(readStoredDailyGoal);
  const [dailyStats, setDailyStats] = useState<Record<string, DailyStatsEntry>>(readStoredDailyStats);

  useEffect(() => {
    const sync = () => {
      setReadSurahs(readStoredSurahs());
      setReadingActivity(readStoredActivity());
      setDailyGoalState(readStoredDailyGoal());
      setDailyStats(readStoredDailyStats());
    };
    window.addEventListener(PROGRESS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const notifyLocalSync = useCallback(() => {
    try {
      localStorage.setItem('iqro_last_sync_at', new Date().toISOString());
      window.dispatchEvent(new Event('iqro-sync-updated'));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const setDailyGoal = useCallback((unit: DailyGoalUnit, target: number) => {
    const safeTarget = Math.max(1, Math.min(200, Math.round(Number(target) || 1)));
    const next: DailyGoal = { unit, target: safeTarget };
    setDailyGoalState(next);
    try {
      localStorage.setItem(DAILY_GOAL_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(PROGRESS_EVENT));
      notifyLocalSync();
    } catch (err) {
      console.error('Failed to save daily goal:', err);
    }
  }, [notifyLocalSync]);

  const markReadingActivity = useCallback((dateKey: string = getLocalDateKey()) => {
    setReadingActivity((prev) => {
      const updated = { ...prev, [dateKey]: (prev[dateKey] || 0) + 1 };
      try {
        localStorage.setItem(READING_ACTIVITY_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event(PROGRESS_EVENT));
        notifyLocalSync();
      } catch (err) {
        console.error('Failed to save reading activity:', err);
      }
      return updated;
    });
  }, [notifyLocalSync]);

  const logDailyPages = useCallback((pagesDelta: number = 1) => {
    const delta = Math.max(1, Math.round(pagesDelta));
    const todayKey = getLocalDateKey();

    setDailyStats((prev) => {
      const curr = prev[todayKey] || { surahs: [], pages: 0 };
      const updated = {
        ...prev,
        [todayKey]: { ...curr, pages: curr.pages + delta },
      };
      try {
        localStorage.setItem(DAILY_STATS_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save daily stats:', err);
      }
      return updated;
    });

    setReadingActivity((prev) => {
      const updated = { ...prev, [todayKey]: (prev[todayKey] || 0) + 1 };
      try {
        localStorage.setItem(READING_ACTIVITY_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event(PROGRESS_EVENT));
        notifyLocalSync();
      } catch (err) {
        console.error('Failed to save reading activity:', err);
      }
      return updated;
    });
  }, [notifyLocalSync]);

  const logDailyManualSurah = useCallback(() => {
    const todayKey = getLocalDateKey();
    setDailyStats((prev) => {
      const curr = prev[todayKey] || { surahs: [], pages: 0 };
      // Use a negative synthetic id or simply track unique surahs + pages; better: pick next unread surah id or push 1 extra page & surah marker
      const nextSynthetic = curr.surahs.length + 1000;
      const updated = {
        ...prev,
        [todayKey]: { surahs: [...curr.surahs, nextSynthetic], pages: curr.pages + 1 },
      };
      try {
        localStorage.setItem(DAILY_STATS_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save daily stats:', err);
      }
      return updated;
    });

    setReadingActivity((prev) => {
      const updated = { ...prev, [todayKey]: (prev[todayKey] || 0) + 1 };
      try {
        localStorage.setItem(READING_ACTIVITY_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event(PROGRESS_EVENT));
        notifyLocalSync();
      } catch (err) {
        console.error('Failed to save reading activity:', err);
      }
      return updated;
    });
  }, [notifyLocalSync]);

  const markSurahAsRead = useCallback((surahNumber: number, estimatedPages: number = 1) => {
    if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > TOTAL_QURAN_SURAHS) return;
    const todayKey = getLocalDateKey();

    setReadSurahs((prev) => {
      const updated = prev.includes(surahNumber)
        ? prev
        : [...prev, surahNumber].sort((a, b) => a - b);
      try {
        localStorage.setItem(SURAHS_READ_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save read surahs:', err);
      }
      return updated;
    });

    setDailyStats((prev) => {
      const curr = prev[todayKey] || { surahs: [], pages: 0 };
      const alreadyCountedToday = curr.surahs.includes(surahNumber);
      const updated = {
        ...prev,
        [todayKey]: {
          surahs: alreadyCountedToday ? curr.surahs : [...curr.surahs, surahNumber],
          pages: alreadyCountedToday ? curr.pages : curr.pages + Math.max(1, Math.round(estimatedPages)),
        },
      };
      try {
        localStorage.setItem(DAILY_STATS_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save daily stats:', err);
      }
      return updated;
    });

    setReadingActivity((prev) => {
      const updated = { ...prev, [todayKey]: (prev[todayKey] || 0) + 1 };
      try {
        localStorage.setItem(READING_ACTIVITY_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event(PROGRESS_EVENT));
        notifyLocalSync();
      } catch (err) {
        console.error('Failed to save reading activity:', err);
      }
      return updated;
    });
  }, [notifyLocalSync]);

  const toggleSurahRead = useCallback((surahNumber: number) => {
    if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > TOTAL_QURAN_SURAHS) return;
    setReadSurahs((prev) => {
      const updated = prev.includes(surahNumber)
        ? prev.filter((n) => n !== surahNumber)
        : [...prev, surahNumber].sort((a, b) => a - b);
      try {
        localStorage.setItem(SURAHS_READ_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event(PROGRESS_EVENT));
        notifyLocalSync();
      } catch (err) {
        console.error('Failed to save read surahs:', err);
      }
      return updated;
    });
  }, [notifyLocalSync]);

  const { currentStreak, longestStreak, totalActiveDays, todayLogged } = useMemo(() => {
    const todayKey = getLocalDateKey();
    const yesterdayKey = shiftDateKey(todayKey, -1);
    const activeKeys = Object.keys(readingActivity).filter((k) => readingActivity[k] > 0).sort();
    const activeSet = new Set(activeKeys);

    let current = 0;
    let cursor = activeSet.has(todayKey)
      ? todayKey
      : activeSet.has(yesterdayKey)
      ? yesterdayKey
      : '';

    while (cursor && activeSet.has(cursor)) {
      current += 1;
      cursor = shiftDateKey(cursor, -1);
    }

    let longest = 0;
    let run = 0;
    let prevKey: string | null = null;
    for (const key of activeKeys) {
      if (prevKey && shiftDateKey(prevKey, 1) === key) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > longest) longest = run;
      prevKey = key;
    }

    return {
      currentStreak: current,
      longestStreak: longest,
      totalActiveDays: activeKeys.length,
      todayLogged: activeSet.has(todayKey),
    };
  }, [readingActivity]);

  const todayKey = getLocalDateKey();
  const todayEntry = dailyStats[todayKey] || { surahs: [], pages: 0 };
  const todaySurahCount = todayEntry.surahs.length;
  const todayPageCount = todayEntry.pages;
  const todayGoalAchieved = dailyGoal.unit === 'pages' ? todayPageCount : todaySurahCount;
  const todayGoalPercentage = Math.min(100, Math.round((todayGoalAchieved / dailyGoal.target) * 100));

  const totalSurahsRead = readSurahs.length;
  const surahCompletionPercentage = Math.round((totalSurahsRead / TOTAL_QURAN_SURAHS) * 100);

  return {
    readSurahs,
    totalSurahsRead,
    surahCompletionPercentage,
    markSurahAsRead,
    toggleSurahRead,
    readingActivity,
    markReadingActivity,
    currentStreak,
    longestStreak,
    totalActiveDays,
    todayLogged,
    dailyGoal,
    setDailyGoal,
    todaySurahCount,
    todayPageCount,
    todayGoalAchieved,
    todayGoalPercentage,
    logDailyPages,
    logDailyManualSurah,
  };
};
