import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useIqroBookmarks, IqroBookmark } from '../../hooks/useIqroBookmarks';
import { BookmarkX as NoBookmarkIcon, BookmarkMinus, Play, Pause } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { speakWithWebSpeech, stopWebSpeech } from '../../utils/webSpeech';

interface BookmarksViewProps {
    onNavigate: (level: number) => void;
}

const BookmarksView: React.FC<BookmarksViewProps> = ({ onNavigate }) => {
    const { bookmarks, toggleBookmark } = useIqroBookmarks();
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

    const handleHoverArabic = useCallback((char: string, id: string) => {
        clearHoverTimer();
        hoverTimerRef.current = window.setTimeout(async () => {
            setPlayingAudio(id);
            const status = await speakWithWebSpeech({
                text: char,
                isArabic: true,
                lang: 'ar-SA',
                rate: 0.72,
            });
            if (status !== 'interrupted') {
                setPlayingAudio(null);
            }
        }, 90);
    }, [clearHoverTimer]);

    const handlePlayAudio = useCallback(async (char: string, id: string) => {
        clearHoverTimer();
        if (playingAudio === id) {
            stopWebSpeech();
            setPlayingAudio(null);
            return;
        }

        setPlayingAudio(id);
        const arabicStatus = await speakWithWebSpeech({
            text: char,
            isArabic: true,
            lang: 'ar-SA',
            rate: 0.72,
        });
        if (arabicStatus === 'interrupted') return;
        setPlayingAudio(null);
    }, [clearHoverTimer, playingAudio]);

    if (bookmarks.length === 0) {
        return (
            <div className="text-center p-8 flex flex-col items-center space-y-2 text-gray-500 dark:text-gray-400">
                <NoBookmarkIcon size={48} className="mb-2"/>
                <h3 className="font-semibold text-lg">{t('noBookmarksIqro' as TranslationKeys)}</h3>
                <p className="text-sm">{t('bookmarkInstructionIqro' as TranslationKeys)}</p>
            </div>
        );
    }

    const groupedBookmarks = bookmarks.reduce((acc: Record<number, IqroBookmark[]>, item) => {
        (acc[item.level] = acc[item.level] || []).push(item);
        return acc;
    }, {} as Record<number, IqroBookmark[]>);

    return (
        <div className="space-y-4">
            {Object.entries(groupedBookmarks).sort(([a], [b]) => Number(a) - Number(b)).map(([level, items]) => (
                <div key={level}>
                    <h3 
                        className="font-bold text-lg mb-2 text-emerald-dark dark:text-white cursor-pointer"
                        onClick={() => onNavigate(Number(level))}
                    >
                       {t('iqroLevel' as TranslationKeys)} {level}
                    </h3>
                    <div className="space-y-2">
                        {(items as IqroBookmark[]).map(item => (
                            <div key={item.id} className="bg-gray-50 dark:bg-dark-blue p-3 rounded-lg flex justify-between items-center gap-2 group min-w-0">
                                <div onClick={() => onNavigate(item.level)} className="cursor-pointer flex-grow min-w-0">
                                    <p className="font-semibold flex flex-wrap items-center gap-2 min-w-0">
                                        <span
                                            className="font-arabic text-xl sm:text-2xl leading-relaxed break-words hover:text-emerald-dark dark:hover:text-emerald-light transition-colors"
                                            dir="rtl"
                                            onMouseEnter={() => handleHoverArabic(item.char, item.id)}
                                            onMouseLeave={clearHoverTimer}
                                        >
                                            {item.char}
                                        </span>
                                        <span className="break-words text-sm sm:text-base text-slate-600 dark:text-slate-300">
                                            {item.latin}
                                        </span>
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 break-words">{t(item.sectionTitle as TranslationKeys) || item.sectionTitle}</p>
                                </div>
                                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                    <button
                                        onClick={() => void handlePlayAudio(item.char, item.id)}
                                        className={`p-2 rounded-full transition-all min-h-[44px] min-w-[44px] flex items-center justify-center ${
                                            playingAudio === item.id ? 'bg-emerald-600 text-white animate-pulse' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                                        }`}
                                        aria-label={`${t('soundCharLabel')} ${item.char}`}
                                    >
                                        {playingAudio === item.id ? <Pause size={18} /> : <Play size={18} />}
                                    </button>
                                    <button 
                                        onClick={() => toggleBookmark(item)} 
                                        className="p-2 text-gray-400 group-hover:text-red-500 transition-colors rounded-full min-h-[44px] min-w-[44px] flex items-center justify-center"
                                        aria-label={`${t('removeBookmark')} ${item.latin}`}
                                    >
                                        <BookmarkMinus size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default BookmarksView;
