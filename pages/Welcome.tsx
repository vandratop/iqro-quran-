
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';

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
    const navigate = useNavigate();

    useEffect(() => {
        sessionStorage.setItem('hasSeenWelcome', 'true');

        const typingSpeed = 100;
        const bufferTime = 500;
        const totalChars = texts.join("").length;
        const totalNewlines = texts.length - 1;
        const totalTypingDuration = (totalChars + totalNewlines) * typingSpeed + bufferTime;

        const navigateTimer = setTimeout(() => {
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

    return (
        <div className="flex items-center justify-center min-h-screen bg-soft-white dark:bg-dark-blue px-4">
            <div className="flex flex-col items-center justify-center text-center">
                <div className="w-36 h-36 sm:w-40 sm:h-40 mx-auto mb-8 rounded-full overflow-hidden shadow-lg border-2 border-gold-dark dark:border-gold-light bg-white flex items-center justify-center">
                    <video
                        src="/assets/aistudio/IQRO_Quran_logo_4fd1d23e.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        aria-label="IQRO Quran Digital Logo"
                        className="w-full h-full object-cover"
                    />
                </div>
                <h1 className="text-4xl md:text-6xl font-bold text-emerald-dark dark:text-emerald-light whitespace-pre-wrap font-arabic">
                    {currentText}
                    <span className="animate-ping">|</span>
                </h1>
            </div>
        </div>
    );
};

export default Welcome;