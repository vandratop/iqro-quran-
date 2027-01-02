import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Mic,
    StopCircle,
    Download,
    Loader2,
    Award,
    X,
    BookOpen,
    AlertCircle,
    Play,
    Pause,
    ChevronDown,
    User,
    Trophy,
    CheckCircle2,
    AlertTriangle,
    Lock,
    Volume2,
    RotateCcw,
    Check,
    FileText,
    Share2,
    HardDrive,
    ExternalLink,
    ClipboardList,
    UploadCloud,
    MessageSquare,
    Star,
} from 'lucide-react';
import {
    useTranslation,
    TranslationKeys,
    languages,
} from '../contexts/LanguageContext';
import {
    analyzeRecitation,
    processAudioForGemini,
    RecitationAnalysisResponse,
    RecitationFallbackReason,
} from '../services/vocalStudioService';
import { fetchAllSurahs, fetchSurahWithTranslation } from '../services/quranService';
import html2canvas from 'html2canvas';
import { decodeAudio, decodeAudioData } from '../services/geminiService';
import CertificateGenerator from '../components/certificate/CertificateGenerator';
import { triggerHaptic } from '../utils/haptics';
import {
    applyExportTypographyFixes,
    EXPORT_SAFE_ARABIC_FONT,
    EXPORT_SAFE_SANS_FONT,
    truncateCleanly,
    waitForExportFonts,
} from '../utils/html2canvasExport';
import { getQuranEditionForLanguage } from '../utils/quranTranslations';
import {
    buildQuranAyahAudioCandidates,
    playAudioWithFallback,
} from '../utils/mediaPlayback';
import { addSetoranHistoryEntry } from '../utils/setoranHistory';
import {
    readSetoranSurahScores,
    recordSetoranAyahScore,
    computeSurahScoringSummary,
    SetoranSurahScoreMap,
    SetoranAyahScore,
} from '../utils/setoranSurahScores';
import {
    startLiveArabicRecognition,
    LocalSpeechHandle,
} from '../utils/localSpeechAnalyzer';
import {
    downloadRecordingToDevice,
    buildIqroQuranFileName,
    saveRecordingOffline,
} from '../utils/offlineRecordingStore';
import SystemStatusStrip from '../components/ui/SystemStatusStrip';
import RecordingTipsButton from '../components/ui/RecordingTipsButton';
import {
    resolveAccentLocale,
    speakWithWebSpeech,
    startAutoSpeak,
    stopWebSpeech,
} from '../utils/webSpeech';
import { renderElementToPdf } from '../services/progressReportService';
import {
    getWorkspaceAccessToken,
    hasWorkspaceFeatureScope,
    requestWorkspaceFeatureAccess,
} from '../services/googleWorkspaceAuth';
import {
    findOrCreateDriveFolder,
    uploadDriveMultipartFile,
    safeHttpsUrl,
} from '../services/googleWorkspaceApi';
import { useFirebase } from '../contexts/FirebaseContext';
import { useUserAccount } from '../contexts/UserAccountContext';
import { getGeminiAuthMode, isGoogleOrGmailUser } from '../utils/authHelpers';
import {
    createDeterministicSubmissionId,
    fetchSubmissionTeacherFeedback,
    getSubmissionAudioUrl,
    listenStudentSubmissions,
    RecitationSubmissionRecord,
    TeacherFeedbackRecord,
    uploadRecitationAndSubmit,
} from '../services/submissionService';

interface AyahForQuiz {
    number: number;
    surahNumber: number;
    surahName: string;
    numberInSurah: number;
    text: string;
    translation: string;
    latin: string;
}

interface PendingRecitationResult {
    analysis: RecitationAnalysisResponse;
    localizedText: string;
    ayahObj?: AyahForQuiz;
    computedScore: number;
    computedBadge: 'gold' | 'silver' | 'bronze' | null;
}

