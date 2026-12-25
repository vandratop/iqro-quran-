export type TafsirSourceId = 'jalalayn' | 'saadi' | 'mokhtasar';

export interface TafsirLanguageOption {
  /** Upstream edition identifier (never exposed as a URL in the UI). */
  key: string;
  /** Short ISO-ish code for auto-matching the user's selected app language. */
  langCode: string;
  /** Friendly human label shown in the Tafsir language dropdown. */
  label: string;
  /** Script direction for rendering the tafsir text. */
  dir: 'ltr' | 'rtl';
  /** Upstream endpoint family verified live. */
  endpointType: 'tafsir' | 'translation';
}

export interface TafsirSourceMeta {
  id: TafsirSourceId;
  name: string;
  arabicName: string;
  subtitle: string;
  author: string;
  languageCountLabel: string;
  languages: TafsirLanguageOption[];
}

export const TAFSIR_SAADI_LANGUAGES: TafsirLanguageOption[] = [
  { key: 'arabic_saadi', langCode: 'ar', label: 'Arabic (العربية)', dir: 'rtl', endpointType: 'tafsir' },
  { key: 'urdu_saadi', langCode: 'ur', label: 'Urdu (اردو)', dir: 'rtl', endpointType: 'tafsir' },
  { key: 'turkish_saadi', langCode: 'tr', label: 'Turkish (Türkçe)', dir: 'ltr', endpointType: 'tafsir' },
  { key: 'persian_saadi', langCode: 'fa', label: 'Persian (فارسی)', dir: 'rtl', endpointType: 'translation' },
  { key: 'indonesian_saadi', langCode: 'id', label: 'Indonesian (Bahasa Indonesia)', dir: 'ltr', endpointType: 'tafsir' },
  { key: 'russian_saadi', langCode: 'ru', label: 'Russian (Русский)', dir: 'ltr', endpointType: 'tafsir' },
  { key: 'swahili_saadi', langCode: 'sw', label: 'Swahili (Kiswahili)', dir: 'ltr', endpointType: 'tafsir' },
  { key: 'chinese_saadi', langCode: 'zh', label: 'Chinese (中文)', dir: 'ltr', endpointType: 'tafsir' },
];

export const TAFSIR_MOKHTASAR_LANGUAGES: TafsirLanguageOption[] = [
  { key: 'arabic_mokhtasar', langCode: 'ar', label: 'Arabic (العربية)', dir: 'rtl', endpointType: 'translation' },
  { key: 'indonesian_mokhtasar', langCode: 'id', label: 'Indonesian (Bahasa Indonesia)', dir: 'ltr', endpointType: 'translation' },
  { key: 'persian_mokhtasar', langCode: 'fa', label: 'Persian (فارسی)', dir: 'rtl', endpointType: 'translation' },
  { key: 'turkish_mokhtasar', langCode: 'tr', label: 'Turkish (Türkçe)', dir: 'ltr', endpointType: 'translation' },
  { key: 'bosnian_mokhtasar', langCode: 'bs', label: 'Bosnian (Bosanski)', dir: 'ltr', endpointType: 'translation' },
  { key: 'bengali_mokhtasar', langCode: 'bn', label: 'Bengali (বাংলা)', dir: 'ltr', endpointType: 'translation' },
  { key: 'malayalam_mokhtasar', langCode: 'ml', label: 'Malayalam (മലയാളം)', dir: 'ltr', endpointType: 'translation' },
  { key: 'assamese_mokhtasar', langCode: 'as', label: 'Assamese (অসমীয়া)', dir: 'ltr', endpointType: 'translation' },
  { key: 'khmer_mokhtasar', langCode: 'km', label: 'Khmer (ភាសាខ្មែរ)', dir: 'ltr', endpointType: 'translation' },
  { key: 'spanish_mokhtasar', langCode: 'es', label: 'Spanish (Español)', dir: 'ltr', endpointType: 'translation' },
  { key: 'tagalog_mokhtasar', langCode: 'fil', label: 'Tagalog / Filipino', dir: 'ltr', endpointType: 'translation' },
  { key: 'vietnamese_mokhtasar', langCode: 'vi', label: 'Vietnamese (Tiếng Việt)', dir: 'ltr', endpointType: 'translation' },
  { key: 'italian_mokhtasar', langCode: 'it', label: 'Italian (Italiano)', dir: 'ltr', endpointType: 'translation' },
  { key: 'french_mokhtasar', langCode: 'fr', label: 'French (Français)', dir: 'ltr', endpointType: 'translation' },
  { key: 'chinese_mokhtasar', langCode: 'zh', label: 'Chinese (中文)', dir: 'ltr', endpointType: 'translation' },
  { key: 'japanese_mokhtasar', langCode: 'ja', label: 'Japanese (日本語)', dir: 'ltr', endpointType: 'translation' },
  { key: 'azeri_mokhtasar', langCode: 'az', label: 'Azerbaijani (Azərbaycan)', dir: 'ltr', endpointType: 'translation' },
  { key: 'fulani_mokhtasar', langCode: 'ff', label: 'Fulani / Fulah (Fulfulde)', dir: 'ltr', endpointType: 'translation' },
  { key: 'hindi_mokhtasar', langCode: 'hi', label: 'Hindi (हिन्दी)', dir: 'ltr', endpointType: 'translation' },
  { key: 'kurdish_mokhtasar', langCode: 'ku', label: 'Kurdish (Kurdî)', dir: 'rtl', endpointType: 'translation' },
  { key: 'kyrgyz_mokhtasar', langCode: 'ky', label: 'Kyrgyz (Кыргызча)', dir: 'ltr', endpointType: 'translation' },
  { key: 'pashto_mokhtasar', langCode: 'ps', label: 'Pashto (پښتو)', dir: 'rtl', endpointType: 'translation' },
  { key: 'sinhalese_mokhtasar', langCode: 'si', label: 'Sinhala (සිංහල)', dir: 'ltr', endpointType: 'translation' },
  { key: 'serbian_mokhtasar', langCode: 'sr', label: 'Serbian (Српски)', dir: 'ltr', endpointType: 'translation' },
  { key: 'tamil_mokhtasar', langCode: 'ta', label: 'Tamil (தமிழ்)', dir: 'ltr', endpointType: 'translation' },
  { key: 'telugu_mokhtasar', langCode: 'te', label: 'Telugu (తెలుగు)', dir: 'ltr', endpointType: 'translation' },
  { key: 'thai_mokhtasar', langCode: 'th', label: 'Thai (ไทย)', dir: 'ltr', endpointType: 'translation' },
  { key: 'uyghur_mokhtasar', langCode: 'ug', label: 'Uyghur (ئۇيغۇرچە)', dir: 'rtl', endpointType: 'translation' },
  { key: 'uzbek_mokhtasar', langCode: 'uz', label: 'Uzbek (Oʻzbekcha)', dir: 'ltr', endpointType: 'translation' },
];

