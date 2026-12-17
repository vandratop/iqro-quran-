export type NativeTtsEngineId = 'android' | 'ios' | 'windows' | 'huawei' | 'browser';

export interface NativeTtsEngineInfo {
  id: NativeTtsEngineId;
  label: string;
}

export const NATIVE_TTS_ENGINES: NativeTtsEngineInfo[] = [
  { id: 'android', label: 'Android TTS (Built-in)' },
  { id: 'ios', label: 'iOS Speech (Built-in)' },
  { id: 'windows', label: 'Windows (Built-in)' },
  { id: 'huawei', label: 'Huawei OS (Built-in)' },
];

export const AUTO_SPEECH_STORAGE_KEY = 'iqro_auto_speech_enabled_v1';
const EXPLICIT_LANG_FLAG = 'iqro_lang_explicit_v2';
const DEVICE_LOCALE_CACHE_KEY = 'iqro_device_speech_locale_v1';

const LANG_CODE_TO_BCP47: Record<string, string> = {
  id: 'id-ID',
  en: 'en-US',
  ar: 'ar-SA',
  ru: 'ru-RU',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  nl: 'nl-NL',
  tr: 'tr-TR',
  it: 'it-IT',
  sv: 'sv-SE',
  pl: 'pl-PL',
  pt: 'pt-BR',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  hi: 'hi-IN',
  ms: 'ms-MY',
  fil: 'fil-PH',
  ur: 'ur-PK',
  th: 'th-TH',
  vi: 'vi-VN',
  fa: 'fa-IR',
  ku: 'ku-TR',
  uz: 'uz-UZ',
};

const LANGUAGE_NAME_TO_BCP47: Record<string, string> = {
  indonesian: 'id-ID',
  indonesia: 'id-ID',
  english: 'en-US',
  arabic: 'ar-SA',
  russian: 'ru-RU',
  german: 'de-DE',
  french: 'fr-FR',
  spanish: 'es-ES',
  dutch: 'nl-NL',
  nederlands: 'nl-NL',
  turkish: 'tr-TR',
  italian: 'it-IT',
  swedish: 'sv-SE',
  polish: 'pl-PL',
  portuguese: 'pt-BR',
  chinese: 'zh-CN',
  japanese: 'ja-JP',
  korean: 'ko-KR',
  hindi: 'hi-IN',
  malay: 'ms-MY',
  filipino: 'fil-PH',
  tagalog: 'fil-PH',
  urdu: 'ur-PK',
  thai: 'th-TH',
  vietnamese: 'vi-VN',
  persian: 'fa-IR',
  farsi: 'fa-IR',
  kurdish: 'ku-TR',
  uzbek: 'uz-UZ',
};

const ARABIC_LOCALE_PRIORITY = [
  'ar-sa',
  'ar-eg',
  'ar-ae',
  'ar-jo',
  'ar-kw',
  'ar-qa',
  'ar-bh',
  'ar-om',
  'ar-lb',
  'ar',
];

const PREFERRED_ARABIC_VOICE_HINTS = [
  'maged',
  'tarik',
  'laila',
  'mariam',
  'hoda',
  'naayf',
  'zeina',
  'salma',
  'shakir',
  'zariyah',
  'hamed',
  'google',
  'huawei',
  'samsung',
  'microsoft',
  'arabic',
  'saudi',
  'العربية',
];

let activeUtteranceRef: SpeechSynthesisUtterance | null = null;
let cachedDeviceLocale: string | null = null;
let deviceLocalePromise: Promise<string> | null = null;
let activePlaybackToken = 0;

export function isWebSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export type TtsOsId = 'android' | 'ios' | 'windows' | 'macos' | 'linux' | 'other';
export type TtsBrowserId = 'chrome' | 'firefox' | 'safari' | 'edge' | 'opera' | 'samsung' | 'other';

export interface TtsRecommendationInfo {
  os: TtsOsId;
  osLabel: string;
  browser: TtsBrowserId;
  browserLabel: string;
  primaryUrl: string;
  primaryProviderType: 'os' | 'browser';
  osUrl: string;
  browserUrl: string;
}

export const TTS_UNAVAILABLE_EVENT = 'iqro-tts-unavailable';

