import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { idStrings } from '../locales/id';
import { enStrings } from '../locales/en';
import { loadLocaleStrings } from '../locales';
import { translateTexts } from '../services/geminiService';
import { isRtlLanguage } from '../utils/quranTranslations';

export const languages = [
  { code: 'en', name: 'English' },
  { code: 'id', name: 'Indonesia' },
  { code: 'ar', name: 'Arabic (العربية)' },
  { code: 'ru', name: 'Russian (Русский)' },
  { code: 'de', name: 'German (Deutsch)' },
  { code: 'fr', name: 'French (Français)' },
  { code: 'es', name: 'Spanish (Español)' },
  { code: 'nl', name: 'Dutch (Nederlands)' },
  { code: 'tr', name: 'Turkish (Türkçe)' },
  { code: 'it', name: 'Italian (Italiano)' },
  { code: 'sv', name: 'Swedish (Svenska)' },
  { code: 'pl', name: 'Polish (Polski)' },
  { code: 'pt', name: 'Portuguese (Português)' },
  { code: 'zh', name: 'Chinese (中文)' },
  { code: 'ja', name: 'Japanese (日本語)' },
  { code: 'ko', name: 'Korean (한국어)' },
  { code: 'hi', name: 'Hindi (हिन्दी)' },
  { code: 'ms', name: 'Malay (Bahasa Melayu)' },
  { code: 'fil', name: 'Filipino' },
  { code: 'ur', name: 'Urdu (اردو)' },
  { code: 'th', name: 'Thai (ไทย)' },
  { code: 'vi', name: 'Vietnamese (Tiếng Việt)' },
  { code: 'fa', name: 'Persian (فارسی)' },
  { code: 'ku', name: 'Kurdish (Kurdî)' },
  { code: 'uz', name: 'Uzbek (Oʻzbekcha)' },
];

type LanguageCode = typeof languages[number]['code'];
export type TranslationKeys = keyof typeof idStrings;
type Translations = Record<TranslationKeys, string>;

interface LanguageContextType {
  currentLanguage: LanguageCode;
  isRTL: boolean;
  translations: Translations;
  changeLanguage: (langCode: LanguageCode) => Promise<void>;
  isLoading: boolean;
  translationError: string | null;
  t: (key: TranslationKeys, options?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
const PER_LANG_CACHE_PREFIX = 'iqro_lang_cache_v3_';
const EXPLICIT_LANG_FLAG = 'iqro_lang_explicit_v2';

function getInitialLanguageCode(): LanguageCode {
  try {
    const hasExplicit = localStorage.getItem(EXPLICIT_LANG_FLAG) === 'true';
    const saved = localStorage.getItem('appLanguage');
    if (hasExplicit && saved && languages.some((l) => l.code === saved)) {
      return saved;
    }
  } catch {
    // ignore storage read errors
  }
  // Defined default language is English ('en')
  return 'en';
}

function readLanguageCache(langCode: LanguageCode): Partial<Translations> | null {
  if (langCode === 'id') return idStrings;

  let stored: Partial<Translations> | null = null;
  try {
    const rawPerLang = localStorage.getItem(`${PER_LANG_CACHE_PREFIX}${langCode}`);
    if (rawPerLang) {
      const parsed = JSON.parse(rawPerLang);
      if (parsed && typeof parsed === 'object') {
        stored = parsed;
      }
    }
  } catch {
    // Ignore corrupt per-language cache
  }

  if (!stored) {
    try {
      const rawLegacy = localStorage.getItem('translationCache');
      if (rawLegacy) {
        const parsedLegacy = JSON.parse(rawLegacy);
        if (parsedLegacy && typeof parsedLegacy === 'object' && parsedLegacy[langCode]) {
          stored = parsedLegacy[langCode];
        }
      }
    } catch {
      // Ignore corrupt legacy cache
    }
  }

  if (langCode === 'en') {
    return { ...(stored || {}), ...enStrings };
  }
  return stored;
}

function writeLanguageCache(langCode: LanguageCode, data: Partial<Translations>): void {
  if (langCode === 'id') return;
  try {
    localStorage.setItem(`${PER_LANG_CACHE_PREFIX}${langCode}`, JSON.stringify(data));
  } catch {
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && (k.startsWith(PER_LANG_CACHE_PREFIX) || k === 'translationCache')) {
          if (k !== `${PER_LANG_CACHE_PREFIX}${langCode}`) {
            localStorage.removeItem(k);
          }
        }
      }
      localStorage.setItem(`${PER_LANG_CACHE_PREFIX}${langCode}`, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
}

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>(() => getInitialLanguageCode());
  const [translations, setTranslations] = useState<Translations>(() => {
    const initialLang = getInitialLanguageCode();
    if (initialLang === 'id') return idStrings;
    const cached = readLanguageCache(initialLang);
    return cached
      ? ({ ...idStrings, ...enStrings, ...cached } as Translations)
      : ({ ...idStrings, ...enStrings } as Translations);
  });
  const [isLoading, setIsLoading] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);

