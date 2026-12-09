export interface PageScoreEntry {
    practiceScore?: number;
    practicePracticedCount?: number;
    practiceTotalCount?: number;
    practiceAiScore?: number;
    examScore?: number;
    examCorrect?: number;
    examTotal?: number;
    examLocked?: boolean;
    examAnswers?: Record<string, number>;
    examStartedAt?: number;
    examExpired?: boolean;
    examSubmittedAt?: string;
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
export const EXAM_DURATION_SECONDS = 5 * 60; // 5 minutes per page exam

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

export function markExamStarted(level: number, pageIndex: number): IqroScoresStore {
    const store = readIqroScores();
    const key = getPageScoreKey(level, pageIndex);
    const existing = store[key];
    if (existing?.examLocked || typeof existing?.examStartedAt === 'number') {
        return store;
    }

    const updated: IqroScoresStore = {
        ...store,
        [key]: {
            ...existing,
            examStartedAt: Date.now(),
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
    answers?: Record<string, number>;
    expired?: boolean;
}): IqroScoresStore {
    const store = readIqroScores();
    const key = getPageScoreKey(params.level, params.pageIndex);
    const existing = store[key];

    // Enforce 1x attempt lock: once submitted & locked, answers & score cannot be overwritten
    if (existing?.examLocked) {
        return store;
    }

    const pct = params.total > 0 ? Math.round((params.correct / params.total) * 100) : 0;
    const nowIso = new Date().toISOString();

    const updated: IqroScoresStore = {
        ...store,
        [key]: {
            ...existing,
            examScore: pct,
            examCorrect: params.correct,
            examTotal: params.total,
            examLocked: true,
            examAnswers: params.answers ? { ...params.answers } : existing?.examAnswers,
            examExpired: Boolean(params.expired),
            examSubmittedAt: nowIso,
            updatedAt: nowIso,
        },
    };
    writeIqroScores(updated);
    return updated;
}

export const IQRO_PRACTICED_ITEMS_KEY = 'iqro_practiced_items_v1';

export function clearAllIqroScores(): void {
    try {
        localStorage.removeItem(IQRO_SCORES_KEY);
        localStorage.removeItem(IQRO_PRACTICED_ITEMS_KEY);
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event(IQRO_SCORES_EVENT));
        }
    } catch {
        // Ignore storage errors
    }
}

export function areAllVolumeExamsCompleted(
    level: number,
    totalPages: number,
    store: IqroScoresStore = readIqroScores()
): { done: number; total: number; allCompleted: boolean } {
    if (totalPages <= 0) {
        return { done: 0, total: 0, allCompleted: false };
    }
    let done = 0;
    for (let p = 0; p < totalPages; p++) {
        const entry = store[getPageScoreKey(level, p)];
        if (entry?.examLocked || typeof entry?.examScore === 'number') {
            done++;
        }
    }
    return {
        done,
        total: totalPages,
        allCompleted: done >= totalPages,
    };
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
