import { QURANENC_AUDIO_KEY_BY_LANG } from '../data/mushafMeta';
import { playAudioWithFallback } from '../utils/mediaPlayback';
import {
  resolveAccentLocale,
  speakWithWebSpeech,
  stopWebSpeech,
} from '../utils/webSpeech';

/**
 * Default calm speech rate & pitch for Web Speech translation audio fallback
 * when QuranEnc static MP3 audio is unavailable or returns HTTP 404.
 */
export const SLOW_TRANSLATION_TTS_RATE = 0.78;
export const TRANSLATION_TTS_PITCH = 1.0;

/**
 * Verified QuranEnc static MP3 translation audio keys (13 primary languages + regional aliases).
 * Unsupported keys or HTTP 404 responses automatically fall back to Web Speech API (rate 0.78, pitch 1.0).
 */
export const QURANENC_AUDIO_TRANSLATION_KEYS: ReadonlySet<string> = new Set([
  'indonesian_complex',
  'english_rwwad',
  'french_montada',
  'spanish_montada_eu',
  'russian_kuliev',
  'turkish_shaban',
  'urdu_junagarhi',
  'hindi_omari',
  'bengali_zakaria',
  'persian_ih',
  'chinese_makin',
  'japanese_saeedsato',
  'german_bubenheim',
]);

let activeTranslationAudioEl: HTMLAudioElement | null = null;

/**
 * Builds the strict HTTPS 3-digit zero-padded QuranEnc translation MP3 URL.
 */
export function getTranslationAudioUrl(
  translationKey: string,
  sura: number,
  aya: number
): string {
  const safeKey = String(translationKey || '').trim().toLowerCase();
  const s = String(Math.max(1, Math.min(114, Math.floor(sura)))).padStart(3, '0');
  const a = String(Math.max(1, Math.floor(aya))).padStart(3, '0');
  return `https://d.quranenc.com/data/audio/${safeKey}/${s}${a}.mp3`;
}

/**
 * Resolves the QuranEnc translation audio key for a UI language code (e.g. 'id', 'bn-BD', 'en').
 * Returns null if the language is not in the supported QuranEnc audio key set.
 */
export function resolveTranslationAudioKey(
  languageCode?: string,
  translationKeyOverride?: string
): string | null {
  if (translationKeyOverride) {
    const cleanOverride = translationKeyOverride.trim().toLowerCase();
    return QURANENC_AUDIO_TRANSLATION_KEYS.has(cleanOverride) ? cleanOverride : null;
  }
  const baseLang = String(languageCode || 'en')
    .trim()
    .toLowerCase()
    .split(/[-_]/)[0];
  const candidate = QURANENC_AUDIO_KEY_BY_LANG[baseLang];
  if (!candidate) return null;
  return QURANENC_AUDIO_TRANSLATION_KEYS.has(candidate) ? candidate : null;
}

/**
 * Stops any active translation audio (both HTMLAudioElement and Web Speech API)
 * and rewinds playback position cleanly to 0.
 */
export function stopActiveTranslationAudio(): void {
  if (activeTranslationAudioEl) {
    try {
      activeTranslationAudioEl.pause();
      activeTranslationAudioEl.currentTime = 0;
    } catch {
      // Ignore media element reset errors
    }
    activeTranslationAudioEl = null;
  }
  stopWebSpeech();
}

export interface PlayTranslationAudioOptions {
  surahNumber?: number;
  ayahNumber?: number;
  translationText: string;
  languageCode?: string;
  translationKeyOverride?: string;
  isCancelled?: () => boolean;
  onAudioCreated?: (audio: HTMLAudioElement) => void;
  onStart?: () => void;
  onEnded?: () => void;
}

export type TranslationAudioMode = 'quranenc-mp3' | 'web-speech-fallback' | 'cancelled';

/**
 * Plays official Qur'an translation audio with resilient 2-tier fallback:
 * 1. Static HTTPS MP3 from QuranEnc.com (`https://d.quranenc.com/data/audio/{key}/{sss}{aaa}.mp3`)
 * 2. Web Speech API (`window.speechSynthesis`) at calm learner speed (`rate = 0.78`, `pitch = 1.0`)
 */
export async function playTranslationAudioWithFallback({
  surahNumber,
  ayahNumber,
  translationText,
  languageCode = 'id',
  translationKeyOverride,
  isCancelled,
  onAudioCreated,
  onStart,
  onEnded,
}: PlayTranslationAudioOptions): Promise<TranslationAudioMode> {
  stopActiveTranslationAudio();

  const canTryMp3 =
    typeof surahNumber === 'number' &&
    surahNumber >= 1 &&
    surahNumber <= 114 &&
    typeof ayahNumber === 'number' &&
    ayahNumber >= 1;

  const audioKey = canTryMp3
    ? resolveTranslationAudioKey(languageCode, translationKeyOverride)
    : null;

  if (canTryMp3 && audioKey) {
    const mp3Url = getTranslationAudioUrl(audioKey, surahNumber, ayahNumber);
    const playedMp3 = await playAudioWithFallback({
      urls: [mp3Url],
      isCancelled,
      onAudioCreated: (el) => {
        activeTranslationAudioEl = el;
        onAudioCreated?.(el);
      },
      onPlay: () => {
        if (!isCancelled?.()) onStart?.();
      },
      onEnded: () => {
        if (activeTranslationAudioEl) {
          try {
            activeTranslationAudioEl.currentTime = 0;
          } catch {
            // Ignore reset error
          }
          activeTranslationAudioEl = null;
        }
        if (!isCancelled?.()) onEnded?.();
      },
    });

    if (isCancelled?.()) return 'cancelled';
    if (playedMp3) return 'quranenc-mp3';
  }

  if (isCancelled?.()) return 'cancelled';

  const cleanText = String(translationText || '').trim();
  if (!cleanText) {
    onEnded?.();
    return 'cancelled';
  }

  const targetLocale = await resolveAccentLocale({
    selectedLangCode: languageCode,
    hasExplicitTarget: true,
  });
  if (isCancelled?.()) return 'cancelled';

  await speakWithWebSpeech({
    text: cleanText,
    lang: targetLocale,
    isArabic: targetLocale.startsWith('ar'),
    rate: SLOW_TRANSLATION_TTS_RATE,
    pitch: TRANSLATION_TTS_PITCH,
    suppressUnavailablePopup: true,
    onStart: () => {
      if (!isCancelled?.()) onStart?.();
    },
    onEnd: () => {
      if (!isCancelled?.()) onEnded?.();
    },
  });

  return isCancelled?.() ? 'cancelled' : 'web-speech-fallback';
}
