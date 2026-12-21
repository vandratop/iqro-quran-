import {
  resolveAccentLocale,
  speakWithWebSpeech,
  stopWebSpeech,
} from '../utils/webSpeech';
import { buildGeminiRequestHeaders } from '../utils/geminiAuthHeaders';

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
    let errMsg = context;
    let errCode: string | undefined;
    let quotaExceeded = response.status === 429;
    let requiresGoogleLogin = false;

    if (trimmed && !trimmed.startsWith('<')) {
      try {
        const errData = JSON.parse(trimmed);
        errCode = typeof errData?.code === 'string' ? errData.code : undefined;
        quotaExceeded =
          quotaExceeded ||
          Boolean(errData?.quotaExceeded) ||
          errCode === 'QUOTA_LIMITED' ||
          errCode === 'RESOURCE_EXHAUSTED';
        requiresGoogleLogin = Boolean(errData?.requiresGoogleLogin);
        const rawErr = errData?.error?.message || errData?.error || errData?.message;
        if (typeof rawErr === 'string' && rawErr.trim()) {
          if (rawErr.trim().startsWith('{')) {
            try {
              const nested = JSON.parse(rawErr.trim());
              errMsg = nested?.error?.message || nested?.message || context;
            } catch {
              errMsg = context;
            }
          } else {
            errMsg = rawErr.trim();
          }
        }
      } catch {
        if (!quotaExceeded && !trimmed.startsWith('{')) {
          errMsg = trimmed.slice(0, 140);
        }
      }
    }

    if (quotaExceeded || /\b429\b|quota|resource_exhausted/i.test(errMsg)) {
      quotaExceeded = true;
      if (/\b429\b/.test(errMsg) || errMsg.startsWith('{')) {
        errMsg = 'AI usage quota limit reached.';
      }
    }

    const err = new Error(errMsg) as Error & {
      status?: number;
      code?: string;
      quotaExceeded?: boolean;
      requiresGoogleLogin?: boolean;
    };
    err.status = response.status;
    err.code = quotaExceeded ? 'QUOTA_LIMITED' : errCode;
    err.quotaExceeded = quotaExceeded;
    err.requiresGoogleLogin = requiresGoogleLogin;
    throw err;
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

const webSpeechSpeak = async (
  text: string,
  lang: string = 'id-ID',
  isArabic: boolean = false,
  rate?: number
): Promise<'completed' | 'interrupted'> => {
  const status = await speakWithWebSpeech({
    text,
    lang,
    isArabic,
    rate: rate ?? (isArabic ? 0.88 : 0.95),
  });
  return status === 'interrupted' ? 'interrupted' : 'completed';
};

// Native Web Speech API playback controller (supports Android TTS, iOS Speech, Windows, Huawei OS)
export const generateSpeech = async (
  text: string,
  languageHint: string = "Indonesian",
  _voice: string = "Kore",
  isArabic: boolean = false,
  latinText?: string,
  _isIqroContent: boolean = false,
  options?: {
    hasExplicitTarget?: boolean;
    selectedLangCode?: string;
    arabicRate?: number;
    latinRate?: number;
  }
): Promise<AudioPlayback> => {
  const controls = { onended: null as (() => void) | null, onpaused: null as (() => void) | null };
  const targetLocale = await resolveAccentLocale({
    selectedLangCode: options?.selectedLangCode,
    editionLanguage: languageHint,
    hasExplicitTarget: options?.hasExplicitTarget,
  });

  const primaryWebSpeechLang = isArabic ? 'ar-SA' : targetLocale;

  const playFn = (): AudioPlaybackControls => {
    let isStopped = false;
    const stopAllPlayback = () => {
      isStopped = true;
      stopWebSpeech();
      if (controls.onpaused) controls.onpaused();
    };

    const speakSequence = async () => {
      if (isStopped) return;
      try {
        const firstStatus = await webSpeechSpeak(
          text,
          primaryWebSpeechLang,
          isArabic,
          isArabic ? options?.arabicRate ?? 0.88 : options?.latinRate ?? 0.95
        );
        if (isStopped || firstStatus === 'interrupted') return;

        if (latinText) {
          const secondStatus = await webSpeechSpeak(
            latinText,
            targetLocale,
            false,
            options?.latinRate ?? 0.95
          );
          if (isStopped || secondStatus === 'interrupted') return;
        }
      } catch (e) {
        console.warn("Web Speech API playback failed:", e);
      } finally {
        if (!isStopped && controls.onended) controls.onended();
      }
    };

    void speakSequence();
    return { sourceNode: null, controls, stop: stopAllPlayback };
  };

  return { play: playFn };
};

