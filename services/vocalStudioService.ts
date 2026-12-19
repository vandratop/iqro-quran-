import { evaluateRecitationLocally } from '../utils/localSpeechAnalyzer';
import type { GeminiAuthMode } from '../utils/authHelpers';
import { buildGeminiRequestHeaders } from '../utils/geminiAuthHeaders';

export type RecitationFallbackReason = 'quota' | 'network' | 'offline' | 'server';

export interface RecitationAnalysisRequest {
    audioBase64: string; // Base64 encoded audio kept strictly in memory (never saved on server)
    mimeType: string;    // e.g., 'audio/webm', 'audio/wav'
    textToAnalyze?: string; // Target Arabic text
    languageHint?: string;  // e.g., 'Arabic'
    responseLanguage?: string; // e.g., 'English', 'Indonesian', 'Arabic'
    recognizedTranscript?: string; // Optional browser SpeechRecognition transcript
    authMode?: GeminiAuthMode;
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
    confusedLetters?: string[];
    commonErrors?: string[];
    harakatNotes?: string;
    pronunciationTips?: string;
    durationSec?: number;
    transcriptMatchPct?: number | null;
    recognizedTranscript?: string;
    modelAudio?: string;
    error?: string;
    isFallback?: boolean;
    fallbackReason?: RecitationFallbackReason | null;
    requiresGoogleLogin?: boolean;
}

let recitationApiUnavailable = false;
let lastFallbackReason: RecitationFallbackReason | null = null;
let lastFallbackAuthMode: GeminiAuthMode | null = null;
export const VOCAL_STUDIO_STATUS_EVENT = 'iqro-vocal-studio-status-updated';

export function isRecitationFallbackActive(): boolean {
    return recitationApiUnavailable;
}

export function getLastRecitationFallbackReason(): RecitationFallbackReason | null {
    return lastFallbackReason;
}

function markRecitationApiUnavailable(reason: RecitationFallbackReason, authMode: GeminiAuthMode) {
    lastFallbackReason = reason;
    lastFallbackAuthMode = authMode;
    if (!recitationApiUnavailable) {
        recitationApiUnavailable = true;
    }
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(VOCAL_STUDIO_STATUS_EVENT));
    }
}

async function buildLocalRecitationFallback(
    request: RecitationAnalysisRequest,
    reason: RecitationFallbackReason,
    requiresGoogleLogin?: boolean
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
        requiresGoogleLogin,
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
    const authMode: GeminiAuthMode = request.authMode === 'google' ? 'google' : 'guest';

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        markRecitationApiUnavailable('offline', authMode);
        return buildLocalRecitationFallback(request, 'offline');
    }

    // Re-enable AI check if user switched from guest to Google sign-in
    if (recitationApiUnavailable && lastFallbackAuthMode === authMode) {
        return buildLocalRecitationFallback(
            request,
            lastFallbackReason || 'quota',
            (lastFallbackReason === 'quota') && authMode !== 'google'
        );
    }

    try {
        const { headers, hasToken } = await buildGeminiRequestHeaders();
        const resolvedAuthMode: GeminiAuthMode =
            hasToken && authMode === 'google' ? 'google' : 'guest';
        const response = await fetch('/api/gemini/analyze-recitation', {
            method: 'POST',
            headers,
            body: JSON.stringify({
                audioBase64: request.audioBase64,
                mimeType: request.mimeType,
                textToAnalyze: request.textToAnalyze,
                languageHint: request.languageHint || 'Arabic',
                responseLanguage: request.responseLanguage || 'English',
                authMode: resolvedAuthMode,
            }),
        });

        const rawText = await response.text();
        const trimmed = rawText.trim();

        let parsedBody: Record<string, any> | null = null;
        if (trimmed && !trimmed.startsWith('<')) {
            try {
                parsedBody = JSON.parse(trimmed) as Record<string, any>;
            } catch {
                parsedBody = null;
            }
        }

        if (response.status === 429) {
            markRecitationApiUnavailable('quota', authMode);
            const needsGoogle =
                typeof parsedBody?.requiresGoogleLogin === 'boolean'
                    ? parsedBody.requiresGoogleLogin
                    : authMode !== 'google';
            return buildLocalRecitationFallback(request, 'quota', needsGoogle);
        }

        if (response.status === 401 || response.status === 403) {
            markRecitationApiUnavailable('quota', authMode);
            return buildLocalRecitationFallback(request, 'quota', authMode !== 'google');
        }

        if (!response.ok) {
            let reason: RecitationFallbackReason = 'server';
            if (
                parsedBody?.quotaExceeded ||
                /\b429\b|quota|rate limit|resource_exhausted/i.test(String(parsedBody?.error || ''))
            ) {
                reason = 'quota';
            }
            if (reason === 'quota') {
                markRecitationApiUnavailable('quota', authMode);
            }
            const needsGoogle =
                reason === 'quota' &&
                (typeof parsedBody?.requiresGoogleLogin === 'boolean'
                    ? parsedBody.requiresGoogleLogin
                    : authMode !== 'google');
            return buildLocalRecitationFallback(request, reason, needsGoogle);
        }

        if (!parsedBody) {
            return buildLocalRecitationFallback(request, 'server');
        }

        const data = parsedBody as RecitationAnalysisResponse & {
            unavailable?: boolean;
            quotaExceeded?: boolean;
            requiresGoogleLogin?: boolean;
        };
        if (data.unavailable) {
            const reason: RecitationFallbackReason = data.quotaExceeded ? 'quota' : 'server';
            markRecitationApiUnavailable(reason, authMode);
            return buildLocalRecitationFallback(
                request,
                reason,
                Boolean(data.requiresGoogleLogin)
            );
        }

        recitationApiUnavailable = false;
        lastFallbackReason = null;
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
