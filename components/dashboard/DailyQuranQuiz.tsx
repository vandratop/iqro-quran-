import React, { useState, useMemo } from 'react';
import { HelpCircle, CheckCircle2, XCircle, Trophy, Sparkles, ArrowRight, RotateCcw } from 'lucide-react';
import { quranQuizBank, QuranQuizQuestion } from '../../data/quranQuizData';
import { getLocalDateKey } from '../../hooks/useReadingProgress';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { triggerHaptic } from '../../utils/haptics';

const QUIZ_XP_KEY = 'quran_quiz_xp';
const QUIZ_HISTORY_KEY = 'quran_quiz_history';
const DAILY_QUESTION_COUNT = 3;
const XP_PER_CORRECT = 20;

interface DailyQuizRecord {
  score: number;
  total: number;
  xpEarned: number;
}

function getDailyQuestions(dateKey: string, offset: number = 0): QuranQuizQuestion[] {
  const seed = dateKey
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) + offset * 7;
  const total = quranQuizBank.length;
  const selected: QuranQuizQuestion[] = [];
  const usedIndices = new Set<number>();

  let idx = seed % total;
  while (selected.length < DAILY_QUESTION_COUNT && usedIndices.size < total) {
    if (!usedIndices.has(idx)) {
      usedIndices.add(idx);
      selected.push(quranQuizBank[idx]);
    }
    idx = (idx + 5) % total;
  }
  return selected;
}

function loadTotalXp(): number {
  try {
    const val = Number(localStorage.getItem(QUIZ_XP_KEY));
    return Number.isFinite(val) && val >= 0 ? val : 0;
  } catch {
    return 0;
  }
}

function loadTodayRecord(dateKey: string): DailyQuizRecord | null {
  try {
    const raw = localStorage.getItem(QUIZ_HISTORY_KEY);
    if (!raw) return null;
    const history = JSON.parse(raw);
    return history?.[dateKey] ?? null;
  } catch {
    return null;
  }
}