export interface TtsUnavailableDetail {
  reason: 'unsupported' | 'no-voices' | 'engine-error';
  lang: string;
  isArabic: boolean;
}

export function detectOsAndBrowserTtsInfo(): TtsRecommendationInfo {
  if (typeof navigator === 'undefined') {
    return {
      os: 'android',
      osLabel: 'Android',
      browser: 'chrome',
      browserLabel: 'Google Chrome',
      primaryUrl: 'https://play.google.com/store/apps/details?id=com.google.android.tts',
      primaryProviderType: 'os',
      osUrl: 'https://play.google.com/store/apps/details?id=com.google.android.tts',
      browserUrl: 'https://chromewebstore.google.com/search/text%20to%20speech',
    };
  }

  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouch = typeof navigator.maxTouchPoints === 'number' ? navigator.maxTouchPoints : 0;

  let os: TtsOsId = 'other';
  let osLabel = 'Device OS';
  let osUrl = 'https://play.google.com/store/apps/details?id=com.google.android.tts';

  if (/Android/i.test(ua)) {
    os = 'android';
    osLabel = 'Android';
    osUrl = 'https://play.google.com/store/apps/details?id=com.google.android.tts';
  } else if (/iPhone|iPad|iPod/i.test(ua) || (/MacIntel/i.test(platform) && maxTouch > 1)) {
    os = 'ios';
    osLabel = 'iOS / iPadOS';
    osUrl = 'https://support.apple.com/guide/iphone/hear-iphone-speak-the-screen-iph96b214f0/ios';
  } else if (/Windows|Win32|Win64/i.test(ua)) {
    os = 'windows';
    osLabel = 'Windows';
    osUrl = 'https://support.microsoft.com/windows/download-language-packs-for-windows-24d4e709-2b90-4a84-a9e8-2a1e2eb45225';
  } else if (/Macintosh|Mac OS X/i.test(ua)) {
    os = 'macos';
    osLabel = 'macOS';
    osUrl = 'https://support.apple.com/guide/mac-help/change-the-voice-your-mac-uses-to-speak-text-mchlp2290/mac';
  } else if (/Linux/i.test(ua)) {
    os = 'linux';
    osLabel = 'Linux';
    osUrl = 'https://support.google.com/chrome/answer/95464';
  }

  let browser: TtsBrowserId = 'other';
  let browserLabel = 'Web Browser';
  let browserUrl = 'https://chromewebstore.google.com/search/text%20to%20speech';

  if (/SamsungBrowser/i.test(ua)) {
    browser = 'samsung';
    browserLabel = 'Samsung Internet';
    browserUrl = 'https://play.google.com/store/apps/details?id=com.google.android.tts';
  } else if (/EdgA|EdgiOS|Edg\//i.test(ua)) {
    browser = 'edge';
    browserLabel = 'Microsoft Edge';
    browserUrl = 'https://microsoftedge.microsoft.com/addons/search/text%20to%20speech';
  } else if (/OPR|Opera/i.test(ua)) {
    browser = 'opera';
    browserLabel = 'Opera';
    browserUrl = 'https://addons.opera.com/en/search/?query=text+to+speech';
  } else if (/Firefox|FxiOS/i.test(ua)) {
    browser = 'firefox';
    browserLabel = 'Mozilla Firefox';
    browserUrl =
      os === 'android'
        ? 'https://play.google.com/store/apps/details?id=com.google.android.tts'
        : 'https://addons.mozilla.org/firefox/search/?q=text+to+speech';
  } else if (/Chrome|CriOS/i.test(ua)) {
    browser = 'chrome';
    browserLabel = 'Google Chrome';
    browserUrl =
      os === 'android'
        ? 'https://play.google.com/store/apps/details?id=com.google.android.tts'
        : os === 'ios'
        ? osUrl
        : 'https://chromewebstore.google.com/search/text%20to%20speech';
  } else if (/Safari/i.test(ua)) {
    browser = 'safari';
    browserLabel = 'Apple Safari';
    browserUrl =
      os === 'ios'
        ? 'https://support.apple.com/guide/iphone/hear-iphone-speak-the-screen-iph96b214f0/ios'
        : 'https://support.apple.com/guide/mac-help/change-the-voice-your-mac-uses-to-speak-text-mchlp2290/mac';
  }

  const isMobileOs = os === 'android' || os === 'ios';
  const primaryProviderType: 'os' | 'browser' =
    isMobileOs || browser === 'safari' || browser === 'other' ? 'os' : 'browser';
  const primaryUrl = primaryProviderType === 'os' ? osUrl : browserUrl;

  return {
    os,
    osLabel,
    browser,
    browserLabel,
    primaryUrl,
    primaryProviderType,
    osUrl,
    browserUrl,
  };
}

