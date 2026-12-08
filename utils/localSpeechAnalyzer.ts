export interface LocalSpeechHandle {
    stop: () => string;
    isSupported: boolean;
}

export interface LocalRecitationEvaluation {
    score: number;
    makhrajScore: number;
    intonationScore: number;
    fluencyScore: number;
    durationSec: number;
    rmsLevel: number;
    activeRatio: number;
    transcriptMatchPct: number | null;
    recognizedTranscript: string;
    feedbackKey:
        | 'vocalLocalFeedbackSilent'
        | 'vocalLocalFeedbackWithTranscript'
        | 'vocalLocalFeedbackGood';
    feedbackParams: Record<string, string | number>;
    englishFeedback: string;
}

const ARABIC_DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u0610-\u061A]/g;

export function normalizeArabicText(text: string): string {
    return (text || '')
        .replace(ARABIC_DIACRITICS_REGEX, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/[^\u0621-\u064A\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function levenshteinDistance(a: string, b: string): number {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;

    const matrix: number[][] = Array.from({ length: a.length + 1 }, () =>
        new Array(b.length + 1).fill(0)
    );
    for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
    for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] + cost
            );
        }
    }
    return matrix[a.length][b.length];
}

export function computeArabicSimilarity(recognized: string, target: string): number | null {
    const normRec = normalizeArabicText(recognized);
    const normTgt = normalizeArabicText(target);
    if (!normRec || !normTgt) return null;
    const dist = levenshteinDistance(normRec, normTgt);
    const maxLen = Math.max(normRec.length, normTgt.length);
    if (maxLen === 0) return 100;
    return Math.max(0, Math.min(100, Math.round((1 - dist / maxLen) * 100)));
}

export function startLiveArabicRecognition(
    onTranscriptUpdate?: (transcript: string) => void
): LocalSpeechHandle {
    const win = typeof window !== 'undefined'
        ? (window as unknown as {
              SpeechRecognition?: new () => any;
              webkitSpeechRecognition?: new () => any;
          })
        : null;
    const SpeechRecCtor = win?.SpeechRecognition || win?.webkitSpeechRecognition;

    if (!SpeechRecCtor) {
        return {
            isSupported: false,
            stop: () => '',
        };
    }

    let latestTranscript = '';
    let stopped = false;

    try {
        const recognition = new SpeechRecCtor();
        recognition.lang = 'ar-SA';
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event: any) => {
            if (stopped) return;
            const chunks: string[] = [];
            for (let i = 0; i < event.results.length; i++) {
                const seg = event.results[i]?.[0]?.transcript;
                if (seg) chunks.push(seg);
            }
            latestTranscript = chunks.join(' ').trim();
            if (latestTranscript && onTranscriptUpdate) {
                onTranscriptUpdate(latestTranscript);
            }
        };
        recognition.onerror = () => {
            // Silently tolerate browser speech recognition errors; acoustic evaluator stays active
        };
        recognition.start();

        return {
            isSupported: true,
            stop: () => {
                stopped = true;
                try {
                    recognition.stop();
                } catch {
                    // Ignore already-stopped errors
                }
                return latestTranscript.trim();
            },
        };
    } catch {
        return {
            isSupported: false,
            stop: () => latestTranscript.trim(),
        };
    }
}

export async function analyzeAudioWaveformMetrics(audioBase64: string): Promise<{
    durationSec: number;
    rmsLevel: number;
    activeRatio: number;
} | null> {
    if (typeof window === 'undefined' || !audioBase64) return null;
    const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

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
            if (Math.abs(sample) > 0.014) activeSamples++;
            count++;
        }
        return {
            durationSec: audioBuffer.duration,
            rmsLevel: count > 0 ? Math.sqrt(sumSq / count) : 0,
            activeRatio: count > 0 ? activeSamples / count : 0,
        };
    } catch {
        return null;
    } finally {
        if (ctx) {
            ctx.close().catch(() => {});
        }
    }
}

