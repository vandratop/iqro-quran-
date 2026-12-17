import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, Bookmark, CheckCircle2, Info, X, Volume2 } from 'lucide-react';
import { useIqroBookmarks, IqroBookmark } from '../../hooks/useIqroBookmarks';
import { IqroItem } from '../../types';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { translateIqroTip } from '../../utils/iqroTipTranslator';
import {
    resolveAccentLocale,
    speakWithWebSpeech,
    stopWebSpeech,
} from '../../utils/webSpeech';

interface HijaiyahCardProps {
    id: string;
    item: IqroItem;
    level: number;
    sectionTitle: string;
    isLoading: boolean;
    isPlaying: boolean;
    isCompleted?: boolean;
    onPlay: (char: string, latin: string, id: string) => void;
    onHoverArabic?: (char: string, id: string) => void;
    onHoverLeave?: () => void;
    isLarge?: boolean;
    showLatinText: boolean;
    isQuizMode?: boolean;
}

const HARAKAT_REGEX = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

export const HijaiyahCard: React.FC<HijaiyahCardProps> = ({
    id,
    item,
    level,
    sectionTitle,
    isLoading,
    isPlaying,
    isCompleted = false,
    onPlay,
    onHoverArabic,
    onHoverLeave,
    isLarge = false,
    showLatinText,
    isQuizMode = false
}) => {
    const { isBookmarked, toggleBookmark } = useIqroBookmarks();
    const { t, currentLanguage, isRTL } = useTranslation();
    const [showTooltip, setShowTooltip] = useState(false);
    const ttsSessionRef = useRef(0);

    const strippedLength = useMemo(
        () => item.char.replace(HARAKAT_REGEX, '').trim().length,
        [item.char]
    );
    const wordCount = useMemo(
        () => item.char.trim().split(/\s+/).filter(Boolean).length,
        [item.char]
    );
    const isLongPhrase = strippedLength > 8 || wordCount > 1;
    const isLargeDisplay = isLarge || isQuizMode;
    const hasArabic = useMemo(() => /[\u0600-\u06FF]/.test(item.char), [item.char]);

    // Deterministic adaptive Arabic typography ladder from large single Hijaiyah letters to long Iqro 5-6 sentences
    const arabicFontClass = useMemo(() => {
        if (isLargeDisplay) {
            if (strippedLength > 75 || wordCount >= 12) return 'text-lg sm:text-xl !leading-[2.2]';
            if (strippedLength > 50 || wordCount >= 9) return 'text-xl sm:text-2xl !leading-[2.2]';
            if (strippedLength > 34 || wordCount >= 6) return 'text-2xl sm:text-3xl !leading-[2.15]';
            if (strippedLength > 24 || wordCount >= 4) return 'text-3xl sm:text-4xl !leading-[2.15]';
            if (strippedLength > 15 || wordCount >= 3) return 'text-4xl sm:text-5xl !leading-[2.15]';
            if (strippedLength > 7) return 'text-5xl sm:text-6xl !leading-[2.1]';
            return 'text-6xl sm:text-7xl !leading-[2.15]';
        }
        if (strippedLength > 75 || wordCount >= 12) return 'text-[15px] sm:text-base !leading-[2.2]';
        if (strippedLength > 50 || wordCount >= 9) return 'text-base sm:text-lg !leading-[2.15]';
        if (strippedLength > 34 || wordCount >= 6) return 'text-lg sm:text-xl !leading-[2.15]';
        if (strippedLength > 22 || wordCount >= 4) return 'text-xl sm:text-2xl !leading-[2.15]';
        if (strippedLength > 12 || wordCount >= 3) return 'text-2xl sm:text-3xl !leading-[2.15]';
        if (strippedLength > 6 || wordCount >= 2) return 'text-3xl sm:text-4xl !leading-[2.15]';
        if (strippedLength > 3) return 'text-4xl sm:text-5xl !leading-[2.15]';
        return 'text-5xl sm:text-6xl !leading-[2.2]';
    }, [isLargeDisplay, strippedLength, wordCount]);

    // Synchronous deterministic translation across all 25 app languages
    const translatedTipText = useMemo(() => {
        if (!item.keterangan) return '';
        return translateIqroTip(item.keterangan, currentLanguage);
    }, [item.keterangan, currentLanguage]);

    const speakMakhrajGuide = useCallback(async () => {
        if (!translatedTipText) return;
        const token = ++ttsSessionRef.current;
        stopWebSpeech();

        const userLocale = await resolveAccentLocale({
            selectedLangCode: currentLanguage,
            hasExplicitTarget: true,
        });
        if (ttsSessionRef.current !== token) return;

        const cleanLatin = item.latin ? item.latin.trim() : '';
        const speechText = cleanLatin ? `${cleanLatin}. ${translatedTipText}` : translatedTipText;

        await speakWithWebSpeech({
            text: speechText,
            lang: userLocale,
            isArabic: currentLanguage === 'ar' && /[\u0600-\u06FF]/.test(translatedTipText),
            rate: 0.92,
        });
    }, [currentLanguage, item.latin, translatedTipText]);

    const closeMakhrajModal = useCallback(() => {
        ttsSessionRef.current += 1;
        stopWebSpeech();
        setShowTooltip(false);
    }, []);

    useEffect(() => {
        return () => {
            ttsSessionRef.current += 1;
            stopWebSpeech();
        };
    }, []);

    useEffect(() => {
        if (!showTooltip) return;
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closeMakhrajModal();
            }
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [showTooltip, closeMakhrajModal]);

    const bookmarked = isBookmarked(id);

    const handleToggleBookmark = (e: React.MouseEvent) => {
        e.stopPropagation();
        const bookmarkItem: IqroBookmark = {
            id,
            level,
            sectionTitle,
            char: item.char,
            latin: item.latin
        };
        toggleBookmark(bookmarkItem);
    };

    const toggleTooltip = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (showTooltip) {
            closeMakhrajModal();
        } else {
            setShowTooltip(true);
            void speakMakhrajGuide();
        }
    };

    const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (isLoading) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPlay(item.char, item.latin, id);
        }
    };

    // 100% opaque high-contrast surfaces to eliminate GPU translucency/layering glitches
    const stateClasses = isPlaying
        ? 'border-amber-500 dark:border-amber-300 ring-2 ring-amber-400/50 bg-amber-50 dark:bg-amber-900'
        : isCompleted && !isQuizMode
            ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-900'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800';

    const arabicTextColorClasses = isPlaying
        ? 'text-slate-950 dark:text-white'
        : isCompleted && !isQuizMode
            ? 'text-emerald-950 dark:text-white'
            : 'text-slate-900 dark:text-slate-100';

    const latinTextColorClasses = isPlaying
        ? 'text-amber-900 dark:text-amber-100'
        : isCompleted && !isQuizMode
            ? 'text-emerald-800 dark:text-emerald-100'
            : 'text-slate-500 dark:text-slate-300';

    const loadingClasses = isLoading
        ? 'cursor-wait'
        : 'cursor-pointer hover:border-emerald-dark dark:hover:border-emerald-light';

    const sizeClasses = isLarge
        ? 'p-6 min-h-[210px]'
        : isLongPhrase
            ? 'px-3 pt-8 pb-7 sm:px-4 sm:pt-9 sm:pb-7'
            : 'px-3 py-5 sm:px-4 sm:py-6';

    const modalArabicTextSize =
        strippedLength > 20 || wordCount >= 4
            ? 'text-lg sm:text-xl leading-relaxed'
            : strippedLength > 6 || wordCount >= 2
                ? 'text-2xl sm:text-3xl leading-relaxed'
                : 'text-4xl leading-normal';

    return (
        <div
            className={`relative group w-full ${isLarge ? 'min-h-[210px]' : 'min-h-[132px] sm:min-h-[150px]'}`}
            onMouseLeave={() => onHoverLeave?.()}
        >
            <div
                role="button"
                tabIndex={isLoading ? -1 : 0}
                onClick={() => {
                    if (!isLoading) onPlay(item.char, item.latin, id);
                }}
                onKeyDown={handleCardKeyDown}
                aria-disabled={isLoading}
                aria-label={`${t('soundCharLabel')} ${item.char}`}
                className={`w-full h-full flex flex-col items-center justify-center rounded-2xl border-2 transition-colors duration-150 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark relative select-none shadow-sm ${stateClasses} ${loadingClasses} ${sizeClasses}`}
            >
                {isLoading && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-white/90 dark:bg-slate-900/90">
                        <Loader2 className="animate-spin h-8 w-8 text-emerald-dark dark:text-emerald-light" />
                    </div>
                )}

                <div
                    className={`w-full flex-1 flex flex-col items-center justify-center ${isLoading ? 'opacity-20' : 'opacity-100'}`}
                >
                    <span
                        onMouseEnter={() => {
                            if (!isLoading && hasArabic && onHoverArabic) {
                                onHoverArabic(item.char, id);
                            }
                        }}
                        onMouseLeave={() => onHoverLeave?.()}
                        className={`${hasArabic ? `font-arabic ${arabicFontClass}` : 'font-sans font-extrabold text-sm sm:text-base uppercase tracking-wide leading-snug'} block w-full px-1 break-words rounded-lg hover:text-emerald-dark dark:hover:text-emerald-300 transition-colors ${arabicTextColorClasses}`}
                        dir={hasArabic ? 'rtl' : 'ltr'}
                        lang={hasArabic ? 'ar' : undefined}
                    >
                        {item.char}
                    </span>

                    {(showLatinText || isQuizMode) && item.latin && (
                        <span
                            className={`${latinTextColorClasses} font-bold tracking-wider break-words w-full px-1 select-text ${isQuizMode || isLarge ? 'text-base sm:text-lg mt-3' : 'text-[10px] sm:text-xs mt-1.5'}`}
                        >
                            {item.latin}
                        </span>
                    )}
                </div>

                {isCompleted && !isPlaying && !isLoading && !isQuizMode && (
                    <div className="absolute top-2 left-2 bg-white dark:bg-emerald-950 rounded-full p-0.5 shadow-sm border border-emerald-300 dark:border-emerald-500 pointer-events-none">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300" />
                    </div>
                )}
            </div>

            {item.keterangan && !isQuizMode && (
                <div className="absolute top-1.5 right-1.5 z-10">
                    <button
                        type="button"
                        onClick={toggleTooltip}
                        className={`p-1.5 rounded-xl transition-colors shadow-sm ${showTooltip ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300 hover:text-emerald-600 border border-slate-200 dark:border-slate-600'}`}
                        aria-label={t('showPronunciationTip')}
                        title={t('hijaiyahMakhrajTitle' as TranslationKeys)}
                    >
                        <Info size={14} />
                    </button>
                </div>
            )}

            {showTooltip && item.keterangan && typeof document !== 'undefined' && createPortal(
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
                    onClick={closeMakhrajModal}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={`iqro-makhraj-modal-title-${id}`}
                >
                    <div
                        dir={isRTL ? 'rtl' : 'ltr'}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-md bg-white dark:bg-dark-blue-card rounded-2xl border-2 border-emerald-500/40 shadow-2xl p-5 sm:p-6 space-y-4"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="min-w-[3.5rem] max-w-[9rem] min-h-[3.5rem] px-2.5 py-1.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 flex items-center justify-center shrink-0">
                                    <span
                                        dir={hasArabic ? 'rtl' : 'ltr'}
                                        lang={hasArabic ? 'ar' : undefined}
                                        className={`${hasArabic ? `font-arabic ${modalArabicTextSize}` : 'font-sans text-sm font-bold'} text-emerald-dark dark:text-emerald-300 text-center break-words`}
                                    >
                                        {item.char}
                                    </span>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                                        {t('hijaiyahMakhrajTitle' as TranslationKeys)}
                                    </p>
                                    <h2
                                        id={`iqro-makhraj-modal-title-${id}`}
                                        className="text-lg font-extrabold text-slate-900 dark:text-white break-words"
                                    >
                                        {item.latin || sectionTitle}
                                    </h2>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={closeMakhrajModal}
                                aria-label={t('close' as TranslationKeys)}
                                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 min-h-[38px] min-w-[38px] flex items-center justify-center shrink-0"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                            {translatedTipText}
                        </p>

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => onPlay(item.char, item.latin, id)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold min-h-[40px]"
                            >
                                <Volume2 size={15} />
                                <span>{item.latin || t('soundCharLabel' as TranslationKeys)}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => void speakMakhrajGuide()}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-emerald-800 text-white text-xs font-bold min-h-[40px]"
                            >
                                <Volume2 size={15} />
                                <span>{t('makhraj3dBtnListenGuide' as TranslationKeys)}</span>
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {!isQuizMode && (
                <button
                    type="button"
                    onClick={handleToggleBookmark}
                    className="absolute bottom-1.5 right-1.5 z-10 p-1 text-slate-400 dark:text-slate-400 hover:text-gold-dark transition-opacity opacity-75 group-hover:opacity-100 focus:opacity-100"
                    aria-label={bookmarked ? t('removeBookmark') : t('addBookmark')}
                >
                    <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} className={bookmarked ? 'text-gold-dark' : ''} />
                </button>
            )}
        </div>
    );
};