export function emitTtsUnavailable(detail: TtsUnavailableDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<TtsUnavailableDetail>(TTS_UNAVAILABLE_EVENT, { detail }));
}

export function detectNativeTtsEngine(): NativeTtsEngineInfo {
  if (typeof navigator === 'undefined') {
    return NATIVE_TTS_ENGINES[0];
  }
  const ua = navigator.userAgent || '';
  if (/Huawei|HarmonyOS|HMSCore|HUAWEI|HONOR/i.test(ua)) {
    return NATIVE_TTS_ENGINES[3];
  }
  if (/iPhone|iPad|iPod|Macintosh.*Mobile/i.test(ua)) {
    return NATIVE_TTS_ENGINES[1];
  }
  if (/Android/i.test(ua)) {
    return NATIVE_TTS_ENGINES[0];
  }
  if (/Windows|Win32|Win64/i.test(ua)) {
    return NATIVE_TTS_ENGINES[2];
  }
  return { id: 'browser', label: 'Web Speech API (Built-in)' };
}

export function isAutoSpeechEnabled(): boolean {
  try {
    const val = localStorage.getItem(AUTO_SPEECH_STORAGE_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setAutoSpeechEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(AUTO_SPEECH_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

export function isExplicitLanguageSelected(): boolean {
  try {
    return localStorage.getItem(EXPLICIT_LANG_FLAG) === 'true';
  } catch {
    return false;
  }
}

export function mapLanguageToBcp47(langOrCode?: string): string {
  if (!langOrCode) return 'en-US';
  const normalized = langOrCode.trim().toLowerCase();
  if (!normalized) return 'en-US';

  if (/^[a-z]{2,3}-[a-z0-9]{2,4}$/i.test(normalized)) {
    const [lang, region] = normalized.split('-');
    return `${lang.toLowerCase()}-${region.toUpperCase()}`;
  }

  if (LANG_CODE_TO_BCP47[normalized]) {
    return LANG_CODE_TO_BCP47[normalized];
  }

  const base = normalized.split(/[-_]/)[0];
  if (LANG_CODE_TO_BCP47[base]) {
    return LANG_CODE_TO_BCP47[base];
  }

  for (const [name, bcp47] of Object.entries(LANGUAGE_NAME_TO_BCP47)) {
    if (normalized.includes(name)) {
      return bcp47;
    }
  }

  return normalized;
}

export function getNavigatorFallbackLocale(): string {
  if (typeof navigator === 'undefined') return 'en-US';
  const navLang =
    (Array.isArray(navigator.languages) && navigator.languages[0]) ||
    navigator.language ||
    Intl.DateTimeFormat().resolvedOptions().locale ||
    'en-US';
  return mapLanguageToBcp47(navLang);
}

export async function resolveDeviceSpeechLocale(): Promise<string> {
  if (cachedDeviceLocale) return cachedDeviceLocale;

  try {
    const sessionCached = sessionStorage.getItem(DEVICE_LOCALE_CACHE_KEY);
    if (sessionCached) {
      cachedDeviceLocale = sessionCached;
      return sessionCached;
    }
  } catch {
    // Ignore sessionStorage read error
  }

  if (deviceLocalePromise) return deviceLocalePromise;

  deviceLocalePromise = (async () => {
    const navFallback = getNavigatorFallbackLocale();
    try {
      const response = await fetch('/api/device-locale', {
        method: 'GET',
        signal: AbortSignal.timeout(2000),
      });
      if (response.ok) {
        const data = (await response.json().catch(() => null)) as {
          countryCode?: string | null;
          locale?: string;
        } | null;
        if (data?.countryCode && data?.locale) {
          const resolved = mapLanguageToBcp47(data.locale);
          cachedDeviceLocale = resolved;
          try {
            sessionStorage.setItem(DEVICE_LOCALE_CACHE_KEY, resolved);
          } catch {
            // Ignore cache write errors
          }
          return resolved;
        }
      }
    } catch {
      // Fallback to browser navigator locale
    }

    cachedDeviceLocale = navFallback;
    return navFallback;
  })();

  return deviceLocalePromise;
}

export async function resolveAccentLocale(options?: {
  selectedLangCode?: string;
  editionLanguage?: string;
  hasExplicitTarget?: boolean;
}): Promise<string> {
  const { selectedLangCode, editionLanguage, hasExplicitTarget } = options || {};
  const explicit = hasExplicitTarget ?? isExplicitLanguageSelected();

  if (explicit) {
    if (editionLanguage) {
      return mapLanguageToBcp47(editionLanguage);
    }
    if (selectedLangCode) {
      return mapLanguageToBcp47(selectedLangCode);
    }
  }

  return resolveDeviceSpeechLocale();
}

export function getVoicesAsync(timeoutMs: number = 900): Promise<SpeechSynthesisVoice[]> {
  if (!isWebSpeechSupported()) return Promise.resolve([]);

  const immediate = window.speechSynthesis.getVoices();
  if (immediate.length > 0) return Promise.resolve(immediate);

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      resolve(window.speechSynthesis.getVoices());
    };

    const handleVoicesChanged = () => {
      const loaded = window.speechSynthesis.getVoices();
      if (loaded.length > 0) {
        finish();
      }
    };

    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
    window.setTimeout(finish, timeoutMs);
  });
}

function scoreArabicVoice(voice: SpeechSynthesisVoice): number {
  const lang = (voice.lang || '').toLowerCase();
  const name = (voice.name || '').toLowerCase();
  if (!lang.startsWith('ar') && !name.includes('arabic') && !name.includes('العربية')) {
    return -1;
  }

  let score = 0;
  const regionIndex = ARABIC_LOCALE_PRIORITY.findIndex((prefix) => lang === prefix || lang.startsWith(prefix));
  if (regionIndex !== -1) {
    score += (ARABIC_LOCALE_PRIORITY.length - regionIndex) * 20;
  } else if (lang.startsWith('ar')) {
    score += 10;
  }

  for (let i = 0; i < PREFERRED_ARABIC_VOICE_HINTS.length; i++) {
    if (name.includes(PREFERRED_ARABIC_VOICE_HINTS[i])) {
      score += 15;
    }
  }

  if (voice.localService) {
    score += 8;
  }

  return score;
}

export function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  targetLocale: string,
  isArabic: boolean = false
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  if (isArabic || targetLocale.toLowerCase().startsWith('ar')) {
    let bestVoice: SpeechSynthesisVoice | null = null;
    let bestScore = -1;
    for (const voice of voices) {
      const score = scoreArabicVoice(voice);
      if (score > bestScore) {
        bestScore = score;
        bestVoice = voice;
      }
    }
    if (bestVoice) return bestVoice;
  }

  const normalizedTarget = targetLocale.toLowerCase();
  const baseLang = normalizedTarget.split('-')[0];

  const exactLocal = voices.find((v) => v.lang.toLowerCase() === normalizedTarget && v.localService);
  if (exactLocal) return exactLocal;

  const exactAny = voices.find((v) => v.lang.toLowerCase() === normalizedTarget);
  if (exactAny) return exactAny;

  const prefixLocal = voices.find(
    (v) => v.lang.toLowerCase().startsWith(baseLang) && v.localService
  );
  if (prefixLocal) return prefixLocal;

  const prefixAny = voices.find((v) => v.lang.toLowerCase().startsWith(baseLang));
  if (prefixAny) return prefixAny;

  return null;
}

