export interface SetoranAyahScore {
    score: number;
    updatedAt: string;
}

export interface SetoranSurahScoreMap {
    [surahNumber: string]: {
        [ayahNumber: string]: SetoranAyahScore;
    };
}

export interface SurahScoringSummary {
    surahNumber: number;
    totalAyahs: number;
    completedAyahs: number;
    totalScoring: number;
    allAyahsCompleted: boolean;
    badge: 'gold' | 'silver' | 'bronze' | null;
}

const STORAGE_KEY = 'setoran_surah_scores_v1';
export const SETORAN_SURAH_SCORES_EVENT = 'setoran-surah-scores-updated';

export function readSetoranSurahScores(): SetoranSurahScoreMap {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? (parsed as SetoranSurahScoreMap) : {};
    } catch {
        return {};
    }
}

export function recordSetoranAyahScore(params: {
    surahNumber: number;
    ayahNumber: number;
    score: number;
}): SetoranSurahScoreMap {
    const store = readSetoranSurahScores();
    const sKey = String(params.surahNumber);
    const aKey = String(params.ayahNumber);
    const existingSurah = store[sKey] || {};
    const prevScore = existingSurah[aKey]?.score ?? 0;

    const updated: SetoranSurahScoreMap = {
        ...store,
        [sKey]: {
            ...existingSurah,
            [aKey]: {
                score: Math.max(prevScore, Math.round(params.score)),
                updatedAt: new Date().toISOString(),
            },
        },
    };

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event(SETORAN_SURAH_SCORES_EVENT));
        }
    } catch {
        // Ignore storage errors
    }

    return updated;
}

export function computeSurahScoringSummary(
    surahNumber: number,
    totalAyahs: number,
    store: SetoranSurahScoreMap = readSetoranSurahScores()
): SurahScoringSummary {
    const surahEntries = store[String(surahNumber)] || {};
    const completedScores: number[] = [];

    for (let a = 1; a <= totalAyahs; a++) {
        const entry = surahEntries[String(a)];
        if (typeof entry?.score === 'number') {
            completedScores.push(entry.score);
        }
    }

    const completedAyahs = completedScores.length;
    const totalScoring =
        completedAyahs > 0
            ? Math.round(completedScores.reduce((acc, val) => acc + val, 0) / completedAyahs)
            : 0;
    const allAyahsCompleted = totalAyahs > 0 && completedAyahs >= totalAyahs;
    const badge: 'gold' | 'silver' | 'bronze' | null =
        totalScoring >= 90 ? 'gold' : totalScoring >= 75 ? 'silver' : totalScoring >= 50 ? 'bronze' : null;

    return {
        surahNumber,
        totalAyahs,
        completedAyahs,
        totalScoring,
        allAyahsCompleted,
        badge,
    };
}
