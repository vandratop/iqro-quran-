import React, { useState, useCallback, useEffect, useRef } from 'react';
import { tajwidData } from '../../data/tajwidData';
import { Volume2, ChevronDown, Bookmark } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { speakWithWebSpeech, stopWebSpeech } from '../../utils/webSpeech';
import BookmarksView from './BookmarksView';

// Define color mapping for Tajwid rules
const tajwidColors: { [key: string]: string } = {
    "Izhar Halqi": "text-green-600 dark:text-green-400",
    "Idgham": "text-blue-600 dark:text-blue-400",
    "Idgham Bi Ghunnah (dengan dengung)": "text-blue-500 dark:text-blue-300",
    "Idgham Bila Ghunnah (tanpa dengung)": "text-blue-700 dark:text-blue-500",
    "Iqlab": "text-purple-600 dark:text-purple-400",
    "Ikhfa' Haqiqi": "text-amber-600 dark:text-amber-400",
    "Mad Thobi'i (Asli)": "text-red-600 dark:text-red-400",
};

interface TajwidViewProps {
    onNavigateToStudy?: () => void;
}

const TajwidView: React.FC<TajwidViewProps> = ({ onNavigateToStudy }) => {
    const { t } = useTranslation();
    const [playingAudio, setPlayingAudio] = useState<string | null>(null);
    const hoverTimerRef = useRef<number | null>(null);

    const clearHoverTimer = useCallback(() => {
        if (hoverTimerRef.current !== null) {
            window.clearTimeout(hoverTimerRef.current);
            hoverTimerRef.current = null;
        }
    }, []);

    useEffect(() => {
        return () => {
            clearHoverTimer();
            stopWebSpeech();
        };
    }, [clearHoverTimer]);

    const renderHighlighted = (text: string, highlight?: string, ruleColorClass?: string) => {
        if (!highlight) return text;
        const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
        return <>{parts.map((part, i) => 
            part.toLowerCase() === highlight.toLowerCase()
            ? <span key={i} className={`bg-emerald-200 dark:bg-emerald-700/50 rounded px-1 font-bold ${ruleColorClass}`}>{part}</span> 
            : part
        )}</>;
    };

    // Arabic-only slow Middle-Eastern TTS on cursor hover
    const hoverArabicAudio = useCallback((text: string, id: string) => {
        clearHoverTimer();
        hoverTimerRef.current = window.setTimeout(async () => {
            setPlayingAudio(id);
            const status = await speakWithWebSpeech({
                text,
                isArabic: true,
                lang: 'ar-SA',
                rate: 0.72,
            });
            if (status !== 'interrupted') {
                setPlayingAudio(null);
            }
        }, 90);
    }, [clearHoverTimer]);

    // Arabic-only slow Middle-Eastern TTS on click
    const playArabicAudio = useCallback(async (text: string, id: string) => {
        clearHoverTimer();
        if (playingAudio === id) {
            stopWebSpeech();
            setPlayingAudio(null);
            return;
        }
        
        setPlayingAudio(id);
        const status = await speakWithWebSpeech({
            text,
            isArabic: true,
            lang: 'ar-SA',
            rate: 0.72,
        });
        if (status !== 'interrupted') {
            setPlayingAudio(null);
        }
    }, [clearHoverTimer, playingAudio]);

    return (
        <div className="space-y-3 sm:space-y-4 min-w-0">
            {tajwidData.map((rule, index) => {
                const ruleId = `rule-${index}`;
                const ruleColorClass = tajwidColors[rule.rule] || rule.colorClass || "text-gray-800 dark:text-gray-200";
                const localizedRuleName = t(`tajwidRule${index}Name` as TranslationKeys);
                const localizedRuleExp = t(`tajwidRule${index}Exp` as TranslationKeys);
                
                return (
                    <details key={index} className="group bg-gray-50 dark:bg-dark-blue rounded-lg transition-all duration-300 open:bg-emerald-light/10 dark:open:bg-emerald-dark/20 overflow-hidden min-w-0">
                        <summary className="font-semibold text-base sm:text-lg cursor-pointer list-none flex justify-between items-center gap-2 text-emerald-dark dark:text-white p-3.5 sm:p-4 min-w-0">
                            <span className={`flex-grow text-left min-w-0 break-words min-h-[44px] flex items-center ${ruleColorClass}`}>
                                {localizedRuleName}
                            </span>
                            <ChevronDown className="text-gray-400 group-open:rotate-180 transition-transform shrink-0" />
                        </summary>
                        <div className="px-3.5 sm:px-4 pb-4 space-y-3 text-gray-700 dark:text-gray-300 min-w-0">
                            <p className="text-sm break-words">
                                {localizedRuleExp}
                            </p>
                            {rule.letters && (
                                <p className="break-words">
                                    <strong>{t('tajwidLettersLabel')}</strong>{' '}
                                    <span
                                        onClick={() => void playArabicAudio(rule.letters || '', `${ruleId}-letters-ar`)}
                                        onMouseEnter={() => hoverArabicAudio(rule.letters || '', `${ruleId}-letters-ar`)}
                                        onMouseLeave={clearHoverTimer}
                                        className={`font-arabic text-xl cursor-pointer ${ruleColorClass}`}
                                        dir="rtl"
                                    >
                                        {rule.letters}
                                    </span>
                                </p>
                            )}
                            
                            {rule.examples && rule.examples.length > 0 && (
                            <div className="space-y-2 min-w-0">
                                <h4 className="font-semibold text-sm sm:text-base">{t('tajwidExamplesLabel')}</h4>
                                {rule.examples.map((ex, exIndex) => (
                                    <div key={exIndex} className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-md bg-gray-100 dark:bg-dark-blue-card min-w-0">
                                        <div 
                                            className="flex-grow min-w-0 min-h-[44px] flex flex-col justify-center"
                                            aria-label={t('listenExampleLabel', { latin: ex.latin })}
                                        >
                                            <p
                                                onClick={() => void playArabicAudio(ex.arabic, `ex-${ruleId}-${exIndex}`)}
                                                onMouseEnter={() => hoverArabicAudio(ex.arabic, `ex-${ruleId}-${exIndex}`)}
                                                onMouseLeave={clearHoverTimer}
                                                className={`font-arabic text-xl sm:text-2xl break-words cursor-pointer ${ruleColorClass}`}
                                                dir="rtl"
                                            >
                                                {renderHighlighted(ex.arabic, ex.highlight, ruleColorClass)}
                                            </p>
                                            <p className="text-xs sm:text-sm italic text-emerald-dark dark:text-emerald-light break-words">
                                                {ex.latin}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button 
                                                type="button"
                                                onClick={() => void playArabicAudio(ex.arabic, `ex-btn-${ruleId}-${exIndex}`)}
                                                className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
                                                aria-label={t('listenExampleLabel', { latin: ex.latin })}
                                            >
                                                <Volume2 className={playingAudio === `ex-btn-${ruleId}-${exIndex}` ? 'text-gold-dark animate-pulse' : ''}/>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            )}
                            
                            {rule.subRules?.map((sub, subIndex) => {
                                const subRuleId = `${ruleId}-sub-${subIndex}`;
                                const subRuleColorClass = tajwidColors[sub.name] || sub.colorClass || ruleColorClass;
                                const localizedSubName = t(`tajwidRule${index}Sub${subIndex}Name` as TranslationKeys);
                                const localizedSubExp = t(`tajwidRule${index}Sub${subIndex}Exp` as TranslationKeys);

                                return (
                                    <div key={subIndex} className="ml-2 sm:ml-4 border-l-2 border-emerald-dark/50 pl-3 sm:pl-4 py-2 space-y-2 min-w-0">
                                        <h4 className={`font-semibold break-words min-h-[44px] flex items-center ${subRuleColorClass}`}>
                                            {localizedSubName}
                                        </h4>
                                        <p className="text-sm break-words">
                                            {localizedSubExp}
                                        </p>
                                        {sub.examples.map((ex, exSubIndex) => (
                                            <div key={exSubIndex} className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-md bg-gray-100 dark:bg-dark-blue-card min-w-0">
                                                <div 
                                                    className="flex-grow min-w-0 min-h-[44px] flex flex-col justify-center"
                                                    aria-label={t('listenExampleLabel', { latin: ex.latin })}
                                                >
                                                    <p
                                                        onClick={() => void playArabicAudio(ex.arabic, `ex-${subRuleId}-${exSubIndex}`)}
                                                        onMouseEnter={() => hoverArabicAudio(ex.arabic, `ex-${subRuleId}-${exSubIndex}`)}
                                                        onMouseLeave={clearHoverTimer}
                                                        className={`font-arabic text-xl sm:text-2xl break-words cursor-pointer ${subRuleColorClass}`}
                                                        dir="rtl"
                                                    >
                                                        {renderHighlighted(ex.arabic, ex.highlight, subRuleColorClass)}
                                                    </p>
                                                    <p className="text-xs sm:text-sm italic text-emerald-dark dark:text-emerald-light break-words">
                                                        {ex.latin}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button 
                                                        type="button"
                                                        onClick={() => void playArabicAudio(ex.arabic, `ex-btn-${subRuleId}-${exSubIndex}`)}
                                                        className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
                                                        aria-label={t('listenExampleLabel', { latin: ex.latin })}
                                                    >
                                                        <Volume2 className={playingAudio === `ex-btn-${subRuleId}-${exSubIndex}` ? 'text-gold-dark animate-pulse' : ''}/>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })}
                        </div>
                    </details>
                );
            })}

            {/* Embedded Iqro Bookmarks section at bottom of Tajwid view */}
            <div className="pt-6 mt-6 border-t border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center gap-2.5 text-emerald-dark dark:text-white">
                    <Bookmark size={18} className="text-gold-dark shrink-0" />
                    <h3 className="font-bold text-base sm:text-lg">
                        {t('bookmarksMode')}
                    </h3>
                </div>
                <BookmarksView onNavigate={() => onNavigateToStudy?.()} />
            </div>
        </div>
    );
};

export default TajwidView;