function cleanArabicForSpeech(text: string): string {
  return text
    .replace(/\(\s*[\u0660-\u06690-9]+\s*\)/g, ' ')
    .replace(/[\u061E\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06ED]/g, '')
    .replace(/[—|←⬅️]/g, '، ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitTextForSpeech(text: string, maxLen: number = 175): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.split(/(?<=[.!?؟،,;:])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if (sentence.length > maxLen) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      const words = sentence.split(/\s+/);
      let wordChunk = '';
      for (const word of words) {
        if ((wordChunk + ' ' + word).trim().length > maxLen) {
          if (wordChunk) chunks.push(wordChunk.trim());
          wordChunk = word;
        } else {
          wordChunk = (wordChunk + ' ' + word).trim();
        }
      }
      if (wordChunk) chunks.push(wordChunk.trim());
      continue;
    }

    if ((current + ' ' + sentence).trim().length > maxLen) {
      if (current) chunks.push(current.trim());
      current = sentence;
    } else {
      current = (current + ' ' + sentence).trim();
    }
  }

  if (current) chunks.push(current.trim());
  return chunks;
}

export function stopWebSpeech(): void {
  activePlaybackToken += 1;
  activeUtteranceRef = null;
  if (isWebSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
}

export interface SpeakWebSpeechOptions {
  text: string;
  lang?: string;
  isArabic?: boolean;
  rate?: number;
  pitch?: number;
  volume?: number;
  suppressUnavailablePopup?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onBlocked?: () => void;
}

export type SpeakStatus = 'completed' | 'interrupted' | 'blocked' | 'unsupported' | 'unavailable';

export async function speakWithWebSpeech(options: SpeakWebSpeechOptions): Promise<SpeakStatus> {
  const {
    text,
    lang = options.isArabic ? 'ar-SA' : 'en-US',
    isArabic = false,
    rate = isArabic ? 0.88 : 0.95,
    pitch = 1,
    volume = 1,
    suppressUnavailablePopup = false,
    onStart,
    onEnd,
    onBlocked,
  } = options;

  if (!isWebSpeechSupported()) {
    if (!suppressUnavailablePopup) {
      emitTtsUnavailable({ reason: 'unsupported', lang, isArabic });
    }
    onEnd?.();
    return 'unsupported';
  }

  const effectiveText = isArabic ? cleanArabicForSpeech(text) : text;
  if (isArabic && !/[\u0600-\u06FF]/.test(effectiveText)) {
    onEnd?.();
    return 'completed';
  }

  const chunks = splitTextForSpeech(effectiveText);
  if (chunks.length === 0) {
    onEnd?.();
    return 'completed';
  }

  const myToken = ++activePlaybackToken;

  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancel errors
  }

  const voices = await getVoicesAsync();
  if (myToken !== activePlaybackToken) {
    return 'interrupted';
  }

  const targetLocale = isArabic ? 'ar-SA' : mapLanguageToBcp47(lang);
  const selectedVoice = pickBestVoice(voices, targetLocale, isArabic);
  const utteranceLang = isArabic
    ? selectedVoice?.lang || 'ar-SA'
    : selectedVoice?.lang || targetLocale;

  try {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  } catch {
    // Ignore resume errors
  }

  let hasStarted = false;

  for (let i = 0; i < chunks.length; i++) {
    if (myToken !== activePlaybackToken) {
      return 'interrupted';
    }

    const chunk = chunks[i];
    const chunkResult = await new Promise<'ok' | 'interrupted' | 'blocked' | 'unavailable' | 'error'>((resolve) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      activeUtteranceRef = utterance;
      utterance.lang = utteranceLang;
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = volume;

      let settled = false;
      const done = (result: 'ok' | 'interrupted' | 'blocked' | 'unavailable' | 'error') => {
        if (settled) return;
        settled = true;
        if (activeUtteranceRef === utterance) {
          activeUtteranceRef = null;
        }
        resolve(result);
      };

      const startWatchdog = window.setTimeout(() => {
        if (!hasStarted && !window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
          done(voices.length === 0 ? 'unavailable' : 'blocked');
        }
      }, 900);

      const silentEngineWatchdog = window.setTimeout(() => {
        if (!hasStarted && voices.length === 0) {
          try {
            window.speechSynthesis.cancel();
          } catch {
            // Ignore cancel errors
          }
          done('unavailable');
        }
      }, 1500);

      utterance.onstart = () => {
        window.clearTimeout(startWatchdog);
        window.clearTimeout(silentEngineWatchdog);
        if (!hasStarted) {
          hasStarted = true;
          onStart?.();
        }
      };

      utterance.onend = () => {
        window.clearTimeout(startWatchdog);
        window.clearTimeout(silentEngineWatchdog);
        done('ok');
      };

      utterance.onerror = (event) => {
        window.clearTimeout(startWatchdog);
        window.clearTimeout(silentEngineWatchdog);
        const errCode = event.error;
        if (errCode === 'interrupted' || errCode === 'canceled') {
          done('interrupted');
          return;
        }
        if (
          errCode === 'synthesis-unavailable' ||
          errCode === 'voice-unavailable' ||
          errCode === 'language-unavailable' ||
          errCode === 'audio-hardware'
        ) {
          done('unavailable');
          return;
        }
        if (errCode === 'not-allowed' || errCode === 'audio-busy') {
          done(voices.length === 0 ? 'unavailable' : 'blocked');
          return;
        }
        done(voices.length === 0 || !selectedVoice ? 'unavailable' : 'error');
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        window.clearTimeout(startWatchdog);
        window.clearTimeout(silentEngineWatchdog);
        done(voices.length === 0 ? 'unavailable' : 'blocked');
      }
    });

    if (chunkResult === 'interrupted' || myToken !== activePlaybackToken) {
      return 'interrupted';
    }
    if (chunkResult === 'unavailable') {
      if (!suppressUnavailablePopup) {
        emitTtsUnavailable({
          reason: voices.length === 0 ? 'no-voices' : 'engine-error',
          lang: targetLocale,
          isArabic,
        });
      }
      onEnd?.();
      return 'unavailable';
    }
    if (chunkResult === 'blocked') {
      onBlocked?.();
      onEnd?.();
      return 'blocked';
    }
    if (chunkResult === 'error') {
      if (!suppressUnavailablePopup && (voices.length === 0 || !selectedVoice)) {
        emitTtsUnavailable({
          reason: voices.length === 0 ? 'no-voices' : 'engine-error',
          lang: targetLocale,
          isArabic,
        });
      }
      onEnd?.();
      return 'blocked';
    }
  }

  onEnd?.();
  return 'completed';
}

