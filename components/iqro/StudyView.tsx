import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useIqroProgress } from '../../hooks/useIqroProgress';
import {
    BookText,
    ChevronLeft,
    ChevronRight,
    Lightbulb,
    Lock,
    CheckCircle2,
    AlertTriangle,
    HardDrive,
    X,
} from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { HijaiyahCard } from './HijaiyahCard';
import { IqroLevelData, IqroItem } from '../../types';
import {
    resolveAccentLocale,
    speakWithWebSpeech,
    startAutoSpeak,
    stopWebSpeech,
} from '../../utils/webSpeech';
import { recordLastIqro } from '../../utils/lastLearning';

interface StudyViewProps {
    levelData: IqroLevelData;
    requestedPage?: { pageIndex: number; nonce: number } | null;
}

const StudyView: React.FC<StudyViewProps> = ({ levelData, requestedPage }) => {
    const {
        progress,
        markAsCompleted,
        saveCompletedPageOffline,
        isPageCompletedOffline,
        getLastPageForLevel,
        setLastPageForLevel,
    } = useIqroProgress();
    const { t, currentLanguage } = useTranslation();

    const totalPages = levelData.sections.length;

    const [currentPage, setCurrentPage] = useState<number>(() => {
        const saved = getLastPageForLevel(levelData.level);
        return Math.min(Math.max(0, saved), Math.max(0, levelData.sections.length - 1));
    });
    const [playingAudio, setPlayingAudio] = useState<string | null>(null);
    const [showLatinOnCards, setShowLatinOnCards] = useState(false);
    const [showNextGateModal, setShowNextGateModal] = useState(false);
    const hoverTimerRef = useRef<number | null>(null);
    const gateStopRef = useRef<(() => void) | null>(null);

    const clearHoverTimer = useCallback(() => {
        if (hoverTimerRef.current !== null) {
            window.clearTimeout(hoverTimerRef.current);
            hoverTimerRef.current = null;
        }
    }, []);

    const prevLevelRef = useRef<number>(levelData.level);

    // Restore last page only when switching Iqro levels
    useEffect(() => {
        if (prevLevelRef.current === levelData.level) return;
        prevLevelRef.current = levelData.level;
        const saved = getLastPageForLevel(levelData.level);
        const clamped = Math.min(Math.max(0, saved), Math.max(0, levelData.sections.length - 1));
        setCurrentPage(prev => (prev === clamped ? prev : clamped));
        setShowNextGateModal(false);
    }, [levelData.level, levelData.sections.length, getLastPageForLevel]);

    useEffect(() => {
        if (!requestedPage) return;
        const clamped = Math.min(
            Math.max(0, requestedPage.pageIndex),
            Math.max(0, levelData.sections.length - 1)
        );
        setCurrentPage(clamped);
        setShowNextGateModal(false);
    }, [requestedPage, levelData.sections.length]);

    // Persist active page per level and track global last-learning position
    useEffect(() => {
        setLastPageForLevel(levelData.level, currentPage);
        const activeSection = levelData.sections[currentPage];
        recordLastIqro(levelData.level, currentPage, activeSection?.title);
    }, [levelData.level, currentPage, levelData.sections, setLastPageForLevel]);

    useEffect(() => {
        const handleSync = () => {
            try {
                const rawProgress = localStorage.getItem('iqro_progress');
                if (!rawProgress) {
                    setCurrentPage(0);
                    setShowNextGateModal(false);
                }
            } catch {
                // Ignore storage errors
            }
        };
        window.addEventListener('iqro-sync-updated', handleSync);
        return () => window.removeEventListener('iqro-sync-updated', handleSync);
    }, []);

    useEffect(() => {
        return () => {
            clearHoverTimer();
            gateStopRef.current?.();
            stopWebSpeech();
        };
    }, [clearHoverTimer]);

    const section = levelData.sections[currentPage];

    const totalCount = section ? section.items.length : 0;
    const readCount = section
        ? section.items.filter((_, idx) => Boolean(progress[`${levelData.level}-${currentPage}-${idx}`])).length
        : 0;
    const allRead = totalCount > 0 && readCount >= totalCount;
    const isSavedOffline = allRead || isPageCompletedOffline(levelData.level, currentPage);

    // Automatically cache completed pages for offline use
    useEffect(() => {
        if (allRead && !isPageCompletedOffline(levelData.level, currentPage)) {
            saveCompletedPageOffline(levelData.level, currentPage, totalCount);
        }
    }, [allRead, currentPage, levelData.level, totalCount, isPageCompletedOffline, saveCompletedPageOffline]);

    // Speak translated gate notice (including congrats or incomplete message) when Next-Page Confirmation Pop-up opens
    useEffect(() => {
        if (!showNextGateModal) {
            gateStopRef.current?.();
            gateStopRef.current = null;
            return;
        }

        let cancelled = false;
        const pageNum = currentPage + 1;
        const outcomeMsg = allRead
            ? t('iqroStudyGateCongratsMsg' as TranslationKeys, { page: pageNum })
            : t('iqroStudyGateIncompleteMsg' as TranslationKeys);
        const msg = `${t('iqroGatePopupMessage' as TranslationKeys)}. ${t(
            'iqroGateReadFullCountLabel' as TranslationKeys
        )}: ${readCount} / ${totalCount}. ${outcomeMsg}`;

        void (async () => {
            const locale = await resolveAccentLocale({ selectedLangCode: currentLanguage });
            if (cancelled) return;
            gateStopRef.current?.();
            gateStopRef.current = startAutoSpeak({
                text: msg,
                isArabic: false,
                lang: locale,
                rate: 0.94,
                forceEvenIfDisabled: true,
            });
        })();

        return () => {
            cancelled = true;
            gateStopRef.current?.();
            gateStopRef.current = null;
        };
    }, [showNextGateModal, currentLanguage, readCount, totalCount, allRead, currentPage, t]);

    // Arabic-only Middle-Eastern TTS with slow intonation on hover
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

    // Arabic-only Middle-Eastern TTS with slow intonation on click + immediate read mark
    const handlePlayAudio = useCallback(async (char: string, _latin: string, id: string) => {
        clearHoverTimer();
        markAsCompleted(id);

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

        if (arabicStatus === 'interrupted') {
            return;
        }

        setPlayingAudio(null);
    }, [clearHoverTimer, playingAudio, markAsCompleted]);

    if (!section) return <div className="p-8 text-center">{t('materialNotFound')}</div>;

    const handleOpenNextGate = () => {
        if (currentPage >= totalPages - 1) return;
        clearHoverTimer();
        stopWebSpeech();
        setPlayingAudio(null);
        setShowNextGateModal(true);
    };

    const handleConfirmAdvancePage = () => {
        if (!allRead || currentPage >= totalPages - 1) return;
        gateStopRef.current?.();
        stopWebSpeech();
        setShowNextGateModal(false);
        setCurrentPage(prev => prev + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCloseGateModal = () => {
        gateStopRef.current?.();
        stopWebSpeech();
        setShowNextGateModal(false);
    };

    const goToPrevPage = () => {
        clearHoverTimer();
        stopWebSpeech();
        setPlayingAudio(null);
        if (currentPage > 0) {
            setCurrentPage(currentPage - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <div className="flex flex-col space-y-5 sm:space-y-6 min-w-0">
            {/* 1. HEADER: Title, Read Counter & Info */}
            <div className="space-y-3 sm:space-y-4 min-w-0">
                <div className="flex flex-col gap-3 border-b-2 border-emerald-100 dark:border-emerald-900 pb-3 min-w-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="bg-emerald-600 text-white p-2 rounded-xl shrink-0">
                            <BookText size={20} />
                        </div>
                        <h3 className="font-bold text-lg sm:text-xl text-emerald-dark dark:text-white min-w-0 flex-1 break-words">
                            {t(section.title as TranslationKeys)}
                        </h3>
                    </div>
                    <div className="w-full flex items-center gap-2 flex-wrap min-w-0">
                        <div
                            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold border max-w-full ${
                                allRead
                                    ? 'bg-emerald-50 dark:bg-emerald-900/50 border-emerald-400 dark:border-emerald-500 text-emerald-800 dark:text-emerald-200'
                                    : 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200'
                            }`}
                        >
                            {allRead && <CheckCircle2 size={14} className="shrink-0" />}
                            <span className="truncate">{t('iqroReadProgressLabel' as TranslationKeys)}:</span>
                            <span className="tabular-nums font-black shrink-0">{readCount} / {totalCount}</span>
                        </div>

                        {isSavedOffline && (
                            <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 border border-slate-200 dark:border-slate-700 shrink-0">
                                <HardDrive size={13} className="shrink-0" />
                                <span className="whitespace-nowrap">{t('iqroOfflineSavedBadge' as TranslationKeys)}</span>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => setShowLatinOnCards(prev => !prev)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition min-h-[36px] shrink-0 whitespace-nowrap ${
                                showLatinOnCards
                                    ? 'bg-gold-dark text-white shadow-sm'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                            }`}
                            aria-pressed={showLatinOnCards}
                        >
                            <span>{t('latin' as TranslationKeys)}: {showLatinOnCards ? t('onLabel' as TranslationKeys) : t('offLabel' as TranslationKeys)}</span>
                        </button>
                    </div>
                </div>

                {section.info && (
                    <div className="bg-emerald-50/70 dark:bg-emerald-900/20 p-3.5 sm:p-4 rounded-2xl border border-emerald-100 dark:border-emerald-800/50">
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium break-words">
                            {t(section.info as TranslationKeys)}
                        </p>
                    </div>
                )}
            </div>

            {/* 2. CONTENT: Grid in CENTER */}
            <div className="py-1 sm:py-2 min-w-0">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4">
                    {section.items.map((item, itemIndex) => {
                        const id = `${levelData.level}-${currentPage}-${itemIndex}`;
                        return (
                            <HijaiyahCard
                                key={id}
                                id={id}
                                item={item as IqroItem}
                                level={levelData.level}
                                sectionTitle={section.title}
                                isLoading={false}
                                isPlaying={playingAudio === id}
                                isCompleted={Boolean(progress[id])}
                                onPlay={(char, latin) => void handlePlayAudio(char, latin, id)}
                                onHoverArabic={(char, cardId) => handleHoverArabic(char, cardId)}
                                onHoverLeave={clearHoverTimer}
                                showLatinText={showLatinOnCards}
                            />
                        );
                    })}
                </div>
            </div>

            {/* 3. FOOTER: Tips/Guide on BOTTOM */}
            {section.guide && (
                <div className="bg-amber-50 dark:bg-amber-900/15 p-4 sm:p-5 rounded-2xl border border-amber-200 dark:border-amber-800/50 shadow-inner">
                    <div className="flex items-center gap-2 mb-2.5 sm:mb-3 text-amber-700 dark:text-amber-400">
                        <Lightbulb size={20} className="shrink-0" />
                        <h4 className="font-bold uppercase tracking-widest text-xs">{t('learningNotesAndTips')}</h4>
                    </div>
                    <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed italic antialiased break-words">
                        {t(section.guide as TranslationKeys)}
                    </div>
                </div>
            )}

            {/* Pagination Controls */}
            <div className="flex items-center justify-between gap-2 pt-5 sm:pt-6 border-t border-gray-100 dark:border-gray-800">
                <button
                    type="button"
                    onClick={goToPrevPage}
                    disabled={currentPage === 0}
                    className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 bg-white dark:bg-dark-blue border border-gray-200 dark:border-gray-700 rounded-xl text-xs sm:text-sm font-bold shadow-sm hover:bg-gray-50 transition disabled:opacity-30 min-h-[44px] whitespace-nowrap"
                >
                    <ChevronLeft size={18} className="shrink-0" /> <span>{t('Sebelumnya')}</span>
                </button>
                <div className="px-3 sm:px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
                    <span className="font-black text-emerald-dark dark:text-emerald-light text-xs sm:text-sm tabular-nums">
                        {currentPage + 1} / {totalPages}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={handleOpenNextGate}
                    disabled={currentPage === totalPages - 1}
                    className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-md transition disabled:opacity-30 min-h-[44px] whitespace-nowrap ${
                        allRead
                            ? 'bg-emerald-dark text-white hover:bg-opacity-90'
                            : 'bg-amber-600 text-white hover:bg-amber-700'
                    }`}
                >
                    {!allRead && currentPage < totalPages - 1 && <Lock size={15} className="shrink-0" />}
                    <span>{t('Berikutnya')}</span>
                    <ChevronRight size={18} className="shrink-0" />
                </button>
            </div>

            {/* Next-Page Completion Gate Pop-up Modal */}
            {showNextGateModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
                    onClick={handleCloseGateModal}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="iqro-gate-modal-title"
                        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border-2 border-emerald-200 dark:border-emerald-700 p-5 sm:p-6 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <div className={`p-2 rounded-xl ${allRead ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300' : 'bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300'}`}>
                                    {allRead ? <CheckCircle2 size={22} /> : <Lock size={22} />}
                                </div>
                                <h4 id="iqro-gate-modal-title" className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
                                    {t('iqroGatePopupTitle' as TranslationKeys)}
                                </h4>
                            </div>
                            <button
                                type="button"
                                onClick={handleCloseGateModal}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                                aria-label={t('close')}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                            {t('iqroGatePopupMessage' as TranslationKeys)}
                        </p>

                        {/* Read count status card */}
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2.5">
                            <div className="flex items-start justify-between gap-2 text-xs sm:text-sm font-bold">
                                <span className="text-slate-600 dark:text-slate-300 leading-snug">
                                    {t('iqroGateReadFullCountLabel' as TranslationKeys)}
                                </span>
                                <span className={`tabular-nums font-black shrink-0 ${allRead ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                                    {readCount} / {totalCount}
                                </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-300 ${allRead ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                    style={{ width: `${totalCount > 0 ? Math.round((readCount / totalCount) * 100) : 0}%` }}
                                />
                            </div>
                            {allRead ? (
                                <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 text-xs font-bold text-emerald-800 dark:text-emerald-200 leading-relaxed">
                                    {t('iqroStudyGateCongratsMsg' as TranslationKeys, { page: currentPage + 1 })}
                                </div>
                            ) : (
                                <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-700 text-xs font-bold text-amber-800 dark:text-amber-200 leading-relaxed">
                                    {t('iqroStudyGateIncompleteMsg' as TranslationKeys)}
                                </div>
                            )}
                        </div>

                        {/* Red Warning */}
                        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300">
                            <AlertTriangle size={18} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                            <p className="text-xs font-bold leading-snug">
                                {t('iqroResetWarningMessage' as TranslationKeys)}
                            </p>
                        </div>

                        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-1">
                            <button
                                type="button"
                                onClick={handleCloseGateModal}
                                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition min-h-[44px]"
                            >
                                {t('iqroBackToStudy' as TranslationKeys)}
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmAdvancePage}
                                disabled={!allRead}
                                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition min-h-[44px] ${
                                    allRead
                                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md cursor-pointer'
                                        : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                                }`}
                            >
                                {!allRead && <Lock size={15} />}
                                <span>{t('iqroContinueNextPage' as TranslationKeys)}</span>
                                {allRead && <ChevronRight size={16} />}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudyView;
