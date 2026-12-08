export interface SetoranAyahScore {
    score: number;
    makhraj?: number;
    intonation?: number;
    fluency?: number;
    feedback?: string;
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
    makhraj?: number;
    intonation?: number;
    fluency?: number;
    feedback?: string;
}): SetoranSurahScoreMap {
    const store = readSetoranSurahScores();
    const sKey = String(params.surahNumber);
    const aKey = String(params.ayahNumber);
    const existingSurah = store[sKey] || {};
    const prev = existingSurah[aKey];
    const prevScore = prev?.score ?? 0;
    const roundedScore = Math.round(params.score);
    const shouldReplaceBreakdown = roundedScore >= prevScore || prev?.makhraj === undefined;

    const updated: SetoranSurahScoreMap = {
        ...store,
        [sKey]: {
            ...existingSurah,
            [aKey]: {
                score: Math.max(prevScore, roundedScore),
                makhraj: shouldReplaceBreakdown
                    ? typeof params.makhraj === 'number'
                        ? Math.round(params.makhraj)
                        : roundedScore
                    : prev?.makhraj,
                intonation: shouldReplaceBreakdown
                    ? typeof params.intonation === 'number'
                        ? Math.round(params.intonation)
                        : roundedScore
                    : prev?.intonation,
                fluency: shouldReplaceBreakdown
                    ? typeof params.fluency === 'number'
                        ? Math.round(params.fluency)
                        : roundedScore
                    : prev?.fluency,
                feedback: shouldReplaceBreakdown ? params.feedback : prev?.feedback,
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