export const speakText = async (
  text: string,
  voice: string = "Kore",
  languageHint: string = "Indonesian",
  isArabic: boolean = false,
  latinText?: string,
  isIqroContent: boolean = false,
  options?: {
    hasExplicitTarget?: boolean;
    selectedLangCode?: string;
    arabicRate?: number;
    latinRate?: number;
  }
): Promise<AudioPlayback> => {
  return generateSpeech(text, languageHint, voice, isArabic, latinText, isIqroContent, options);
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

let translationApiUnavailable = false;
let translationCooldownUntil = 0;
let lastTranslationCooldownWarnAt = 0;

const TRANSLATION_COOLDOWN_MS = 60 * 1000;

export const isTranslationApiAvailable = (): boolean =>
  !translationApiUnavailable && Date.now() >= translationCooldownUntil;

const isQuotaOrLoginError = (err: unknown): boolean => {
  const errObj = err as {
    status?: number;
    code?: string;
    quotaExceeded?: boolean;
    requiresGoogleLogin?: boolean;
    message?: string;
  } | null;
  if (!errObj) return false;
  return Boolean(
    errObj.status === 429 ||
      errObj.quotaExceeded ||
      errObj.requiresGoogleLogin ||
      errObj.code === 'QUOTA_LIMITED' ||
      errObj.code === 'RESOURCE_EXHAUSTED' ||
      (typeof errObj.message === 'string' &&
        /rate limit|quota|resource_exhausted|google \/ gmail login/i.test(errObj.message))
  );
};

const isNonRetryableHttpStatus = (err: unknown): boolean => {
  const status = (err as { status?: number } | null)?.status;
  return (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    status === 404 ||
    status === 429 ||
    isQuotaOrLoginError(err)
  );
};

const markTranslationCooldown = (err?: unknown) => {
  const errObj = err as { requiresGoogleLogin?: boolean } | null;
  translationCooldownUntil = Date.now() + TRANSLATION_COOLDOWN_MS;
  if (errObj?.requiresGoogleLogin) {
    // Still use cooldown so a guest who signs in with Google during the session can retry later
    return;
  }
};

const createUnavailableTranslationError = () => {
  const inCooldown = !translationApiUnavailable && Date.now() < translationCooldownUntil;
  const err = new Error(
    inCooldown
      ? 'Translation quota cooldown active; using local fallback strings.'
      : 'Translation API unavailable'
  ) as Error & { status?: number; quotaExceeded?: boolean; code?: string };
  err.status = inCooldown ? 429 : 403;
  err.quotaExceeded = inCooldown;
  err.code = inCooldown ? 'QUOTA_LIMITED' : undefined;
  return err;
};

const translateChunk = async (
  chunk: Record<string, string>,
  targetLanguage: string
): Promise<Record<string, string>> => {
  if (!isTranslationApiAvailable()) {
    throw createUnavailableTranslationError();
  }

  const { headers } = await buildGeminiRequestHeaders();
  const response = await fetch('/api/gemini/translate', {
    method: 'POST',
    headers,
    body: JSON.stringify({ texts: chunk, targetLanguage }),
  });

  if (response.status === 401 || response.status === 403) {
    translationApiUnavailable = true;
  } else if (response.status === 429) {
    markTranslationCooldown();
  }

  const data = await parseJsonResponse<{
    translations?: Record<string, string>;
    unavailable?: boolean;
    quotaExceeded?: boolean;
    requiresGoogleLogin?: boolean;
    message?: string;
  }>(response, 'Translation API');

  if (data?.unavailable) {
    if (data.quotaExceeded || data.requiresGoogleLogin) {
      markTranslationCooldown(data);
    } else {
      translationApiUnavailable = true;
    }
    const err = new Error(data.message || 'Translation API unavailable') as Error & {
      status?: number;
      quotaExceeded?: boolean;
      requiresGoogleLogin?: boolean;
      code?: string;
    };
    err.status = data.quotaExceeded || data.requiresGoogleLogin ? 429 : 403;
    err.quotaExceeded = Boolean(data.quotaExceeded);
    err.requiresGoogleLogin = Boolean(data.requiresGoogleLogin);
    err.code = data.quotaExceeded ? 'QUOTA_LIMITED' : undefined;
    throw err;
  }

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
    if (isNonRetryableHttpStatus(firstErr) || !isTranslationApiAvailable()) {
      if (isQuotaOrLoginError(firstErr)) {
        markTranslationCooldown(firstErr);
      }
      throw firstErr;
    }
    await new Promise((r) => setTimeout(r, 250));
    try {
      return await translateChunk(chunk, targetLanguage);
    } catch (retryErr) {
      if (isNonRetryableHttpStatus(retryErr) || !isTranslationApiAvailable()) {
        if (isQuotaOrLoginError(retryErr)) {
          markTranslationCooldown(retryErr);
        }
        throw retryErr;
      }
      const entries = Object.entries(chunk);
      if (entries.length <= 1) {
        throw firstErr;
      }
      const mid = Math.ceil(entries.length / 2);
      const leftChunk = Object.fromEntries(entries.slice(0, mid));
      const rightChunk = Object.fromEntries(entries.slice(mid));
      const leftResult = await translateChunkWithRecovery(leftChunk, targetLanguage);
      if (!isTranslationApiAvailable()) {
        return leftResult;
      }
      const rightResult = await translateChunkWithRecovery(rightChunk, targetLanguage);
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
    if (!isTranslationApiAvailable()) {
      throw createUnavailableTranslationError();
    }

    const chunks = buildTranslationChunks(texts, 60, 9000);
    const merged: Record<string, string> = {};
    let successCount = 0;
    let lastError: unknown = null;

    for (let i = 0; i < chunks.length; i++) {
      if (!isTranslationApiAvailable()) {
        break;
      }
      try {
        const result = await translateChunkWithRecovery(chunks[i], targetLanguage);
        Object.assign(merged, result);
        successCount += 1;
      } catch (err) {
        lastError = err;
        if (isNonRetryableHttpStatus(err) || !isTranslationApiAvailable()) {
          if (isQuotaOrLoginError(err)) {
            markTranslationCooldown(err);
          }
          break;
        }
      }
    }

    if (successCount === 0) {
      throw lastError instanceof Error
        ? lastError
        : createUnavailableTranslationError();
    }

    return merged;
  } catch (error) {
    const now = Date.now();
    if (now - lastTranslationCooldownWarnAt > 15_000) {
      lastTranslationCooldownWarnAt = now;
      if (isNonRetryableHttpStatus(error)) {
        console.warn(
          `Translation API unavailable or rate-limited for ${targetLanguage}; using local fallback strings.`
        );
      } else {
        console.warn(
          `Translation request to ${targetLanguage} failed; using fallback strings:`,
          error
        );
      }
    }
    throw error;
  }
};

let transcriptionApiUnavailable = false;

export interface TranscriptionResult {
  transcription: string;
  unavailable: boolean;
  quotaExceeded?: boolean;
  requiresGoogleLogin?: boolean;
  message?: string;
}

export const transcribeAudioWithStatus = async (
  audioBase64: string,
  mimeType: string,
  languageHint?: string,
  authMode: 'google' | 'guest' = 'guest'
): Promise<TranscriptionResult> => {
  if (transcriptionApiUnavailable) {
    return {
      transcription: '',
      unavailable: true,
      message: 'Cloud transcription unavailable; using local browser speech fallback.',
    };
  }

  try {
    const { headers, hasToken } = await buildGeminiRequestHeaders();
    const resolvedAuthMode: 'google' | 'guest' = hasToken && authMode === 'google' ? 'google' : 'guest';
    const response = await fetch('/api/gemini/transcribe', {
      method: 'POST',
      headers,
      body: JSON.stringify({ audioBase64, mimeType, languageHint, authMode: resolvedAuthMode }),
    });

    if (response.status === 401 || response.status === 403) {
      transcriptionApiUnavailable = true;
      return {
        transcription: '',
        unavailable: true,
        message: 'Cloud transcription unavailable; using local browser speech fallback.',
      };
    }

    const data = await parseJsonResponse<{
      transcription?: string | null;
      unavailable?: boolean;
      quotaExceeded?: boolean;
      requiresGoogleLogin?: boolean;
      message?: string;
    }>(response, 'Transcription API');

    if (data.unavailable) {
      if (!data.quotaExceeded) {
        transcriptionApiUnavailable = true;
      }
      return {
        transcription: '',
        unavailable: true,
        quotaExceeded: Boolean(data.quotaExceeded),
        requiresGoogleLogin: Boolean(data.requiresGoogleLogin),
        message: data.message,
      };
    }

    return {
      transcription: data.transcription ?? '',
      unavailable: false,
    };
  } catch (err: any) {
    const quotaExceeded = Boolean(err?.quotaExceeded || err?.status === 429);
    const requiresGoogleLogin = Boolean(err?.requiresGoogleLogin || (quotaExceeded && authMode !== 'google'));
    console.warn('Cloud transcription request failed; using local fallback:', err?.message || err);
    return {
      transcription: '',
      unavailable: true,
      quotaExceeded,
      requiresGoogleLogin,
      message: err?.message,
    };
  }
};

export const transcribeAudio = async (
  audioBase64: string,
  mimeType: string,
  languageHint?: string,
  authMode: 'google' | 'guest' = 'guest'
): Promise<string> => {
  const res = await transcribeAudioWithStatus(audioBase64, mimeType, languageHint, authMode);
  return res.transcription;
};
