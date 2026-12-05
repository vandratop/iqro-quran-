
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, ArrowRight, SkipForward, BookText, Mic, StopCircle, AlertCircle, Loader2, Play, Pause } from 'lucide-react';
import { HijaiyahCard } from './HijaiyahCard';
import { useIqroProgress } from '../../hooks/useIqroProgress';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { IqroLevelData } from '../../types';
import { analyzeRecitation, processAudioForGemini } from '../../services/vocalStudioService';
import {
    speakWithWebSpeech,
    stopWebSpeech,
} from '../../utils/webSpeech';
import { safePlayMedia } from '../../utils/mediaPlayback';

interface PracticeViewProps {
    levelData: IqroLevelData;
}

const PracticeView: React.FC<PracticeViewProps> = ({ levelData }) => {
    const [allItems, setAllItems] = useState<any[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);

    const { progress, markAsCompleted } = useIqroProgress();
    const { t } = useTranslation();

    const [playingAudio, setPlayingAudio] = useState<string | null>(null);

    // Recording state
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [recordingFeedback, setRecordingFeedback] = useState<string | null>(null);
    const [recordedAudioURL, setRecordedAudioURL] = useState<string | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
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

    useEffect(() => {
        audioPlayerRef.current = new Audio();
        return () => {
            clearHoverTimer();
            stopWebSpeech();
            audioPlayerRef.current?.pause();
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
            }
        };
    }, [clearHoverTimer]);

    const startRecording = async () => {
        setRecordingFeedback(null);
        setRecordedAudioURL(null);
        audioChunksRef.current = [];
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(audioBlob);
                setRecordedAudioURL(url);
                
                // Process with AI
                setIsProcessing(true);
                setRecordingFeedback(t('analyzingRecitation'));
                try {
                    const base64Audio = await processAudioForGemini(audioBlob);
                    const result = await analyzeRecitation({
                        audioBase64: base64Audio,
                        mimeType: audioBlob.type,
                        textToAnalyze: currentItem.char,
                        languageHint: 'Arabic'
                    });
                    setRecordingFeedback(result.feedback);
                } catch (err) {
                    console.warn("Error analyzing recitation:", err);
                    setRecordingFeedback(t('failedToAnalyzeRecitationRetry'));
                } finally {
                    setIsProcessing(false);
                }
            };

            mediaRecorder.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing microphone:", err);
            setRecordingFeedback(t('failedToAccessMic'));
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            // Stop tracks
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
    };

    const togglePlayRecorded = () => {
        if (!audioPlayerRef.current || !recordedAudioURL) return;
        if (isPlayingRecorded) {
            audioPlayerRef.current.pause();
            setIsPlayingRecorded(false);
        } else {
            audioPlayerRef.current.pause();
            audioPlayerRef.current.src = recordedAudioURL;
            setIsPlayingRecorded(true);
            audioPlayerRef.current.onended = () => setIsPlayingRecorded(false);
            void safePlayMedia(audioPlayerRef.current, () => setIsPlayingRecorded(false));
        }
    };

    useEffect(() => {
        const flattenedItems = levelData.sections.flatMap((section, sectionIndex) => 
            section.items.map((item, itemIndex) => ({
                ...item, 
                id: `${levelData.level}-${sectionIndex}-${itemIndex}`,
                sectionTitle: section.title,
                sectionInfo: section.info
            }))
        );
        setAllItems(flattenedItems);
        setCurrentIndex(0);
    }, [levelData]);

    const currentItem = allItems[currentIndex];

    const goToNext = useCallback(() => {
        clearHoverTimer();
        stopWebSpeech();
        setPlayingAudio(null);
        setRecordingFeedback(null);
        setRecordedAudioURL(null);
        setCurrentIndex(prev => Math.min(prev + 1, allItems.length - 1));
    }, [allItems.length, clearHoverTimer]);

    const goToPrev = () => {
        clearHoverTimer();
        stopWebSpeech();
        setPlayingAudio(null);
        setRecordingFeedback(null);
        setRecordedAudioURL(null);
        setCurrentIndex(prev => Math.max(prev - 1, 0));
    };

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

    const handlePlayAudio = useCallback(async (char: string, _latin: string, id: string) => {
        clearHoverTimer();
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
    }, [clearHoverTimer, playingAudio]);

    const currentSectionTitle = currentItem?.sectionTitle ? t(currentItem.sectionTitle as TranslationKeys) : '';
    const currentSectionInfo = currentItem?.sectionInfo ? t(currentItem.sectionInfo as TranslationKeys) : '';

    if (!currentItem) return <div className="text-center p-8">{t('loadingPracticeMaterial')}</div>;

    return (
        <div className="flex flex-col space-y-5 sm:space-y-6 w-full max-w-lg mx-auto min-w-0">
            {/* Header: Section Title and Info */}
            <div className="space-y-3 sm:space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-emerald-100 dark:border-emerald-900 pb-3 min-w-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="bg-emerald-600 text-white p-2 rounded-xl shrink-0">
                            <BookText size={20} />
                        </div>
                        <h3 className="font-bold text-lg sm:text-xl text-emerald-dark dark:text-white min-w-0 break-words">
                            {currentSectionTitle}
                        </h3>
                    </div>
                </div>
                
                {currentSectionInfo && (
                    <div className="bg-emerald-50/50 dark:bg-emerald-900/10 p-3.5 sm:p-4 rounded-2xl border border-emerald-100 dark:border-emerald-800/50">
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium break-words">
                            {currentSectionInfo}
                        </p>
                    </div>
                )}
            </div>

            {/* Practice Card - Arabic-only speech trigger */}
            <div className="w-full space-y-4 min-w-0">
                <HijaiyahCard 
                    id={currentItem.id}
                    item={currentItem}
                    level={levelData.level}
                    sectionTitle={currentItem.sectionTitle}
                    isLoading={false}
                    isPlaying={playingAudio === currentItem.id}
                    isCompleted={Boolean(progress[currentItem.id])}
                    onPlay={(char, latin) => void handlePlayAudio(char, latin, currentItem.id)}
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

                {/* AI Recitation Checker */}
                <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-4 sm:p-6 shadow-lg border border-emerald-100 dark:border-emerald-900/50 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <h4 className="font-bold text-sm sm:text-base text-emerald-800 dark:text-emerald-400 flex items-center gap-2 min-w-0">
                            <Mic size={18} className="shrink-0" />
                            <span className="break-words">{t('checkMyRecitationAI')}</span>
                        </h4>
                        {isRecording && (
                            <span className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold bg-red-500 text-white rounded-full animate-pulse shrink-0">
                                <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                                {t('recordingBadge')}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-col items-center gap-4">
                        <button
                            onClick={isRecording ? stopRecording : startRecording}
                            disabled={isProcessing}
                            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-95 ${
                                isRecording 
                                ? 'bg-red-500 text-white animate-pulse' 
                                : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 hover:bg-emerald-200'
                            } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isProcessing ? <Loader2 className="animate-spin" /> : (isRecording ? <StopCircle fill="currentColor" /> : <Mic />)}
                        </button>

                        {recordingFeedback && (
                            <div className="w-full p-3.5 sm:p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 text-xs sm:text-sm min-w-0">
                                <div className="flex gap-2 text-emerald-800 dark:text-emerald-300">
                                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                    <p className="break-words min-w-0">{recordingFeedback}</p>
                                </div>
                                {recordedAudioURL && (
                                    <div className="mt-3 flex justify-center">
                                        <button 
                                            onClick={togglePlayRecorded}
                                            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-dark-blue rounded-full text-xs font-bold shadow-sm hover:bg-gray-50 transition min-h-[40px]"
                                        >
                                            {isPlayingRecorded ? <Pause size={14} /> : <Play size={14} />}
                                            {isPlayingRecorded ? t('stopBtn') : t('playMyRecording')}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-2 sm:gap-4 min-w-0">
                <button 
                    onClick={goToPrev} 
                    disabled={currentIndex === 0} 
                    className="p-3 sm:p-4 bg-gray-100 dark:bg-dark-blue rounded-full text-slate-400 hover:text-emerald-600 disabled:opacity-30 transition min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center"
                    aria-label={t('Sebelumnya')}
                >
                    <ArrowLeft />
                </button>
                <button 
                    onClick={() => { markAsCompleted(currentItem.id); goToNext(); }} 
                    disabled={currentIndex === allItems.length - 1} 
                    className="flex-1 min-w-0 bg-emerald-dark text-white px-3 sm:px-6 py-3 sm:py-4 rounded-2xl text-sm sm:text-base font-black shadow-lg hover:bg-opacity-90 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 min-h-[44px]"
                >
                    <span className="truncate">{t('nextLesson')}</span>
                    <SkipForward size={20} className="shrink-0" />
                </button>
                <button 
                    onClick={goToNext} 
                    disabled={currentIndex === allItems.length - 1} 
                    className="p-3 sm:p-4 bg-gray-100 dark:bg-dark-blue rounded-full text-slate-400 hover:text-emerald-600 disabled:opacity-30 transition min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center"
                    aria-label={t('Berikutnya')}
                >
                    <ArrowRight />
                </button>
            </div>
        </div>
    );
};

export default PracticeView;
