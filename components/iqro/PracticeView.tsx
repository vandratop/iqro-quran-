import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
    ArrowLeft,
    ArrowRight,
    SkipForward,
    BookText,
    Mic,
    StopCircle,
    AlertCircle,
    Loader2,
    Play,
    Pause,
    Lock,
    Download,
    HardDrive,
    Trash2,
    CheckCircle2,
    AlertTriangle,
    X,
    ChevronRight,
    ClipboardCheck,
} from 'lucide-react';
import RecordingTipsButton from '../ui/RecordingTipsButton';
import SystemStatusStrip from '../ui/SystemStatusStrip';
import { HijaiyahCard } from './HijaiyahCard';
import { useIqroProgress } from '../../hooks/useIqroProgress';
import { useIqroScores } from '../../hooks/useIqroScores';
import {
    useTranslation,
    TranslationKeys,
    languages,
} from '../../contexts/LanguageContext';
import { IqroLevelData, IqroItem } from '../../types';
import {
    analyzeRecitation,
    processAudioForGemini,
    RecitationAnalysisResponse,
    RecitationFallbackReason,
} from '../../services/vocalStudioService';
import {
    resolveAccentLocale,
    speakWithWebSpeech,
    startAutoSpeak,
    stopWebSpeech,
} from '../../utils/webSpeech';
import { safePlayMedia } from '../../utils/mediaPlayback';
import {
    startLiveArabicRecognition,
    LocalSpeechHandle,
} from '../../utils/localSpeechAnalyzer';
import {
    listOfflineRecordings,
    saveRecordingOffline,
    getOfflineRecordingBlob,
    deleteOfflineRecording,
    downloadRecordingToDevice,
    buildIqroQuranFileName,
    OfflineRecordingMeta,
    OFFLINE_RECORDINGS_EVENT,
} from '../../utils/offlineRecordingStore';
import { useFirebase } from '../../contexts/FirebaseContext';
import { useUserAccount } from '../../contexts/UserAccountContext';
import { getGeminiAuthMode, isGoogleOrGmailUser } from '../../utils/authHelpers';

interface PracticeViewProps {
    levelData: IqroLevelData;
    requestedPage?: { pageIndex: number; nonce: number } | null;
    onGoToStudyPage?: (pageIndex: number) => void;
    onGoToExamPage?: (pageIndex: number) => void;
}

const PRACTICED_ITEMS_STORAGE_KEY = 'iqro_practiced_items_v1';