const DailyQuranQuiz: React.FC = () => {
  const { t } = useTranslation();
  const todayKey = useMemo(() => getLocalDateKey(), []);

  const [totalXp, setTotalXp] = useState<number>(loadTotalXp);
  const [todayRecord, setTodayRecord] = useState<DailyQuizRecord | null>(() => loadTodayRecord(todayKey));
  const [practiceRound, setPracticeRound] = useState<number>(0);

  const questions = useMemo(
    () => getDailyQuestions(todayKey, practiceRound),
    [todayKey, practiceRound]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionFinished, setSessionFinished] = useState(false);

  const currentQuestion = questions[currentIndex];
  const isBonusMode = practiceRound > 0;
  const showCompletedCard = (todayRecord !== null && !isBonusMode && !sessionFinished) || sessionFinished;

  const handleSelectOption = (optionIndex: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIndex);
    if (optionIndex === currentQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
      triggerHaptic('success');
    } else {
      triggerHaptic('error');
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }

    const finalScore = correctCount;
    const earnedXp = finalScore * XP_PER_CORRECT;
    const updatedXp = totalXp + earnedXp;

    setTotalXp(updatedXp);
    try {
      localStorage.setItem(QUIZ_XP_KEY, String(updatedXp));
      if (!isBonusMode) {
        const raw = localStorage.getItem(QUIZ_HISTORY_KEY);
        const history = raw ? JSON.parse(raw) : {};
        const record: DailyQuizRecord = {
          score: finalScore,
          total: questions.length,
          xpEarned: earnedXp,
        };
        history[todayKey] = record;
        localStorage.setItem(QUIZ_HISTORY_KEY, JSON.stringify(history));
        setTodayRecord(record);
      }
    } catch (err) {
      console.error('Failed to save quiz progress:', err);
    }
    triggerHaptic('success');
    setSessionFinished(true);
  };

  const handleStartBonusPractice = () => {
    setPracticeRound((prev) => prev + 1);
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setSessionFinished(false);
  };

  const displayedScore = sessionFinished ? correctCount : todayRecord?.score ?? 0;
  const displayedTotal = sessionFinished ? questions.length : todayRecord?.total ?? DAILY_QUESTION_COUNT;
  const displayedXp = sessionFinished ? correctCount * XP_PER_CORRECT : todayRecord?.xpEarned ?? 0;

  return (
    <section
      aria-label={t('dailyQuranQuiz' as TranslationKeys)}
      className="bg-white dark:bg-dark-blue-card rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden min-w-0"
    >
      <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-emerald-dark/10 via-transparent to-gold-dark/10 dark:from-emerald-dark/30 dark:to-slate-800 border-b border-gray-100 dark:border-gray-700 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center shrink-0">
            <HelpCircle size={22} />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-emerald-dark dark:text-white leading-tight">
              {t('dailyQuranQuiz' as TranslationKeys)}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t('dailyQuizSubtitle' as TranslationKeys)}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gold-dark/15 text-gold-dark dark:bg-gold-light/15 dark:text-gold-light text-xs font-extrabold">
          <Trophy size={14} />
          <span>
            {t('quizTotalXp' as TranslationKeys)}: {totalXp} XP
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {showCompletedCard ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center">
              <Sparkles size={32} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-emerald-dark dark:text-white">
                {t('quizCompletedToday' as TranslationKeys)}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                {t('quizScoreSummary' as TranslationKeys, {
                  score: displayedScore,
                  total: displayedTotal,
                })}
              </p>
              <span className="inline-block mt-2 px-3 py-1 rounded-full bg-gold-dark/15 text-gold-dark dark:text-gold-light text-xs font-bold">
                {t('quizXpEarned' as TranslationKeys, { xp: displayedXp })}
              </span>
            </div>

            <button
              type="button"
              onClick={handleStartBonusPractice}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-dark hover:opacity-90 text-white font-bold text-sm transition min-h-[44px]"
            >
              <RotateCcw size={16} />
              <span>{t('quizBonusPractice' as TranslationKeys)}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 text-xs font-semibold text-gray-500 dark:text-gray-400">
              <span className="px-2.5 py-1 rounded-full bg-emerald-dark/10 text-emerald-dark dark:bg-emerald-light/15 dark:text-emerald-light font-bold">
                {currentQuestion.category === 'Tajwid'
                  ? t('quizCatTajwid' as TranslationKeys)
                  : t('quizCatQuran' as TranslationKeys)}
              </span>
              <span>
                {t('quizQuestionProgress' as TranslationKeys, {
                  current: currentIndex + 1,
                  total: questions.length,
                })}
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-emerald-dark dark:bg-emerald-light transition-all duration-300"
                style={{ width: `${((currentIndex + (selectedOption !== null ? 1 : 0)) / questions.length) * 100}%` }}
              />
            </div>

            <div className="space-y-3">
              <p className="text-base font-bold text-gray-900 dark:text-white leading-snug">
                {t(`quiz_${currentQuestion.id.replace(/-/g, '_')}_q` as TranslationKeys)}
              </p>

              {currentQuestion.arabicSnippet && (
                <div
                  className="bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-4 text-center font-arabic text-2xl sm:text-3xl !leading-[2.4] text-emerald-dark dark:text-emerald-light break-words"
                  dir="rtl"
                  lang="ar"
                >
                  {currentQuestion.arabicSnippet}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((option, idx) => {
                const isAnswered = selectedOption !== null;
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                const optionLabel = t(`quiz_${currentQuestion.id.replace(/-/g, '_')}_opt${idx}` as TranslationKeys);

                let btnStyle =
                  'bg-gray-50 dark:bg-slate-800/70 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 hover:border-emerald-dark dark:hover:border-emerald-light';
                if (isAnswered) {
                  if (isCorrect) {
                    btnStyle =
                      'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold';
                  } else if (isSelected) {
                    btnStyle =
                      'bg-red-50 dark:bg-red-900/30 border-red-500 text-red-700 dark:text-red-300';
                  } else {
                    btnStyle =
                      'bg-gray-50 dark:bg-slate-800/40 border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm transition flex items-center justify-between gap-2 min-h-[48px] ${btnStyle}`}
                  >
                    <span>{optionLabel || option}</span>
                    {isAnswered && isCorrect && (
                      <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <XCircle size={18} className="text-red-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div className="space-y-3 pt-1 animate-fade-in">
                <div
                  className={`p-4 rounded-xl text-sm border ${
                    selectedOption === currentQuestion.correctIndex
                      ? 'bg-emerald-50/80 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-amber-50/80 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <p className="font-bold mb-1">
                    {selectedOption === currentQuestion.correctIndex
                      ? t('quizCorrectFeedback' as TranslationKeys)
                      : t('quizIncorrectFeedback' as TranslationKeys)}
                  </p>
                  <p className="text-xs leading-relaxed opacity-90">
                    {t(`quiz_${currentQuestion.id.replace(/-/g, '_')}_exp` as TranslationKeys)}
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-dark hover:opacity-90 text-white font-bold text-sm transition min-h-[44px]"
                  >
                    <span>
                      {currentIndex + 1 < questions.length
                        ? t('quizNextQuestion' as TranslationKeys)
                        : t('quizFinish' as TranslationKeys)}
                    </span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default DailyQuranQuiz;
