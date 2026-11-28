// Audio Decoding Functions (as per guidelines)
export function decodeAudio(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export function encodeAudio(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer, data.byteOffset, Math.floor(data.byteLength / 2));
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

function isWavBytes(bytes: Uint8Array): boolean {
  return (
    bytes.length > 12 &&
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 && // F
    bytes[8] === 0x57 && // W
    bytes[9] === 0x41 && // A
    bytes[10] === 0x56 && // V
    bytes[11] === 0x45    // E
  );
}

const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

// NEW INTERFACE: AudioPlaybackControls represents the immediate result of starting playback
export interface AudioPlaybackControls {
    sourceNode: AudioBufferSourceNode | null; // Can be null for Web Speech API
    controls: { onended: (() => void) | null; onpaused: (() => void) | null }; // Added onpaused
    stop: () => void;
}

// NEW INTERFACE: AudioPlayback represents an object that can initiate playback
export interface AudioPlayback {
    play: () => AudioPlaybackControls;
}

async function parseJsonResponse<T>(response: Response, context: string): Promise<T> {
  const rawText = await response.text();
  const trimmed = rawText.trim();
  const contentType = response.headers.get('content-type') || '';

  if (!response.ok) {
    let errMsg = `${context} error (${response.status})`;
    if (trimmed && !trimmed.startsWith('<')) {
      try {
        const errData = JSON.parse(trimmed);
        errMsg = errData.error || errData.message || errMsg;
      } catch {
        errMsg = `${errMsg}: ${trimmed.slice(0, 120)}`;
      }
    }
    throw new Error(errMsg);
  }

  if (!trimmed) {
    throw new Error(`${context}: empty response from server.`);
  }

  if (trimmed.startsWith('<') || (!contentType.includes('application/json') && /^<!doctype|<html/i.test(trimmed))) {
    throw new Error(`${context}: server returned HTML instead of JSON. Please try again.`);
  }

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    throw new Error(`${context}: invalid JSON response from server.`);
  }
}

// Web Speech API fallback function with voice selection
const webSpeechSpeak = (text: string, lang: string = 'id-ID'): Promise<'completed' | 'interrupted'> => {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      console.warn("Web Speech API not supported in this browser.");
      reject(new Error("Web Speech API not supported."));
      return;
    }

    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = 1; // 0 to 1
    utterance.rate = 0.9; // Slightly slower for clarity
    utterance.pitch = 1; // 0 to 2
    
    // Attempt to find a suitable voice
    const voices = window.speechSynthesis.getVoices();

    // Prioritize specific Arabic voice if lang starts with 'ar'
    if (lang.startsWith('ar')) {
        utterance.lang = 'ar-SA'; // Explicitly set for Arabic
        const arabicVoice = voices.find(v => v.lang.startsWith('ar') && (v.name.includes('Arabic') || v.name.includes('Amira') || v.name.includes('Tarab') || v.name.includes('Laila')));
        if (arabicVoice) {
            utterance.voice = arabicVoice;
        }
    } else {
        utterance.lang = lang;
        // Find voice for the requested language or a generic local one
        const localVoice = voices.find((voice) => voice.lang.startsWith(lang.substring(0, 2)) && voice.localService) 
                           || voices.find((voice) => voice.lang.startsWith(lang.substring(0,2)));
        if (localVoice) {
            utterance.voice = localVoice;
        }
    }

    utterance.onend = () => {
        resolve('completed');
    };
    utterance.onerror = (event) => {
        if (event.error === 'interrupted' || event.error === 'canceled') {
            resolve('interrupted');
            return;
        }
        console.warn("Web Speech API error:", event.error || 'unknown');
        reject(new Error(event.error || 'Web Speech API error'));
    };
    window.speechSynthesis.speak(utterance);
  });
};