function readPracticedItemsMap(): Record<string, boolean> {
    try {
        const raw = localStorage.getItem(PRACTICED_ITEMS_STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
    } catch {
        return {};
    }
}

const PracticeView: React.FC<PracticeViewProps> = ({
    levelData,
    requestedPage,
    onGoToStudyPage,
    onGoToExamPage,
}) => {
    const { progress, getLastPageForLevel } = useIqroProgress();
    const { savePracticeScore, getPageScore } = useIqroScores();
    const { t, currentLanguage } = useTranslation();
    const { firebaseUser } = useFirebase();
    const { currentAccount } = useUserAccount();
    const isGoogleUser = isGoogleOrGmailUser(firebaseUser, currentAccount);
    const authMode = getGeminiAuthMode(firebaseUser, currentAccount);

    const totalPages = levelData.sections.length;
    const [selectedPageIdx, setSelectedPageIdx] = useState<number>(() => {
        const last = getLastPageForLevel(levelData.level);
        return Math.min(Math.max(0, last), Math.max(0, totalPages - 1));
    });
    const [itemIdx, setItemIdx] = useState(0);
    const [practicedMap, setPracticedMap] = useState<Record<string, boolean>>(() =>
        readPracticedItemsMap()
    );
    const [playingAudio, setPlayingAudio] = useState<string | null>(null);

    // Pop-up modal when user attempts "Next Lesson" on an unfinished Study page
    const [showIncompleteModal, setShowIncompleteModal] = useState(false);
    const modalSpeakStopRef = useRef<(() => void) | null>(null);

    // Recording & Evaluation state
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [lastAnalysis, setLastAnalysis] = useState<RecitationAnalysisResponse | null>(null);
    const lastSpokenAnalysisKeyRef = useRef<string | null>(null);
    const [recordingStatusError, setRecordingStatusError] = useState<string | null>(null);
    const [recordedAudioURL, setRecordedAudioURL] = useState<string | null>(null);
    const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
    const [savedFeedbackMsg, setSavedFeedbackMsg] = useState<string | null>(null);
    const [savedOfflineList, setSavedOfflineList] = useState<OfflineRecordingMeta[]>(() =>
        listOfflineRecordings(levelData.level)
    );
    const [playingSavedId, setPlayingSavedId] = useState<string | null>(null);
    const [liveTranscript, setLiveTranscript] = useState('');

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const speechHandleRef = useRef<LocalSpeechHandle | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
    const hoverTimerRef = useRef<number | null>(null);
    const [isPlayingRecorded, setIsPlayingRecorded] = useState(false);

    const clearHoverTimer = useCallback(() => {
        if (hoverTimerRef.current !== null) {
            window.clearTimeout(hoverTimerRef.current);
            hoverTimerRef.current = null;
        }
    }, []);

    // Refresh offline recording list
    useEffect(() => {
        const refresh = () => setSavedOfflineList(listOfflineRecordings(levelData.level));
        refresh();
        window.addEventListener(OFFLINE_RECORDINGS_EVENT, refresh);
        return () => window.removeEventListener(OFFLINE_RECORDINGS_EVENT, refresh);
    }, [levelData.level]);

    // Sync initial page when switching Iqro volume
    useEffect(() => {
        const last = getLastPageForLevel(levelData.level);
        setSelectedPageIdx(Math.min(Math.max(0, last), Math.max(0, levelData.sections.length - 1)));
        setItemIdx(0);
        setLastAnalysis(null);
        setRecordedAudioURL(null);
        setRecordedBlob(null);
        setSavedFeedbackMsg(null);
        setRecordingStatusError(null);
        setShowIncompleteModal(false);
    }, [levelData.level, levelData.sections.length, getLastPageForLevel]);

    useEffect(() => {
        if (!requestedPage) return;
        const clamped = Math.min(
            Math.max(0, requestedPage.pageIndex),
            Math.max(0, levelData.sections.length - 1)
        );
        setSelectedPageIdx(clamped);
        setItemIdx(0);
        setLastAnalysis(null);
        setRecordedAudioURL(null);
        setRecordedBlob(null);
        setSavedFeedbackMsg(null);
        setRecordingStatusError(null);
        setShowIncompleteModal(false);
    }, [requestedPage, levelData.sections.length]);

    useEffect(() => {
        const handleSync = () => {
            setPracticedMap(readPracticedItemsMap());
        };
        window.addEventListener('iqro-sync-updated', handleSync);
        window.addEventListener('iqro-scores-updated', handleSync);
        return () => {
            window.removeEventListener('iqro-sync-updated', handleSync);
            window.removeEventListener('iqro-scores-updated', handleSync);
        };
    }, []);

    useEffect(() => {
        audioPlayerRef.current = new Audio();
        return () => {
            clearHoverTimer();
            stopWebSpeech();
            modalSpeakStopRef.current?.();
            audioPlayerRef.current?.pause();
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
            }
            speechHandleRef.current?.stop();
        };
    }, [clearHoverTimer]);

    const activeSection = levelData.sections[selectedPageIdx];
    const sectionItems = activeSection?.items || [];

    // Study completion gate stats for the selected page
    const studyTotalCount = sectionItems.length;
    const studyReadCount = useMemo(
        () =>
            sectionItems.filter((_, idx) =>
                Boolean(progress[`${levelData.level}-${selectedPageIdx}-${idx}`])
            ).length,
        [sectionItems, progress, levelData.level, selectedPageIdx]
    );
    const isPageUnlocked = studyTotalCount > 0 && studyReadCount >= studyTotalCount;

    const currentItem: IqroItem | undefined = sectionItems[itemIdx];
    const currentItemId = `${levelData.level}-${selectedPageIdx}-${itemIdx}`;

    const practicedCountOnPage = useMemo(
        () =>
            sectionItems.filter((_, idx) =>
                Boolean(practicedMap[`${levelData.level}-${selectedPageIdx}-${idx}`])
            ).length,
        [sectionItems, practicedMap, levelData.level, selectedPageIdx]
    );

    const activeLanguageName = useMemo(() => {
        const matched = languages.find((l) => l.code === currentLanguage);
        const clean = matched?.name?.split('(')[0].trim();
        return clean || 'English';
    }, [currentLanguage]);

    // Speak translated warning when Incomplete-Study Pop-up Modal opens
    useEffect(() => {
        if (!showIncompleteModal) {
            modalSpeakStopRef.current?.();
            modalSpeakStopRef.current = null;
            return;
        }
        let cancelled = false;
        const pageNum = selectedPageIdx + 1;
        const msg = `${t('practiceIncompleteModalMessage' as TranslationKeys, {
            page: pageNum,
        })} ${t('iqroGateReadCount' as TranslationKeys)}: ${studyReadCount} / ${studyTotalCount}.`;

        void (async () => {
            const locale = await resolveAccentLocale({ selectedLangCode: currentLanguage });
            if (cancelled) return;
            modalSpeakStopRef.current?.();
            modalSpeakStopRef.current = startAutoSpeak({
                text: msg,
                isArabic: false,
                lang: locale,
                rate: 0.94,
                forceEvenIfDisabled: true,
            });
        })();

        return () => {
            cancelled = true;
            modalSpeakStopRef.current?.();
            modalSpeakStopRef.current = null;
        };
    }, [showIncompleteModal, selectedPageIdx, studyReadCount, studyTotalCount, currentLanguage, t]);

    const resetRecordingTransientState = () => {
        setLastAnalysis(null);
        setRecordingStatusError(null);
        setRecordedAudioURL(null);
        setRecordedBlob(null);
        setSavedFeedbackMsg(null);
        setLiveTranscript('');
    };

    const handleSelectPage = (newPageIdx: number) => {
        clearHoverTimer();
        stopWebSpeech();
        setPlayingAudio(null);
        resetRecordingTransientState();
        setSelectedPageIdx(newPageIdx);
        setItemIdx(0);
    };

    const handleHoverArabic = useCallback(
        (char: string, id: string) => {
            if (!isPageUnlocked) return;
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
        },
        [clearHoverTimer, isPageUnlocked]
    );

    const markItemPracticed = useCallback(
        (idxToMark: number, optionalAiScore?: number) => {
            if (!isPageUnlocked) return;
            const key = `${levelData.level}-${selectedPageIdx}-${idxToMark}`;
            const current = readPracticedItemsMap();
            const updated = current[key] ? current : { ...current, [key]: true };
            if (!current[key]) {
                try {
                    localStorage.setItem(PRACTICED_ITEMS_STORAGE_KEY, JSON.stringify(updated));
                } catch {
                    // Ignore storage errors
                }
                setPracticedMap(updated);
            }
            const count = sectionItems.filter((_, i) =>
                Boolean(updated[`${levelData.level}-${selectedPageIdx}-${i}`])
            ).length;
            savePracticeScore({
                level: levelData.level,
                pageIndex: selectedPageIdx,
                practicedCount: count,
                totalCount: sectionItems.length,
                aiScore: optionalAiScore,
            });
        },
        [isPageUnlocked, levelData.level, selectedPageIdx, sectionItems, savePracticeScore]
    );

    const handlePlayAudio = useCallback(
        async (char: string, _latin: string, id: string) => {
            if (!isPageUnlocked) {
                setShowIncompleteModal(true);
                return;
            }
            clearHoverTimer();
            markItemPracticed(itemIdx);
            if (playingAudio === id) {
                stopWebSpeech();
                setPlayingAudio(null);
                return;
            }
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
        },
        [clearHoverTimer, isPageUnlocked, itemIdx, markItemPracticed, playingAudio]
    );

    const startRecording = async () => {
        if (!isPageUnlocked) {
            setShowIncompleteModal(true);
            return;
        }
        resetRecordingTransientState();
        audioChunksRef.current = [];
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;

            // Optional browser speech recognition running locally without quota
            speechHandleRef.current = startLiveArabicRecognition((txt) => {
                setLiveTranscript(txt);
            });

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const finalTranscript = speechHandleRef.current?.stop() || '';
                const mimeType = mediaRecorder.mimeType || 'audio/webm';
                const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
                const url = URL.createObjectURL(audioBlob);
                setRecordedBlob(audioBlob);
                setRecordedAudioURL(url);

                setIsProcessing(true);
                try {
                    const base64Audio = await processAudioForGemini(audioBlob);
                    const result = await analyzeRecitation({
                        audioBase64: base64Audio,
                        mimeType: audioBlob.type || 'audio/webm',
                        textToAnalyze: currentItem?.char,
                        languageHint: 'Arabic',
                        responseLanguage: activeLanguageName,
                        recognizedTranscript: finalTranscript,
                        authMode,
                    });
                    setLastAnalysis(result);
                    markItemPracticed(itemIdx, result.score);
                } catch {
                    setRecordingStatusError(t('failedToAnalyzeRecitationRetry' as TranslationKeys));
                } finally {
                    setIsProcessing(false);
                }
            };

            mediaRecorder.start();
            setIsRecording(true);
        } catch (err) {
            console.error('Error accessing microphone:', err);
            setRecordingStatusError(t('failedToAccessMic' as TranslationKeys));
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
        }
    };

    const togglePlayRecorded = () => {
        if (!audioPlayerRef.current || !recordedAudioURL) return;
        if (isPlayingRecorded) {
            audioPlayerRef.current.pause();
            setIsPlayingRecorded(false);
        } else {
            audioPlayerRef.current.pause();
            setPlayingSavedId(null);
            audioPlayerRef.current.src = recordedAudioURL;
            setIsPlayingRecorded(true);
            audioPlayerRef.current.onended = () => setIsPlayingRecorded(false);
            void safePlayMedia(audioPlayerRef.current, () => setIsPlayingRecorded(false));
        }
    };

    const handleSaveRecordingOffline = async () => {
        if (!recordedBlob || !currentItem) return;
        const meta = await saveRecordingOffline({
            blob: recordedBlob,
            level: levelData.level,
            pageIndex: selectedPageIdx,
            itemId: currentItemId,
            arabicText: currentItem.char,
            latinText: currentItem.latin,
            score: lastAnalysis?.score,
            durationSec: lastAnalysis?.durationSec,
        });
        setSavedFeedbackMsg(
            t('practiceSavedToOfflineFolder' as TranslationKeys, { fileName: meta.fileName })
        );
    };

    const handleDownloadRecording = async () => {
        if (!recordedBlob || !currentItem) return;
        const fileName = buildIqroQuranFileName({
            level: levelData.level,
            pageNumber: selectedPageIdx + 1,
            latinText: currentItem.latin,
            mimeType: recordedBlob.type || 'audio/webm',
        });
        const res = await downloadRecordingToDevice(recordedBlob, fileName);
        if (res.ok) {
            setSavedFeedbackMsg(
                t('practiceDownloadedToFolder' as TranslationKeys, { fileName: res.fileName })
            );
        }
    };

    const handlePlaySavedOffline = async (item: OfflineRecordingMeta) => {
        if (!audioPlayerRef.current) return;
        if (playingSavedId === item.id) {
            audioPlayerRef.current.pause();
            setPlayingSavedId(null);
            return;
        }
        const blob = await getOfflineRecordingBlob(item.id);
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        audioPlayerRef.current.pause();
        setIsPlayingRecorded(false);
        audioPlayerRef.current.src = url;
        setPlayingSavedId(item.id);
        audioPlayerRef.current.onended = () => {
            setPlayingSavedId(null);
            URL.revokeObjectURL(url);
        };
        void safePlayMedia(audioPlayerRef.current, () => setPlayingSavedId(null));
    };

    const handleDownloadSavedOffline = async (item: OfflineRecordingMeta) => {
        const blob = await getOfflineRecordingBlob(item.id);
        if (!blob) return;
        await downloadRecordingToDevice(blob, item.fileName);
    };

    const goToNextItem = () => {
        if (!isPageUnlocked) {
            setShowIncompleteModal(true);
            return;
        }
        markItemPracticed(itemIdx);
        clearHoverTimer();
        stopWebSpeech();
        setPlayingAudio(null);
        resetRecordingTransientState();
        if (itemIdx < sectionItems.length - 1) {
            setItemIdx((prev) => prev + 1);
        } else if (selectedPageIdx < totalPages - 1) {
            handleSelectPage(selectedPageIdx + 1);
        }
    };

    const goToPrevItem = () => {
        clearHoverTimer();
        stopWebSpeech();
        setPlayingAudio(null);
        resetRecordingTransientState();
        if (itemIdx > 0) {
            setItemIdx((prev) => prev - 1);
        } else if (selectedPageIdx > 0) {
            const prevSectionLen = levelData.sections[selectedPageIdx - 1]?.items.length || 1;
            setSelectedPageIdx((prev) => prev - 1);
            setItemIdx(Math.max(0, prevSectionLen - 1));
        }
    };

    const resolvedFeedbackText = useMemo(() => {
        if (!lastAnalysis) return '';
        if (lastAnalysis.feedbackKey) {
            return t(lastAnalysis.feedbackKey as TranslationKeys, lastAnalysis.feedbackParams);
        }
        return lastAnalysis.feedback;
    }, [lastAnalysis, t]);

    useEffect(() => {
        if (!lastAnalysis || !resolvedFeedbackText.trim()) {
            lastSpokenAnalysisKeyRef.current = null;
            return;
        }
        const key = `${lastAnalysis.recognizedTranscript || ''}|${lastAnalysis.score ?? ''}|${resolvedFeedbackText}`;
        if (lastSpokenAnalysisKeyRef.current === key) return;
        lastSpokenAnalysisKeyRef.current = key;

        let cancelled = false;
        void (async () => {
            const locale = await resolveAccentLocale({
                selectedLangCode: currentLanguage,
                hasExplicitTarget: true,
            });
            if (cancelled) return;
            await speakWithWebSpeech({
                text: resolvedFeedbackText,
                lang: locale,
                isArabic:
                    currentLanguage === 'ar' && /[\u0600-\u06FF]/.test(resolvedFeedbackText),
                rate: 0.94,
            });
        })();

        return () => {
            cancelled = true;
            stopWebSpeech();
        };
    }, [lastAnalysis, resolvedFeedbackText, currentLanguage]);

    const getFallbackNoticeKey = (
        reason?: RecitationFallbackReason | null,
        requiresGoogleLogin?: boolean
    ): TranslationKeys => {
        if (reason === 'offline') return 'practiceOfflineReasonNotice' as TranslationKeys;
        if (reason === 'network' || reason === 'server') {
            return 'practiceNetworkErrorNotice' as TranslationKeys;
        }
        if (!isGoogleUser || requiresGoogleLogin) {
            return 'aiLabGoogleLoginRequired' as TranslationKeys;
        }
        return 'aiLabQuotaBusyRetry' as TranslationKeys;
    };

    if (!activeSection) {
        return <div className="text-center p-8">{t('loadingPracticeMaterial')}</div>;
    }

    const activePageScore = getPageScore(levelData.level, selectedPageIdx);

    return (
        <div className="flex flex-col space-y-5 sm:space-y-6 w-full max-w-2xl mx-auto min-w-0">
            {/* 1. Page Dropdown Selector & Study Status Header */}
            <div className="space-y-3 sm:space-y-4 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="bg-emerald-600 text-white p-2 rounded-xl shrink-0">
                            <BookText size={20} />
                        </div>
                        <div className="min-w-0">
                            <label
                                htmlFor="iqro-practice-page-select"
                                className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5"
                            >
                                {t('practiceSelectPageLabel' as TranslationKeys)}
                            </label>
                            <select
                                id="iqro-practice-page-select"
                                value={selectedPageIdx}
                                onChange={(e) => handleSelectPage(Number(e.target.value))}
                                className="w-full sm:w-auto max-w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white text-sm font-bold rounded-xl px-3 py-2 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            >
                                {levelData.sections.map((sec, idx) => {
                                    const secTotal = sec.items.length;
                                    const secRead = sec.items.filter((_, i) =>
                                        Boolean(progress[`${levelData.level}-${idx}-${i}`])
                                    ).length;
                                    const secUnlocked = secTotal > 0 && secRead >= secTotal;
                                    const secScore = getPageScore(levelData.level, idx)?.practiceScore;
                                    const statusText = secUnlocked
                                        ? typeof secScore === 'number'
                                            ? `✓ ${secScore}%`
                                            : `✓ ${secRead}/${secTotal}`
                                        : `🔒 ${secRead}/${secTotal}`;
                                    return (
                                        <option key={sec.title} value={idx}>
                                            {t('pageLabel')} {idx + 1} · {t(sec.title as TranslationKeys)} ({statusText})
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs font-bold">
                        <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                            {t('iqroReadProgressLabel' as TranslationKeys)}: {studyReadCount}/{studyTotalCount}
                        </span>
                        {typeof activePageScore?.practiceScore === 'number' && (
                            <>
                                <span aria-hidden="true" className="text-slate-400">·</span>
                                <span className="text-emerald-700 dark:text-emerald-300 tabular-nums">
                                    {t('scoringPracticeCol' as TranslationKeys)}: {activePageScore.practiceScore}%
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {activeSection.info && (
                    <div className="bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 sm:p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/50">
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium break-words">
                            {t(activeSection.info as TranslationKeys)}
                        </p>
                    </div>
                )}
            </div>

            {/* 2. Locked Study Gate Card OR Active Interactive Practice Card */}
            {!isPageUnlocked ? (
                <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-5 sm:p-7 text-center space-y-4 shadow-sm">
                    <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-900/70 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                        <Lock size={28} />
                    </div>
                    <div className="space-y-1.5 max-w-md mx-auto">
                        <h4 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                            {t('practiceLockedTitle' as TranslationKeys, { page: selectedPageIdx + 1 })}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {t('practiceIncompleteModalMessage' as TranslationKeys, {
                                page: selectedPageIdx + 1,
                            })}
                        </p>
                    </div>

                    <div className="max-w-xs mx-auto space-y-1.5">
                        <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                            <span>{t('iqroGateReadCount' as TranslationKeys)}</span>
                            <span>{studyReadCount} / {studyTotalCount}</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                            <div
                                className="h-full rounded-full bg-amber-500 transition-all duration-300"
                                style={{
                                    width: `${
                                        studyTotalCount > 0
                                            ? Math.round((studyReadCount / studyTotalCount) * 100)
                                            : 0
                                    }%`,
                                }}
                            />
                        </div>
                    </div>

                    {onGoToStudyPage && (
                        <button
                            type="button"
                            onClick={() => onGoToStudyPage(selectedPageIdx)}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition min-h-[44px]"
                        >
                            <BookText size={16} />
                            <span>
                                {t('practiceGoToStudyPageBtn' as TranslationKeys, {
                                    page: selectedPageIdx + 1,
                                })}
                            </span>
                        </button>
                    )}
                </div>
            ) : currentItem ? (
                <div className="w-full space-y-4 min-w-0">
                    {/* Practice Item Progress Bar */}
                    <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                        <span className="tabular-nums">
                            {t('practiceItemProgress' as TranslationKeys, {
                                current: itemIdx + 1,
                                total: sectionItems.length,
                            })}
                        </span>
                        <span className="tabular-nums text-emerald-700 dark:text-emerald-300">
                            {t('practicePracticedCountLabel' as TranslationKeys)}: {practicedCountOnPage}/{sectionItems.length}
                        </span>
                    </div>

                    <HijaiyahCard
                        id={currentItemId}
                        item={currentItem}
                        level={levelData.level}
                        sectionTitle={activeSection.title}
                        isLoading={false}
                        isPlaying={playingAudio === currentItemId}
                        isCompleted={Boolean(practicedMap[currentItemId])}
                        onPlay={(char, latin) => void handlePlayAudio(char, latin, currentItemId)}
                        onHoverArabic={(char, cardId) => handleHoverArabic(char, cardId)}
                        onHoverLeave={clearHoverTimer}
                        isLarge={true}
                        showLatinText={false}
                    />

                    {currentItem.latin && (
                        <div className="flex justify-center">
                            <span className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border bg-white dark:bg-dark-blue-card text-emerald-dark dark:text-emerald-light border-emerald-dark/20 dark:border-emerald-light/25 select-text">
                                {t('latin' as TranslationKeys)}: {currentItem.latin}
                            </span>
                        </div>
                    )}

                    {/* My Recitation (AI) Panel — Audio stays client-side only (never saved on server) */}
                    <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-4 sm:p-6 shadow-md border border-emerald-200 dark:border-emerald-800/60 space-y-4 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-bold text-sm sm:text-base text-emerald-800 dark:text-emerald-300 flex items-center gap-2 min-w-0">
                                <Mic size={18} className="shrink-0" />
                                <span className="break-words">{t('checkMyRecitationAI')}</span>
                            </h4>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                {t('practiceFolderTagIqroQuran' as TranslationKeys)}
                            </span>
                        </div>

                        {isRecording && (
                            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-bold">
                                <StopCircle size={16} />
                                <span>{t('recordingBadge')}</span>
                                {liveTranscript && (
                                    <span dir="rtl" className="font-arabic text-base text-slate-900 dark:text-white ms-2">
                                        {liveTranscript}
                                    </span>
                                )}
                            </div>
                        )}

                        <div className="flex flex-col items-center gap-3">
                            <button
                                type="button"
                                onClick={isRecording ? stopRecording : startRecording}
                                disabled={isProcessing}
                                aria-label={t('checkMyRecitationAI')}
                                className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-md active:scale-95 ${
                                    isRecording
                                        ? 'bg-red-600 text-white'
                                        : 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-800'
                                } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {isProcessing ? (
                                    <Loader2 className="animate-spin" />
                                ) : isRecording ? (
                                    <StopCircle fill="currentColor" />
                                ) : (
                                    <Mic />
                                )}
                            </button>

                            <RecordingTipsButton />

                            {isProcessing && (
                                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    {t('analyzingRecitation')}
                                </p>
                            )}

                            {recordingStatusError && (
                                <div className="w-full p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                                    <AlertCircle size={16} className="shrink-0" />
                                    <span>{recordingStatusError}</span>
                                </div>
                            )}

                            {lastAnalysis && (
                                <div className="w-full space-y-3">
                                    {/* Explicit Quota / Offline / Network Warning Notice */}
                                    {lastAnalysis.isFallback && (
                                        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
                                            <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                                            <p className="leading-relaxed font-medium">
                                                {t(
                                                    getFallbackNoticeKey(
                                                        lastAnalysis.fallbackReason,
                                                        lastAnalysis.requiresGoogleLogin
                                                    )
                                                )}
                                            </p>
                                        </div>
                                    )}

                                    <div className="p-3.5 sm:p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/60 text-xs sm:text-sm space-y-3 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex gap-2 text-emerald-900 dark:text-emerald-200 min-w-0">
                                                <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                                                <p className="break-words leading-relaxed">{resolvedFeedbackText}</p>
                                            </div>
                                            {typeof lastAnalysis.score === 'number' && (
                                                <span className="shrink-0 font-mono text-xs sm:text-sm font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                                                    {lastAnalysis.score}%
                                                </span>
                                            )}
                                        </div>

                                        {lastAnalysis.recognizedTranscript && (
                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                {t('practiceHeardTranscriptLabel' as TranslationKeys)}:{' '}
                                                <span dir="rtl" className="font-arabic text-base font-bold text-slate-900 dark:text-white">
                                                    {lastAnalysis.recognizedTranscript}
                                                </span>
                                            </p>
                                        )}

                                        {(lastAnalysis.confusedLetters?.length ||
                                            lastAnalysis.commonErrors?.length ||
                                            lastAnalysis.harakatNotes ||
                                            lastAnalysis.pronunciationTips) && (
                                            <div className="pt-2 border-t border-emerald-200/80 dark:border-emerald-800/60 space-y-2 text-[11px] sm:text-xs text-slate-700 dark:text-slate-200">
                                                {lastAnalysis.confusedLetters && lastAnalysis.confusedLetters.length > 0 && (
                                                    <div>
                                                        <span className="font-bold text-amber-700 dark:text-amber-300">
                                                            {t('aiRecConfusedLettersLabel' as TranslationKeys)}:{' '}
                                                        </span>
                                                        <span>{lastAnalysis.confusedLetters.join(' · ')}</span>
                                                    </div>
                                                )}
                                                {lastAnalysis.commonErrors && lastAnalysis.commonErrors.length > 0 && (
                                                    <div>
                                                        <span className="font-bold text-rose-700 dark:text-rose-300">
                                                            {t('aiRecCommonErrorsLabel' as TranslationKeys)}:{' '}
                                                        </span>
                                                        <span>{lastAnalysis.commonErrors.join(' · ')}</span>
                                                    </div>
                                                )}
                                                {lastAnalysis.harakatNotes && (
                                                    <div>
                                                        <span className="font-bold text-slate-900 dark:text-white">
                                                            {t('aiRecHarakatNotesLabel' as TranslationKeys)}:{' '}
                                                        </span>
                                                        <span>{lastAnalysis.harakatNotes}</span>
                                                    </div>
                                                )}
                                                {lastAnalysis.pronunciationTips && (
                                                    <div>
                                                        <span className="font-bold text-emerald-700 dark:text-emerald-300">
                                                            {t('aiRecPronunciationTipsLabel' as TranslationKeys)}:{' '}
                                                        </span>
                                                        <span>{lastAnalysis.pronunciationTips}</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Audio Controls: Play, Save Offline (IqroQuran), Download (IqroQuran) */}
                                        {recordedAudioURL && (
                                            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                                                <button
                                                    type="button"
                                                    onClick={togglePlayRecorded}
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition min-h-[40px]"
                                                >
                                                    {isPlayingRecorded ? <Pause size={14} /> : <Play size={14} />}
                                                    <span>{isPlayingRecorded ? t('stopBtn') : t('playMyRecording')}</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => void handleSaveRecordingOffline()}
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition min-h-[40px]"
                                                >
                                                    <HardDrive size={14} />
                                                    <span>{t('practiceSaveOfflineBtn' as TranslationKeys)}</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => void handleDownloadRecording()}
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white rounded-xl text-xs font-bold shadow-sm transition min-h-[40px]"
                                                >
                                                    <Download size={14} />
                                                    <span>{t('practiceDownloadBtn' as TranslationKeys)}</span>
                                                </button>
                                            </div>
                                        )}

                                        {savedFeedbackMsg && (
                                            <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 text-center">
                                                {savedFeedbackMsg}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Saved Offline Recordings in Browser Folder "IqroQuran" */}
                            {savedOfflineList.length > 0 && (
                                <div className="w-full pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                        <HardDrive size={14} className="text-emerald-600 dark:text-emerald-400" />
                                        <span>{t('practiceSavedListTitle' as TranslationKeys)} ({savedOfflineList.length})</span>
                                    </p>
                                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                                        {savedOfflineList.slice(0, 6).map((rec) => (
                                            <div
                                                key={rec.id}
                                                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs"
                                            >
                                                <div className="min-w-0 flex items-center gap-2">
                                                    <span dir="rtl" className="font-arabic text-lg text-slate-900 dark:text-white shrink-0">
                                                        {rec.arabicText}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                                            {rec.fileName}
                                                        </p>
                                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                                            {rec.folder} {typeof rec.score === 'number' ? `· ${rec.score}%` : ''}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => void handlePlaySavedOffline(rec)}
                                                        className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-300 min-h-[36px] min-w-[36px] flex items-center justify-center"
                                                        aria-label={t('playMyRecording')}
                                                    >
                                                        {playingSavedId === rec.id ? <Pause size={14} /> : <Play size={14} />}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => void handleDownloadSavedOffline(rec)}
                                                        className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 min-h-[36px] min-w-[36px] flex items-center justify-center"
                                                        aria-label={t('practiceDownloadBtn' as TranslationKeys)}
                                                    >
                                                        <Download size={14} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => void deleteOfflineRecording(rec.id)}
                                                        className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 text-red-500 min-h-[36px] min-w-[36px] flex items-center justify-center"
                                                        aria-label={t('delete')}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Shortcut to Exam for this page once unlocked */}
                    {onGoToExamPage && practicedCountOnPage >= sectionItems.length && (
                        <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700">
                            <p className="text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                                {t('practicePageDoneExamPrompt' as TranslationKeys, { page: selectedPageIdx + 1 })}
                            </p>
                            <button
                                type="button"
                                onClick={() => onGoToExamPage(selectedPageIdx)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 min-h-[40px]"
                            >
                                <ClipboardCheck size={14} />
                                <span>{t('examTabLabel' as TranslationKeys)}</span>
                            </button>
                        </div>
                    )}
                </div>
            ) : null}

            {/* 3. Navigation Controls (Notice: "Next Lesson" checks Study completion and opens modal when locked!) */}
            <div className="flex items-center justify-center gap-2 sm:gap-4 min-w-0">
                <button
                    type="button"
                    onClick={goToPrevItem}
                    disabled={itemIdx === 0 && selectedPageIdx === 0}
                    className="p-3 sm:p-4 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-600 dark:text-slate-300 hover:text-emerald-600 disabled:opacity-30 transition min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center"
                    aria-label={t('Sebelumnya')}
                >
                    <ArrowLeft />
                </button>
                <button
                    type="button"
                    onClick={goToNextItem}
                    disabled={
                        isPageUnlocked &&
                        itemIdx >= sectionItems.length - 1 &&
                        selectedPageIdx >= totalPages - 1
                    }
                    className={`flex-1 min-w-0 px-3 sm:px-6 py-3 sm:py-4 rounded-2xl text-sm sm:text-base font-black shadow-md active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2 min-h-[44px] transition ${
                        isPageUnlocked
                            ? 'bg-emerald-dark text-white hover:bg-opacity-90'
                            : 'bg-amber-600 hover:bg-amber-700 text-white'
                    }`}
                >
                    {!isPageUnlocked && <Lock size={16} className="shrink-0" />}
                    <span className="truncate">{t('nextLesson')}</span>
                    <SkipForward size={20} className="shrink-0" />
                </button>
                <button
                    type="button"
                    onClick={goToNextItem}
                    disabled={
                        isPageUnlocked &&
                        itemIdx >= sectionItems.length - 1 &&
                        selectedPageIdx >= totalPages - 1
                    }
                    className="p-3 sm:p-4 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-600 dark:text-slate-300 hover:text-emerald-600 disabled:opacity-30 transition min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center"
                    aria-label={t('Berikutnya')}
                >
                    <ArrowRight />
                </button>
            </div>

            {/* Audio, Microphone & AI Quota Status Indicators directly below Next Lesson */}
            <SystemStatusStrip />

            {/* Study Completion Gate Pop-up Modal */}
            {showIncompleteModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
                    onClick={() => setShowIncompleteModal(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="practice-gate-modal-title"
                        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border-2 border-amber-300 dark:border-amber-700 p-5 sm:p-6 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300">
                                    <Lock size={22} />
                                </div>
                                <h4
                                    id="practice-gate-modal-title"
                                    className="font-black text-base sm:text-lg text-slate-900 dark:text-white"
                                >
                                    {t('practiceLockedTitle' as TranslationKeys, {
                                        page: selectedPageIdx + 1,
                                    })}
                                </h4>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowIncompleteModal(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                                aria-label={t('close')}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-semibold">
                            {t('practiceIncompleteModalMessage' as TranslationKeys, {
                                page: selectedPageIdx + 1,
                            })}
                        </p>

                        {/* Read box count status card */}
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold">
                                <span className="text-slate-600 dark:text-slate-300">
                                    {t('iqroGateReadCount' as TranslationKeys)}
                                </span>
                                <span className="tabular-nums font-black text-amber-600 dark:text-amber-400">
                                    {studyReadCount} / {studyTotalCount}
                                </span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-amber-500 transition-all duration-300"
                                    style={{
                                        width: `${
                                            studyTotalCount > 0
                                                ? Math.round((studyReadCount / studyTotalCount) * 100)
                                                : 0
                                        }%`,
                                    }}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => setShowIncompleteModal(false)}
                                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition min-h-[44px]"
                            >
                                {t('close')}
                            </button>
                            {onGoToStudyPage && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowIncompleteModal(false);
                                        onGoToStudyPage(selectedPageIdx);
                                    }}
                                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition min-h-[44px]"
                                >
                                    <span>
                                        {t('practiceGoToStudyPageBtn' as TranslationKeys, {
                                            page: selectedPageIdx + 1,
                                        })}
                                    </span>
                                    <ChevronRight size={16} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PracticeView;
