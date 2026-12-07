
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Volume2 } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { speakWithWebSpeech, startAutoSpeak, stopWebSpeech } from '../utils/webSpeech';

const WELCOME_GREETING_SPEECH = 'Assalamualaikum warahmatullahi wabarakatuh';

const Welcome: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
    const { t } = useTranslation();
    const greetingLine = t('greeting' as TranslationKeys);
    const texts = useMemo(
        () => [greetingLine, "Warahmatullahi", "Wabarakatuh", "Ahlan wa Sahlan"],
        [greetingLine]
    );
    const [currentText, setCurrentText] = useState("");
    const [textIndex, setTextIndex] = useState(0);
    const [charIndex, setCharIndex] = useState(0);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const stopAuto = startAutoSpeak({
            text: WELCOME_GREETING_SPEECH,
            isArabic: true,
            lang: 'ar-SA',
            rate: 0.9,
            forceEvenIfDisabled: true,
            onStart: () => setIsSpeaking(true),
            onEnd: () => setIsSpeaking(false),
        });

        return () => {
            stopAuto();
            stopWebSpeech();
        };
    }, []);

    useEffect(() => {
        sessionStorage.setItem('hasSeenWelcome', 'true');

        const typingSpeed = 100;
        const bufferTime = 500;
        const totalChars = texts.join("").length;
        const totalNewlines = texts.length - 1;
        const totalTypingDuration = (totalChars + totalNewlines) * typingSpeed + bufferTime;

        const navigateTimer = setTimeout(() => {
            stopWebSpeech();
            onFinish();
            navigate('/login');
        }, totalTypingDuration);

        return () => clearTimeout(navigateTimer);
    }, [navigate, onFinish, texts]);

    useEffect(() => {
        if (textIndex >= texts.length) return;

        const typingTimer = setTimeout(() => {
            if (charIndex < texts[textIndex].length) {
                setCurrentText(prev => prev + texts[textIndex][charIndex]);
                setCharIndex(prev => prev + 1);
            } else {
                if (textIndex < texts.length - 1) {
                    setCurrentText(prev => prev + '\n');
                }
                setTextIndex(prev => prev + 1);
                setCharIndex(0);
            }
        }, 100);

        return () => clearTimeout(typingTimer);
    }, [charIndex, textIndex, texts]);

    const handleReplayGreeting = () => {
        void speakWithWebSpeech({
            text: WELCOME_GREETING_SPEECH,
            isArabic: true,
            lang: 'ar-SA',
            rate: 0.9,
            onStart: () => setIsSpeaking(true),
            onEnd: () => setIsSpeaking(false),
        });
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-soft-white dark:bg-dark-blue px-4">
            <div className="flex flex-col items-center justify-center text-center">
                <div className="w-36 h-36 sm:w-40 sm:h-40 mx-auto mb-5 rounded-full overflow-hidden shadow-lg border-2 border-gold-dark dark:border-gold-light bg-white flex items-center justify-center">
                    <img
                        src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
                        alt="IQRO Quran Digital Logo"
                        className="w-full h-full object-cover"
                    />
                </div>
                <p className="text-xl sm:text-2xl font-extrabold tracking-wide text-emerald-dark dark:text-emerald-light">
                    IQRO QURAN
                </p>
                <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-300 mt-1 mb-6 max-w-md px-2">
                    {t('appSlogan' as TranslationKeys)}
                </p>
                <h1 className="text-4xl md:text-6xl font-bold text-emerald-dark dark:text-emerald-light whitespace-pre-wrap font-arabic">
                    {currentText}
                    <span className="animate-ping">|</span>
                </h1>
                <button
                    type="button"
                    onClick={handleReplayGreeting}
                    aria-label={t('greeting' as TranslationKeys)}
                    className={`mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition min-h-[40px] ${
                        isSpeaking
                            ? 'bg-emerald-dark text-white border-emerald-dark animate-pulse'
                            : 'bg-white/90 dark:bg-dark-blue-card text-emerald-dark dark:text-emerald-light border-emerald-dark/20 dark:border-emerald-light/25 hover:bg-emerald-50 dark:hover:bg-slate-800'
                    }`}
                >
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>{WELCOME_GREETING_SPEECH}</span>
                </button>
            </div>
        </div>
    );
};

export default Welcome;