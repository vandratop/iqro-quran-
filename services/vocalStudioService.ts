export interface RecitationAnalysisRequest {
    audioBase64: string; // Base64 encoded audio from user
    mimeType: string;    // e.g., 'audio/webm', 'audio/wav', 'audio/pcm;rate=16000'
    textToAnalyze?: string; // Optional: The target text (e.g., Quranic verse) for AI to compare
    languageHint?: string; // e.g., 'Arabic', 'Indonesian'
}

export interface RecitationAnalysisResponse {
    feedback: string;       // AI's textual feedback
    score?: number;         // Optional: A numerical score (e.g., 0-100)
    modelAudio?: string;    // Optional: Base64 encoded audio from AI (e.g., correct pronunciation)
    error?: string;         // Error message if analysis failed
    isFallback?: boolean;   // True when evaluated locally without cloud Gemini API
}

let recitationApiUnavailable = false;

async function analyzeLocalAudioMetrics(audioBase64: string): Promise<{
    durationSec: number;
    rmsLevel: number;
    activeRatio: number;
} | null> {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx || !audioBase64) return null;

    let ctx: AudioContext | null = null;
    try {
        const binaryString = atob(audioBase64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        ctx = new AudioCtx();
        const audioBuffer = await ctx.decodeAudioData(bytes.buffer.slice(0));
        const channel = audioBuffer.getChannelData(0);
        if (!channel || channel.length === 0 || !Number.isFinite(audioBuffer.duration)) {
            return null;
        }
        let sumSq = 0;
        let activeSamples = 0;
        const step = Math.max(1, Math.floor(channel.length / 8000));
        let count = 0;
        for (let i = 0; i < channel.length; i += step) {
            const sample = channel[i];
            sumSq += sample * sample;
            if (Math.abs(sample) > 0.015) activeSamples++;
            count++;
        }
        const rmsLevel = count > 0 ? Math.sqrt(sumSq / count) : 0;
        const activeRatio = count > 0 ? activeSamples / count : 0;
        return {
            durationSec: audioBuffer.duration,
            rmsLevel,
            activeRatio,
        };
    } catch {
        return null;
    } finally {
        if (ctx) {
            ctx.close().catch(() => {});
        }
    }
}

async function buildLocalRecitationFallback(request: RecitationAnalysisRequest): Promise<RecitationAnalysisResponse> {
    const metrics = await analyzeLocalAudioMetrics(request.audioBase64);
    const targetSnippet = request.textToAnalyze
        ? ` (${request.textToAnalyze.length > 42 ? `${request.textToAnalyze.slice(0, 42)}...` : request.textToAnalyze})`
        : '';

    if (!metrics || metrics.durationSec < 0.35 || metrics.rmsLevel < 0.004) {
        return {
            feedback: `Mode Latihan Lokal: Suara bacaan belum terdengar cukup jelas${targetSnippet}. Pastikan mikrofon aktif dan bacalah lebih dekat dengan tempo tartil, lalu rekam ulang.`,
            score: 25,
            isFallback: true,
        };
    }

    const durationScore = Math.min(30, Math.round(metrics.durationSec * 8));
    const clarityScore = Math.min(35, Math.round(metrics.rmsLevel * 420));
    const fluencyScore = Math.min(23, Math.round(metrics.activeRatio * 35));
    const computedScore = Math.max(58, Math.min(88, 20 + durationScore + clarityScore + fluencyScore));

    return {
        feedback: `Mode Latihan Lokal (${metrics.durationSec.toFixed(1)} dtk): Kejernihan suara dan kestabilan tempo bacaan Anda terdengar baik${targetSnippet}. Putar ulang rekaman untuk memastikan makhraj huruf serta panjang harakat (mad) sudah tepat.`,
        score: computedScore,
        isFallback: true,
    };
}

/**
 * Mengirim rekaman audio pengguna ke endpoint server untuk analisis bacaan Al-Quran dengan Gemini,
 * dan otomatis menggunakan evaluasi akustik lokal jika layanan Gemini sedang tidak tersedia.
 */
export const analyzeRecitation = async (
    request: RecitationAnalysisRequest
): Promise<RecitationAnalysisResponse> => {
    if (recitationApiUnavailable) {
        return buildLocalRecitationFallback(request);
    }

    try {
        const response = await fetch('/api/gemini/analyze-recitation', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
        });

        if (response.status === 401 || response.status === 403) {
            recitationApiUnavailable = true;
            console.warn('Vocal Studio cloud analysis unavailable; using local acoustic evaluation.');
            return buildLocalRecitationFallback(request);
        }

        const rawText = await response.text();
        const trimmed = rawText.trim();

        if (!response.ok) {
            let errorMessage = response.statusText || `HTTP ${response.status}`;
            if (trimmed && !trimmed.startsWith('<')) {
                try {
                    const errorData = JSON.parse(trimmed);
                    const rawErr = errorData?.error?.message || errorData?.error || errorData?.message;
                    if (typeof rawErr === 'string' && rawErr.trim()) {
                        errorMessage = rawErr.trim();
                    }
                } catch {
                    errorMessage = trimmed.slice(0, 120);
                }
            }
            console.warn(`Vocal Studio Service returned ${response.status}; using local fallback:`, errorMessage);
            return buildLocalRecitationFallback(request);
        }

        if (!trimmed || trimmed.startsWith('<')) {
            return buildLocalRecitationFallback(request);
        }

        const data = JSON.parse(trimmed) as RecitationAnalysisResponse & { unavailable?: boolean };
        if (data.unavailable) {
            recitationApiUnavailable = true;
            console.warn('Vocal Studio cloud analysis unavailable; using local acoustic evaluation.');
            return buildLocalRecitationFallback(request);
        }

        return data;

    } catch (error: any) {
        console.warn("Vocal Studio Service unreachable; using local acoustic evaluation:", error?.message || error);
        return buildLocalRecitationFallback(request);
    }
};

// Function for client-side audio processing
export const processAudioForGemini = async (audioBlob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                const base64 = reader.result.split(',')[1];
                resolve(base64);
            } else {
                reject(new Error("Failed to read audio blob as base64."));
            }
        };
        reader.onerror = (error) => {
            reject(error);
        };
        reader.readAsDataURL(audioBlob);
    });
};