const SetoranBerhadiah: React.FC = () => {
    const navigate = useNavigate();
    const { t, currentLanguage } = useTranslation();
    const { firebaseUser } = useFirebase();
    const { currentAccount } = useUserAccount();
    const isGoogleUser = isGoogleOrGmailUser(firebaseUser, currentAccount);
    const authMode = getGeminiAuthMode(firebaseUser, currentAccount);

    const [surahs, setSurahs] = useState<any[]>([]);
    const [selectedSurahNumber, setSelectedSurahNumber] = useState<number | null>(null);
    const [ayahsForQuiz, setAyahsForQuiz] = useState<AyahForQuiz[]>([]);
    const [selectedAyahIndex, setSelectedAyahIndex] = useState<number>(0);

    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [feedback, setFeedback] = useState<string>('');
    const [analysisResult, setAnalysisResult] = useState<RecitationAnalysisResponse | null>(null);
    const [score, setScore] = useState<number | null>(null);
    const [badge, setBadge] = useState<'gold' | 'silver' | 'bronze' | null>(null);
    const [userName, setUserName] = useState<string>('');
    const [recordedBlobState, setRecordedBlobState] = useState<Blob | null>(null);
    const [surahScoresMap, setSurahScoresMap] = useState<SetoranSurahScoreMap>(() =>
        readSetoranSurahScores()
    );

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const speechHandleRef = useRef<LocalSpeechHandle | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const localAudioURLRef = useRef<string | null>(null);
    const localAudioBlobRef = useRef<Blob | null>(null);

    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
    const [isPlayingModelAudio, setIsPlayingModelAudio] = useState(false);
    let nextStartTime = 0;

    // Qori Reference Audio (Alafasy) state for current Ayah
    const qoriAudioRef = useRef<HTMLAudioElement | null>(null);
    const qoriSessionRef = useRef<number>(0);
    const [isPlayingQoriRef, setIsPlayingQoriRef] = useState(false);
    const [qoriRefProgress, setQoriRefProgress] = useState(0);
    const [qoriRefUnavailable, setQoriRefUnavailable] = useState(false);
    const [selectedScoredAyahNum, setSelectedScoredAyahNum] = useState<number>(1);

    const certificateRef = useRef<HTMLDivElement>(null);
    const [isGeneratingCertificate, setIsGeneratingCertificate] = useState(false);
    const [certBlockedNotice, setCertBlockedNotice] = useState<string | null>(null);
    const [pendingRecitationResult, setPendingRecitationResult] =
        useState<PendingRecitationResult | null>(null);
    const [ayahLoadError, setAyahLoadError] = useState(false);
    const [ayahLoadAttempt, setAyahLoadAttempt] = useState(0);
    const [showSurahCompleteModal, setShowSurahCompleteModal] = useState(false);
    const [completedSurahPopupName, setCompletedSurahPopupName] = useState('');
    const surahCompleteSpeakStopRef = useRef<(() => void) | null>(null);
    const lastSpokenFeedbackKeyRef = useRef<string | null>(null);
    const micCardRef = useRef<HTMLDivElement | null>(null);

    const [activeSubTab, setActiveSubTab] = useState<'setoran' | 'recap'>('setoran');
    const [recapSurahNumber, setRecapSurahNumber] = useState<number | null>(null);
    const [isExportingPdf, setIsExportingPdf] = useState(false);
    const [isUploadingDrivePdf, setIsUploadingDrivePdf] = useState(false);
    const [isSharingRecapImage, setIsSharingRecapImage] = useState(false);
    const [showPdfChoiceMenu, setShowPdfChoiceMenu] = useState(false);
    const [recapActionStatus, setRecapActionStatus] = useState<{
        type: 'success' | 'error';
        text: string;
        linkUrl?: string;
    } | null>(null);
    const recapExportRef = useRef<HTMLDivElement | null>(null);
    const recapShareImageRef = useRef<HTMLDivElement | null>(null);
    const pdfChoiceMenuRef = useRef<HTMLDivElement | null>(null);
    const lastRecordingKeyRef = useRef<string>('');
    const [isSubmittingCloud, setIsSubmittingCloud] = useState(false);
    const [cloudSubmitSuccess, setCloudSubmitSuccess] = useState<string | null>(null);
    const [cloudSubmitError, setCloudSubmitError] = useState<string | null>(null);
    const [studentSubmissions, setStudentSubmissions] = useState<RecitationSubmissionRecord[]>([]);
    const [feedbackBySubId, setFeedbackBySubId] = useState<Record<string, TeacherFeedbackRecord[]>>({});
    const [cloudAudioUrlById, setCloudAudioUrlById] = useState<Record<string, string>>({});
    const [loadingAudioSubId, setLoadingAudioSubId] = useState<string | null>(null);

    const activeLanguageName = useMemo(() => {
        const matched = languages.find((l) => l.code === currentLanguage);
        return matched?.name?.split('(')[0].trim() || 'English';
    }, [currentLanguage]);

    const startHapticFeedback = (pattern: VibratePattern) => {
        triggerHaptic(pattern);
    };

    const stopQoriReferenceAudio = useCallback(() => {
        qoriSessionRef.current += 1;
        if (qoriAudioRef.current) {
            try {
                qoriAudioRef.current.pause();
                qoriAudioRef.current.currentTime = 0;
            } catch {
                // Ignore cleanup errors
            }
            qoriAudioRef.current = null;
        }
        setIsPlayingQoriRef(false);
        setQoriRefProgress(0);
        setQoriRefUnavailable(false);
    }, []);

    const resetRecordingState = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        speechHandleRef.current?.stop();
        if (localAudioURLRef.current) {
            URL.revokeObjectURL(localAudioURLRef.current);
            localAudioURLRef.current = null;
        }
        localAudioBlobRef.current = null;
        setRecordedBlobState(null);
        setIsRecording(false);
        setIsProcessing(false);
        setFeedback('');
        setAnalysisResult(null);
        setScore(null);
        setBadge(null);
        setPendingRecitationResult(null);
        setCloudSubmitSuccess(null);
        setCloudSubmitError(null);
        lastRecordingKeyRef.current = '';
        for (const source of sourcesRef.current.values()) {
            source.stop();
        }
        sourcesRef.current.clear();
        setIsPlayingModelAudio(false);
        nextStartTime = 0;
        stopQoriReferenceAudio();
    }, [stopQoriReferenceAudio]);

    // Real-time listener for student's cloud recitation submissions & teacher evaluations
    useEffect(() => {
        if (!firebaseUser?.uid || !firebaseUser.emailVerified) {
            setStudentSubmissions([]);
            setFeedbackBySubId({});
            return;
        }
        const unsubscribe = listenStudentSubmissions(
            firebaseUser.uid,
            (items) => {
                setStudentSubmissions(items);
                items.forEach((item) => {
                    if (item.status === 'reviewed' || item.status === 'revision_required') {
                        void fetchSubmissionTeacherFeedback(firebaseUser.uid, item.submissionId).then(
                            (fb) => {
                                if (fb.length > 0) {
                                    setFeedbackBySubId((prev) => ({
                                        ...prev,
                                        [item.submissionId]: fb,
                                    }));
                                }
                            }
                        );
                    }
                });
            },
            () => {
                // Keep UI resilient when offline
            }
        );
        return () => unsubscribe();
    }, [firebaseUser?.uid, firebaseUser?.emailVerified]);

    useEffect(() => {
        const loadSurahs = async () => {
            try {
                setAyahLoadError(false);
                const allSurahs = await fetchAllSurahs();
                setSurahs(allSurahs);
                if (allSurahs.length > 0) {
                    setSelectedSurahNumber((prev) => prev ?? allSurahs[0].number);
                }
            } catch (err) {
                console.error('Failed to load surah list:', err);
                setAyahLoadError(true);
                setFeedback(t('failedToLoadSurahList' as TranslationKeys));
            }
        };
        loadSurahs();

        outputAudioContextRef.current = new (window.AudioContext ||
            (window as any).webkitAudioContext)({ sampleRate: 24000 });

        const savedUserName = localStorage.getItem('user_name_for_certificate');
        if (savedUserName) {
            setUserName(savedUserName);
        }

        return () => {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
            }
            speechHandleRef.current?.stop();
            if (localAudioURLRef.current) {
                URL.revokeObjectURL(localAudioURLRef.current);
            }
            for (const source of sourcesRef.current.values()) {
                source.stop();
            }
            sourcesRef.current.clear();
            outputAudioContextRef.current?.close();
            qoriSessionRef.current += 1;
            if (qoriAudioRef.current) {
                qoriAudioRef.current.pause();
                try {
                    qoriAudioRef.current.currentTime = 0;
                } catch {
                    // Ignore reset error
                }
                qoriAudioRef.current = null;
            }
            surahCompleteSpeakStopRef.current?.();
            stopWebSpeech();
        };
    }, [t]);

    useEffect(() => {
        let cancelled = false;
        const loadAyahsForQuiz = async () => {
            if (selectedSurahNumber) {
                setAyahsForQuiz([]);
                setCertBlockedNotice(null);
                setAyahLoadError(false);
                setFeedback(t('loadingAyahs' as TranslationKeys));
                try {
                    const edition = getQuranEditionForLanguage(currentLanguage);
                    const data = await fetchSurahWithTranslation(selectedSurahNumber, edition);
                    const arabicEd = data[0];
                    const translationEd = data[1];
                    const transliterationEd = data[2];

                    const formattedAyahs: AyahForQuiz[] = arabicEd.ayahs.map(
                        (ayah: any, index: number) => ({
                            number: ayah.number,
                            surahNumber: arabicEd.number,
                            surahName: arabicEd.englishName,
                            numberInSurah: ayah.numberInSurah,
                            text: ayah.text,
                            translation: translationEd.ayahs[index]?.text || '',
                            latin: transliterationEd.ayahs[index]?.text || '',
                        })
                    );
                    if (cancelled) return;
                    setAyahsForQuiz(formattedAyahs);
                    setSelectedAyahIndex(0);
                    setFeedback('');
                    setAyahLoadError(false);
                    resetRecordingState();
                } catch (err) {
                    console.error('Failed to load ayahs for quiz:', err);
                    if (!cancelled) {
                        setAyahLoadError(true);
                        setFeedback(t('failedToLoadAyahsForQuiz' as TranslationKeys));
                    }
                }
            }
        };
        void loadAyahsForQuiz();
        return () => {
            cancelled = true;
        };
    }, [selectedSurahNumber, currentLanguage, t, resetRecordingState, ayahLoadAttempt]);

    useEffect(() => {
        stopQoriReferenceAudio();
    }, [selectedAyahIndex, selectedSurahNumber, stopQoriReferenceAudio]);

    const toggleQoriReferenceAudio = useCallback(() => {
        const ayah = ayahsForQuiz[selectedAyahIndex];
        if (!ayah) return;

        if (isPlayingQoriRef) {
            stopQoriReferenceAudio();
            return;
        }

        // Stop any model audio before playing Qori reference
        for (const source of sourcesRef.current.values()) {
            source.stop();
        }
        sourcesRef.current.clear();
        setIsPlayingModelAudio(false);

        stopQoriReferenceAudio();
        const sessionId = ++qoriSessionRef.current;
        const candidates = buildQuranAyahAudioCandidates({
            ayahNumber: ayah.number,
            surahNumber: ayah.surahNumber,
            ayahInSurah: ayah.numberInSurah,
        });

        void playAudioWithFallback({
            urls: candidates,
            isCancelled: () => qoriSessionRef.current !== sessionId,
            onAudioCreated: (audio) => {
                qoriAudioRef.current = audio;
            },
            onPlay: () => {
                if (qoriSessionRef.current !== sessionId) return;
                setIsPlayingQoriRef(true);
                setQoriRefUnavailable(false);
            },
            onPause: () => {
                if (qoriSessionRef.current !== sessionId) return;
                setIsPlayingQoriRef(false);
            },
            onEnded: () => {
                if (qoriSessionRef.current !== sessionId) return;
                setIsPlayingQoriRef(false);
                setQoriRefProgress(0);
            },
            onTimeUpdate: (audio) => {
                if (qoriSessionRef.current !== sessionId) return;
                if (audio.duration && Number.isFinite(audio.duration)) {
                    setQoriRefProgress(Math.min(100, (audio.currentTime / audio.duration) * 100));
                }
            },
            onAllFailed: () => {
                if (qoriSessionRef.current !== sessionId) return;
                setIsPlayingQoriRef(false);
                setQoriRefProgress(0);
                setQoriRefUnavailable(true);
            },
        });
    }, [ayahsForQuiz, selectedAyahIndex, isPlayingQoriRef, stopQoriReferenceAudio]);

    const playModelAudio = async (base64Audio: string) => {
        stopQoriReferenceAudio();
        if (isPlayingModelAudio) {
            for (const source of sourcesRef.current.values()) {
                source.stop();
            }
            sourcesRef.current.clear();
            setIsPlayingModelAudio(false);
            return;
        }

        try {
            if (!outputAudioContextRef.current) {
                outputAudioContextRef.current = new (window.AudioContext ||
                    (window as any).webkitAudioContext)({ sampleRate: 24000 });
            }
            const outputAudioContext = outputAudioContextRef.current;
            nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);

            const audioBytes = decodeAudio(base64Audio);
            const audioBuffer = await decodeAudioData(audioBytes, outputAudioContext, 24000, 1);

            const source = outputAudioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(outputAudioContext.destination);
            source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
                setIsPlayingModelAudio(false);
            });

            source.start(nextStartTime);
            nextStartTime = nextStartTime + audioBuffer.duration;
            sourcesRef.current.add(source);
            setIsPlayingModelAudio(true);
        } catch (e) {
            console.error('Error playing model audio:', e);
            setFeedback(t('failedToPlayAIAudio' as TranslationKeys));
            setIsPlayingModelAudio(false);
        }
    };

    const startRecording = async () => {
        if (!ayahsForQuiz[selectedAyahIndex]) {
            setFeedback(t('selectSurahAndAyahFirst' as TranslationKeys));
            return;
        }
        resetRecordingState();
        startHapticFeedback([50]);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            audioChunksRef.current = [];

            speechHandleRef.current = startLiveArabicRecognition();

            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorderRef.current.onstop = async () => {
                stream.getTracks().forEach((track) => track.stop());
                const finalTranscript = speechHandleRef.current?.stop() || '';
                const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                lastRecordingKeyRef.current = `${Date.now()}_${blob.size}`;
                localAudioBlobRef.current = blob;
                localAudioURLRef.current = URL.createObjectURL(blob);
                setRecordedBlobState(blob);
                setCloudSubmitSuccess(null);
                setCloudSubmitError(null);
                audioChunksRef.current = [];
                setIsRecording(false);

                setIsProcessing(true);
                setFeedback(t('sendingRecordingForAnalysis' as TranslationKeys));

                try {
                    const base64Audio = await processAudioForGemini(blob);
                    const targetText = ayahsForQuiz[selectedAyahIndex]?.text || '';
                    const analysis = await analyzeRecitation({
                        audioBase64: base64Audio,
                        mimeType: blob.type || 'audio/webm',
                        textToAnalyze: targetText,
                        languageHint: 'Arabic',
                        responseLanguage: activeLanguageName,
                        recognizedTranscript: finalTranscript,
                        authMode,
                    });
                    const localizedText = analysis.feedbackKey
                        ? t(analysis.feedbackKey as TranslationKeys, analysis.feedbackParams)
                        : analysis.feedback;

                    const ayahObj = ayahsForQuiz[selectedAyahIndex];
                    const computedScore = typeof analysis.score === 'number' ? analysis.score : 0;
                    const computedBadge: 'gold' | 'silver' | 'bronze' | null =
                        computedScore >= 90
                            ? 'gold'
                            : computedScore >= 70
                              ? 'silver'
                              : computedScore >= 50
                                ? 'bronze'
                                : null;

                    setPendingRecitationResult({
                        analysis,
                        localizedText,
                        ayahObj,
                        computedScore,
                        computedBadge,
                    });
                    setAnalysisResult(analysis);
                    setScore(computedScore);
                    setBadge(computedBadge);
                    setFeedback('');
                    startHapticFeedback([50, 50]);
                } catch (error) {
                    console.warn('Error analyzing recording:', error);
                    setFeedback(t('failedToAnalyzeRecording' as TranslationKeys));
                } finally {
                    setIsProcessing(false);
                }
            };
            mediaRecorderRef.current.start();
            setIsRecording(true);
            setFeedback(t('recordingYourRecitation' as TranslationKeys));
        } catch (err) {
            console.error('Error starting recording:', err);
            setFeedback(t('failedToAccessMic' as TranslationKeys));
            setIsRecording(false);
            startHapticFeedback([100, 30, 100]);
        }
    };

    const handleConfirmPendingScore = useCallback(() => {
        if (!pendingRecitationResult) {
            return;
        }
        const { analysis, localizedText, ayahObj, computedScore, computedBadge } =
            pendingRecitationResult;

        setAnalysisResult(analysis);
        setFeedback(localizedText);

        if (analysis.score !== undefined) {
            setScore(analysis.score);
            setBadge(computedBadge);
        }
        if (ayahObj) {
            const wasCompletedBefore = computeSurahScoringSummary(
                ayahObj.surahNumber,
                ayahsForQuiz.length,
                surahScoresMap
            ).allAyahsCompleted;

            const updatedSurahScores = recordSetoranAyahScore({
                surahNumber: ayahObj.surahNumber,
                ayahNumber: ayahObj.numberInSurah,
                score: computedScore,
                makhraj: analysis.makhrajScore,
                intonation: analysis.intonationScore,
                fluency: analysis.fluencyScore,
                feedback: truncateCleanly(localizedText, 420),
            });
            setSurahScoresMap(updatedSurahScores);
            setSelectedScoredAyahNum(ayahObj.numberInSurah);

            addSetoranHistoryEntry({
                title: `${ayahObj.surahName} · ${t('ayah' as TranslationKeys)} ${ayahObj.numberInSurah}`,
                surahNumber: ayahObj.surahNumber,
                ayahNumber: ayahObj.numberInSurah,
                score: computedScore,
                badge: computedBadge,
                mode: analysis.isFallback ? 'local' : 'ai',
                feedbackPreview: truncateCleanly(localizedText, 180),
            });

            if (localAudioBlobRef.current && localAudioBlobRef.current.size > 0) {
                void saveRecordingOffline({
                    blob: localAudioBlobRef.current,
                    level: 0,
                    pageIndex: 0,
                    itemId: `setoran_s${ayahObj.surahNumber}_a${ayahObj.numberInSurah}_${Date.now()}`,
                    arabicText: ayahObj.text,
                    latinText: ayahObj.latin,
                    score: computedScore,
                    durationSec: analysis.durationSec,
                    source: 'setoran',
                    title: ayahObj.surahName,
                    surahNumber: ayahObj.surahNumber,
                    surahName: ayahObj.surahName,
                    ayahNumber: ayahObj.numberInSurah,
                });
            }

            const nextSummary = computeSurahScoringSummary(
                ayahObj.surahNumber,
                ayahsForQuiz.length,
                updatedSurahScores
            );
            const isFinalVerseInList =
                ayahsForQuiz.length > 0 && ayahObj.numberInSurah === ayahsForQuiz.length;
            if (
                ayahsForQuiz.length > 0 &&
                nextSummary.allAyahsCompleted &&
                (!wasCompletedBefore || isFinalVerseInList)
            ) {
                setCompletedSurahPopupName(ayahObj.surahName);
                setShowSurahCompleteModal(true);
            }
        }

        setPendingRecitationResult(null);
        startHapticFeedback([50, 50, 50]);
    }, [pendingRecitationResult, ayahsForQuiz.length, surahScoresMap, t]);

    const handleReRecordPendingScore = useCallback(() => {
        setPendingRecitationResult(null);
        resetRecordingState();
        startHapticFeedback([40]);
        window.requestAnimationFrame(() => {
            micCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
    }, [resetRecordingState]);

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
    };

    const currentAyah = ayahsForQuiz[selectedAyahIndex];

    const handleDownloadMyRecording = async () => {
        if (!recordedBlobState || !currentAyah) return;
        const fileName = buildIqroQuranFileName({
            level: currentAyah.surahNumber,
            pageNumber: currentAyah.numberInSurah,
            latinText: currentAyah.surahName,
            mimeType: recordedBlobState.type || 'audio/webm',
        });
        await downloadRecordingToDevice(recordedBlobState, fileName);
    };

    const handleSubmitRecitationToCloud = useCallback(async () => {
        if (!firebaseUser?.uid || !firebaseUser.emailVerified || !recordedBlobState || !currentAyah) {
            return;
        }
        setIsSubmittingCloud(true);
        setCloudSubmitError(null);
        setCloudSubmitSuccess(null);
        try {
            const recKey =
                lastRecordingKeyRef.current || `${currentAyah.number}_${recordedBlobState.size}`;
            const submissionId = createDeterministicSubmissionId({
                studentUid: firebaseUser.uid,
                surahNumber: currentAyah.surahNumber,
                ayahStart: currentAyah.numberInSurah,
                ayahEnd: currentAyah.numberInSurah,
                recordingKey: recKey,
            });
            await uploadRecitationAndSubmit({
                user: firebaseUser,
                audioBlob: recordedBlobState,
                surahNumber: currentAyah.surahNumber,
                ayahStart: currentAyah.numberInSurah,
                ayahEnd: currentAyah.numberInSurah,
                ayahReference: `${currentAyah.surahName} · ${currentAyah.numberInSurah}`,
                audioDuration: analysisResult?.durationSec ?? 0,
                aiAnalysis: {
                    score: score ?? analysisResult?.score ?? 0,
                    makhrajScore: analysisResult?.makhrajScore,
                    intonationScore: analysisResult?.intonationScore,
                    fluencyScore: analysisResult?.fluencyScore,
                    feedback:
                        (analysisResult?.feedbackKey
                            ? t(analysisResult.feedbackKey as TranslationKeys, analysisResult.feedbackParams)
                            : analysisResult?.feedback) || '',
                    isFallback: analysisResult?.isFallback,
                },
                submissionId,
            });
            setCloudSubmitSuccess(t('guruMuridCloudSavedMsg' as TranslationKeys));
        } catch (err) {
            setCloudSubmitError(
                err instanceof Error ? err.message : 'Failed to upload recitation to cloud.'
            );
        } finally {
            setIsSubmittingCloud(false);
        }
    }, [firebaseUser, recordedBlobState, currentAyah, analysisResult, score, t]);

    const handleLoadCloudSubmissionAudio = useCallback(async (sub: RecitationSubmissionRecord) => {
        if (cloudAudioUrlById[sub.submissionId]) return;
        setLoadingAudioSubId(sub.submissionId);
        try {
            const url = await getSubmissionAudioUrl(sub.audioPath);
            setCloudAudioUrlById((prev) => ({ ...prev, [sub.submissionId]: url }));
        } catch {
            // Silently ignore if Storage file is unavailable
        } finally {
            setLoadingAudioSubId(null);
        }
    }, [cloudAudioUrlById]);

    const handleNextAyah = useCallback(() => {
        resetRecordingState();
        setSelectedAyahIndex((prev) => Math.min(prev + 1, ayahsForQuiz.length - 1));
    }, [ayahsForQuiz.length, resetRecordingState]);

    const handlePrevAyah = useCallback(() => {
        resetRecordingState();
        setSelectedAyahIndex((prev) => Math.max(prev - 1, 0));
    }, [resetRecordingState]);

    const activeSurahMeta = surahs.find((s) => s.number === selectedSurahNumber);
    const activeSurahName =
        currentAyah?.surahName || activeSurahMeta?.englishName || t('setoranBerhadiahTitle' as TranslationKeys);

    const surahSummary = useMemo(
        () =>
            computeSurahScoringSummary(
                selectedSurahNumber || 1,
                ayahsForQuiz.length,
                surahScoresMap
            ),
        [selectedSurahNumber, ayahsForQuiz.length, surahScoresMap]
    );

    const scoredAyahEntries = useMemo(() => {
        const sKey = String(selectedSurahNumber || 1);
        const entries = surahScoresMap[sKey] || {};
        return (Object.entries(entries) as [string, SetoranAyahScore][])
            .map(([ayahNumStr, entry]) => ({
                ayahNumber: Number(ayahNumStr),
                ...entry,
            }))
            .filter((item) => !Number.isNaN(item.ayahNumber) && typeof item.score === 'number')
            .sort((a, b) => a.ayahNumber - b.ayahNumber);
    }, [selectedSurahNumber, surahScoresMap]);

    useEffect(() => {
        if (scoredAyahEntries.length === 0) return;
        const currentExists = scoredAyahEntries.some(
            (e) => e.ayahNumber === selectedScoredAyahNum
        );
        if (!currentExists) {
            setSelectedScoredAyahNum(scoredAyahEntries[0].ayahNumber);
        }
    }, [scoredAyahEntries, selectedScoredAyahNum]);

    const selectedScoredEntry = useMemo(
        () =>
            scoredAyahEntries.find((e) => e.ayahNumber === selectedScoredAyahNum) ||
            scoredAyahEntries[0] ||
            null,
        [scoredAyahEntries, selectedScoredAyahNum]
    );

    // Auto-speak Surah Completion congratulations popup in the user's selected language
    useEffect(() => {
        if (!showSurahCompleteModal) {
            surahCompleteSpeakStopRef.current?.();
            surahCompleteSpeakStopRef.current = null;
            return;
        }

        let cancelled = false;
        const surahLabel = completedSurahPopupName || activeSurahName;
        const titleText = t('setoranSurahCompleteTitle' as TranslationKeys);
        const bodyText = t('setoranSurahCompleteMessage' as TranslationKeys, {
            surah: surahLabel,
        });
        const fullSpeechText = `${titleText}. ${bodyText}`;

        void (async () => {
            const locale = await resolveAccentLocale({
                selectedLangCode: currentLanguage,
                hasExplicitTarget: true,
            });
            if (cancelled) return;
            surahCompleteSpeakStopRef.current?.();
            surahCompleteSpeakStopRef.current = startAutoSpeak({
                text: fullSpeechText,
                isArabic:
                    currentLanguage === 'ar' && /[\u0600-\u06FF]/.test(fullSpeechText),
                lang: locale,
                rate: 0.94,
                forceEvenIfDisabled: true,
            });
        })();

        return () => {
            cancelled = true;
            surahCompleteSpeakStopRef.current?.();
            surahCompleteSpeakStopRef.current = null;
        };
    }, [
        showSurahCompleteModal,
        completedSurahPopupName,
        activeSurahName,
        currentLanguage,
        t,
    ]);

    const handleCloseSurahCompleteModal = useCallback(() => {
        surahCompleteSpeakStopRef.current?.();
        surahCompleteSpeakStopRef.current = null;
        stopWebSpeech();
        setShowSurahCompleteModal(false);
    }, []);

    const getQualityBadgeLabel = useCallback(
        (val: number) => {
            if (val >= 85) return t('setoranScoreExcellentNote' as TranslationKeys);
            if (val >= 65) return t('setoranScoreGoodNote' as TranslationKeys);
            return t('setoranScoreNeedsPracticeNote' as TranslationKeys);
        },
        [t]
    );

    const resolvedAnalysisFeedback = useMemo(() => {
        if (!analysisResult) return '';
        if (analysisResult.feedbackKey) {
            return t(analysisResult.feedbackKey as TranslationKeys, analysisResult.feedbackParams);
        }
        return analysisResult.feedback;
    }, [analysisResult, t]);

    useEffect(() => {
        if (!analysisResult || !resolvedAnalysisFeedback.trim()) {
            lastSpokenFeedbackKeyRef.current = null;
            return;
        }
        const key = `${analysisResult.recognizedTranscript || ''}|${analysisResult.score ?? ''}|${resolvedAnalysisFeedback}`;
        if (lastSpokenFeedbackKeyRef.current === key) return;
        lastSpokenFeedbackKeyRef.current = key;

        let cancelled = false;
        void (async () => {
            const locale = await resolveAccentLocale({
                selectedLangCode: currentLanguage,
                hasExplicitTarget: true,
            });
            if (cancelled) return;
            await speakWithWebSpeech({
                text: resolvedAnalysisFeedback,
                lang: locale,
                isArabic:
                    currentLanguage === 'ar' && /[\u0600-\u06FF]/.test(resolvedAnalysisFeedback),
                rate: 0.78,
                pitch: 1.0,
            });
        })();

        return () => {
            cancelled = true;
            stopWebSpeech();
        };
    }, [analysisResult, resolvedAnalysisFeedback, currentLanguage]);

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

    const handleUserNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUserName(e.target.value);
        localStorage.setItem('user_name_for_certificate', e.target.value);
    };

    const certificateData = {
        userName: userName || t('defaultIqroUser' as TranslationKeys),
        levelTitle: `${t('surah')} ${activeSurahName} (${surahSummary.completedAyahs}/${surahSummary.totalAyahs} ${t('ayah')})`,
        isSurahCertificate: true,
        score: surahSummary.totalScoring,
        badge: surahSummary.badge,
        date: new Date().toISOString(),
        appLanguage: currentLanguage,
    };

    const handleDownloadCertificate = async () => {
        if (!surahSummary.allAyahsCompleted) {
            setCertBlockedNotice(t('setoranSurahCertGateBlocked' as TranslationKeys));
            return;
        }
        if (!certificateRef.current) return;
        if (!userName.trim()) {
            setCertBlockedNotice(t('enterYourNameForCertificate' as TranslationKeys));
            return;
        }
        setCertBlockedNotice(null);
        setIsGeneratingCertificate(true);
        try {
            await waitForExportFonts();
            certificateRef.current.style.display = 'block';
            const canvas = await html2canvas(certificateRef.current, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#fdfbf7',
                logging: false,
                onclone: (clonedDoc) => {
                    applyExportTypographyFixes(clonedDoc, '[data-export-root="certificate"]', true);
                },
            });
            certificateRef.current.style.display = 'none';

            const imgData = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = imgData;
            link.download = `IQRO_QURAN_Setoran_${activeSurahName.replace(/\s+/g, '_')}_Score_${surahSummary.totalScoring}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Error generating certificate:', error);
            setCertBlockedNotice(t('failedToGenerateCertificate' as TranslationKeys));
        } finally {
            setIsGeneratingCertificate(false);
        }
    };

    useEffect(() => {
        const handleOutsideClick = (e: MouseEvent) => {
            if (pdfChoiceMenuRef.current && !pdfChoiceMenuRef.current.contains(e.target as Node)) {
                setShowPdfChoiceMenu(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    const recordedSurahSummaries = useMemo(() => {
        return Object.entries(surahScoresMap)
            .map(([surahKey, ayahMap]) => {
                const surahNum = Number(surahKey);
                if (Number.isNaN(surahNum) || !ayahMap) return null;
                const entries = (Object.entries(ayahMap) as [string, SetoranAyahScore][])
                    .map(([ayahKey, val]) => ({
                        ayahNumber: Number(ayahKey),
                        ...val,
                    }))
                    .filter((item) => !Number.isNaN(item.ayahNumber) && typeof item.score === 'number')
                    .sort((a, b) => a.ayahNumber - b.ayahNumber);

                if (entries.length === 0) return null;

                const meta = surahs.find((s) => s.number === surahNum);
                const totalAyahs = meta?.numberOfAyahs || entries.length;
                const avgScore = Math.round(
                    entries.reduce((acc, item) => acc + item.score, 0) / entries.length
                );
                const avgMakhraj = Math.round(
                    entries.reduce((acc, item) => acc + (item.makhraj ?? item.score), 0) / entries.length
                );
                const avgIntonation = Math.round(
                    entries.reduce((acc, item) => acc + (item.intonation ?? item.score), 0) / entries.length
                );
                const avgFluency = Math.round(
                    entries.reduce((acc, item) => acc + (item.fluency ?? item.score), 0) / entries.length
                );

                return {
                    surahNumber: surahNum,
                    surahName: meta?.englishName || `Surah ${surahNum}`,
                    arabicName: meta?.name || '',
                    totalAyahs,
                    completedAyahs: entries.length,
                    avgScore,
                    avgMakhraj,
                    avgIntonation,
                    avgFluency,
                    entries,
                };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)
            .sort((a, b) => a.surahNumber - b.surahNumber);
    }, [surahScoresMap, surahs]);

    useEffect(() => {
        if (recordedSurahSummaries.length === 0) {
            setRecapSurahNumber(null);
            return;
        }
        const exists = recordedSurahSummaries.some((s) => s.surahNumber === recapSurahNumber);
        if (!exists) {
            setRecapSurahNumber(recordedSurahSummaries[0].surahNumber);
        }
    }, [recordedSurahSummaries, recapSurahNumber]);

    const selectedRecapSurah = useMemo(
        () =>
            recordedSurahSummaries.find((s) => s.surahNumber === recapSurahNumber) ||
            recordedSurahSummaries[0] ||
            null,
        [recordedSurahSummaries, recapSurahNumber]
    );

    const handleDownloadRecapPdfDevice = async () => {
        if (!recapExportRef.current || !selectedRecapSurah) return;
        setShowPdfChoiceMenu(false);
        setRecapActionStatus(null);
        setIsExportingPdf(true);
        try {
            const safeSurah = selectedRecapSurah.surahName.replace(/[^a-zA-Z0-9_-]+/g, '_');
            const dateSlug = new Date().toISOString().slice(0, 10);
            const filename = `IQRO_QURAN_Rekap_${safeSurah}_${dateSlug}.pdf`;
            const { pdf } = await renderElementToPdf({
                element: recapExportRef.current,
                filename,
            });
            pdf.save(filename);
            triggerHaptic('success');
            setRecapActionStatus({
                type: 'success',
                text: t('setoranPdfSavedDeviceMsg' as TranslationKeys),
            });
        } catch (err) {
            console.error('Failed to export Rekap Nilai PDF:', err);
            triggerHaptic('error');
            setRecapActionStatus({
                type: 'error',
                text: t('setoranPdfExportErrorMsg' as TranslationKeys),
            });
        } finally {
            setIsExportingPdf(false);
        }
    };

    const handleUploadRecapPdfDrive = async () => {
        if (!recapExportRef.current || !selectedRecapSurah) return;
        setShowPdfChoiceMenu(false);
        setRecapActionStatus(null);
        setIsUploadingDrivePdf(true);
        try {
            let token = getWorkspaceAccessToken();
            if (!token || !hasWorkspaceFeatureScope('drive')) {
                const authRes = await requestWorkspaceFeatureAccess('drive', undefined, '/setoran-berhadiah');
                token = authRes.accessToken;
            }
            const safeSurah = selectedRecapSurah.surahName.replace(/[^a-zA-Z0-9_-]+/g, '_');
            const dateSlug = new Date().toISOString().slice(0, 10);
            const filename = `IQRO_QURAN_Rekap_${safeSurah}_${dateSlug}.pdf`;
            const { blob } = await renderElementToPdf({
                element: recapExportRef.current,
                filename,
            });

            const folder = await findOrCreateDriveFolder(token, 'IQRO QURAN');
            const uploaded = await uploadDriveMultipartFile(token, {
                name: filename,
                mimeType: 'application/pdf',
                data: blob,
                folderId: folder.id,
                description: `IQRO QURAN Rekap Nilai Surah ${selectedRecapSurah.surahName}`,
            });
            triggerHaptic('success');
            setRecapActionStatus({
                type: 'success',
                text: t('setoranPdfSavedDriveMsg' as TranslationKeys, { file: uploaded.name }),
                linkUrl: safeHttpsUrl(uploaded.webViewLink) || undefined,
            });
        } catch (err: any) {
            console.error('Failed to upload Rekap Nilai PDF to Google Drive:', err);
            triggerHaptic('error');
            setRecapActionStatus({
                type: 'error',
                text: err?.message || t('setoranPdfExportErrorMsg' as TranslationKeys),
            });
        } finally {
            setIsUploadingDrivePdf(false);
        }
    };

    const handleShareRecapImageAndText = async () => {
        const shareTargetEl = recapShareImageRef.current || recapExportRef.current;
        if (!shareTargetEl || !selectedRecapSurah) return;
        setRecapActionStatus(null);
        setIsSharingRecapImage(true);
        try {
            await waitForExportFonts();
            const exportTag = shareTargetEl.getAttribute('data-export-root') || 'recap-share';
            const canvas = await html2canvas(shareTargetEl, {
                scale: 2,
                useCORS: true,
                allowTaint: false,
                backgroundColor: '#ffffff',
                logging: false,
                windowWidth: 720,
                onclone: (clonedDoc) => {
                    applyExportTypographyFixes(clonedDoc, `[data-export-root="${exportTag}"]`, false);
                },
            });
            const blob = await new Promise<Blob | null>((resolve) =>
                canvas.toBlob((b) => resolve(b), 'image/png')
            );
            if (!blob) {
                throw new Error('Could not generate image blob.');
            }

            const safeSurah = selectedRecapSurah.surahName.replace(/[^a-zA-Z0-9_-]+/g, '_');
            const fileName = `IQRO_QURAN_Rekap_${safeSurah}.png`;
            const imageFile = new File([blob], fileName, { type: 'image/png' });
            const sharePageUrl =
                typeof window !== 'undefined'
                    ? `${window.location.origin}/setoran-berhadiah`
                    : 'https://www.iqroquran.online/setoran-berhadiah';
            const shareText = t('setoranShareRecapText' as TranslationKeys, {
                surah: selectedRecapSurah.surahName,
                url: sharePageUrl,
            });

            if (
                typeof navigator !== 'undefined' &&
                typeof navigator.share === 'function' &&
                (!navigator.canShare || navigator.canShare({ files: [imageFile] }))
            ) {
                await navigator.share({
                    title: `IQRO QURAN · ${selectedRecapSurah.surahName}`,
                    text: shareText,
                    files: [imageFile],
                });
                triggerHaptic('success');
                setRecapActionStatus({
                    type: 'success',
                    text: t('setoranShareRecapDoneMsg' as TranslationKeys),
                });
            } else {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = fileName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
                if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(shareText).catch(() => {});
                }
                triggerHaptic('success');
                setRecapActionStatus({
                    type: 'success',
                    text: t('setoranShareRecapFallbackMsg' as TranslationKeys),
                });
            }
        } catch (err: any) {
            if (err?.name === 'AbortError') {
                return;
            }
            console.error('Failed to share recap image:', err);
            triggerHaptic('error');
            setRecapActionStatus({
                type: 'error',
                text: err?.message || t('setoranPdfExportErrorMsg' as TranslationKeys),
            });
        } finally {
            setIsSharingRecapImage(false);
        }
    };

    const currentYear = new Date().getFullYear();

    return (
        <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-500 pb-12 min-w-0">
            <div className="flex items-center justify-between gap-3">
                <h1 className="text-2xl sm:text-3xl font-black text-emerald-dark dark:text-white break-words">
                    {t('setoranBerhadiahTitle' as TranslationKeys)}
                </h1>
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
                    aria-label={t('cancel' as TranslationKeys)}
                >
                    <X size={24} />
                </button>
            </div>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 text-center">
                {t('setoranBerhadiahInstruction' as TranslationKeys)}
            </p>

            {/* Sub-page Tabs: Setoran vs Rekap Nilai */}
            <div className="grid grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-white dark:bg-dark-blue-card border border-slate-200 dark:border-slate-700 shadow-sm">
                <button
                    type="button"
                    onClick={() => {
                        triggerHaptic('tap');
                        setActiveSubTab('setoran');
                    }}
                    className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-black transition min-h-[46px] ${
                        activeSubTab === 'setoran'
                            ? 'bg-emerald-dark text-white shadow-md'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                >
                    <Mic size={17} className="shrink-0" />
                    <span className="truncate">{t('setoranTabDeposit' as TranslationKeys)}</span>
                </button>
                <button
                    type="button"
                    onClick={() => {
                        triggerHaptic('tap');
                        setActiveSubTab('recap');
                        setRecapActionStatus(null);
                    }}
                    className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-black transition min-h-[46px] ${
                        activeSubTab === 'recap'
                            ? 'bg-emerald-dark text-white shadow-md'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                >
                    <ClipboardList size={17} className="shrink-0" />
                    <span className="truncate">{t('setoranTabScoreRecap' as TranslationKeys)}</span>
                    {recordedSurahSummaries.length > 0 && (
                        <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-black tabular-nums ${
                                activeSubTab === 'recap'
                                    ? 'bg-amber-400 text-slate-950'
                                    : 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200'
                            }`}
                        >
                            {recordedSurahSummaries.length}
                        </span>
                    )}
                </button>
            </div>

            {activeSubTab === 'setoran' ? (
            <>

            {/* 1. Surah & Ayah Selector + Arabic Reader Box */}
            <div className="bg-white dark:bg-dark-blue-card p-5 sm:p-6 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 space-y-5">
                <div className="space-y-2">
                    <label
                        htmlFor="surah-select"
                        className="block text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2"
                    >
                        <BookOpen size={16} /> {t('selectASurah' as TranslationKeys)}
                    </label>
                    <select
                        id="surah-select"
                        value={selectedSurahNumber || ''}
                        onChange={(e) => setSelectedSurahNumber(parseInt(e.target.value, 10))}
                        className="w-full p-3 bg-gray-100 dark:bg-dark-blue border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-emerald-dark min-h-[44px] font-semibold"
                        aria-label={t('selectASurah' as TranslationKeys)}
                    >
                        {surahs.map((surah) => (
                            <option key={surah.number} value={surah.number}>
                                {surah.number}. {surah.englishName} ({surah.name})
                            </option>
                        ))}
                    </select>
                </div>

                {ayahsForQuiz.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 space-y-3">
                        {ayahLoadError ? (
                            <>
                                <AlertCircle className="mx-auto text-rose-500" size={32} />
                                <p className="text-rose-600 dark:text-rose-400 font-medium">{feedback}</p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!selectedSurahNumber) {
                                            void fetchAllSurahs()
                                                .then((all) => {
                                                    setSurahs(all);
                                                    if (all.length > 0) setSelectedSurahNumber(all[0].number);
                                                    setAyahLoadError(false);
                                                })
                                                .catch(() => setAyahLoadError(true));
                                        } else {
                                            setAyahLoadAttempt((n) => n + 1);
                                        }
                                    }}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-dark text-white text-sm font-semibold hover:bg-emerald-800 transition min-h-[44px]"
                                >
                                    <RotateCcw size={16} />
                                    {t('retry' as TranslationKeys)}
                                </button>
                            </>
                        ) : (
                            <>
                                <Loader2 className="animate-spin mx-auto mb-4" size={32} />
                                <p>{feedback}</p>
                            </>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="relative">
                            <label
                                htmlFor="ayah-select"
                                className="block text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1"
                            >
                                <ChevronDown size={16} /> {t('selectAyah' as TranslationKeys)} (
                                <span className="tabular-nums">
                                    {selectedAyahIndex + 1}/{ayahsForQuiz.length}
                                </span>
                                )
                            </label>
                            <select
                                id="ayah-select"
                                value={selectedAyahIndex}
                                onChange={(e) => {
                                    setSelectedAyahIndex(parseInt(e.target.value, 10));
                                    resetRecordingState();
                                }}
                                className="w-full p-3 bg-gray-100 dark:bg-dark-blue border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-emerald-dark min-h-[44px]"
                                aria-label={t('selectAyahForQuiz' as TranslationKeys)}
                            >
                                {ayahsForQuiz.map((ayah, index) => {
                                    const ayahScore =
                                        surahScoresMap[String(ayah.surahNumber)]?.[
                                            String(ayah.numberInSurah)
                                        ]?.score;
                                    const doneMark =
                                        typeof ayahScore === 'number' ? ` · ✓ ${ayahScore}%` : '';
                                    return (
                                        <option key={ayah.number} value={index}>
                                            {t('ayah' as TranslationKeys)} {ayah.numberInSurah}
                                            {doneMark}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>

                        <div
                            dir="rtl"
                            lang="ar"
                            className="text-center bg-slate-50 dark:bg-dark-blue px-5 py-7 sm:px-8 sm:py-8 rounded-2xl border border-slate-200 dark:border-slate-700 font-arabic text-2xl sm:text-3xl md:text-4xl !leading-[2.45] sm:!leading-[2.6] text-slate-900 dark:text-white break-words"
                        >
                            {currentAyah.text}
                        </div>

                        {/* Latin Transliteration per ayah */}
                        <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl px-4 py-3 text-center space-y-1">
                            <p className="text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                                {t('setoranLatinLabel' as TranslationKeys)}
                            </p>
                            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 italic font-medium leading-relaxed break-words">
                                {currentAyah.latin || '—'}
                            </p>
                        </div>

                        <div className="flex justify-between items-center text-sm text-slate-600 dark:text-slate-300 gap-2 pt-1">
                            <button
                                type="button"
                                onClick={handlePrevAyah}
                                disabled={selectedAyahIndex === 0}
                                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-xl font-bold disabled:opacity-40 min-h-[44px] flex items-center justify-center"
                                aria-label={t('previous' as TranslationKeys)}
                            >
                                {t('previous' as TranslationKeys)}
                            </button>
                            <span className="font-bold text-xs sm:text-sm tabular-nums text-center">
                                QS. {currentAyah.surahName}: {currentAyah.numberInSurah}
                            </span>
                            <button
                                type="button"
                                onClick={handleNextAyah}
                                disabled={selectedAyahIndex === ayahsForQuiz.length - 1}
                                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-xl font-bold disabled:opacity-40 min-h-[44px] flex items-center justify-center"
                                aria-label={t('next' as TranslationKeys)}
                            >
                                {t('next' as TranslationKeys)}
                            </button>
                        </div>

                        {/* Qori Reference Audio Player directly below Previous / Next buttons */}
                        <div className="bg-slate-50 dark:bg-dark-blue border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 sm:p-4 space-y-2.5 overflow-hidden">
                            <div className="flex flex-wrap items-center justify-between gap-2.5">
                                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 min-w-0 flex-1">
                                    <button
                                        type="button"
                                        onClick={toggleQoriReferenceAudio}
                                        className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition min-h-[42px] shrink-0 whitespace-nowrap shadow-sm ${
                                            isPlayingQoriRef
                                                ? 'bg-emerald-700 text-white'
                                                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                        }`}
                                        aria-label={
                                            isPlayingQoriRef
                                                ? t('setoranPauseQoriRefBtn' as TranslationKeys)
                                                : t('setoranPlayQoriRefBtn' as TranslationKeys)
                                        }
                                    >
                                        {isPlayingQoriRef ? (
                                            <Pause size={17} />
                                        ) : (
                                            <Play size={17} />
                                        )}
                                        <span>
                                            {isPlayingQoriRef
                                                ? t('setoranPauseQoriRefBtn' as TranslationKeys)
                                                : t('setoranPlayQoriRefBtn' as TranslationKeys)}
                                        </span>
                                    </button>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-start sm:items-center gap-1.5 leading-snug">
                                            <Volume2 size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
                                            <span className="break-words min-w-0">
                                                {t('setoranQoriRefHint' as TranslationKeys)}
                                            </span>
                                        </p>
                                    </div>
                                </div>
                                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 tabular-nums shrink-0">
                                    {t('ayah' as TranslationKeys)} {currentAyah.numberInSurah}
                                </span>
                            </div>

                            {isPlayingQoriRef && (
                                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                    <div
                                        className="h-full bg-emerald-600 transition-all duration-200"
                                        style={{ width: `${Math.round(qoriRefProgress)}%` }}
                                    />
                                </div>
                            )}

                            {qoriRefUnavailable && (
                                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                                    {t('setoranQoriRefUnavailable' as TranslationKeys)}
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <SystemStatusStrip compact />

            {/* 2. Microphone Recorder Card + "tips recording" directly below the microphone image */}
            <div
                ref={micCardRef}
                className="bg-white dark:bg-dark-blue-card p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 text-center space-y-4"
            >
                <div className="flex flex-col items-center gap-3">
                    <div
                        className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center transition-colors shadow-sm ${
                            isRecording
                                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                                : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300'
                        }`}
                    >
                        {isProcessing ? (
                            <Loader2 size={46} className="animate-spin text-emerald-600" />
                        ) : (
                            <Mic size={46} className={isRecording ? 'text-white' : ''} />
                        )}
                    </div>

                    <RecordingTipsButton />
                </div>

                <div className="space-y-2">
                    <p
                        className={`text-lg sm:text-xl font-bold ${
                            isRecording ? 'text-red-600' : 'text-slate-900 dark:text-white'
                        }`}
                    >
                        {isRecording ? t('listening' as TranslationKeys) : t('readyToRecord' as TranslationKeys)}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 italic max-w-md mx-auto">
                        {feedback || t('pressToStartRecording' as TranslationKeys)}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t('setoranOfflineSavedHint' as TranslationKeys)}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`px-8 sm:px-10 py-3.5 sm:py-4 rounded-2xl font-black text-base sm:text-lg transition-transform active:scale-95 flex items-center gap-3 mx-auto shadow-lg min-h-[48px] ${
                        isRecording
                            ? 'bg-slate-900 text-white'
                            : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                    disabled={isProcessing || !currentAyah}
                    aria-label={
                        isRecording
                            ? t('stopRecording' as TranslationKeys)
                            : t('startSetoran' as TranslationKeys)
                    }
                >
                    {isProcessing ? (
                        <Loader2 size={24} className="animate-spin" />
                    ) : isRecording ? (
                        <>
                            <StopCircle size={24} fill="currentColor" />{' '}
                            {t('stopRecording' as TranslationKeys)}
                        </>
                    ) : (
                        <>
                            <Mic size={24} /> {t('startSetoran' as TranslationKeys)}
                        </>
                    )}
                </button>
            </div>

            {/* 3. Analysis Result (Translated & Fallback Aware) */}
            {analysisResult && (
                <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-5 sm:p-6 space-y-4">
                    {analysisResult.isFallback && (
                        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
                            <AlertTriangle
                                size={16}
                                className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400"
                            />
                            <p className="leading-relaxed font-medium">
                                {t(
                                    getFallbackNoticeKey(
                                        analysisResult.fallbackReason,
                                        analysisResult.requiresGoogleLogin
                                    )
                                )}
                            </p>
                        </div>
                    )}

                    <h3 className="font-bold text-lg flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                        <AlertCircle size={20} /> {t('analysisResult' as TranslationKeys)}
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {resolvedAnalysisFeedback}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        {score !== null && (
                            <div className="flex items-center gap-2 text-xl font-black text-emerald-dark dark:text-emerald-light tabular-nums">
                                <span>
                                    {t('yourScore' as TranslationKeys)}: {score}%
                                </span>
                                {badge && (
                                    <span>
                                        {badge === 'gold' && (
                                            <Award size={24} fill="#FFD700" className="text-gold-light" />
                                        )}
                                        {badge === 'silver' && (
                                            <Award size={24} fill="#C0C0C0" className="text-slate-400" />
                                        )}
                                        {badge === 'bronze' && (
                                            <Award size={24} fill="#CD7F32" className="text-amber-700" />
                                        )}
                                    </span>
                                )}
                            </div>
                        )}

                        {recordedBlobState && (
                            <button
                                type="button"
                                onClick={() => void handleDownloadMyRecording()}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white text-xs font-bold min-h-[40px]"
                            >
                                <Download size={14} />
                                <span>{t('practiceDownloadBtn' as TranslationKeys)}</span>
                            </button>
                        )}
                    </div>

                    {/* Makhraj, Intonation & Fluency Breakdown Cards */}
                    {score !== null && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                            {[
                                {
                                    label: t('setoranMakhrajLabel' as TranslationKeys),
                                    val: analysisResult.makhrajScore ?? score,
                                    note: analysisResult.makhrajFeedback,
                                    barClass: 'bg-emerald-600',
                                },
                                {
                                    label: t('setoranIntonationLabel' as TranslationKeys),
                                    val: analysisResult.intonationScore ?? score,
                                    note: analysisResult.intonationFeedback,
                                    barClass: 'bg-blue-600',
                                },
                                {
                                    label: t('setoranFluencyLabel' as TranslationKeys),
                                    val: analysisResult.fluencyScore ?? score,
                                    note: analysisResult.fluencyFeedback,
                                    barClass: 'bg-amber-500',
                                },
                            ].map((metric) => {
                                const clampedVal = Math.max(0, Math.min(100, Math.round(metric.val)));
                                return (
                                    <div
                                        key={metric.label}
                                        className="bg-white dark:bg-slate-900/70 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-3.5 space-y-2"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-black uppercase tracking-wide text-slate-600 dark:text-slate-300">
                                                {metric.label}
                                            </span>
                                            <span className="text-base font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                                                {clampedVal}%
                                            </span>
                                        </div>
                                        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${metric.barClass}`}
                                                style={{ width: `${clampedVal}%` }}
                                            />
                                        </div>
                                        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 leading-snug">
                                            {metric.note || getQualityBadgeLabel(clampedVal)}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {(analysisResult.confusedLetters?.length ||
                        analysisResult.commonErrors?.length ||
                        analysisResult.harakatNotes ||
                        analysisResult.pronunciationTips) && (
                        <div className="bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                            {analysisResult.confusedLetters && analysisResult.confusedLetters.length > 0 && (
                                <div className="space-y-1">
                                    <p className="font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wide text-[11px]">
                                        {t('aiRecConfusedLettersLabel' as TranslationKeys)}
                                    </p>
                                    <ul className="list-disc pl-4 space-y-0.5">
                                        {analysisResult.confusedLetters.map((item, idx) => (
                                            <li key={`conf-${idx}`} className="leading-snug">{item}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {analysisResult.commonErrors && analysisResult.commonErrors.length > 0 && (
                                <div className="space-y-1">
                                    <p className="font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wide text-[11px]">
                                        {t('aiRecCommonErrorsLabel' as TranslationKeys)}
                                    </p>
                                    <ul className="list-disc pl-4 space-y-0.5">
                                        {analysisResult.commonErrors.map((item, idx) => (
                                            <li key={`err-${idx}`} className="leading-snug">{item}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {analysisResult.harakatNotes && (
                                <p className="leading-snug">
                                    <span className="font-bold text-slate-900 dark:text-white">
                                        {t('aiRecHarakatNotesLabel' as TranslationKeys)}:{' '}
                                    </span>
                                    {analysisResult.harakatNotes}
                                </p>
                            )}
                            {analysisResult.pronunciationTips && (
                                <p className="leading-snug">
                                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                                        {t('aiRecPronunciationTipsLabel' as TranslationKeys)}:{' '}
                                    </span>
                                    {analysisResult.pronunciationTips}
                                </p>
                            )}
                        </div>
                    )}

                    {analysisResult.modelAudio && (
                        <div className="flex items-center gap-3 bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                            <button
                                type="button"
                                onClick={() => void playModelAudio(analysisResult.modelAudio!)}
                                className={`p-2 rounded-full transition min-h-[44px] min-w-[44px] flex items-center justify-center ${
                                    isPlayingModelAudio
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-gray-200 dark:bg-gray-600'
                                }`}
                                aria-label={
                                    isPlayingModelAudio
                                        ? t('pauseModelAudio' as TranslationKeys)
                                        : t('playModelAudio' as TranslationKeys)
                                }
                            >
                                {isPlayingModelAudio ? <Pause size={20} /> : <Play size={20} />}
                            </button>
                            <p className="text-sm text-slate-700 dark:text-slate-300">
                                {t('listenToCorrectPronunciation' as TranslationKeys)}
                            </p>
                        </div>
                    )}

                    {/* Inline Score Confirmation & Audio Save Warning (at bottom of temporary analysis result) */}
                    {pendingRecitationResult && (
                        <div className="pt-4 mt-2 border-t border-emerald-200 dark:border-emerald-800/70 space-y-3.5">
                            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                                {t('setoranConfirmScoreQuestion' as TranslationKeys)}
                            </p>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={handleConfirmPendingScore}
                                    className="w-full min-h-[46px] px-4 py-3 rounded-2xl font-black text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md flex items-center justify-center gap-2 transition"
                                >
                                    <Check size={18} className="shrink-0" />
                                    <span className="truncate">{t('setoranConfirmOkBtn' as TranslationKeys)}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleReRecordPendingScore}
                                    className="w-full min-h-[46px] px-4 py-3 rounded-2xl font-bold text-sm bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 flex items-center justify-center gap-2 transition"
                                >
                                    <RotateCcw size={17} className="shrink-0" />
                                    <span className="truncate">{t('setoranReRecordBtn' as TranslationKeys)}</span>
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <span className="font-medium">
                            {t('setoranSaveAudioWarning' as TranslationKeys)}
                        </span>
                        {recordedBlobState && (
                            <button
                                type="button"
                                onClick={() => void handleDownloadMyRecording()}
                                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 min-h-[38px]"
                            >
                                <Download size={14} />
                                <span>{t('practiceDownloadBtn' as TranslationKeys)}</span>
                            </button>
                        )}
                    </div>

                    {firebaseUser?.emailVerified && recordedBlobState && currentAyah && (
                        <div className="pt-2 space-y-2">
                            <button
                                type="button"
                                disabled={isSubmittingCloud}
                                onClick={() => void handleSubmitRecitationToCloud()}
                                className="w-full min-h-[46px] px-4 py-3 rounded-2xl bg-emerald-dark hover:bg-emerald-800 text-white font-black text-sm flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-60"
                            >
                                {isSubmittingCloud ? (
                                    <Loader2 size={18} className="animate-spin shrink-0" />
                                ) : (
                                    <UploadCloud size={18} className="shrink-0" />
                                )}
                                <span>{t('guruMuridSubmitCloudBtn' as TranslationKeys)}</span>
                            </button>
                            {cloudSubmitSuccess && (
                                <div className="p-3 rounded-xl bg-emerald-100/80 dark:bg-emerald-900/40 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100 text-xs font-bold flex items-center gap-2">
                                    <CheckCircle2 size={16} className="shrink-0" />
                                    <span>{cloudSubmitSuccess}</span>
                                </div>
                            )}
                            {cloudSubmitError && (
                                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200 text-xs font-bold">
                                    {cloudSubmitError}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* 4. Surah SCORING Panel & TOTAL SCORING (Dropdown per Recited Ayah + Makhraj/Intonation/Fluency) */}
            {ayahsForQuiz.length > 0 && (
                <div className="bg-white dark:bg-dark-blue-card p-5 sm:p-6 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-700 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300">
                                <Trophy size={20} />
                            </div>
                            <div>
                                <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
                                    {t('setoranSurahScoringTitle' as TranslationKeys)} · {activeSurahName}
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                    {t('setoranCompletedAyahsLabel' as TranslationKeys)}:{' '}
                                    {surahSummary.completedAyahs} / {surahSummary.totalAyahs}
                                </p>
                            </div>
                        </div>

                        <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-right">
                            <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 uppercase">
                                {t('scoringTotalLabel' as TranslationKeys)}
                            </p>
                            <p className="text-xl sm:text-2xl font-black text-emerald-900 dark:text-white tabular-nums">
                                {surahSummary.totalScoring}%
                            </p>
                        </div>
                    </div>

                    {/* Dropdown for scored ayahs + Makhraj, Intonation & Fluency detail */}
                    {scoredAyahEntries.length === 0 ? (
                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-600 dark:text-slate-300 text-center">
                            {t('setoranNoScoredAyahYet' as TranslationKeys)}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div>
                                <label
                                    htmlFor="scored-ayah-dropdown"
                                    className="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300 mb-1.5 flex items-center gap-1.5"
                                >
                                    <ChevronDown size={15} />
                                    <span>{t('setoranSelectScoredAyahLabel' as TranslationKeys)}</span>
                                </label>
                                <select
                                    id="scored-ayah-dropdown"
                                    value={selectedScoredEntry?.ayahNumber ?? ''}
                                    onChange={(e) => {
                                        const num = parseInt(e.target.value, 10);
                                        setSelectedScoredAyahNum(num);
                                        const targetIdx = ayahsForQuiz.findIndex(
                                            (a) => a.numberInSurah === num
                                        );
                                        if (targetIdx >= 0) {
                                            setSelectedAyahIndex(targetIdx);
                                        }
                                    }}
                                    className="w-full p-3 bg-slate-50 dark:bg-dark-blue border-2 border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm focus:ring-2 focus:ring-emerald-600 min-h-[44px]"
                                >
                                    {scoredAyahEntries.map((entry) => (
                                        <option key={entry.ayahNumber} value={entry.ayahNumber}>
                                            {t('ayah' as TranslationKeys)} {entry.ayahNumber} — {entry.score}% ({t('setoranMakhrajLabel' as TranslationKeys)}: {entry.makhraj ?? entry.score}% · {t('setoranIntonationLabel' as TranslationKeys)}: {entry.intonation ?? entry.score}% · {t('setoranFluencyLabel' as TranslationKeys)}: {entry.fluency ?? entry.score}%)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {selectedScoredEntry && (
                                <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-black text-emerald-900 dark:text-emerald-200">
                                            {t('setoranScoreBreakdownTitle' as TranslationKeys)} ·{' '}
                                            {t('ayah' as TranslationKeys)} {selectedScoredEntry.ayahNumber}
                                        </span>
                                        <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black tabular-nums">
                                            {selectedScoredEntry.score}%
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2.5">
                                        {[
                                            {
                                                label: t('setoranMakhrajLabel' as TranslationKeys),
                                                value: selectedScoredEntry.makhraj ?? selectedScoredEntry.score,
                                            },
                                            {
                                                label: t('setoranIntonationLabel' as TranslationKeys),
                                                value: selectedScoredEntry.intonation ?? selectedScoredEntry.score,
                                            },
                                            {
                                                label: t('setoranFluencyLabel' as TranslationKeys),
                                                value: selectedScoredEntry.fluency ?? selectedScoredEntry.score,
                                            },
                                        ].map((item) => (
                                            <div
                                                key={item.label}
                                                className="bg-white dark:bg-slate-900/70 rounded-xl p-2.5 border border-emerald-100 dark:border-emerald-800/50 text-center"
                                            >
                                                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                                                    {item.label}
                                                </p>
                                                <p className="text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                                                    {item.value}%
                                                </p>
                                                <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                                    {getQualityBadgeLabel(item.value)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    {selectedScoredEntry.feedback && (
                                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                            {selectedScoredEntry.feedback}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Collapsible overview of all ayahs in Surah */}
                    <details className="group pt-1">
                        <summary className="cursor-pointer list-none inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:underline min-h-[36px]">
                            <ChevronDown size={15} className="group-open:rotate-180 transition-transform" />
                            <span>{t('setoranViewAllAyahsToggle' as TranslationKeys)}</span>
                        </summary>
                        <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pt-2">
                            {ayahsForQuiz.map((ayah, idx) => {
                                const entry =
                                    surahScoresMap[String(ayah.surahNumber)]?.[
                                        String(ayah.numberInSurah)
                                    ];
                                const done = typeof entry?.score === 'number';
                                const isActive = idx === selectedAyahIndex;
                                return (
                                    <button
                                        key={ayah.number}
                                        type="button"
                                        onClick={() => {
                                            setSelectedAyahIndex(idx);
                                            if (done) {
                                                setSelectedScoredAyahNum(ayah.numberInSurah);
                                            }
                                            resetRecordingState();
                                        }}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold tabular-nums border transition min-h-[34px] ${
                                            done
                                                ? 'bg-emerald-50 dark:bg-emerald-900/40 border-emerald-400 dark:border-emerald-600 text-emerald-800 dark:text-emerald-200'
                                                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                                        } ${isActive ? 'ring-2 ring-emerald-500' : ''}`}
                                    >
                                        {done && <CheckCircle2 size={12} />}
                                        <span>
                                            {ayah.numberInSurah}
                                            {done ? ` (${entry.score}%)` : ''}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </details>
                </div>
            )}

            {/* AI Recitation Analysis Disclaimer Notice (Below Rekap Scoring Surah, Above Certificate) */}
            {ayahsForQuiz.length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-700/80 rounded-3xl p-5 sm:p-6 shadow-sm">
                    <div className="flex items-start gap-3">
                        <div className="p-2.5 rounded-2xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5">
                            <AlertTriangle size={22} />
                        </div>
                        <div className="space-y-2 min-w-0">
                            <p className="text-xs sm:text-sm font-black uppercase tracking-wide text-amber-900 dark:text-amber-200">
                                {t('setoranAiDisclaimerTitle' as TranslationKeys)}
                            </p>
                            <p className="text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-relaxed font-medium break-words">
                                {t('setoranAiDisclaimerText' as TranslationKeys)}
                            </p>
                            <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed font-bold break-words pt-1 border-t border-amber-200/80 dark:border-amber-800/60">
                                {t('setoranAiRetryNotice' as TranslationKeys)}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* 5. IQRO QURAN Certificate Section (Strictly Gated Until ALL Verses of Selected Surah Are Completed) */}
            {ayahsForQuiz.length > 0 && (
                <div className="bg-white dark:bg-dark-blue-card p-6 rounded-3xl shadow-md border border-slate-200 dark:border-slate-700 space-y-4">
                    <h3 className="text-lg font-bold text-emerald-dark dark:text-white flex items-center gap-2">
                        <Award size={20} className="text-gold-dark" />{' '}
                        {t('sertifikatKelulusanIqro' as TranslationKeys)} · IQRO QURAN
                    </h3>

                    {surahSummary.allAyahsCompleted ? (
                        <p className="text-sm text-emerald-700 dark:text-emerald-300 font-semibold">
                            {t('setoranSurahCertReadyDesc' as TranslationKeys, {
                                surah: activeSurahName,
                            })}
                        </p>
                    ) : (
                        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 text-xs sm:text-sm font-bold flex items-start gap-2.5">
                            <Lock size={18} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                            <div className="space-y-1">
                                <p>{t('setoranSurahCertGateBlocked' as TranslationKeys)}</p>
                                <p className="text-xs font-semibold tabular-nums">
                                    {t('setoranCompletedAyahsLabel' as TranslationKeys)}:{' '}
                                    {surahSummary.completedAyahs} / {surahSummary.totalAyahs}
                                </p>
                            </div>
                        </div>
                    )}

                    {certBlockedNotice && surahSummary.allAyahsCompleted && (
                        <p className="text-xs font-bold text-red-600 dark:text-red-400">
                            {certBlockedNotice}
                        </p>
                    )}

                    <div className="space-y-2">
                        <label
                            htmlFor="user-name-input-cert"
                            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2"
                        >
                            <User size={16} />{' '}
                            {t('enterYourNameForCertificate' as TranslationKeys)}
                        </label>
                        <input
                            id="user-name-input-cert"
                            type="text"
                            value={userName}
                            onChange={handleUserNameChange}
                            placeholder={t('yourName' as TranslationKeys)}
                            className="w-full p-3 bg-gray-100 dark:bg-dark-blue border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-emerald-dark"
                            aria-label={t('enterYourNameForCertificate' as TranslationKeys)}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleDownloadCertificate}
                        className={`w-full font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition min-h-[44px] ${
                            surahSummary.allAyahsCompleted && userName.trim()
                                ? 'bg-gold-dark text-white hover:bg-gold-light'
                                : 'bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                        }`}
                        disabled={
                            isGeneratingCertificate ||
                            !userName.trim() ||
                            !surahSummary.allAyahsCompleted
                        }
                        aria-label={t('downloadCertificate' as TranslationKeys)}
                    >
                        {isGeneratingCertificate ? (
                            <Loader2 size={20} className="animate-spin" />
                        ) : (
                            <Download size={20} />
                        )}{' '}
                        {t('downloadCertificate' as TranslationKeys)}
                    </button>
                </div>
            )}

            {/* Off-screen Certificate target */}
            <div style={{ position: 'absolute', left: '-9999px', top: '-9999px', zIndex: -1 }}>
                <CertificateGenerator
                    certificateRef={certificateRef}
                    data={certificateData}
                    userNameInput={userName}
                />
            </div>

            {/* 6. My Cloud Recitations & Teacher Feedback (Synced across devices) */}
            {firebaseUser?.emailVerified && (
                <div className="bg-white dark:bg-dark-blue-card p-5 sm:p-6 rounded-3xl shadow-md border border-slate-200 dark:border-slate-700 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                        <h3 className="text-base sm:text-lg font-black text-emerald-dark dark:text-white flex items-center gap-2">
                            <UploadCloud size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>{t('guruMuridMySubmissionsTitle' as TranslationKeys)}</span>
                            <span className="text-xs font-bold text-slate-500 tabular-nums">
                                · {studentSubmissions.length}
                            </span>
                        </h3>
                    </div>

                    {studentSubmissions.length === 0 ? (
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                            {t('guruMuridNoSubmissions' as TranslationKeys)}
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {studentSubmissions.slice(0, 10).map((sub) => {
                                const fbList = feedbackBySubId[sub.submissionId] || [];
                                const audioUrl = cloudAudioUrlById[sub.submissionId];
                                const statusLabel =
                                    sub.status === 'reviewed'
                                        ? t('guruMuridStatusReviewed' as TranslationKeys)
                                        : sub.status === 'revision_required'
                                          ? t('guruMuridStatusRevision' as TranslationKeys)
                                          : sub.status === 'processing'
                                            ? t('guruMuridStatusProcessing' as TranslationKeys)
                                            : t('guruMuridStatusUploaded' as TranslationKeys);
                                const statusBadgeClass =
                                    sub.status === 'reviewed'
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                                        : sub.status === 'revision_required'
                                          ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200'
                                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200';
                                return (
                                    <div
                                        key={sub.submissionId}
                                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div>
                                                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                                                    {sub.ayahReference}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                                    {t('guruMuridAiAnalysisLabel' as TranslationKeys)}: {sub.aiAnalysis?.score ?? 0}%
                                                </p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusBadgeClass}`}>
                                                {statusLabel}
                                            </span>
                                        </div>

                                        {audioUrl ? (
                                            <audio controls src={audioUrl} className="w-full h-9" />
                                        ) : (
                                            <button
                                                type="button"
                                                disabled={loadingAudioSubId === sub.submissionId}
                                                onClick={() => void handleLoadCloudSubmissionAudio(sub)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 min-h-[36px]"
                                            >
                                                {loadingAudioSubId === sub.submissionId ? (
                                                    <Loader2 size={14} className="animate-spin" />
                                                ) : (
                                                    <Play size={14} />
                                                )}
                                                <span>{t('listenToCorrectPronunciation' as TranslationKeys)}</span>
                                            </button>
                                        )}

                                        {fbList.length > 0 && (
                                            <div className="p-3 rounded-xl bg-white dark:bg-slate-900/70 border border-emerald-200 dark:border-emerald-800/60 space-y-1.5">
                                                <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                                                    <MessageSquare size={14} />
                                                    <span>{t('guruMuridTeacherFeedbackLabel' as TranslationKeys)}</span>
                                                </p>
                                                {fbList.map((fb) => (
                                                    <div key={fb.teacherUid} className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="font-bold">{fb.teacherName}</span>
                                                            <span className="inline-flex items-center gap-1 text-amber-500 font-bold tabular-nums">
                                                                <Star size={12} fill="currentColor" />
                                                                {fb.rating}/5
                                                            </span>
                                                        </div>
                                                        {fb.notes && <p>{fb.notes}</p>}
                                                        {fb.correction && (
                                                            <p className="text-emerald-800 dark:text-emerald-200 font-semibold">
                                                                {t('guruMuridCorrectionLabel' as TranslationKeys)}: {fb.correction}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            </>
            ) : (
                /* Rekap Nilai Sub-Page */
                <div className="space-y-6">
                    <div className="bg-white dark:bg-dark-blue-card p-5 sm:p-6 rounded-3xl shadow-md border border-slate-200 dark:border-slate-700 space-y-4">
                        <div className="space-y-1">
                            <h2 className="text-lg sm:text-xl font-black text-emerald-dark dark:text-white flex items-center gap-2">
                                <ClipboardList size={22} className="shrink-0" />
                                <span>{t('setoranTabScoreRecap' as TranslationKeys)}</span>
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                                {t('setoranRecapDesc' as TranslationKeys)}
                            </p>
                        </div>

                        {recordedSurahSummaries.length === 0 ? (
                            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center space-y-3">
                                <Mic size={32} className="mx-auto text-slate-400" />
                                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                                    {t('setoranRecapEmptyMsg' as TranslationKeys)}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setActiveSubTab('setoran')}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-dark text-white text-xs sm:text-sm font-bold hover:opacity-95 min-h-[44px]"
                                >
                                    <Mic size={16} />
                                    <span>{t('setoranTabDeposit' as TranslationKeys)}</span>
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <label
                                    htmlFor="recap-surah-dropdown"
                                    className="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300 flex items-center gap-1.5"
                                >
                                    <ChevronDown size={15} />
                                    <span>{t('setoranSelectRecordedSurahLabel' as TranslationKeys)}</span>
                                </label>
                                <select
                                    id="recap-surah-dropdown"
                                    value={selectedRecapSurah?.surahNumber ?? ''}
                                    onChange={(e) => {
                                        setRecapSurahNumber(parseInt(e.target.value, 10));
                                        setRecapActionStatus(null);
                                    }}
                                    className="w-full p-3.5 bg-slate-50 dark:bg-dark-blue border-2 border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm focus:ring-2 focus:ring-emerald-600 min-h-[46px]"
                                >
                                    {recordedSurahSummaries.map((item) => (
                                        <option key={item.surahNumber} value={item.surahNumber}>
                                            {item.surahNumber}. {item.surahName}
                                            {item.arabicName ? ` (${item.arabicName})` : ''} — {item.completedAyahs}/{item.totalAyahs} {t('ayah' as TranslationKeys)} · {item.avgScore}%
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    {selectedRecapSurah && (
                        <>
                            {/* Exportable / Shareable Per-Surah Report Card */}
                            <div
                                ref={recapExportRef}
                                data-export-root="recap-pdf"
                                style={{
                                    fontFamily: EXPORT_SAFE_SANS_FONT,
                                    letterSpacing: '0px',
                                    wordSpacing: 'normal',
                                    lineHeight: 1.45,
                                }}
                                className="bg-white text-slate-900 rounded-3xl border-2 border-emerald-200 shadow-lg overflow-hidden"
                            >
                                {/* Official Header: Logo IQRO QURAN + Slogan */}
                                <div className="bg-[#036666] text-white px-5 py-4 sm:px-7 sm:py-5 flex flex-wrap items-center justify-between gap-4 border-b-4 border-[#D4AF37]">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <img
                                            src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
                                            alt="IQRO QURAN Logo"
                                            className="w-12 h-12 rounded-full object-cover border-2 border-[#D4AF37] bg-white shrink-0"
                                        />
                                        <div className="min-w-0 space-y-0.5">
                                            <h3 className="text-lg sm:text-xl font-black text-white leading-snug">
                                                IQRO QURAN
                                            </h3>
                                            <p className="text-xs sm:text-sm text-[#99D5C9] font-semibold leading-snug">
                                                {t('appSlogan' as TranslationKeys)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right space-y-0.5">
                                        <p className="text-[11px] font-bold uppercase text-amber-300 leading-snug">
                                            {t('setoranTabScoreRecap' as TranslationKeys)}
                                        </p>
                                        <p className="text-xs text-emerald-100 leading-snug">
                                            {new Date().toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>

                                <div className="p-5 sm:p-7 space-y-5">
                                    {/* Surah & Score Overview */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                                        <div className="space-y-1 min-w-0">
                                            <p className="text-xs font-bold uppercase text-emerald-700 leading-snug">
                                                {t('surah' as TranslationKeys)} #{selectedRecapSurah.surahNumber}
                                            </p>
                                            <h4 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                                                <span>{selectedRecapSurah.surahName}</span>
                                                {selectedRecapSurah.arabicName && (
                                                    <span
                                                        dir="rtl"
                                                        lang="ar"
                                                        className="font-arabic ms-2"
                                                        style={{ fontFamily: EXPORT_SAFE_ARABIC_FONT }}
                                                    >
                                                        {selectedRecapSurah.arabicName}
                                                    </span>
                                                )}
                                            </h4>
                                            {userName.trim() && (
                                                <p className="text-xs font-semibold text-slate-600 leading-snug">
                                                    {t('yourName' as TranslationKeys)}: {userName.trim()}
                                                </p>
                                            )}
                                        </div>

                                        <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-right shrink-0">
                                            <p className="text-[11px] font-bold uppercase text-emerald-700 leading-snug">
                                                {t('scoringTotalLabel' as TranslationKeys)}
                                            </p>
                                            <p className="text-2xl font-black text-emerald-900 leading-tight mt-0.5">
                                                {selectedRecapSurah.avgScore}%
                                            </p>
                                        </div>
                                    </div>

                                    {/* Metrics Summary Grid */}
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                                            <p className="text-[11px] font-bold text-slate-500 uppercase leading-snug">
                                                {t('setoranCompletedAyahsLabel' as TranslationKeys)}
                                            </p>
                                            <p className="text-lg font-black text-slate-900 leading-tight">
                                                {selectedRecapSurah.completedAyahs} / {selectedRecapSurah.totalAyahs}
                                            </p>
                                        </div>
                                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
                                            <p className="text-[11px] font-bold text-emerald-700 uppercase leading-snug">
                                                {t('setoranMakhrajLabel' as TranslationKeys)}
                                            </p>
                                            <p className="text-lg font-black text-emerald-900 leading-tight">
                                                {selectedRecapSurah.avgMakhraj}%
                                            </p>
                                        </div>
                                        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-center space-y-1">
                                            <p className="text-[11px] font-bold text-blue-700 uppercase leading-snug">
                                                {t('setoranIntonationLabel' as TranslationKeys)}
                                            </p>
                                            <p className="text-lg font-black text-blue-900 leading-tight">
                                                {selectedRecapSurah.avgIntonation}%
                                            </p>
                                        </div>
                                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center space-y-1">
                                            <p className="text-[11px] font-bold text-amber-700 uppercase leading-snug">
                                                {t('setoranFluencyLabel' as TranslationKeys)}
                                            </p>
                                            <p className="text-lg font-black text-amber-900 leading-tight">
                                                {selectedRecapSurah.avgFluency}%
                                            </p>
                                        </div>
                                    </div>

                                    {/* Per-Ayah Breakdown List */}
                                    <div className="space-y-3">
                                        {selectedRecapSurah.entries.map((entry) => (
                                            <div
                                                key={entry.ayahNumber}
                                                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="font-extrabold text-sm text-emerald-900 leading-snug">
                                                        {t('ayah' as TranslationKeys)} {entry.ayahNumber}
                                                    </span>
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold leading-snug">
                                                        <span
                                                            className="iqro-export-badge rounded-full bg-emerald-600 text-white"
                                                            style={{
                                                                display: 'inline-block',
                                                                padding: '4px 10px',
                                                                lineHeight: 1.25,
                                                                verticalAlign: 'middle',
                                                            }}
                                                        >
                                                            {entry.score}%
                                                        </span>
                                                        <span className="text-slate-700">
                                                            {t('setoranMakhrajLabel' as TranslationKeys)} {entry.makhraj ?? entry.score}%
                                                        </span>
                                                        <span className="text-slate-700">
                                                            {t('setoranIntonationLabel' as TranslationKeys)} {entry.intonation ?? entry.score}%
                                                        </span>
                                                        <span className="text-slate-700">
                                                            {t('setoranFluencyLabel' as TranslationKeys)} {entry.fluency ?? entry.score}%
                                                        </span>
                                                    </div>
                                                </div>
                                                {entry.feedback && (
                                                    <p
                                                        className="text-xs text-slate-700 leading-relaxed"
                                                        style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}
                                                    >
                                                        {entry.feedback}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Official Footer */}
                                <div className="bg-slate-100 border-t border-slate-200 px-5 py-3 text-center text-xs font-bold text-slate-600 leading-snug">
                                    {`by Te_eR Innovative @ ${currentYear}`}
                                </div>
                            </div>

                            {/* Dedicated Off-Screen Share Image Target (Max First 7 Ayahs) */}
                            <div
                                style={{
                                    position: 'fixed',
                                    left: '-10000px',
                                    top: 0,
                                    width: '760px',
                                    pointerEvents: 'none',
                                    zIndex: -1,
                                }}
                                aria-hidden="true"
                            >
                                <div
                                    ref={recapShareImageRef}
                                    data-export-root="recap-share"
                                    style={{
                                        fontFamily: EXPORT_SAFE_SANS_FONT,
                                        letterSpacing: '0px',
                                        wordSpacing: 'normal',
                                        lineHeight: 1.45,
                                    }}
                                    className="bg-white text-slate-900 rounded-3xl border-2 border-emerald-200 overflow-hidden"
                                >
                                    <div className="bg-[#036666] text-white px-7 py-5 flex items-center justify-between gap-4 border-b-4 border-[#D4AF37]">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <img
                                                src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
                                                alt="IQRO QURAN Logo"
                                                className="w-12 h-12 rounded-full object-cover border-2 border-[#D4AF37] bg-white shrink-0"
                                            />
                                            <div className="min-w-0 space-y-0.5">
                                                <h3 className="text-xl font-black text-white leading-snug">
                                                    IQRO QURAN
                                                </h3>
                                                <p className="text-sm text-[#99D5C9] font-semibold leading-snug">
                                                    {t('appSlogan' as TranslationKeys)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right space-y-0.5 shrink-0">
                                            <p className="text-[11px] font-bold uppercase text-amber-300 leading-snug">
                                                {t('setoranTabScoreRecap' as TranslationKeys)}
                                            </p>
                                            <p className="text-xs text-emerald-100 leading-snug">
                                                {new Date().toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="p-7 space-y-5">
                                        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                                            <div className="space-y-1 min-w-0">
                                                <p className="text-xs font-bold uppercase text-emerald-700 leading-snug">
                                                    {t('surah' as TranslationKeys)} #{selectedRecapSurah.surahNumber}
                                                </p>
                                                <h4 className="text-2xl font-black text-slate-900 leading-snug">
                                                    <span>{selectedRecapSurah.surahName}</span>
                                                    {selectedRecapSurah.arabicName && (
                                                        <span
                                                            dir="rtl"
                                                            lang="ar"
                                                            className="font-arabic ms-2"
                                                            style={{ fontFamily: EXPORT_SAFE_ARABIC_FONT }}
                                                        >
                                                            {selectedRecapSurah.arabicName}
                                                        </span>
                                                    )}
                                                </h4>
                                                {userName.trim() && (
                                                    <p className="text-xs font-semibold text-slate-600 leading-snug">
                                                        {t('yourName' as TranslationKeys)}: {userName.trim()}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-right shrink-0">
                                                <p className="text-[11px] font-bold uppercase text-emerald-700 leading-snug">
                                                    {t('scoringTotalLabel' as TranslationKeys)}
                                                </p>
                                                <p className="text-2xl font-black text-emerald-900 leading-tight mt-0.5">
                                                    {selectedRecapSurah.avgScore}%
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-4 gap-3">
                                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                                                <p className="text-[11px] font-bold text-slate-500 uppercase leading-snug">
                                                    {t('setoranCompletedAyahsLabel' as TranslationKeys)}
                                                </p>
                                                <p className="text-lg font-black text-slate-900 leading-tight">
                                                    {selectedRecapSurah.completedAyahs} / {selectedRecapSurah.totalAyahs}
                                                </p>
                                            </div>
                                            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
                                                <p className="text-[11px] font-bold text-emerald-700 uppercase leading-snug">
                                                    {t('setoranMakhrajLabel' as TranslationKeys)}
                                                </p>
                                                <p className="text-lg font-black text-emerald-900 leading-tight">
                                                    {selectedRecapSurah.avgMakhraj}%
                                                </p>
                                            </div>
                                            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-center space-y-1">
                                                <p className="text-[11px] font-bold text-blue-700 uppercase leading-snug">
                                                    {t('setoranIntonationLabel' as TranslationKeys)}
                                                </p>
                                                <p className="text-lg font-black text-blue-900 leading-tight">
                                                    {selectedRecapSurah.avgIntonation}%
                                                </p>
                                            </div>
                                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center space-y-1">
                                                <p className="text-[11px] font-bold text-amber-700 uppercase leading-snug">
                                                    {t('setoranFluencyLabel' as TranslationKeys)}
                                                </p>
                                                <p className="text-lg font-black text-amber-900 leading-tight">
                                                    {selectedRecapSurah.avgFluency}%
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            {selectedRecapSurah.entries.slice(0, 7).map((entry) => (
                                                <div
                                                    key={entry.ayahNumber}
                                                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                                                >
                                                    <div className="flex items-center justify-between gap-3">
                                                        <span className="font-extrabold text-sm text-emerald-900 leading-snug shrink-0">
                                                            {t('ayah' as TranslationKeys)} {entry.ayahNumber}
                                                        </span>
                                                        <div className="flex items-center gap-3 text-xs font-bold leading-snug">
                                                            <span
                                                                className="iqro-export-badge rounded-full bg-emerald-600 text-white"
                                                                style={{
                                                                    display: 'inline-block',
                                                                    padding: '4px 10px',
                                                                    lineHeight: 1.25,
                                                                    verticalAlign: 'middle',
                                                                }}
                                                            >
                                                                {entry.score}%
                                                            </span>
                                                            <span className="text-slate-700">
                                                                {t('setoranMakhrajLabel' as TranslationKeys)} {entry.makhraj ?? entry.score}%
                                                            </span>
                                                            <span className="text-slate-700">
                                                                {t('setoranIntonationLabel' as TranslationKeys)} {entry.intonation ?? entry.score}%
                                                            </span>
                                                            <span className="text-slate-700">
                                                                {t('setoranFluencyLabel' as TranslationKeys)} {entry.fluency ?? entry.score}%
                                                            </span>
                                                        </div>
                                                    </div>
                                                    {entry.feedback && (
                                                        <p
                                                            className="text-xs text-slate-700 leading-relaxed"
                                                            style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}
                                                        >
                                                            {entry.feedback}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>

                                        {selectedRecapSurah.entries.length > 7 && (
                                            <p className="text-center text-xs font-semibold text-slate-500 leading-snug">
                                                {t('setoranShareMaxAyahNote' as TranslationKeys, {
                                                    shown: 7,
                                                    total: selectedRecapSurah.entries.length,
                                                })}
                                            </p>
                                        )}
                                    </div>

                                    <div className="bg-slate-100 border-t border-slate-200 px-5 py-3 text-center text-xs font-bold text-slate-600 leading-snug">
                                        {`by Te_eR Innovative @ ${currentYear}`}
                                    </div>
                                </div>
                            </div>

                            {/* PDF Download (Device / Google Drive) + Share as Image + Text */}
                            <div className="bg-white dark:bg-dark-blue-card p-5 sm:p-6 rounded-3xl shadow-md border border-slate-200 dark:border-slate-700 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div ref={pdfChoiceMenuRef} className="relative">
                                        <button
                                            type="button"
                                            onClick={() => setShowPdfChoiceMenu((prev) => !prev)}
                                            disabled={isExportingPdf || isUploadingDrivePdf}
                                            className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-emerald-dark hover:bg-emerald-800 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-60"
                                        >
                                            {isExportingPdf || isUploadingDrivePdf ? (
                                                <Loader2 size={18} className="animate-spin shrink-0" />
                                            ) : (
                                                <FileText size={18} className="shrink-0" />
                                            )}
                                            <span className="truncate">{t('setoranDownloadPdfBtn' as TranslationKeys)}</span>
                                            <ChevronDown size={16} className="shrink-0" />
                                        </button>

                                        {showPdfChoiceMenu && (
                                            <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-dark-blue-card rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-30">
                                                <button
                                                    type="button"
                                                    onClick={() => void handleDownloadRecapPdfDevice()}
                                                    className="w-full flex items-center gap-2.5 px-4 py-3 text-sm font-bold text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 text-start min-h-[44px]"
                                                >
                                                    <Download size={16} className="text-emerald-600 shrink-0" />
                                                    <span>{t('setoranSavePdfDeviceBtn' as TranslationKeys)}</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => void handleUploadRecapPdfDrive()}
                                                    className="w-full flex items-center gap-2.5 px-4 py-3 text-sm font-bold text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 text-start min-h-[44px]"
                                                >
                                                    <HardDrive size={16} className="text-blue-600 shrink-0" />
                                                    <span>{t('setoranSavePdfDriveBtn' as TranslationKeys)}</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => void handleShareRecapImageAndText()}
                                        disabled={isSharingRecapImage}
                                        className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-60"
                                    >
                                        {isSharingRecapImage ? (
                                            <Loader2 size={18} className="animate-spin shrink-0" />
                                        ) : (
                                            <Share2 size={18} className="shrink-0" />
                                        )}
                                        <span className="truncate">{t('setoranShareRecapBtn' as TranslationKeys)}</span>
                                    </button>
                                </div>

                                {recapActionStatus && (
                                    <div
                                        className={`p-3.5 rounded-xl text-xs sm:text-sm font-semibold border flex flex-wrap items-center justify-between gap-2 ${
                                            recapActionStatus.type === 'success'
                                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                                                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                                        }`}
                                    >
                                        <span>{recapActionStatus.text}</span>
                                        {recapActionStatus.linkUrl && (
                                            <a
                                                href={recapActionStatus.linkUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 underline font-bold"
                                            >
                                                <span>{t('wsOpenExternal' as TranslationKeys)}</span>
                                                <ExternalLink size={14} />
                                            </a>
                                        )}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* Surah Completion Congratulations Pop-up + Auto Web Speech TTS */}
            {showSurahCompleteModal && (
                <div
                    className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="setoran-surah-complete-title"
                    onClick={handleCloseSurahCompleteModal}
                >
                    <div
                        className="w-full max-w-lg bg-white dark:bg-dark-blue-card rounded-3xl shadow-2xl border-2 border-emerald-300 dark:border-emerald-700 p-6 sm:p-7 space-y-5"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                                    <Trophy size={26} />
                                </div>
                                <div className="min-w-0">
                                    <h3
                                        id="setoran-surah-complete-title"
                                        className="text-lg sm:text-xl font-black text-emerald-dark dark:text-white leading-snug"
                                    >
                                        {t('setoranSurahCompleteTitle' as TranslationKeys)}
                                    </h3>
                                    <span className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200 text-xs font-extrabold tabular-nums">
                                        <Award size={13} />
                                        <span>
                                            {t('scoringTotalLabel' as TranslationKeys)}: {surahSummary.totalScoring}%
                                        </span>
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={handleCloseSurahCompleteModal}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
                                aria-label={t('close' as TranslationKeys)}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70">
                            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed font-semibold">
                                {t('setoranSurahCompleteMessage' as TranslationKeys, {
                                    surah: completedSurahPopupName || activeSurahName,
                                })}
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                            <button
                                type="button"
                                onClick={() => {
                                    handleCloseSurahCompleteModal();
                                    window.requestAnimationFrame(() => {
                                        const inputEl = document.getElementById(
                                            'user-name-input-cert'
                                        ) as HTMLInputElement | null;
                                        inputEl?.scrollIntoView({
                                            behavior: 'smooth',
                                            block: 'center',
                                        });
                                        inputEl?.focus();
                                    });
                                }}
                                className="flex-1 min-h-[46px] px-4 py-3 rounded-2xl font-black text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md flex items-center justify-center gap-2 transition"
                            >
                                <Award size={17} className="shrink-0" />
                                <span>{t('setoranSurahCompleteCertBtn' as TranslationKeys)}</span>
                            </button>

                            {selectedSurahNumber && selectedSurahNumber < 114 ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        handleCloseSurahCompleteModal();
                                        setSelectedSurahNumber(selectedSurahNumber + 1);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="flex-1 min-h-[46px] px-4 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-amber-500 hover:bg-amber-600 text-white shadow-sm flex items-center justify-center gap-2 transition"
                                >
                                    <BookOpen size={17} className="shrink-0" />
                                    <span>{t('setoranSurahCompleteNextBtn' as TranslationKeys)}</span>
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleCloseSurahCompleteModal}
                                    className="min-h-[46px] px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 flex items-center justify-center transition"
                                >
                                    <span>{t('setoranConfirmOkBtn' as TranslationKeys)}</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
            <p className="text-center text-[10px] sm:text-[11px] text-slate-500/85 dark:text-slate-400/85 px-2 pt-4">
                Teks &amp; Terjemahan: QuranEnc.com / IslamHouse · Audio: MP3Quran.net v4
            </p>
        </div>
    );
};

export default SetoranBerhadiah;