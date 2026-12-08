import { evaluateRecitationLocally } from '../utils/localSpeechAnalyzer';

export type RecitationFallbackReason = 'quota' | 'network' | 'offline' | 'server';

export interface RecitationAnalysisRequest {
    audioBase64: string; // Base64 encoded audio kept strictly in memory (never saved on server)
    mimeType: string;    // e.g., 'audio/webm', 'audio/wav'
    textToAnalyze?: string; // Target Arabic text
    languageHint?: string;  // e.g., 'Arabic'
    responseLanguage?: string; // e.g., 'English', 'Indonesian', 'Arabic'
    recognizedTranscript?: string; // Optional browser SpeechRecognition transcript
}

export interface RecitationAnalysisResponse {
    feedback: string;
    feedbackKey?:
        | 'vocalLocalFeedbackSilent'
        | 'vocalLocalFeedbackWithTranscript'
        | 'vocalLocalFeedbackGood';
    feedbackParams?: Record<string, string | number>;
    score?: number;
    makhrajScore?: number;
    intonationScore?: number;
    fluencyScore?: number;
    makhrajFeedback?: string;
    intonationFeedback?: string;
    fluencyFeedback?: string;
    durationSec?: number;
    transcriptMatchPct?: number | null;
    recognizedTranscript?: string;
    modelAudio?: string;
    error?: string;
    isFallback?: boolean;
    fallbackReason?: RecitationFallbackReason | null;
}

let recitationApiUnavailable = false;
let lastFallbackReason: RecitationFallbackReason | null = null;
export const VOCAL_STUDIO_STATUS_EVENT = 'iqro-vocal-studio-status-updated';

export function isRecitationFallbackActive(): boolean {
    return recitationApiUnavailable;
}

export function getLastRecitationFallbackReason(): RecitationFallbackReason | null {
    return lastFallbackReason;
}

function markRecitationApiUnavailable(reason: RecitationFallbackReason) {
    lastFallbackReason = reason;
    if (!recitationApiUnavailable) {
        recitationApiUnavailable = true;
    }
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(VOCAL_STUDIO_STATUS_EVENT));
    }
}

async function buildLocalRecitationFallback(
    request: RecitationAnalysisRequest,
    reason: RecitationFallbackReason
): Promise<RecitationAnalysisResponse> {
    const localEval = await evaluateRecitationLocally({
        audioBase64: request.audioBase64,
        textToAnalyze: request.textToAnalyze,
        recognizedTranscript: request.recognizedTranscript,
    });

    return {
        feedback: localEval.englishFeedback,
        feedbackKey: localEval.feedbackKey,
        feedbackParams: localEval.feedbackParams,
        score: localEval.score,
        makhrajScore: localEval.makhrajScore,
        intonationScore: localEval.intonationScore,
        fluencyScore: localEval.fluencyScore,
        durationSec: localEval.durationSec,
        transcriptMatchPct: localEval.transcriptMatchPct,
        recognizedTranscript: localEval.recognizedTranscript,
        isFallback: true,
        fallbackReason: reason,
    };
}

/**
 * Evaluates user's recitation in-memory (audio is never stored on backend server).
 * Automatically uses quota-free client Web Speech + Web Audio evaluation with clear
 * status signaling when AI quota is exhausted or internet/server connection fails.
 */
export const analyzeRecitation = async (
    request: RecitationAnalysisRequest
): Promise<RecitationAnalysisResponse> => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        markRecitationApiUnavailable('offline');
        return buildLocalRecitationFallback(request, 'offline');
    }

    if (recitationApiUnavailable) {
        return buildLocalRecitationFallback(request, lastFallbackReason || 'quota');
    }

    try {
        const response = await fetch('/api/gemini/analyze-recitation', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                audioBase64: request.audioBase64,
                mimeType: request.mimeType,
                textToAnalyze: request.textToAnalyze,
                languageHint: request.languageHint || 'Arabic',
                responseLanguage: request.responseLanguage || 'English',
            }),
        });

        if (response.status === 429) {
            markRecitationApiUnavailable('quota');
            return buildLocalRecitationFallback(request, 'quota');
        }

        if (response.status === 401 || response.status === 403) {
            markRecitationApiUnavailable('quota');
            return buildLocalRecitationFallback(request, 'quota');
        }

        const rawText = await response.text();
        const trimmed = rawText.trim();

        if (!response.ok) {
            let reason: RecitationFallbackReason = 'server';
            if (trimmed && !trimmed.startsWith('<')) {
                try {
                    const errorData = JSON.parse(trimmed);
                    if (
                        errorData?.quotaExceeded ||
                        /quota|rate limit|resource_exhausted|429/i.test(String(errorData?.error || ''))
                    ) {
                        reason = 'quota';
                    }
                } catch {
                    // Ignore parse error
                }
            }
            if (reason === 'quota') {
                markRecitationApiUnavailable('quota');
            }
            return buildLocalRecitationFallback(request, reason);
        }

        if (!trimmed || trimmed.startsWith('<')) {
            return buildLocalRecitationFallback(request, 'server');
        }

        const data = JSON.parse(trimmed) as RecitationAnalysisResponse & {
            unavailable?: boolean;
            quotaExceeded?: boolean;
        };
        if (data.unavailable) {
            const reason: RecitationFallbackReason = data.quotaExceeded ? 'quota' : 'server';
            markRecitationApiUnavailable(reason);
            return buildLocalRecitationFallback(request, reason);
        }

        return {
            ...data,
            isFallback: false,
            fallbackReason: null,
        };
    } catch {
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
        return buildLocalRecitationFallback(request, offline ? 'offline' : 'network');
    }
};

export const processAudioForGemini = async (audioBlob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                const base64 = reader.result.split(',')[1];
                resolve(base64);
            } else {
                reject(new Error('Failed to read audio blob as base64.'));
            }
        };
        reader.onerror = (error) => {
            reject(error);
        };
        reader.readAsDataURL(audioBlob);
    });
};
