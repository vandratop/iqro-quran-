export type LastLearningEntry =
  | {
      type: 'iqro';
      level: number;
      pageIndex: number;
      sectionTitle?: string;
      updatedAt: string;
    }
  | {
      type: 'surah';
      surahNumber: number;
      surahName: string;
      arabicName?: string;
      ayahNumber: number;
      updatedAt: string;
    }
  | {
      type: 'juz';
      juzNumber: number;
      ayahNumber: number;
      updatedAt: string;
    };

const LAST_LEARNING_KEY = 'iqro_last_learning_v1';
const LAST_PAGE_KEY = 'iqro_last_page_v1';
const SURAHS_READ_KEY = 'quran_surahs_read';
export const LAST_LEARNING_EVENT = 'iqro-last-learning-updated';

function safeDispatch() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(LAST_LEARNING_EVENT));
  }
}

export function getLastLearning(): LastLearningEntry {
  if (typeof window === 'undefined') {
    return {
      type: 'iqro',
      level: 1,
      pageIndex: 0,
      updatedAt: new Date(0).toISOString(),
    };
  }

  try {
    const raw = localStorage.getItem(LAST_LEARNING_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LastLearningEntry>;
      if (parsed && parsed.type === 'iqro' && typeof parsed.level === 'number') {
        return {
          type: 'iqro',
          level: Math.max(1, Math.min(6, parsed.level)),
          pageIndex: Math.max(0, Number(parsed.pageIndex) || 0),
          sectionTitle: parsed.sectionTitle,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
      if (parsed && parsed.type === 'surah' && typeof parsed.surahNumber === 'number') {
        return {
          type: 'surah',
          surahNumber: Math.max(1, Math.min(114, parsed.surahNumber)),
          surahName: parsed.surahName || `Surah ${parsed.surahNumber}`,
          arabicName: parsed.arabicName,
          ayahNumber: Math.max(1, Number(parsed.ayahNumber) || 1),
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
      if (parsed && parsed.type === 'juz' && typeof parsed.juzNumber === 'number') {
        return {
          type: 'juz',
          juzNumber: Math.max(1, Math.min(30, parsed.juzNumber)),
          ayahNumber: Math.max(1, Number(parsed.ayahNumber) || 1),
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    }
  } catch {
    // Fall through to inferred history
  }

  try {
    const rawLastPages = localStorage.getItem(LAST_PAGE_KEY);
    if (rawLastPages) {
      const map = JSON.parse(rawLastPages) as Record<string, number>;
      const levels = Object.keys(map)
        .map(Number)
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 6)
        .sort((a, b) => b - a);
      if (levels.length > 0) {
        const lvl = levels[0];
        return {
          type: 'iqro',
          level: lvl,
          pageIndex: Math.max(0, Number(map[String(lvl)]) || 0),
          updatedAt: new Date().toISOString(),
        };
      }
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const rawSurahs = localStorage.getItem(SURAHS_READ_KEY);
    if (rawSurahs) {
      const list = JSON.parse(rawSurahs);
      if (Array.isArray(list) && list.length > 0) {
        const lastSurah = Number(list[list.length - 1]);
        if (Number.isInteger(lastSurah) && lastSurah >= 1 && lastSurah <= 114) {
          return {
            type: 'surah',
            surahNumber: lastSurah,
            surahName: `Surah ${lastSurah}`,
            ayahNumber: 1,
            updatedAt: new Date().toISOString(),
          };
        }
      }
    }
  } catch {
    // Ignore storage errors
  }

  return {
    type: 'iqro',
    level: 1,
    pageIndex: 0,
    updatedAt: new Date(0).toISOString(),
  };
}

function saveLastLearning(entry: LastLearningEntry) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LAST_LEARNING_KEY, JSON.stringify(entry));
    safeDispatch();
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLastIqro(level: number, pageIndex: number, sectionTitle?: string) {
  saveLastLearning({
    type: 'iqro',
    level: Math.max(1, Math.min(6, level)),
    pageIndex: Math.max(0, pageIndex),
    sectionTitle,
    updatedAt: new Date().toISOString(),
  });
}

export function recordLastSurah(
  surahNumber: number,
  surahName: string,
  ayahNumber: number = 1,
  arabicName?: string
) {
  saveLastLearning({
    type: 'surah',
    surahNumber: Math.max(1, Math.min(114, surahNumber)),
    surahName: surahName || `Surah ${surahNumber}`,
    arabicName,
    ayahNumber: Math.max(1, ayahNumber),
    updatedAt: new Date().toISOString(),
  });
}

export function recordLastJuz(juzNumber: number, ayahNumber: number = 1) {
  saveLastLearning({
    type: 'juz',
    juzNumber: Math.max(1, Math.min(30, juzNumber)),
    ayahNumber: Math.max(1, ayahNumber),
    updatedAt: new Date().toISOString(),
  });
}