// Updated generateSpeech to call server-side Gemini TTS with Web Speech API fallback
export const generateSpeech = async (
  text: string, 
  languageHint: string = "Indonesian",
  voice: string = "Kore", // Gemini voice
  isArabic: boolean = false, // Flag to indicate if text is Arabic
  latinText?: string, // Optional for Iqro: to speak after Arabic
  isIqroContent: boolean = false // NEW: Flag to force Web Speech API for Iqro
): Promise<AudioPlayback> => {
  const controls = { onended: null as (() => void) | null, onpaused: null as (() => void) | null };
  // Determine fallback language codes
  const arabicLangCode = 'ar-SA';
  const localLangCode = languageHint.toLowerCase().includes('indonesian') ? 'id-ID' : navigator.language || 'en-US';

  // Determine the primary language for Web Speech API
  const primaryWebSpeechLang = isArabic ? arabicLangCode : localLangCode;

  // --- FORCE WEB SPEECH API for Iqro content ---
  if (isIqroContent) {
    console.log("Using Web Speech API for Iqro content:", text, primaryWebSpeechLang);
    const playFn = (): AudioPlaybackControls => {
        let isStopped = false;
        const stopAllPlayback = () => {
            isStopped = true;
            if (window.speechSynthesis.speaking) {
                window.speechSynthesis.cancel();
            }
            if (controls.onpaused) controls.onpaused();
        };

        const speakSequence = async () => {
            if (isStopped) return;
            try {
                // Play main text (Arabic or non-Arabic explanation)
                const firstStatus = await webSpeechSpeak(text, primaryWebSpeechLang);
                if (isStopped || firstStatus === 'interrupted') return;
                
                // Then, play Latin text if provided (always in local language)
                if (latinText) {
                    const secondStatus = await webSpeechSpeak(latinText, localLangCode);
                    if (secondStatus === 'interrupted') return;
                }
            } catch (e) {
                console.warn("Web Speech API failed for Iqro content:", e);
            } finally {
                if (!isStopped && controls.onended) controls.onended();
            }
        };
        speakSequence();
        return { sourceNode: null, controls, stop: stopAllPlayback };
    };
    return { play: playFn };
  }

  // --- Otherwise, call server-side Gemini TTS endpoint ---
  try {
    const response = await fetch('/api/gemini/speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, languageHint, voice, isArabic }),
    });

    const { audio: base64Audio, mimeType } = await parseJsonResponse<{ audio?: string; mimeType?: string }>(response, 'Speech API');
    if (!base64Audio) {
      throw new Error("No audio data received from Gemini API.");
    }

    const audioBytes = decodeAudio(base64Audio);
    let audioBuffer: AudioBuffer;
    if ((typeof mimeType === 'string' && mimeType.includes('wav')) || isWavBytes(audioBytes)) {
      const arrayBufferCopy = audioBytes.buffer.slice(audioBytes.byteOffset, audioBytes.byteOffset + audioBytes.byteLength);
      audioBuffer = await outputAudioContext.decodeAudioData(arrayBufferCopy);
    } else {
      audioBuffer = await decodeAudioData(audioBytes, outputAudioContext, 24000, 1);
    }

    const geminiPlaybackControls: AudioPlaybackControls = {
        sourceNode: null,
        controls: { onended: null, onpaused: null },
        stop: () => {
            if (geminiPlaybackControls.sourceNode) {
                geminiPlaybackControls.sourceNode.stop();
                geminiPlaybackControls.sourceNode = null;
            }
        }
    };

    (geminiPlaybackControls as any).audioBuffer = audioBuffer;

    const playFn = (): AudioPlaybackControls => {
        let isStopped = false;

        const stopAllPlayback = () => {
            isStopped = true;
            if (geminiPlaybackControls.sourceNode) {
                geminiPlaybackControls.sourceNode.stop();
                geminiPlaybackControls.sourceNode = null;
            }
            if (window.speechSynthesis.speaking) {
                window.speechSynthesis.cancel();
            }
            if (controls.onpaused) controls.onpaused();
        };

        const playSequence = async () => {
            if (isStopped) return;

            try {
                if (outputAudioContext.state === 'suspended') {
                    await outputAudioContext.resume();
                }
                const source = outputAudioContext.createBufferSource();
                source.buffer = (geminiPlaybackControls as any).audioBuffer;
                source.connect(outputAudioContext.destination);
                
                geminiPlaybackControls.sourceNode = source;
                
                await new Promise<void>((resolve) => {
                    source.onended = () => {
                        geminiPlaybackControls.sourceNode = null;
                        resolve();
                    };
                    source.start();
                });
            } catch (e) {
                console.error("Error during Gemini playback:", e);
                stopAllPlayback();
            } finally {
                if (!isStopped && controls.onended) controls.onended();
            }
        };
        
        playSequence();
        return { sourceNode: geminiPlaybackControls.sourceNode || null, controls, stop: stopAllPlayback };
    };

    return { play: playFn };

  } catch (error) {
    console.warn("Gemini TTS failed, falling back to Web Speech API:", error);
    // --- Fallback to Web Speech API ---
    const playFn = (): AudioPlaybackControls => {
      let isStopped = false;

      const stopAllPlayback = () => {
          isStopped = true;
          if (window.speechSynthesis.speaking) {
              window.speechSynthesis.cancel();
          }
          if (controls.onpaused) controls.onpaused();
      };

      const speakSequence = async () => {
        if (isStopped) return;
        try {
            const firstStatus = await webSpeechSpeak(text, primaryWebSpeechLang);
            if (isStopped || firstStatus === 'interrupted') return;
            
            if (latinText) {
                const secondStatus = await webSpeechSpeak(latinText, localLangCode);
                if (isStopped || secondStatus === 'interrupted') return;
            }
        } catch (e) {
            console.warn("Web Speech API fallback failed:", e);
        } finally {
            if (!isStopped && controls.onended) controls.onended();
        }
      };
      
      speakSequence();
      
      return { sourceNode: null, controls, stop: stopAllPlayback };
    };
    return { play: playFn };
  }
};

