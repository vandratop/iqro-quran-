
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { correctSound, incorrectSound } from '../../assets/sounds';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { HijaiyahCard } from './HijaiyahCard';
import { IqroLevelData } from '../../types';
import {
    speakWithWebSpeech,
    stopWebSpeech,
} from '../../utils/webSpeech';

interface QuizViewProps {
    levelData: IqroLevelData;
}

const QuizView: React.FC<QuizViewProps> = ({ levelData }) => {
    const [questions, setQuestions] = useState<any[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [quizFinished, setQuizFinished] = useState(false);
    const [isPlayingQuestion, setIsPlayingQuestion] = useState(false);
    const { t } = useTranslation();
    const hoverTimerRef = useRef<number | null>(null);

    const clearHoverTimer = useCallback(() => {
        if (hoverTimerRef.current !== null) {
            window.clearTimeout(hoverTimerRef.current);
            hoverTimerRef.current = null;
        }
    }, []);

    const allItems = useMemo(() =>
        levelData.sections.flatMap((section, sectionIndex) =>
            section.items.map((item, itemIndex) => ({
                ...item,
                id: `${levelData.level}-${sectionIndex}-${itemIndex}`,
            }))
        ),
    [levelData]);
    
    const generateQuestions = useCallback(() => {
        if (allItems.length < 4) {
            setQuestions([]);
            return;
        }

        const numberOfQuestions = Math.min(10, allItems.length);
        const newQuestions = [];
        const usedItems = new Set<string>();

        while (newQuestions.length < numberOfQuestions) {
            const questionItem = allItems[Math.floor(Math.random() * allItems.length)];
            if (usedItems.has(questionItem.id)) {
                continue;
            }
            usedItems.add(questionItem.id);

            const correctAnswer = questionItem.latin;
            let options = [correctAnswer];
            
            while (options.length < 4) {
                const randomDistractor = allItems[Math.floor(Math.random() * allItems.length)];
                if (randomDistractor.latin !== correctAnswer && !options.includes(randomDistractor.latin)) {
                    options.push(randomDistractor.latin);
                }
            }
            
            options = options.sort(() => 0.5 - Math.random());

            newQuestions.push({
                char: questionItem.char,
                latin: questionItem.latin,
                options: options,
                correctAnswer: correctAnswer,
            });
        }
        setQuestions(newQuestions);
    }, [allItems]);

    const resetQuiz = useCallback(() => {
        clearHoverTimer();
        stopWebSpeech();
        generateQuestions();
        setCurrentQuestionIndex(0);
        setScore(0);
        setSelectedAnswer(null);
        setIsCorrect(null);
        setQuizFinished(false);
    }, [clearHoverTimer, generateQuestions]);
    
    useEffect(() => {
        resetQuiz();
        return () => {
            clearHoverTimer();
            stopWebSpeech();
        };
    }, [levelData, resetQuiz, clearHoverTimer]);

    const currentQ = questions[currentQuestionIndex];

    const handleAnswer = (answer: string) => {
        if (selectedAnswer) return;
        setSelectedAnswer(answer);
        const correct = answer === questions[currentQuestionIndex].correctAnswer;
        setIsCorrect(correct);
        
        const audio = new Audio(correct ? correctSound : incorrectSound);
        audio.play().catch(() => {});

        if (correct) setScore(s => s + 1);

        setTimeout(() => {
            if (currentQuestionIndex < questions.length - 1) {
                setCurrentQuestionIndex(i => i + 1);
                setSelectedAnswer(null);
                setIsCorrect(null);
            } else {
                setQuizFinished(true);
            }
        }, 1500);
    };

    const handleHoverArabic = useCallback((char: string) => {
        clearHoverTimer();
        hoverTimerRef.current = window.setTimeout(async () => {
            setIsPlayingQuestion(true);
            const status = await speakWithWebSpeech({
                text: char,
                isArabic: true,
                lang: 'ar-SA',
                rate: 0.72,
            });
            if (status !== 'interrupted') {
                setIsPlayingQuestion(false);
            }
        }, 90);
    }, [clearHoverTimer]);

    const handlePlayQuestionAudio = useCallback(async (char: string) => {
        clearHoverTimer();
        if (isPlayingQuestion) {
            stopWebSpeech();
            setIsPlayingQuestion(false);
            return;
        }
        setIsPlayingQuestion(true);
        const arabicStatus = await speakWithWebSpeech({
            text: char,
            isArabic: true,
            lang: 'ar-SA',
            rate: 0.72,
        });
        if (arabicStatus === 'interrupted') return;
        setIsPlayingQuestion(false);
    }, [clearHoverTimer, isPlayingQuestion]);

    if (questions.length === 0) {
        return (
            <div className="text-center p-8 bg-gray-50 dark:bg-dark-blue-card rounded-2xl border border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">{t('quizNotAvailable' as TranslationKeys)}</h3>
                <p className="text-slate-500 mt-2 text-sm">{t('quizNeedMoreItems')}</p>
            </div>
        );
    }
    
    if (quizFinished) {
        return (
            <div className="text-center p-8 space-y-6 bg-emerald-50 dark:bg-emerald-900/10 rounded-3xl">
                <h3 className="text-3xl font-black text-emerald-dark dark:text-white uppercase tracking-tight">{t('quizComplete' as TranslationKeys)}</h3>
                <p className="text-xl font-bold">{t('yourScore' as TranslationKeys)}: <span className="text-gold-dark text-4xl">{score}</span> / {questions.length}</p>
                <button onClick={resetQuiz} className="bg-emerald-dark text-white px-10 py-3 rounded-2xl font-black shadow-lg hover:bg-opacity-90 active:scale-95 transition">
                    {t('tryAgain' as TranslationKeys)}
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="text-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('question' as TranslationKeys)} {currentQuestionIndex + 1} / {questions.length}</span>
                <h3 className="text-xl font-bold mt-1 text-slate-800 dark:text-white">{t('whatIsTheReading' as TranslationKeys)}</h3>
            </div>

            {/* Quiz Card - Arabic TOP, Latin BOTTOM (visual only) */}
            <div className="max-w-[280px] sm:max-w-[340px] mx-auto">
                <HijaiyahCard 
                    id={`quiz-card-${currentQuestionIndex}`}
                    item={{ char: currentQ.char, latin: currentQ.latin }}
                    level={levelData.level}
                    sectionTitle=""
                    isLoading={false}
                    isPlaying={isPlayingQuestion}
                    onPlay={() => void handlePlayQuestionAudio(currentQ.char)}
                    onHoverArabic={(char) => handleHoverArabic(char)}
                    onHoverLeave={clearHoverTimer}
                    isLarge={true}
                    showLatinText={true}
                    isQuizMode={true}
                />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {currentQ.options.map((opt: string) => {
                    const isLongOpt = opt.length > 16;
                    const optTextClasses = isLongOpt ? 'text-xs sm:text-sm p-3 sm:p-4' : 'text-base sm:text-lg p-4 sm:p-5';
                    return (
                        <button 
                            key={opt}
                            onClick={() => handleAnswer(opt)}
                            disabled={!!selectedAnswer}
                            className={`rounded-2xl font-black shadow-md transition-all border-2 break-words
                                ${optTextClasses}
                                ${selectedAnswer === opt 
                                    ? (isCorrect ? 'bg-emerald-600 border-emerald-500 text-white scale-105' : 'bg-red-500 border-red-400 text-white animate-shake') 
                                    : (selectedAnswer && opt === currentQ.correctAnswer ? 'bg-emerald-100 border-emerald-300 text-emerald-700' : 'bg-white dark:bg-dark-blue border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-200')}
                                disabled:cursor-not-allowed min-h-[64px]`}
                        >
                            {opt}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default QuizView;