export interface AutoSpeakOptions {
  text: string;
  lang?: string;
  isArabic?: boolean;
  rate?: number;
  forceEvenIfDisabled?: boolean;
  suppressUnavailablePopupOnMount?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onBlockedWaitingGesture?: () => void;
}

/**
 * Attempts automatic Web Speech playback immediately on mount/view change.
 * If browser autoplay policy blocks speech without a user gesture, it attaches
 * a one-time passive interaction listener so the speech starts cleanly on first tap/key.
 */
export function startAutoSpeak(options: AutoSpeakOptions): () => void {
  const {
    forceEvenIfDisabled = false,
    suppressUnavailablePopupOnMount = true,
    onBlockedWaitingGesture,
    ...speakOptions
  } = options;

  if (!forceEvenIfDisabled && !isAutoSpeechEnabled()) {
    return () => {};
  }

  let disposed = false;
  let gestureListenerAttached = false;

  const removeGestureListeners = () => {
    if (!gestureListenerAttached || typeof window === 'undefined') return;
    gestureListenerAttached = false;
    window.removeEventListener('pointerdown', handleFirstGesture);
    window.removeEventListener('keydown', handleFirstGesture);
    window.removeEventListener('touchstart', handleFirstGesture);
  };

  const handleFirstGesture = () => {
    removeGestureListeners();
    if (disposed) return;
    void speakWithWebSpeech({ ...speakOptions, suppressUnavailablePopup: false });
  };

  const attachGestureListeners = () => {
    if (disposed || gestureListenerAttached || typeof window === 'undefined') return;
    gestureListenerAttached = true;
    onBlockedWaitingGesture?.();
    window.addEventListener('pointerdown', handleFirstGesture, { once: true, passive: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true, passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { once: true, passive: true });
  };

  void speakWithWebSpeech({
    ...speakOptions,
    suppressUnavailablePopup: suppressUnavailablePopupOnMount,
    onBlocked: () => {
      attachGestureListeners();
    },
  });

  return () => {
    disposed = true;
    removeGestureListeners();
    stopWebSpeech();
  };
}
