import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    ClipboardCheck,
    CheckCircle2,
    XCircle,
    RotateCcw,
    BookText,
    Trophy,
    Shuffle,
    Volume2,
    ArrowRight,
} from 'lucide-react';
import { IqroLevelData } from '../../types';
import {
    useTranslation,
    TranslationKeys,
    languages,
} from '../../contexts/LanguageContext';
import {
    getCachedClientIpSeed,
    resolveClientIpSeed,
} from '../../utils/clientIpSeed';
import {
    selectPageExamQuestions,
    ExamQuestion,
} from '../../data/iqroExamBank';
import { useIqroScores } from '../../hooks/useIqroScores';
import { translateTexts } from '../../services/geminiService';
import { speakWithWebSpeech, stopWebSpeech } from '../../utils/webSpeech';

interface ExamViewProps {
    levelData: IqroLevelData;
    initialPageIndex?: number;
    onGoToScoring?: () => void;
}

const EXAM_TRANSLATION_CACHE_PREFIX = 'iqro_exam_tr_v1_';

const ExamView: React.FC<ExamViewProps> = ({
    levelData,
    initialPageIndex = 0,
    onGoToScoring,
}) => {
    const { t, currentLanguage } = useTranslation();
    const { saveExamScore, getPageScore } = useIqroScores();

    const totalPages = levelData.sections.length;
    const [selectedPageIdx, setSelectedPageIdx] = useState<number>(() =>
        Math.min(Math.max(0, initialPageIndex), Math.max(0, totalPages - 1))
    );
    const [ipSeed, setIpSeed] = useState<string>(() => getCachedClientIpSeed());
    const [attempt, setAttempt] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
    const [submitted, setSubmitted] = useState(false);
    const [translatedOverlay, setTranslatedOverlay] = useState<Record<string, string>>({});
    const [playingStimulusId, setPlayingStimulusId] = useState<string | null>(null);

    useEffect(() => {
        setSelectedPageIdx(
            Math.min(Math.max(0, initialPageIndex), Math.max(0, levelData.sections.length - 1))
        );
    }, [initialPageIndex, levelData.level, levelData.sections.length]);

    useEffect(() => {
        let active = true;
        void resolveClientIpSeed().then((resolved) => {
            if (active && resolved) {
                setIpSeed(resolved);
            }
        });
        return () => {
            active = false;
            stopWebSpeech();
        };
    }, []);

    // Reset answers when page or attempt changes
    useEffect(() => {
        setSelectedAnswers({});
        setSubmitted(false);
    }, [levelData.level, selectedPageIdx, attempt]);

    const { poolCount, questions } = useMemo(
        () =>
            selectPageExamQuestions({
                level: levelData.level,
                pageIndex: selectedPageIdx,
                sections: levelData.sections,
                ipSeed,
                attempt,
                lang: currentLanguage,
                t,
            }),
        [levelData.level, levelData.sections, selectedPageIdx, ipSeed, attempt, currentLanguage, t]
    );

    // Automatically translate PDF bank questions for non-English / non-Indonesian locales
    useEffect(() => {
        if (currentLanguage === 'en' || currentLanguage === 'id') {
            setTranslatedOverlay({});
            return;
        }

        const pdfQuestions = questions.filter((q) => q.source === 'pdf-bank');
        if (pdfQuestions.length === 0) {
            setTranslatedOverlay({});
            return;
        }

        const targetLangName =
            languages.find((l) => l.code === currentLanguage)?.name || 'English';
        const cacheKey = `${EXAM_TRANSLATION_CACHE_PREFIX}${currentLanguage}_v${levelData.level}_p${selectedPageIdx}_a${attempt}`;

        try {
            const cachedRaw = sessionStorage.getItem(cacheKey);
            if (cachedRaw) {
                setTranslatedOverlay(JSON.parse(cachedRaw));
                return;
            }
        } catch {
            // Ignore cache read error
        }

        const payload: Record<string, string> = {};
        pdfQuestions.forEach((q) => {
            payload[`${q.id}__q`] = q.question;
            payload[`${q.id}__exp`] = q.explanation;
            if (!q.arabicOptions) {
                q.options.forEach((opt, i) => {
                    payload[`${q.id}__opt_${i}`] = opt;
                });
            }
        });

        let cancelled = false;
        void translateTexts(payload, targetLangName)
            .then((res) => {
                if (cancelled || !res) return;
                setTranslatedOverlay(res);
                try {
                    sessionStorage.setItem(cacheKey, JSON.stringify(res));
                } catch {
                    // Ignore quota errors
                }
            })
            .catch(() => {
                // Keep English defaults smoothly if translation fails
            });

        return () => {
            cancelled = true;
        };
    }, [currentLanguage, questions, levelData.level, selectedPageIdx, attempt]);

    const localizedQuestions: ExamQuestion[] = useMemo(() => {
        if (currentLanguage === 'en' || currentLanguage === 'id') return questions;
        return questions.map((q) => {
            if (q.source !== 'pdf-bank') return q;
            return {
                ...q,
                question: translatedOverlay[`${q.id}__q`] || q.question,
                explanation: translatedOverlay[`${q.id}__exp`] || q.explanation,
                options: q.arabicOptions
                    ? q.options
                    : q.options.map((opt, i) => translatedOverlay[`${q.id}__opt_${i}`] || opt),
            };
        });
    }, [questions, translatedOverlay, currentLanguage]);

    const answeredCount = localizedQuestions.filter(
        (q) => typeof selectedAnswers[q.id] === 'number'
    ).length;

    const correctCount = useMemo(
        () =>
            localizedQuestions.reduce((sum, q) => {
                return sum + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
            }, 0),
        [localizedQuestions, selectedAnswers]
    );

    const examPct =
        localizedQuestions.length > 0
            ? Math.round((correctCount / localizedQuestions.length) * 100)
            : 0;

    const handleSelectOption = (questionId: string, optionIdx: number) => {
        if (submitted) return;
        setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    };

    const handleSubmitExam = () => {
        if (answeredCount < localizedQuestions.length) return;
        setSubmitted(true);
        saveExamScore({
            level: levelData.level,
            pageIndex: selectedPageIdx,
            correct: correctCount,
            total: localizedQuestions.length,
        });
    };

    const handleRetake = () => {
        stopWebSpeech();
        setPlayingStimulusId(null);
        setAttempt((prev) => prev + 1);
    };

    const handleSpeakArabic = useCallback(async (text: string, id: string) => {
        if (playingStimulusId === id) {
            stopWebSpeech();
            setPlayingStimulusId(null);
            return;
        }
        setPlayingStimulusId(id);
        const status = await speakWithWebSpeech({
            text,
            isArabic: true,
            lang: 'ar-SA',
            rate: 0.72,
        });
        if (status !== 'interrupted') {
            setPlayingStimulusId(null);
        }
    }, [playingStimulusId]);

    const activeSection = levelData.sections[selectedPageIdx];
    const savedPageScore = getPageScore(levelData.level, selectedPageIdx);
    const optionLetters = ['A', 'B', 'C', 'D'];

    if (!activeSection) {
        return <div className="p-8 text-center">{t('materialNotFound')}</div>;
    }

    return (
        <div className="flex flex-col space-y-5 sm:space-y-6 w-full max-w-3xl mx-auto min-w-0">
            {/* 1. Exam Header & Page Dropdown */}
            <div className="space-y-3 border-b border-slate-200 dark:border-slate-700 pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="bg-emerald-600 text-white p-2 rounded-xl shrink-0">
                            <ClipboardCheck size={20} />
                        </div>
                        <div className="min-w-0">
                            <label
                                htmlFor="iqro-exam-page-select"
                                className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5"
                            >
                                {t('examSelectPageLabel' as TranslationKeys)}
                            </label>
                            <select
                                id="iqro-exam-page-select"
                                value={selectedPageIdx}
                                onChange={(e) => setSelectedPageIdx(Number(e.target.value))}
                                className="w-full sm:w-auto max-w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white text-sm font-bold rounded-xl px-3 py-2 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            >
                                {levelData.sections.map((sec, idx) => {
                                    const exScore = getPageScore(levelData.level, idx)?.examScore;
                                    const labelScore =
                                        typeof exScore === 'number' ? ` · ${exScore}%` : '';
                                    return (
                                        <option key={sec.title} value={idx}>
                                            {t('pageLabel')} {idx + 1} · {t(sec.title as TranslationKeys)}{labelScore}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                            <Shuffle size={14} className="text-emerald-600 dark:text-emerald-400" />
                            {t('examPoolSummary' as TranslationKeys, {
                                pool: poolCount,
                                shown: localizedQuestions.length,
                            })}
                        </span>
                        {typeof savedPageScore?.examScore === 'number' && (
                            <>
                                <span aria-hidden="true" className="text-slate-400">·</span>
                                <span className="font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                                    {t('examBestScoreLabel' as TranslationKeys)}: {savedPageScore.examScore}%
                                </span>
                            </>
                        )}
                    </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t('examSubtitleDesc' as TranslationKeys)}
                </p>
            </div>

            {/* 2. Score Result Banner after Submit */}
            {submitted && (
                <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-emerald-600 text-white shrink-0">
                            <Trophy size={24} />
                        </div>
                        <div>
                            <h4 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                                {t('examResultTitle' as TranslationKeys)}
                            </h4>
                            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 tabular-nums font-semibold">
                                {t('examResultSummary' as TranslationKeys, {
                                    correct: correctCount,
                                    total: localizedQuestions.length,
                                    score: examPct,
                                })}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={handleRetake}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 min-h-[44px]"
                        >
                            <RotateCcw size={15} />
                            <span>{t('examRetakeBtn' as TranslationKeys)}</span>
                        </button>
                        {onGoToScoring && (
                            <button
                                type="button"
                                onClick={onGoToScoring}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm min-h-[44px]"
                            >
                                <span>{t('scoringTabLabel' as TranslationKeys)}</span>
                                <ArrowRight size={15} />
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* 3. Five Randomized MCQs */}
            <div className="space-y-4">
                {localizedQuestions.map((q, qIdx) => {
                    const chosen = selectedAnswers[q.id];
                    const isCorrect = submitted && chosen === q.correctIndex;

                    return (
                        <article
                            key={q.id}
                            className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
                                submitted
                                    ? isCorrect
                                        ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/20'
                                        : 'border-red-300 dark:border-red-700 bg-red-50/40 dark:bg-red-950/20'
                                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-blue-card'
                            }`}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="space-y-2 min-w-0 flex-1">
                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                                        <span>
                                            {t('examQuestionNumber' as TranslationKeys, {
                                                num: qIdx + 1,
                                            })}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span>{t(activeSection.title as TranslationKeys)}</span>
                                    </div>
                                    <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                                        {q.question}
                                    </p>
                                </div>

                                {submitted && (
                                    <div className="shrink-0">
                                        {isCorrect ? (
                                            <CheckCircle2
                                                size={22}
                                                className="text-emerald-600 dark:text-emerald-400"
                                            />
                                        ) : (
                                            <XCircle
                                                size={22}
                                                className="text-red-600 dark:text-red-400"
                                            />
                                        )}
                                    </div>
                                )}
                            </div>

                            {q.stimulusArabic && (
                                <div className="flex items-center justify-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                                    <span
                                        dir="rtl"
                                        lang="ar"
                                        className="font-arabic text-3xl sm:text-4xl !leading-[1.95] text-slate-900 dark:text-white text-center break-words"
                                    >
                                        {q.stimulusArabic}
                                    </span>
                                    {submitted && (
                                        <button
                                            type="button"
                                            onClick={() => void handleSpeakArabic(q.stimulusArabic || '', q.id)}
                                            className="p-2 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
                                            aria-label={`${t('soundCharLabel')} ${q.stimulusArabic}`}
                                        >
                                            <Volume2 size={16} />
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* A/B/C/D Shuffled Choices */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {q.options.map((optText, optIdx) => {
                                    const isChosen = chosen === optIdx;
                                    const isRightAnswer = q.correctIndex === optIdx;

                                    let btnStyle =
                                        'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-100 hover:border-emerald-500';
                                    if (!submitted && isChosen) {
                                        btnStyle =
                                            'border-emerald-600 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-950 dark:text-white ring-2 ring-emerald-500/30';
                                    } else if (submitted && isRightAnswer) {
                                        btnStyle =
                                            'border-emerald-600 dark:border-emerald-400 bg-emerald-100 dark:bg-emerald-900/60 text-emerald-950 dark:text-white font-bold';
                                    } else if (submitted && isChosen && !isRightAnswer) {
                                        btnStyle =
                                            'border-red-500 dark:border-red-500 bg-red-100 dark:bg-red-900/50 text-red-900 dark:text-red-100';
                                    }

                                    return (
                                        <button
                                            key={`${q.id}-opt-${optIdx}`}
                                            type="button"
                                            disabled={submitted}
                                            onClick={() => handleSelectOption(q.id, optIdx)}
                                            className={`flex items-center gap-3 p-3 rounded-xl border text-left transition min-h-[48px] ${btnStyle}`}
                                        >
                                            <span className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-xs font-black flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-200">
                                                {optionLetters[optIdx]}
                                            </span>
                                            <span
                                                dir={q.arabicOptions || /[\u0600-\u06FF]/.test(optText) ? 'rtl' : 'ltr'}
                                                className={`${
                                                    q.arabicOptions
                                                        ? 'font-arabic text-2xl sm:text-3xl !leading-[1.8] py-1'
                                                        : 'text-xs sm:text-sm font-semibold'
                                                } break-words flex-1`}
                                            >
                                                {optText}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Answer Key & Explanation */}
                            {submitted && (
                                <div className="p-3 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200 space-y-1">
                                    <p className="font-bold text-emerald-700 dark:text-emerald-300">
                                        {t('examAnswerKeyLabel' as TranslationKeys)}:{' '}
                                        {optionLetters[q.correctIndex]}
                                    </p>
                                    <p className="leading-relaxed">{q.explanation}</p>
                                </div>
                            )}
                        </article>
                    );
                })}
            </div>

            {/* 4. Submit / Next Page Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                <div className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                    {t('examAnsweredCount' as TranslationKeys, {
                        answered: answeredCount,
                        total: localizedQuestions.length,
                    })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {!submitted ? (
                        <button
                            type="button"
                            onClick={handleSubmitExam}
                            disabled={answeredCount < localizedQuestions.length}
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white disabled:text-slate-500 text-xs sm:text-sm font-black shadow-sm transition min-h-[44px]"
                        >
                            <ClipboardCheck size={17} />
                            <span>{t('examSubmitBtn' as TranslationKeys)}</span>
                        </button>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={handleRetake}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-bold min-h-[44px]"
                            >
                                <RotateCcw size={15} />
                                <span>{t('examRetakeBtn' as TranslationKeys)}</span>
                            </button>
                            {selectedPageIdx < totalPages - 1 && (
                                <button
                                    type="button"
                                    onClick={() => setSelectedPageIdx((prev) => prev + 1)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold min-h-[44px]"
                                >
                                    <BookText size={15} />
                                    <span>
                                        {t('examNextPageBtn' as TranslationKeys, {
                                            page: selectedPageIdx + 2,
                                        })}
                                    </span>
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ExamView;
