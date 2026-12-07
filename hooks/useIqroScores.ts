import { useState, useEffect, useCallback } from 'react';
import {
    IqroScoresStore,
    LevelScoreSummary,
    readIqroScores,
    recordPracticePageScore,
    recordExamPageScore,
    markExamStarted,
    computeLevelScoreSummary,
    getPageScoreKey,
    IQRO_SCORES_EVENT,
} from '../utils/iqroScores';

export const useIqroScores = () => {
    const [scores, setScores] = useState<IqroScoresStore>(() => readIqroScores());

    useEffect(() => {
        const handleUpdate = () => {
            setScores(readIqroScores());
        };
        window.addEventListener(IQRO_SCORES_EVENT, handleUpdate);
        window.addEventListener('iqro-sync-updated', handleUpdate);
        return () => {
            window.removeEventListener(IQRO_SCORES_EVENT, handleUpdate);
            window.removeEventListener('iqro-sync-updated', handleUpdate);
        };
    }, []);

    const savePracticeScore = useCallback(
        (params: {
            level: number;
            pageIndex: number;
            practicedCount: number;
            totalCount: number;
            aiScore?: number;
        }) => {
            const updated = recordPracticePageScore(params);
            setScores(updated);
        },
        []
    );

    const startExamTimer = useCallback((level: number, pageIndex: number) => {
        const updated = markExamStarted(level, pageIndex);
        setScores(updated);
    }, []);

    const saveExamScore = useCallback(
        (params: {
            level: number;
            pageIndex: number;
            correct: number;
            total: number;
            answers?: Record<string, number>;
            expired?: boolean;
        }) => {
            const updated = recordExamPageScore(params);
            setScores(updated);
        },
        []
    );

    const getPageScore = useCallback(
        (level: number, pageIndex: number) => scores[getPageScoreKey(level, pageIndex)],
        [scores]
    );

    const getLevelSummary = useCallback(
        (level: number, totalPages: number): LevelScoreSummary =>
            computeLevelScoreSummary(level, totalPages, scores),
        [scores]
    );

    return {
        scores,
        savePracticeScore,
        startExamTimer,
        saveExamScore,
        getPageScore,
        getLevelSummary,
    };
};
