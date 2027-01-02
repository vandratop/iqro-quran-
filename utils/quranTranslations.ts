import { isTranslationApiAvailable, translateTexts } from '../services/geminiService';
import { translateIqroTip } from './iqroTipTranslator';

/**
 * Maps each supported UI language code to its corresponding AlQuran Cloud
 * meaning-translation edition identifier (verified against api.alquran.cloud).
 * Note: Arabic Quran text ('quran-uthmani') and Latin transliteration ('en.transliteration')
 * are ALWAYS kept intact and NEVER altered by language selection.
 */
const ALQURAN_EDITION_BY_LANG: Record<string, string> = {
  id: 'id.indonesian',
  en: 'en.sahih',
  ar: 'ar.muyassar',
  ru: 'ru.kuliev',
  de: 'de.aburida',
  fr: 'fr.hamidullah',
  es: 'es.cortes',
  nl: 'nl.keyzer',
  tr: 'tr.diyanet',
  it: 'it.piccardo',
  sv: 'sv.bernstrom',
  pl: 'pl.bielawskiego',
  pt: 'pt.elhayek',
  zh: 'zh.majian',
  ja: 'ja.japanese',
  ko: 'ko.korean',
  hi: 'hi.hindi',
  bn: 'bn.bengali',
  'bn-BD': 'bn.bengali',
  'bn-IN': 'bn.bengali',
  ms: 'ms.basmeih',
  ur: 'ur.jalandhry',
  th: 'th.thai',
  fa: 'fa.ayati',
  ku: 'ku.asan',
  uz: 'uz.sodik',
  // Filipino & Vietnamese lack native editions on AlQuran Cloud; start from English Sahih
  // and optionally translate meaning text via translateQuranMeaning().
  fil: 'en.sahih',
  vi: 'en.sahih',
};

const LANGUAGE_DISPLAY_NAMES: Record<string, string> = {
  en: 'English',
  id: 'Indonesian',
  ar: 'Arabic',
  ru: 'Russian',
  de: 'German',
  fr: 'French',
  es: 'Spanish',
  nl: 'Dutch',
  tr: 'Turkish',
  it: 'Italian',
  sv: 'Swedish',
  pl: 'Polish',
  pt: 'Portuguese',
  zh: 'Chinese',
  ja: 'Japanese',
  ko: 'Korean',
  hi: 'Hindi',
  bn: 'Bengali (বাংলা)',
  'bn-BD': 'Bengali — Bangladesh (বাংলা)',
  'bn-IN': 'Bengali — India (বাংলা)',
  ms: 'Malay',
  fil: 'Filipino',
  ur: 'Urdu',
  th: 'Thai',
  vi: 'Vietnamese',
  fa: 'Persian',
  ku: 'Kurdish',
  uz: 'Uzbek',
};

const RTL_LANG_CODES = new Set(['ar', 'ur', 'fa', 'ku']);

function normalizeBaseLanguageCode(langCode: string): string {
  return (langCode || '').trim().toLowerCase().split(/[-_]/)[0];
}

export function isRtlLanguage(langCode: string): boolean {
  return RTL_LANG_CODES.has(normalizeBaseLanguageCode(langCode));
}

export function getQuranEditionForLanguage(langCode: string): string {
  if (!langCode) return 'en.sahih';
  return (
    ALQURAN_EDITION_BY_LANG[langCode] ||
    ALQURAN_EDITION_BY_LANG[normalizeBaseLanguageCode(langCode)] ||
    'en.sahih'
  );
}

export function getTafsirEditionForLanguage(langCode: string): string {
  if (normalizeBaseLanguageCode(langCode) === 'ar') return 'ar.jalalayn';
  return 'id.jalalayn';
}

export function needsDynamicMeaningTranslation(langCode: string): boolean {
  const base = normalizeBaseLanguageCode(langCode);
  return base === 'fil' || base === 'vi';
}

export function getLanguageDisplayName(langCode: string): string {
  return (
    LANGUAGE_DISPLAY_NAMES[langCode] ||
    LANGUAGE_DISPLAY_NAMES[normalizeBaseLanguageCode(langCode)] ||
    'English'
  );
}

const dynamicMeaningCache = new Map<string, string>();

/**
 * Translates ONLY a Quran meaning/tafsir text string into target language using
 * an in-memory + session cache, preserving Arabic script and Latin tokens verbatim.
 */
export async function translateQuranMeaning(
  cacheKey: string,
  text: string,
  langCode: string
): Promise<string> {
  if (!text) return text;
  const fullKey = `${langCode}:${cacheKey}`;
  const existing = dynamicMeaningCache.get(fullKey);
  if (existing) return existing;

  const isIqroTip = cacheKey.startsWith('iqro_tip_');
  if (isIqroTip) {
    const localized = translateIqroTip(text, langCode);
    dynamicMeaningCache.set(fullKey, localized);
    return localized;
  }

  if (!isTranslationApiAvailable()) {
    return text;
  }

  try {
    const result = await translateTexts({ text }, getLanguageDisplayName(langCode));
    const translated = result?.text || text;
    dynamicMeaningCache.set(fullKey, translated);
    return translated;
  } catch {
    return text;
  }
}