// Added speakText as a wrapper for generateSpeech
export const speakText = async (text: string, voice: string = "Kore", languageHint: string = "Indonesian", isArabic: boolean = false, latinText?: string, isIqroContent: boolean = false): Promise<AudioPlayback> => {
  return generateSpeech(text, languageHint, voice, isArabic, latinText, isIqroContent);
};

const buildTranslationChunks = (
  texts: Record<string, string>,
  maxKeysPerChunk = 40,
  maxCharsPerChunk = 7500
): Record<string, string>[] => {
  const entries = Object.entries(texts);
  const chunks: Record<string, string>[] = [];
  let currentChunk: Record<string, string> = {};
  let currentCount = 0;
  let currentChars = 0;

  for (const [key, value] of entries) {
    const entryChars = key.length + value.length + 10;
    if (
      currentCount > 0 &&
      (currentCount >= maxKeysPerChunk || currentChars + entryChars > maxCharsPerChunk)
    ) {
      chunks.push(currentChunk);
      currentChunk = {};
      currentCount = 0;
      currentChars = 0;
    }
    currentChunk[key] = value;
    currentCount += 1;
    currentChars += entryChars;
  }

  if (currentCount > 0) {
    chunks.push(currentChunk);
  }
  return chunks;
};

const translateChunk = async (
  chunk: Record<string, string>,
  targetLanguage: string
): Promise<Record<string, string>> => {
  const response = await fetch('/api/gemini/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts: chunk, targetLanguage }),
  });

  const data = await parseJsonResponse<{ translations?: Record<string, string> }>(response, 'Translation API');
  if (!data?.translations || typeof data.translations !== 'object') {
    throw new Error('No response translations from translation API');
  }
  return data.translations;
};

const translateChunkWithRecovery = async (
  chunk: Record<string, string>,
  targetLanguage: string
): Promise<Record<string, string>> => {
  try {
    return await translateChunk(chunk, targetLanguage);
  } catch (firstErr) {
    await new Promise((r) => setTimeout(r, 250));
    try {
      return await translateChunk(chunk, targetLanguage);
    } catch {
      const entries = Object.entries(chunk);
      if (entries.length <= 1) {
        throw firstErr;
      }
      const mid = Math.ceil(entries.length / 2);
      const leftChunk = Object.fromEntries(entries.slice(0, mid));
      const rightChunk = Object.fromEntries(entries.slice(mid));
      const [leftResult, rightResult] = await Promise.all([
        translateChunkWithRecovery(leftChunk, targetLanguage),
        translateChunkWithRecovery(rightChunk, targetLanguage),
      ]);
      return { ...leftResult, ...rightResult };
    }
  }
};

export const translateTexts = async (
  texts: Record<string, string>,
  targetLanguage: string
): Promise<Record<string, string>> => {
  try {
    if (Object.keys(texts).length === 0) return {};
    const chunks = buildTranslationChunks(texts, 40, 7500);
    const merged: Record<string, string> = {};
    const concurrency = 2;
    let successCount = 0;
    let lastError: unknown = null;

    for (let i = 0; i < chunks.length; i += concurrency) {
      const batch = chunks.slice(i, i + concurrency);
      const results = await Promise.allSettled(
        batch.map((chunk) => translateChunkWithRecovery(chunk, targetLanguage))
      );

      for (const result of results) {
        if (result.status === 'fulfilled') {
          Object.assign(merged, result.value);
          successCount += 1;
        } else {
          lastError = result.reason;
        }
      }
    }

    if (successCount === 0) {
      throw lastError instanceof Error ? lastError : new Error('Translation failed for all batches.');
    }

    return merged;
  } catch (error) {
    console.error(`Error translating to ${targetLanguage}:`, error);
    throw error;
  }
};

export const transcribeAudio = async (
  audioBase64: string,
  mimeType: string,
  languageHint?: string
): Promise<string> => {
  const response = await fetch('/api/gemini/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audioBase64, mimeType, languageHint }),
  });

  const data = await parseJsonResponse<{ transcription?: string }>(response, 'Transcription API');
  return data.transcription ?? '';
};
