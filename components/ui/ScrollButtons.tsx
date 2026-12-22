import React, { useState, useEffect, useRef } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { useTranslation } from '../../contexts/LanguageContext';

const ScrollButtons: React.FC = () => {
    const { t } = useTranslation();
    const [showUp, setShowUp] = useState(false);
    const [showDown, setShowDown] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const pokeVisibility = () => {
        setIsActive(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            setIsActive(false);
        }, 4200);
    };

    const handleScroll = () => {
        const y = window.scrollY || window.pageYOffset || 0;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        setShowUp(y > 220);
        setShowDown(maxScroll > 220 && y < maxScroll - 140);
        if (y > 220 || (maxScroll > 220 && y < maxScroll - 140)) {
            pokeVisibility();
        }
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        pokeVisibility();
    };

    const scrollToBottom = () => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
        pokeVisibility();
    };

    useEffect(() => {
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
            if (timerRef.current) clearTimeout(timerRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const hasAnyButton = showUp || showDown;
    const visible = hasAnyButton && isActive;

    return (
        <div
            className={`fixed right-2.5 sm:right-4 bottom-[86px] md:bottom-6 z-20 flex flex-col items-center rounded-full border border-white/25 bg-emerald-dark/80 dark:bg-emerald-700/85 backdrop-blur-md shadow-lg transition-all duration-300 ease-out ${
                visible
                    ? 'opacity-90 hover:opacity-100 translate-y-0 scale-100 pointer-events-auto'
                    : 'opacity-0 translate-y-3 scale-95 pointer-events-none'
            }`}
            role="group"
            aria-label="Scroll controls"
        >
            {showUp && (
                <button
                    type="button"
                    onClick={scrollToTop}
                    className={`w-10 h-10 flex items-center justify-center text-white hover:bg-white/15 active:scale-90 transition ${
                        showDown ? 'rounded-t-full border-b border-white/20' : 'rounded-full'
                    }`}
                    aria-label={t('scrollTop')}
                    title={t('scrollTop')}
                >
                    <ChevronUp size={20} strokeWidth={2.4} />
                </button>
            )}
            {showDown && (
                <button
                    type="button"
                    onClick={scrollToBottom}
                    className={`w-10 h-10 flex items-center justify-center text-white hover:bg-white/15 active:scale-90 transition ${
                        showUp ? 'rounded-b-full' : 'rounded-full'
                    }`}
                    aria-label={t('scrollBottom')}
                    title={t('scrollBottom')}
                >
                    <ChevronDown size={20} strokeWidth={2.4} />
                </button>
            )}
        </div>
    );
};

export default ScrollButtons;