export async function evaluateRecitationLocally(params: {
    audioBase64: string;
    textToAnalyze?: string;
    recognizedTranscript?: string;
}): Promise<LocalRecitationEvaluation> {
    const metrics = await analyzeAudioWaveformMetrics(params.audioBase64);
    const recognizedTranscript = (params.recognizedTranscript || '').trim();
    const target = (params.textToAnalyze || '').trim();
    const snippet = target.length > 42 ? `${target.slice(0, 42)}...` : target;

    if (!metrics || metrics.durationSec < 0.35 || metrics.rmsLevel < 0.004) {
        return {
            score: 25,
            makhrajScore: 25,
            intonationScore: 25,
            fluencyScore: 25,
            durationSec: metrics?.durationSec ?? 0,
            rmsLevel: metrics?.rmsLevel ?? 0,
            activeRatio: metrics?.activeRatio ?? 0,
            transcriptMatchPct: null,
            recognizedTranscript,
            feedbackKey: 'vocalLocalFeedbackSilent',
            feedbackParams: { target: snippet || '-' },
            englishFeedback: snippet
                ? `Local Practice Mode: Your voice could not be heard clearly for "${snippet}". Keep the microphone active, speak closer with clear tartil pacing, and record again.`
                : `Local Practice Mode: Your voice could not be heard clearly. Keep the microphone active, speak closer with clear tartil pacing, and record again.`,
        };
    }

    const durationScore = Math.min(30, Math.round(metrics.durationSec * 8));
    const clarityScore = Math.min(35, Math.round(metrics.rmsLevel * 420));
    const fluencyBonus = Math.min(25, Math.round(metrics.activeRatio * 36));
    const acousticScore = Math.max(58, Math.min(92, 18 + durationScore + clarityScore + fluencyBonus));

    const transcriptMatchPct =
        recognizedTranscript && target
            ? computeArabicSimilarity(recognizedTranscript, target)
            : null;

    const intonationSub = Math.max(
        52,
        Math.min(95, Math.round(52 + Math.min(25, metrics.rmsLevel * 280) + Math.min(18, metrics.durationSec * 3.5)))
    );
    const fluencySub = Math.max(
        50,
        Math.min(96, Math.round(48 + Math.min(30, metrics.activeRatio * 42) + Math.min(18, metrics.durationSec * 3.5)))
    );

    if (transcriptMatchPct !== null) {
        const combinedScore = Math.max(
            45,
            Math.min(96, Math.round(acousticScore * 0.45 + Math.max(45, transcriptMatchPct) * 0.55))
        );
        const makhrajSub = Math.max(45, Math.min(98, Math.round(transcriptMatchPct * 0.75 + acousticScore * 0.25)));
        const duration = metrics.durationSec.toFixed(1);
        return {
            score: combinedScore,
            makhrajScore: makhrajSub,
            intonationScore: intonationSub,
            fluencyScore: fluencySub,
            durationSec: metrics.durationSec,
            rmsLevel: metrics.rmsLevel,
            activeRatio: metrics.activeRatio,
            transcriptMatchPct,
            recognizedTranscript,
            feedbackKey: 'vocalLocalFeedbackWithTranscript',
            feedbackParams: {
                duration,
                match: transcriptMatchPct,
                target: snippet || '-',
            },
            englishFeedback: `Offline Speech & Acoustic Mode (${duration}s · Speech match ${transcriptMatchPct}%): Vocal clarity and rhythm for "${snippet}" look steady. Replay your recording to verify makhraj articulation and harakat length.`,
        };
    }

    const duration = metrics.durationSec.toFixed(1);
    return {
        score: acousticScore,
        makhrajScore: Math.max(54, Math.min(92, acousticScore - 2)),
        intonationScore: intonationSub,
        fluencyScore: fluencySub,
        durationSec: metrics.durationSec,
        rmsLevel: metrics.rmsLevel,
        activeRatio: metrics.activeRatio,
        transcriptMatchPct: null,
        recognizedTranscript,
        feedbackKey: 'vocalLocalFeedbackGood',
        feedbackParams: {
            duration,
            target: snippet || '-',
        },
        englishFeedback: `Offline Acoustic Mode (${duration}s): Your vocal clarity and reading pace for "${snippet}" sound steady. Replay your recording or save it offline to verify makhraj and vowel length (mad).`,
    };
}
