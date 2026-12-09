import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
    ClipboardCheck,
    CheckCircle2,
    XCircle,
    BookText,
    Trophy,
    ChevronDown,
    Volume2,
    ArrowRight,
    Clock,
    Lock,
    AlertTriangle,
    Play,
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
import { EXAM_DURATION_SECONDS } from '../../utils/iqroScores';
import { useIqroScores } from '../../hooks/useIqroScores';
import { useIqroProgress } from '../../hooks/useIqroProgress';
import { translateTexts } from '../../services/geminiService';
import { speakWithWebSpeech, stopWebSpeech } from '../../utils/webSpeech';

interface ExamViewProps {
    levelData: IqroLevelData;
    initialPageIndex?: number;
    onGoToScoring?: () => void;
    onGoToStudyPage?: (pageIndex: number) => void;
    onGoToPracticePage?: (pageIndex: number) => void;
}

const EXAM_TRANSLATION_CACHE_PREFIX = 'iqro_exam_tr_v2_';

function formatCountdown(seconds: number): string {
    const clamped = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const ExamView: React.FC<ExamViewProps> = ({
    levelData,
    initialPageIndex = 0,
    onGoToScoring,
    onGoToStudyPage,
    onGoToPracticePage,
}) => {
    const { t, currentLanguage, isRTL } = useTranslation();
    const { startExamTimer, saveExamScore, getPageScore } = useIqroScores();
    const { progress } = useIqroProgress();

    const totalPages = levelData.sections.length;
    const [selectedPageIdx, setSelectedPageIdx] = useState<number>(() =>
        Math.min(Math.max(0, initialPageIndex), Math.max(0, totalPages - 1))
    );
    const [ipSeed, setIpSeed] = useState<string>(() => getCachedClientIpSeed());
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
    const [translatedOverlay, setTranslatedOverlay] = useState<Record<string, string>>({});
    const [playingStimulusId, setPlayingStimulusId] = useState<string | null>(null);
    const [secondsLeft, setSecondsLeft] = useState<number>(EXAM_DURATION_SECONDS);
    const autoSubmittingRef = useRef(false);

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

    const activeSection = levelData.sections[selectedPageIdx];
    const activeItems = activeSection?.items || [];
    const studyTotalCount = activeItems.length;
    const studyReadCount = useMemo(
        () =>
            activeItems.filter((_, idx) =>
                Boolean(progress[`${levelData.level}-${selectedPageIdx}-${idx}`])
            ).length,
        [activeItems, progress, levelData.level, selectedPageIdx]
    );
    const isStudyDone = studyTotalCount > 0 && studyReadCount >= studyTotalCount;

    const savedPageScore = getPageScore(levelData.level, selectedPageIdx);
    const practiceDoneCount = Math.min(
        studyTotalCount,
        savedPageScore?.practicePracticedCount ?? 0
    );
    const isPracticeDone = studyTotalCount > 0 && practiceDoneCount >= studyTotalCount;

    const isLocked = Boolean(
        savedPageScore?.examLocked || typeof savedPageScore?.examScore === 'number'
    );
    const isExamUnlocked = isLocked || (isStudyDone && isPracticeDone);

    // Deterministic 1x attempt selection per IP & page
    const { questions } = useMemo(
        () =>
            selectPageExamQuestions({
                level: levelData.level,
                pageIndex: selectedPageIdx,
                sections: levelData.sections,
                ipSeed,
                attempt: 0,
                lang: currentLanguage,
                t,
            }),
        [levelData.level, levelData.sections, selectedPageIdx, ipSeed, currentLanguage, t]
    );

    // Start 5-minute countdown ONLY when page prerequisites (Study + Practice) are completed and exam is unsubmitted
    useEffect(() => {
        autoSubmittingRef.current = false;
        if (!isExamUnlocked) {
            setSelectedAnswers({});
            setSecondsLeft(EXAM_DURATION_SECONDS);
            return;
        }
        if (isLocked) {
            setSelectedAnswers(savedPageScore?.examAnswers || {});
            setSecondsLeft(0);
            return;
        }
        setSelectedAnswers({});
        startExamTimer(levelData.level, selectedPageIdx);
    }, [
        levelData.level,
        selectedPageIdx,
        isExamUnlocked,
        isLocked,
        savedPageScore?.examAnswers,
        startExamTimer,
    ]);

    // Automatically translate PDF bank questions only if not already pre-translated locally
    useEffect(() => {
        if (currentLanguage === 'en' || currentLanguage === 'id') {
            setTranslatedOverlay({});
            return;
        }

        const pdfQuestions = questions.filter(
            (q) => q.source === 'pdf-bank' && !q.preTranslated
        );
        if (pdfQuestions.length === 0) {
            setTranslatedOverlay({});
            return;
        }

        const cleanLangName =
            languages.find((l) => l.code === currentLanguage)?.name?.split('(')[0].trim() ||
            'English';
        const cacheKey = `${EXAM_TRANSLATION_CACHE_PREFIX}${currentLanguage}_v${levelData.level}_p${selectedPageIdx}`;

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
        void translateTexts(payload, cleanLangName)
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
    }, [currentLanguage, questions, levelData.level, selectedPageIdx]);

    const localizedQuestions: ExamQuestion[] = useMemo(() => {
        if (currentLanguage === 'en' || currentLanguage === 'id') return questions;
        return questions.map((q) => {
            if (q.source !== 'pdf-bank' || q.preTranslated) return q;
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

    const effectiveAnswers = isLocked
        ? savedPageScore?.examAnswers || selectedAnswers
        : selectedAnswers;

    const answeredCount = localizedQuestions.filter(
        (q) => typeof effectiveAnswers[q.id] === 'number'
    ).length;

    const correctCount = useMemo(() => {
        if (isLocked && typeof savedPageScore?.examCorrect === 'number') {
            return savedPageScore.examCorrect;
        }
        return localizedQuestions.reduce((sum, q) => {
            return sum + (effectiveAnswers[q.id] === q.correctIndex ? 1 : 0);
        }, 0);
    }, [isLocked, savedPageScore?.examCorrect, localizedQuestions, effectiveAnswers]);

    const examPct =
        isLocked && typeof savedPageScore?.examScore === 'number'
            ? savedPageScore.examScore
            : localizedQuestions.length > 0
              ? Math.round((correctCount / localizedQuestions.length) * 100)
              : 0;

    const submitLockedExam = useCallback(
        (expired: boolean) => {
            if (isLocked) return;
            const total = localizedQuestions.length;
            const correct = localizedQuestions.reduce((sum, q) => {
                return sum + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
            }, 0);
            saveExamScore({
                level: levelData.level,
                pageIndex: selectedPageIdx,
                correct,
                total,
                answers: selectedAnswers,
                expired,
            });
        },
        [isLocked, localizedQuestions, selectedAnswers, saveExamScore, levelData.level, selectedPageIdx]
    );

    // 5-minute ticking countdown & auto-submit on expiry (only when unlocked & active)
    useEffect(() => {
        if (!isExamUnlocked || isLocked) return;

        const startedAt = savedPageScore?.examStartedAt || Date.now();
        const computeRemaining = () => {
            const elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
            return Math.max(0, EXAM_DURATION_SECONDS - elapsedSec);
        };

        const initialRem = computeRemaining();
        setSecondsLeft(initialRem);
        if (initialRem === 0 && !autoSubmittingRef.current) {
            autoSubmittingRef.current = true;
            submitLockedExam(true);
            return;
        }

        const timerId = window.setInterval(() => {
            const rem = computeRemaining();
            setSecondsLeft(rem);
            if (rem === 0 && !autoSubmittingRef.current) {
                autoSubmittingRef.current = true;
                window.clearInterval(timerId);
                submitLockedExam(true);
            }
        }, 1000);

        return () => window.clearInterval(timerId);
    }, [isExamUnlocked, isLocked, savedPageScore?.examStartedAt, submitLockedExam]);

    const handleSelectOption = (questionId: string, optionIdx: number) => {
        if (isLocked) return;
        setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    };

    const handleSubmitExam = () => {
        if (isLocked || answeredCount < localizedQuestions.length) return;
        submitLockedExam(false);
    };

    const handleSpeakArabic = useCallback(
        async (text: string, id: string) => {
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
        },
        [playingStimulusId]
    );

    const optionLetters = ['A', 'B', 'C', 'D'];
    const isTimerLow = isExamUnlocked && !isLocked && secondsLeft <= 60;

    if (!activeSection) {
        return <div className="p-8 text-center">{t('materialNotFound')}</div>;
    }

    return (
        <div className="flex flex-col space-y-5 sm:space-y-6 w-full max-w-3xl mx-auto min-w-0 relative">
            {/* Floating viewport-fixed 5-minute countdown timer matching ScrollButtons behavior */}
            {isExamUnlocked && !isLocked && (
                <div
                    className={`fixed top-20 sm:top-24 ${
                        isRTL ? 'left-4' : 'right-4'
                    } z-40 pointer-events-none transition-all duration-300`}
                >
                    <div
                        role="timer"
                        aria-live="polite"
                        className={`pointer-events-auto inline-flex flex-col items-center px-3.5 sm:px-4 py-2 rounded-2xl border-2 shadow-2xl backdrop-blur-md transition-all ${
                            isTimerLow
                                ? 'bg-red-600/95 border-red-300 text-white animate-pulse'
                                : 'bg-emerald-dark/95 dark:bg-slate-900/95 border-emerald-400/80 text-white'
                        }`}
                    >
                        <span
                            className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider leading-tight ${
                                isTimerLow ? 'text-red-100' : 'text-emerald-200'
                            }`}
                        >
                            {t('examTimerLabel' as TranslationKeys)}
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5 text-base sm:text-lg font-black tabular-nums leading-none">
                            <Clock size={16} className="shrink-0" />
                            <span>{formatCountdown(secondsLeft)}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* 1. Exam Header, Page Dropdown, Best Score & Pedoman Proses Exam Dropdown */}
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
                                    const entry = getPageScore(levelData.level, idx);
                                    const secTotal = sec.items.length;
                                    const secRead = sec.items.filter((_, i) =>
                                        Boolean(progress[`${levelData.level}-${idx}-${i}`])
                                    ).length;
                                    const secStudyDone = secTotal > 0 && secRead >= secTotal;
                                    const secPracticeDone =
                                        secTotal > 0 &&
                                        (entry?.practicePracticedCount ?? 0) >= secTotal;
                                    const exScore = entry?.examScore;
                                    const secSubmitted = Boolean(
                                        entry?.examLocked || typeof exScore === 'number'
                                    );
                                    const secUnlocked =
                                        secSubmitted || (secStudyDone && secPracticeDone);
                                    const statusText = secSubmitted
                                        ? ` · ✓ ${exScore ?? 0}%`
                                        : secUnlocked
                                          ? ' · ✓'
                                          : ' · 🔒';
                                    return (
                                        <option key={sec.title} value={idx}>
                                            {t('pageLabel')} {idx + 1} · {t(sec.title as TranslationKeys)}
                                            {statusText}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                            {isLocked || !isExamUnlocked ? <Lock size={13} /> : <Trophy size={13} />}
                            {t('examBestScoreLabel' as TranslationKeys)}:{' '}
                            {isLocked
                                ? examPct
                                : typeof savedPageScore?.examScore === 'number'
                                  ? savedPageScore.examScore
                                  : 0}
                            %
                        </span>
                    </div>
                </div>

                {/* Collapsible Dropdown: Pedoman Proses Exam */}
                <details className="group rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 overflow-hidden">
                    <summary className="cursor-pointer list-none flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100/50 dark:hover:bg-amber-900/20 transition min-h-[42px]">
                        <span className="flex items-center gap-2 min-w-0">
                            <Lock size={15} className="shrink-0 text-amber-600 dark:text-amber-400" />
                            <span>{t('howToExamRulesHeading' as TranslationKeys)}</span>
                        </span>
                        <ChevronDown
                            size={16}
                            className="shrink-0 text-amber-700 dark:text-amber-300 group-open:rotate-180 transition-transform"
                        />
                    </summary>
                    <div className="px-4 pb-3.5 pt-2 border-t border-amber-200/70 dark:border-amber-800/50">
                        <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 list-disc pl-5">
                            <li>{t('howToExamRule1' as TranslationKeys)}</li>
                            <li>{t('howToExamRule2' as TranslationKeys)}</li>
                            <li>{t('howToExamRule3' as TranslationKeys)}</li>
                            <li>{t('howToExamRule4' as TranslationKeys)}</li>
                        </ul>
                    </div>
                </details>

                {isExamUnlocked && !isLocked && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-900 dark:text-amber-200">
                        <AlertTriangle size={15} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                        <span>{t('examOneAttemptWarning' as TranslationKeys)}</span>
                    </div>
                )}
            </div>

            {/* Gate Card when Study or Practice for selected page is NOT yet completed */}
            {!isExamUnlocked ? (
                <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-5 sm:p-7 space-y-5 shadow-sm">
                    <div className="text-center space-y-2.5 max-w-lg mx-auto">
                        <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-900/70 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                            <Lock size={28} />
                        </div>
                        <h4 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                            {t('examGateBlockedTitle' as TranslationKeys, {
                                page: selectedPageIdx + 1,
                            })}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {t('examGateBlockedDesc' as TranslationKeys, {
                                page: selectedPageIdx + 1,
                            })}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {/* Study Prerequisite Status Card */}
                        <div
                            className={`rounded-2xl border p-4 space-y-3 bg-white dark:bg-slate-900/70 ${
                                isStudyDone
                                    ? 'border-emerald-300 dark:border-emerald-700'
                                    : 'border-amber-300 dark:border-amber-700'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                                    <BookText size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    <span>{t('examGateStudyStatus' as TranslationKeys)}</span>
                                </span>
                                <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                        isStudyDone
                                            ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                                            : 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300'
                                    }`}
                                >
                                    {isStudyDone ? <CheckCircle2 size={12} /> : <Lock size={12} />}
                                    <span>
                                        {isStudyDone
                                            ? t('examGateDone' as TranslationKeys)
                                            : t('examGateIncomplete' as TranslationKeys)}
                                    </span>
                                </span>
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                                    <span>{t('iqroReadProgressLabel' as TranslationKeys)}</span>
                                    <span>
                                        {studyReadCount} / {studyTotalCount}
                                    </span>
                                </div>
                                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-300 ${
                                            isStudyDone ? 'bg-emerald-500' : 'bg-amber-500'
                                        }`}
                                        style={{
                                            width: `${
                                                studyTotalCount > 0
                                                    ? Math.round((studyReadCount / studyTotalCount) * 100)
                                                    : 0
                                            }%`,
                                        }}
                                    />
                                </div>
                            </div>

                            {onGoToStudyPage && (
                                <button
                                    type="button"
                                    onClick={() => onGoToStudyPage(selectedPageIdx)}
                                    className={`w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition min-h-[42px] ${
                                        isStudyDone
                                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
                                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                                    }`}
                                >
                                    <BookText size={14} />
                                    <span>
                                        {t('examGateGoStudyBtn' as TranslationKeys, {
                                            page: selectedPageIdx + 1,
                                        })}
                                    </span>
                                </button>
                            )}
                        </div>

                        {/* Practice Prerequisite Status Card */}
                        <div
                            className={`rounded-2xl border p-4 space-y-3 bg-white dark:bg-slate-900/70 ${
                                isPracticeDone
                                    ? 'border-emerald-300 dark:border-emerald-700'
                                    : 'border-amber-300 dark:border-amber-700'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                                    <Play size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    <span>{t('examGatePracticeStatus' as TranslationKeys)}</span>
                                </span>
                                <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                        isPracticeDone
                                            ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                                            : 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300'
                                    }`}
                                >
                                    {isPracticeDone ? <CheckCircle2 size={12} /> : <Lock size={12} />}
                                    <span>
                                        {isPracticeDone
                                            ? t('examGateDone' as TranslationKeys)
                                            : t('examGateIncomplete' as TranslationKeys)}
                                    </span>
                                </span>
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                                    <span>{t('practicePracticedCountLabel' as TranslationKeys)}</span>
                                    <span>
                                        {practiceDoneCount} / {studyTotalCount}
                                    </span>
                                </div>
                                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-300 ${
                                            isPracticeDone ? 'bg-emerald-500' : 'bg-amber-500'
                                        }`}
                                        style={{
                                            width: `${
                                                studyTotalCount > 0
                                                    ? Math.round((practiceDoneCount / studyTotalCount) * 100)
                                                    : 0
                                            }%`,
                                        }}
                                    />
                                </div>
                            </div>

                            {onGoToPracticePage && (
                                <button
                                    type="button"
                                    onClick={() => onGoToPracticePage(selectedPageIdx)}
                                    className={`w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition min-h-[42px] ${
                                        isPracticeDone
                                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
                                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                                    }`}
                                >
                                    <Play size={14} />
                                    <span>
                                        {t('examGateGoPracticeBtn' as TranslationKeys, {
                                            page: selectedPageIdx + 1,
                                        })}
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <>

            {/* 2. Locked Score Result Banner after 1x Submit or 5m Timer Expiry */}
            {isLocked && (
                <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 p-4 sm:p-5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

                        {onGoToScoring && (
                            <button
                                type="button"
                                onClick={onGoToScoring}
                                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm min-h-[44px] shrink-0"
                            >
                                <span>{t('scoringTabLabel' as TranslationKeys)}</span>
                                <ArrowRight size={15} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200 pt-2 border-t border-emerald-200 dark:border-emerald-800">
                        <Lock size={14} className="shrink-0" />
                        <span>
                            {savedPageScore?.examExpired
                                ? t('examTimeExpiredNotice' as TranslationKeys)
                                : t('examLockedBanner' as TranslationKeys)}
                        </span>
                    </div>
                </div>
            )}

            {/* 3. Five Randomized MCQs */}
            <div className="space-y-4">
                {localizedQuestions.map((q, qIdx) => {
                    const chosen = effectiveAnswers[q.id];
                    const isCorrect = isLocked && chosen === q.correctIndex;

                    return (
                        <article
                            key={q.id}
                            className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
                                isLocked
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

                                {isLocked && (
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
                                    {isLocked && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                void handleSpeakArabic(q.stimulusArabic || '', q.id)
                                            }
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
                                    if (!isLocked && isChosen) {
                                        btnStyle =
                                            'border-emerald-600 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-950 dark:text-white ring-2 ring-emerald-500/30';
                                    } else if (isLocked && isRightAnswer) {
                                        btnStyle =
                                            'border-emerald-600 dark:border-emerald-400 bg-emerald-100 dark:bg-emerald-900/60 text-emerald-950 dark:text-white font-bold';
                                    } else if (isLocked && isChosen && !isRightAnswer) {
                                        btnStyle =
                                            'border-red-500 dark:border-red-500 bg-red-100 dark:bg-red-900/50 text-red-900 dark:text-red-100';
                                    }

                                    return (
                                        <button
                                            key={`${q.id}-opt-${optIdx}`}
                                            type="button"
                                            disabled={isLocked}
                                            onClick={() => handleSelectOption(q.id, optIdx)}
                                            className={`flex items-center gap-3 p-3 rounded-xl border text-left transition min-h-[48px] ${btnStyle}`}
                                        >
                                            <span className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-xs font-black flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-200">
                                                {optionLetters[optIdx]}
                                            </span>
                                            <span
                                                dir={
                                                    q.arabicOptions || /[\u0600-\u06FF]/.test(optText)
                                                        ? 'rtl'
                                                        : 'ltr'
                                                }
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
                            {isLocked && (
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
                    {!isLocked ? (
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
                            {onGoToScoring && (
                                <button
                                    type="button"
                                    onClick={onGoToScoring}
                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white text-xs sm:text-sm font-bold min-h-[44px]"
                                >
                                    <span>{t('scoringTabLabel' as TranslationKeys)}</span>
                                    <ArrowRight size={15} />
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
                </>
            )}
        </div>
    );
};

export default ExamView;
