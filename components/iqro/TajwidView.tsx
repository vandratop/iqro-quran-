
import React, { useState, useCallback, useRef } from 'react';
import { tajwidData } from '../../data/tajwidData';
import { Volume2, Loader2, ChevronDown } from 'lucide-react';
import { speakText, AudioPlaybackControls } from '../../services/geminiService';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { getLanguageDisplayName } from '../../utils/quranTranslations';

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

const TajwidView: React.FC = () => {
    const { t, currentLanguage } = useTranslation();
    const [loadingAudio, setLoadingAudio] = useState<string | null>(null);
    const [playingAudio, setPlayingAudio] = useState<string | null>(null);
    const currentAudioPlaybackRef = useRef<AudioPlaybackControls | null>(null);

    const renderHighlighted = (text: string, highlight?: string, ruleColorClass?: string) => {
        if (!highlight) return text;
        const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
        return <>{parts.map((part, i) => 
            part.toLowerCase() === highlight.toLowerCase()
            ? <span key={i} className={`bg-emerald-200 dark:bg-emerald-700/50 rounded px-1 font-bold ${ruleColorClass}`}>{part}</span> 
            : part
        )}</>;
    };

    const playAudio = useCallback(async (text: string, id: string, isArabicContent: boolean = false) => {
        if (loadingAudio) return;
        
        if (currentAudioPlaybackRef.current) {
            currentAudioPlaybackRef.current.stop();
            if (playingAudio === id) {
                setPlayingAudio(null);
                currentAudioPlaybackRef.current = null;
                return;
            }
        }
        
        setLoadingAudio(id);
        try {
            const langHint = isArabicContent ? 'Arabic' : getLanguageDisplayName(currentLanguage);

            const playback = await speakText(
                text, 
                'Kore', 
                langHint, 
                isArabicContent, 
                undefined, 
                true
            );
            
            const controls = playback.play();
            currentAudioPlaybackRef.current = controls;
            setPlayingAudio(id);
            controls.controls.onended = () => {
                setPlayingAudio(null);
                currentAudioPlaybackRef.current = null;
            };
        } catch (error) {
            console.error("Error playing Tajwid example/explanation:", error);
        } finally {
            setLoadingAudio(null);
        }
    }, [loadingAudio, playingAudio, currentLanguage]);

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
                            <span 
                                className={`flex-grow text-left min-w-0 break-words ${ruleColorClass}`} 
                                onClick={(e) => { e.stopPropagation(); playAudio(`${localizedRuleName}. ${localizedRuleExp}`, `${ruleId}-summary`, false); }}
                                style={{ minHeight: '44px', display: 'flex', alignItems: 'center' }}
                                aria-label={t('listenRuleExplanation', { rule: localizedRuleName })}
                            >
                                {localizedRuleName}
                            </span>
                            <ChevronDown className="text-gray-400 group-open:rotate-180 transition-transform shrink-0" />
                        </summary>
                        <div className="px-3.5 sm:px-4 pb-4 space-y-3 text-gray-700 dark:text-gray-300 min-w-0">
                            <p className="text-sm break-words">
                                <span 
                                    onClick={() => playAudio(localizedRuleExp, `${ruleId}-explanation`, false)}
                                    className="cursor-pointer hover:underline"
                                    aria-label={t('listenExplanation', { rule: localizedRuleName })}
                                >
                                    {localizedRuleExp}
                                </span>
                            </p>
                            {rule.letters && (
                                <p className="break-words">
                                    <strong
                                        onClick={() => playAudio(`${t('tajwidLettersLabel')} ${rule.letters}`, `${ruleId}-letters`, false)}
                                        className="cursor-pointer hover:underline"
                                        aria-label={t('listenRuleLetters', { rule: localizedRuleName })}
                                    >
                                        {t('tajwidLettersLabel')}
                                    </strong>{' '}
                                    <span className={`font-arabic text-xl ${ruleColorClass}`} dir="rtl">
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
                                            onClick={() => playAudio(ex.arabic, `ex-${ruleId}-${exIndex}`, true)}
                                            className="cursor-pointer flex-grow min-w-0 min-h-[44px] flex flex-col justify-center"
                                            aria-label={t('listenExampleLabel', { latin: ex.latin })}
                                        >
                                            <p className={`font-arabic text-xl sm:text-2xl break-words ${ruleColorClass}`} dir="rtl">{renderHighlighted(ex.arabic, ex.highlight, ruleColorClass)}</p>
                                            <p className="text-xs sm:text-sm italic text-emerald-dark dark:text-emerald-light break-words">{ex.latin}</p>
                                        </div>
                                        <button 
                                            onClick={() => playAudio(ex.arabic, `ex-btn-${ruleId}-${exIndex}`, true)}
                                            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center"
                                            aria-label={t('listenExampleLabel', { latin: ex.latin })}
                                        >
                                            {loadingAudio === `ex-btn-${ruleId}-${exIndex}` 
                                                ? <Loader2 className="animate-spin" />
                                                : <Volume2 className={playingAudio === `ex-btn-${ruleId}-${exIndex}` ? 'text-gold-dark' : ''}/>
                                            }
                                        </button>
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
                                        <h4 
                                            className={`font-semibold break-words ${subRuleColorClass}`}
                                            onClick={() => playAudio(`${localizedSubName}. ${localizedSubExp}`, `${subRuleId}-summary`, false)}
                                            style={{ minHeight: '44px', display: 'flex', alignItems: 'center' }}
                                            aria-label={t('listenRuleExplanation', { rule: localizedSubName })}
                                        >
                                            {localizedSubName}
                                        </h4>
                                        <p className="text-sm break-words">
                                            <span 
                                                onClick={() => playAudio(localizedSubExp, `${subRuleId}-explanation`, false)}
                                                className="cursor-pointer hover:underline"
                                                aria-label={t('listenExplanation', { rule: localizedSubName })}
                                            >
                                                {localizedSubExp}
                                            </span>
                                        </p>
                                        {sub.examples.map((ex, exSubIndex) => (
                                            <div key={exSubIndex} className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-md bg-gray-100 dark:bg-dark-blue-card min-w-0">
                                                <div 
                                                    onClick={() => playAudio(ex.arabic, `ex-${subRuleId}-${exSubIndex}`, true)}
                                                    className="cursor-pointer flex-grow min-w-0 min-h-[44px] flex flex-col justify-center"
                                                    aria-label={t('listenExampleLabel', { latin: ex.latin })}
                                                >
                                                    <p className={`font-arabic text-xl sm:text-2xl break-words ${subRuleColorClass}`} dir="rtl">{renderHighlighted(ex.arabic, ex.highlight, subRuleColorClass)}</p>
                                                    <p className="text-xs sm:text-sm italic text-emerald-dark dark:text-emerald-light break-words">{ex.latin}</p>
                                                </div>
                                                <button 
                                                    onClick={() => playAudio(ex.arabic, `ex-btn-${subRuleId}-${exSubIndex}`, true)}
                                                    className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center"
                                                    aria-label={t('listenExampleLabel', { latin: ex.latin })}
                                                >
                                                    {loadingAudio === `ex-btn-${subRuleId}-${exSubIndex}` 
                                                        ? <Loader2 className="animate-spin" />
                                                        : <Volume2 className={playingAudio === `ex-btn-${subRuleId}-${exSubIndex}` ? 'text-gold-dark' : ''}/>
                                                    }
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })}
                        </div>
                    </details>
                );
            })}
        </div>
    );
};

export default TajwidView;
