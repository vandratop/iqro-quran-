export interface PageScoreEntry {
    practiceScore?: number;
    practicePracticedCount?: number;
    practiceTotalCount?: number;
    practiceAiScore?: number;
    examScore?: number;
    examCorrect?: number;
    examTotal?: number;
    updatedAt: string;
}

export interface IqroScoresStore {
    [levelPageKey: string]: PageScoreEntry; // e.g. "1-0"
}

export interface LevelScoreSummary {
    level: number;
    totalPages: number;
    practicePagesScored: number;
    examPagesScored: number;
    avgPracticeScore: number;
    avgExamScore: number;
    totalScoring: number;
    badge: 'gold' | 'silver' | 'bronze' | null;
}

export const IQRO_SCORES_KEY = 'iqro_scores_v1';
export const IQRO_SCORES_EVENT = 'iqro-scores-updated';

export function readIqroScores(): IqroScoresStore {
    try {
        const raw = localStorage.getItem(IQRO_SCORES_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? (parsed as IqroScoresStore) : {};
    } catch {
        return {};
    }
}

export function writeIqroScores(store: IqroScoresStore): void {
    try {
        localStorage.setItem(IQRO_SCORES_KEY, JSON.stringify(store));
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event(IQRO_SCORES_EVENT));
        }
    } catch {
        // Ignore storage errors
    }
}

export function getPageScoreKey(level: number, pageIndex: number): string {
    return `${level}-${pageIndex}`;
}

export function recordPracticePageScore(params: {
    level: number;
    pageIndex: number;
    practicedCount: number;
    totalCount: number;
    aiScore?: number;
}): IqroScoresStore {
    const store = readIqroScores();
    const key = getPageScoreKey(params.level, params.pageIndex);
    const existing = store[key];

    const completionPct =
        params.totalCount > 0
            ? Math.min(100, Math.round((params.practicedCount / params.totalCount) * 100))
            : 0;
    const latestAiScore =
        typeof params.aiScore === 'number'
            ? Math.max(existing?.practiceAiScore ?? 0, Math.round(params.aiScore))
            : existing?.practiceAiScore;

    const combinedPracticeScore =
        typeof latestAiScore === 'number'
            ? Math.round(completionPct * 0.55 + latestAiScore * 0.45)
            : completionPct;

    const nextScore = Math.max(existing?.practiceScore ?? 0, combinedPracticeScore);

    const updated: IqroScoresStore = {
        ...store,
        [key]: {
            ...existing,
            practiceScore: nextScore,
            practicePracticedCount: Math.max(
                existing?.practicePracticedCount ?? 0,
                params.practicedCount
            ),
            practiceTotalCount: params.totalCount,
            ...(typeof latestAiScore === 'number' ? { practiceAiScore: latestAiScore } : {}),
            updatedAt: new Date().toISOString(),
        },
    };
    writeIqroScores(updated);
    return updated;
}

export function recordExamPageScore(params: {
    level: number;
    pageIndex: number;
    correct: number;
    total: number;
}): IqroScoresStore {
    const store = readIqroScores();
    const key = getPageScoreKey(params.level, params.pageIndex);
    const existing = store[key];
    const pct = params.total > 0 ? Math.round((params.correct / params.total) * 100) : 0;

    const updated: IqroScoresStore = {
        ...store,
        [key]: {
            ...existing,
            examScore: Math.max(existing?.examScore ?? 0, pct),
            examCorrect: params.correct,
            examTotal: params.total,
            updatedAt: new Date().toISOString(),
        },
    };
    writeIqroScores(updated);
    return updated;
}

export function clearAllIqroScores(): void {
    try {
        localStorage.removeItem(IQRO_SCORES_KEY);
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event(IQRO_SCORES_EVENT));
        }
    } catch {
        // Ignore storage errors
    }
}

export function computeLevelScoreSummary(
    level: number,
    totalPages: number,
    store: IqroScoresStore = readIqroScores()
): LevelScoreSummary {
    const practiceScores: number[] = [];
    const examScores: number[] = [];

    for (let p = 0; p < totalPages; p++) {
        const entry = store[getPageScoreKey(level, p)];
        if (typeof entry?.practiceScore === 'number') {
            practiceScores.push(entry.practiceScore);
        }
        if (typeof entry?.examScore === 'number') {
            examScores.push(entry.examScore);
        }
    }

    const avgPracticeScore =
        practiceScores.length > 0
            ? Math.round(practiceScores.reduce((a, b) => a + b, 0) / practiceScores.length)
            : 0;
    const avgExamScore =
        examScores.length > 0
            ? Math.round(examScores.reduce((a, b) => a + b, 0) / examScores.length)
            : 0;

    let totalScoring = 0;
    if (practiceScores.length > 0 && examScores.length > 0) {
        totalScoring = Math.round(avgPracticeScore * 0.4 + avgExamScore * 0.6);
    } else if (examScores.length > 0) {
        totalScoring = avgExamScore;
    } else if (practiceScores.length > 0) {
        totalScoring = avgPracticeScore;
    }

    const badge: 'gold' | 'silver' | 'bronze' | null =
        totalScoring >= 90 ? 'gold' : totalScoring >= 75 ? 'silver' : totalScoring >= 50 ? 'bronze' : null;

    return {
        level,
        totalPages,
        practicePagesScored: practiceScores.length,
        examPagesScored: examScores.length,
        avgPracticeScore,
        avgExamScore,
        totalScoring,
        badge,
    };
}
