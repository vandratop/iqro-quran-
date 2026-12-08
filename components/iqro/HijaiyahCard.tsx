import React, { useState, useMemo } from 'react';
import { Loader2, Bookmark, CheckCircle2, Info, X } from 'lucide-react';
import { useIqroBookmarks, IqroBookmark } from '../../hooks/useIqroBookmarks';
import { IqroItem } from '../../types';
import { useTranslation } from '../../contexts/LanguageContext';
import { translateIqroTip } from '../../utils/iqroTipTranslator';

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
    const { t, currentLanguage } = useTranslation();
    const [showTooltip, setShowTooltip] = useState(false);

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
        setShowTooltip(prev => !prev);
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
                    >
                        {showTooltip ? <X size={14} /> : <Info size={14} />}
                    </button>

                    {showTooltip && (
                        <div
                            className="absolute top-full right-0 mt-2 w-48 sm:w-60 max-w-[70vw] bg-slate-900 text-white text-[11px] sm:text-xs p-3 rounded-xl shadow-2xl z-30 border border-slate-700 text-left"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <p className="font-bold mb-1 text-emerald-light border-b border-slate-700 pb-1 flex items-center gap-1 uppercase tracking-tighter">
                                <Info size={12} /> {t('tipTitle')}
                            </p>
                            <p className="leading-relaxed opacity-95 italic">
                                {translatedTipText}
                            </p>
                            <div className="absolute bottom-full right-3 -mb-1 border-8 border-transparent border-b-slate-900"></div>
                        </div>
                    )}
                </div>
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
