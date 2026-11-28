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
}

/**
 * Mengirim rekaman audio pengguna ke endpoint server untuk analisis bacaan Al-Quran dengan Gemini.
 *
 * @param request Objek yang berisi audioBase64, mimeType, dan opsi lainnya.
 * @returns Promise yang resolve dengan RecitationAnalysisResponse.
 */
export const analyzeRecitation = async (
    request: RecitationAnalysisRequest
): Promise<RecitationAnalysisResponse> => {
    try {
        const response = await fetch('/api/gemini/analyze-recitation', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
        });

        const rawText = await response.text();
        const trimmed = rawText.trim();

        if (!response.ok) {
            let errorMessage = response.statusText || `HTTP ${response.status}`;
            if (trimmed && !trimmed.startsWith('<')) {
                try {
                    const errorData = JSON.parse(trimmed);
                    errorMessage = errorData.error || errorData.message || errorMessage;
                } catch {
                    errorMessage = trimmed.slice(0, 120);
                }
            }
            throw new Error(`API Error: ${response.status} - ${errorMessage}`);
        }

        if (!trimmed || trimmed.startsWith('<')) {
            throw new Error('Server returned an unexpected HTML/empty response.');
        }

        const data: RecitationAnalysisResponse = JSON.parse(trimmed);
        return data;

    } catch (error: any) {
        console.error("Error calling Vocal Studio Service:", error);
        return {
            feedback: `Gagal menganalisis bacaan: ${error.message}. Silakan coba lagi atau gunakan perekam lokal.`,
            error: error.message,
        };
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
