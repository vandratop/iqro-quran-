
import React, { useState, useCallback, useRef } from 'react';
import { tajwidData } from '../../data/tajwidData';
import { Volume2, Loader2, ChevronDown } from 'lucide-react';
import { speakText, AudioPlaybackControls } from '../../services/geminiService'; // FIX: Changed to speakText and imported AudioPlaybackControls
import { useTranslation } from '../../contexts/LanguageContext';

// Define color mapping for Tajwid rules
const tajwidColors: { [key: string]: string } = {
    "Izhar Halqi": "text-green-600 dark:text-green-400",
    "Idgham": "text-blue-600 dark:text-blue-400",
    "Idgham Bi Ghunnah": "text-blue-500 dark:text-blue-300",
    "Idgham Bila Ghunnah": "text-blue-700 dark:text-blue-500",
    "Iqlab": "text-purple-600 dark:text-purple-400",
    "Ikhfa' Haqiqi": "text-amber-600 dark:text-amber-400",
    "Mad Thobi'i (Asli)": "text-red-600 dark:text-red-400",
};

const TajwidView: React.FC = () => {
    const { t, currentLanguage } = useTranslation();
    const [loadingAudio, setLoadingAudio] = useState<string | null>(null);
    const [playingAudio, setPlayingAudio] = useState<string | null>(null);
    // FIX: currentAudioPlaybackRef now uses AudioPlaybackControls
    const currentAudioPlaybackRef = useRef<AudioPlaybackControls | null>(null); // Store current playback to stop it

    const renderHighlighted = (text: string, highlight?: string, ruleColorClass?: string) => {
        if (!highlight) return text;
        const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
        return <>{parts.map((part, i) => 
            part.toLowerCase() === highlight.toLowerCase()
            ? <span key={i} className={`bg-emerald-200 dark:bg-emerald-700/50 rounded px-1 font-bold ${ruleColorClass}`}>{part}</span> 
            : part
        )}</>;
    };

    // FIX: Modified playAudio to handle isArabicContent and primaryWebSpeechLang correctly
    const playAudio = useCallback(async (text: string, id: string, isArabicContent: boolean = false) => {
        if (loadingAudio) return; // Prevent multiple audio loads
        
        // Stop currently playing audio if any
        if (currentAudioPlaybackRef.current) {
            currentAudioPlaybackRef.current.stop(); // Use the stop method from controls
            if (playingAudio === id) { // If clicking the same item, just stop and exit
                setPlayingAudio(null);
                currentAudioPlaybackRef.current = null;
                return;
            }
        }
        
        setLoadingAudio(id);
        try {
            // Determine primary language for Web Speech API
            const primaryWebSpeechLang = currentLanguage === 'id' ? 'id-ID' : 'en-US';
            const langHint = isArabicContent ? 'Arabic' : (currentLanguage === 'id' ? 'Indonesian' : 'English');

            // speakText now returns an AudioPlayback object
            const playback = await speakText(
                text, 
                'Kore', 
                langHint, 
                isArabicContent, 
                undefined, 
                true // Force Web Speech API for all Tajwid content
            );
            
            // Call play() on the AudioPlayback object to start audio and get controls
            const controls = playback.play(); // Get controls directly
            currentAudioPlaybackRef.current = controls; // Store the controls object directly
            setPlayingAudio(id);
            // Set onended callback on the returned controls
            controls.controls.onended = () => { // Access onended via controls.controls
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
                const ruleColorClass = tajwidColors[rule.rule] || "text-gray-800 dark:text-gray-200";
                
                return (
                    <details key={index} className="group bg-gray-50 dark:bg-dark-blue rounded-lg transition-all duration-300 open:bg-emerald-light/10 dark:open:bg-emerald-dark/20 overflow-hidden min-w-0">
                        <summary className="font-semibold text-base sm:text-lg cursor-pointer list-none flex justify-between items-center gap-2 text-emerald-dark dark:text-white p-3.5 sm:p-4 min-w-0">
                            <span 
                                className={`flex-grow text-left min-w-0 break-words ${ruleColorClass}`} 
                                // FIX: Pass false for isArabicContent as this is an Indonesian explanation
                                onClick={(e) => { e.stopPropagation(); playAudio(`${rule.rule}. ${rule.explanation}`, `${ruleId}-summary`, false); }}
                                style={{ minHeight: '44px', display: 'flex', alignItems: 'center' }} // Accessibility touch target
                                aria-label={t('listenRuleExplanation', { rule: rule.rule })}
                            >
                                {rule.rule}
                            </span>
                            <ChevronDown className="text-gray-400 group-open:rotate-180 transition-transform shrink-0" />
                        </summary>
                        <div className="px-3.5 sm:px-4 pb-4 space-y-3 text-gray-700 dark:text-gray-300 min-w-0">
                            <p className="text-sm break-words">
                                <span 
                                    // FIX: Pass false for isArabicContent as this is an Indonesian explanation
                                    onClick={() => playAudio(rule.explanation, `${ruleId}-explanation`, false)}
                                    className="cursor-pointer hover:underline"
                                    aria-label={t('listenExplanation', { rule: rule.rule })}
                                >
                                    {rule.explanation}
                                </span>
                            </p>
                            {rule.letters && (
                                <p className="break-words">
                                    <strong
                                        // FIX: Pass false for isArabicContent as this is an Indonesian explanation of letters
                                        onClick={() => playAudio(`${t('tajwidLettersLabel')} ${rule.letters}`, `${ruleId}-letters`, false)}
                                        className="cursor-pointer hover:underline"
                                        aria-label={t('listenRuleLetters', { rule: rule.rule })}
                                    >
                                        {t('tajwidLettersLabel')}
                                    </strong>{' '}
                                    <span className={`font-arabic text-xl ${ruleColorClass}`} dir="rtl">
                                        {rule.letters}
                                    </span>
                                </p>
                            )}
                            
                            <div className="space-y-2 min-w-0">
                                <h4 className="font-semibold text-sm sm:text-base">{t('tajwidExamplesLabel')}</h4>
                                {rule.examples?.map((ex, exIndex) => (
                                    <div key={exIndex} className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-md bg-gray-100 dark:bg-dark-blue-card min-w-0">
                                        <div 
                                            // FIX: Pass true for isArabicContent as ex.arabic is Arabic text
                                            onClick={() => playAudio(ex.arabic, `ex-${ruleId}-${exIndex}`, true)}
                                            className="cursor-pointer flex-grow min-w-0 min-h-[44px] flex flex-col justify-center" // Accessibility touch target
                                            aria-label={t('listenExampleLabel', { latin: ex.latin })}
                                        >
                                            <p className={`font-arabic text-xl sm:text-2xl break-words ${ruleColorClass}`} dir="rtl">{renderHighlighted(ex.arabic, ex.highlight, ruleColorClass)}</p>
                                            <p className="text-xs sm:text-sm italic text-emerald-dark dark:text-emerald-light break-words">{ex.latin}</p>
                                        </div>
                                        <button 
                                            // FIX: Pass true for isArabicContent as ex.arabic is Arabic text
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
                            
                            {rule.subRules?.map((sub, subIndex) => {
                                const subRuleId = `${ruleId}-sub-${subIndex}`;
                                const subRuleColorClass = tajwidColors[sub.name] || ruleColorClass; // Sub-rules might have specific colors

                                return (
                                    <div key={subIndex} className="ml-2 sm:ml-4 border-l-2 border-emerald-dark/50 pl-3 sm:pl-4 py-2 space-y-2 min-w-0">
                                        <h4 
                                            className={`font-semibold break-words ${subRuleColorClass}`}
                                            // FIX: Pass false for isArabicContent as this is an Indonesian explanation
                                            onClick={() => playAudio(`${sub.name}. ${sub.explanation}`, `${subRuleId}-summary`, false)}
                                            style={{ minHeight: '44px', display: 'flex', alignItems: 'center' }} // Accessibility touch target
                                            aria-label={t('listenRuleExplanation', { rule: sub.name })}
                                        >
                                            {sub.name}
                                        </h4>
                                        <p className="text-sm break-words">
                                            <span 
                                                // FIX: Pass false for isArabicContent as this is an Indonesian explanation
                                                onClick={() => playAudio(sub.explanation, `${subRuleId}-explanation`, false)}
                                                className="cursor-pointer hover:underline"
                                                aria-label={t('listenExplanation', { rule: sub.name })}
                                            >
                                                {sub.explanation}
                                            </span>
                                        </p>
                                        {sub.examples.map((ex, exSubIndex) => (
                                            <div key={exSubIndex} className="flex items-center justify-between gap-2 p-2.5 sm:p-3 rounded-md bg-gray-100 dark:bg-dark-blue-card min-w-0">
                                                <div 
                                                    // FIX: Pass true for isArabicContent as ex.arabic is Arabic text
                                                    onClick={() => playAudio(ex.arabic, `ex-${subRuleId}-${exSubIndex}`, true)}
                                                    className="cursor-pointer flex-grow min-w-0 min-h-[44px] flex flex-col justify-center" // Accessibility touch target
                                                    aria-label={t('listenExampleLabel', { latin: ex.latin })}
                                                >
                                                    <p className={`font-arabic text-xl sm:text-2xl break-words ${subRuleColorClass}`} dir="rtl">{renderHighlighted(ex.arabic, ex.highlight, subRuleColorClass)}</p>
                                                    <p className="text-xs sm:text-sm italic text-emerald-dark dark:text-emerald-light break-words">{ex.latin}</p>
                                                </div>
                                                <button 
                                                    // FIX: Pass true for isArabicContent as ex.arabic is Arabic text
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