  const isRTL = isRtlLanguage(currentLanguage);

  useEffect(() => {
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
  }, [currentLanguage, isRTL]);

  const translateAndApply = useCallback(
    async (
      langCode: LanguageCode,
      { background = false, explicit = false }: { background?: boolean; explicit?: boolean } = {}
    ) => {
      setTranslationError(null);

      if (explicit) {
        try {
          localStorage.setItem(EXPLICIT_LANG_FLAG, 'true');
          localStorage.setItem('appLanguage', langCode);
        } catch {
          // ignore storage errors
        }
      }

      if (langCode === 'id') {
        setTranslations(idStrings);
        setCurrentLanguage('id');
        return;
      }

      let staticBundle: Partial<Translations> = {};
      try {
        staticBundle = await loadLocaleStrings(langCode);
      } catch (loadErr) {
        console.warn(`Unable to load static locale bundle for ${langCode}:`, loadErr);
      }

      const cached = readLanguageCache(langCode) || {};
      const combinedInitial: Partial<Translations> = {
        ...cached,
        ...staticBundle,
      };

      const allKeys = Object.keys(idStrings) as TranslationKeys[];
      const missingEntries: Record<string, string> = {};

      for (const key of allKeys) {
        const val = combinedInitial[key];
        if (typeof val !== 'string' || val.trim().length === 0) {
          missingEntries[key] = idStrings[key];
        }
      }

      if (Object.keys(missingEntries).length === 0) {
        setTranslations({ ...(langCode === 'en' ? idStrings : { ...idStrings, ...enStrings }), ...combinedInitial } as Translations);
        setCurrentLanguage(langCode);
        return;
      }

      if (Object.keys(combinedInitial).length > 0) {
        setTranslations({ ...idStrings, ...enStrings, ...combinedInitial } as Translations);
      }

      const showSpinner = !background && langCode !== 'en';
      if (showSpinner) {
        setIsLoading(true);
      }

      try {
        const languageName = languages.find((l) => l.code === langCode)?.name || langCode;
        const deltaTranslations = await translateTexts(missingEntries, languageName);

        if (!deltaTranslations || Object.keys(deltaTranslations).length === 0) {
          throw new Error('Translation returned no keys.');
        }

        const mergedRaw: Partial<Translations> = {
          ...combinedInitial,
          ...deltaTranslations,
          ...(langCode === 'en' ? enStrings : {}),
        };
        writeLanguageCache(langCode, mergedRaw);

        const fullTranslations: Translations = {
          ...idStrings,
          ...enStrings,
          ...mergedRaw,
        } as Translations;

        setTranslations(fullTranslations);
        setCurrentLanguage(langCode);
      } catch (error: any) {
        console.warn('Dynamic translation unavailable, using bundled strings:', error?.message || error);
        if (Object.keys(combinedInitial).length > 0) {
          setTranslations({ ...idStrings, ...enStrings, ...combinedInitial } as Translations);
          setCurrentLanguage(langCode);
        } else if (showSpinner) {
          setTranslationError(
            error?.message || `Failed to switch language to ${langCode}. Please try again.`
          );
        }
      } finally {
        if (showSpinner) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  // On mount, ensure active language loads its full static locale bundle
  useEffect(() => {
    if (currentLanguage !== 'id') {
      void translateAndApply(currentLanguage, { background: true, explicit: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeLanguage = useCallback(
    async (langCode: LanguageCode) => {
      await translateAndApply(langCode, { background: false, explicit: true });
    },
    [translateAndApply]
  );

  const t = useCallback(
    (key: TranslationKeys, options?: Record<string, string | number>): string => {
      let text =
        translations[key] ??
        (currentLanguage === 'en' ? enStrings[key] : undefined) ??
        idStrings[key] ??
        String(key);
      if (options) {
        for (const optKey in options) {
          text = text.replace(new RegExp(`{{${optKey}}}`, 'g'), String(options[optKey]));
        }
      }
      return text;
    },
    [currentLanguage, translations]
  );

  return (
    <LanguageContext.Provider
      value={{ currentLanguage, isRTL, translations, changeLanguage, isLoading, translationError, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};