export const TAFSIR_SOURCES: TafsirSourceMeta[] = [
  {
    id: 'jalalayn',
    name: 'Tafsir Al-Jalalayn',
    arabicName: 'تفسير الجلالين',
    subtitle: 'Classic concise Qur’anic exegesis integrated with automatic language translation.',
    author: 'Jalal al-Din al-Mahalli & Jalal al-Din al-Suyuti',
    languageCountLabel: '25 languages',
    languages: [],
  },
  {
    id: 'saadi',
    name: 'Tafsir Al-Saadi',
    arabicName: 'تفسير السعدي',
    subtitle: 'Taysir al-Karim al-Rahman fi Tafsir Kalam al-Mannan',
    author: 'Abdul-Rahman ibn Nasir al-Saadi',
    languageCountLabel: '8 languages',
    languages: TAFSIR_SAADI_LANGUAGES,
  },
  {
    id: 'mokhtasar',
    name: 'Tafsir Al-Mukhtasar',
    arabicName: 'المختصر في تفسير القرآن الكريم',
    subtitle: 'Interpreting the Noble Quran. A concise explanation of the meanings of the Noble Quran.',
    author: 'Tafsir Center for Quranic Studies',
    languageCountLabel: '29 languages',
    languages: TAFSIR_MOKHTASAR_LANGUAGES,
  },
];

export function getExactTafsirLanguageKey(
  sourceId: TafsirSourceId,
  appLanguageCode: string
): string | null {
  const source = TAFSIR_SOURCES.find((s) => s.id === sourceId);
  if (!source || source.languages.length === 0) return null;
  const code = (appLanguageCode || '').toLowerCase().split('-')[0];
  const exact = source.languages.find((l) => l.langCode === code);
  if (exact) return exact.key;
  if (code === 'ms') {
    const idOpt = source.languages.find((l) => l.langCode === 'id');
    if (idOpt) return idOpt.key;
  }
  return null;
}

export function getDefaultTafsirLanguageKey(
  sourceId: TafsirSourceId,
  appLanguageCode: string
): string {
  const source = TAFSIR_SOURCES.find((s) => s.id === sourceId);
  if (!source || source.languages.length === 0) return '';

  const exact = getExactTafsirLanguageKey(sourceId, appLanguageCode);
  if (exact) return exact;

  // Prefer Arabic fallback over Indonesian when a language isn't listed natively
  const arFallback = source.languages.find((l) => l.langCode === 'ar');
  return arFallback?.key || source.languages[0].key;
}
