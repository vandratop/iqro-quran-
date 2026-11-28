import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { idStrings } from '../locales/id';
import { translateTexts } from '../services/geminiService';

export const languages = [
  { code: 'id', name: 'Indonesia' },
  { code: 'en', name: 'English' },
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
  translations: Translations;
  changeLanguage: (langCode: LanguageCode) => Promise<void>;
  isLoading: boolean;
  translationError: string | null;
  t: (key: TranslationKeys, options?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
const PER_LANG_CACHE_PREFIX = 'iqro_lang_cache_v2_';

function readLanguageCache(langCode: LanguageCode): Partial<Translations> | null {
  if (langCode === 'id') return idStrings;

  try {
    const rawPerLang = localStorage.getItem(`${PER_LANG_CACHE_PREFIX}${langCode}`);
    if (rawPerLang) {
      const parsed = JSON.parse(rawPerLang);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupt per-language cache
  }

  // Fallback to legacy translationCache key if present
  try {
    const rawLegacy = localStorage.getItem('translationCache');
    if (rawLegacy) {
      const parsedLegacy = JSON.parse(rawLegacy);
      if (parsedLegacy && typeof parsedLegacy === 'object' && parsedLegacy[langCode]) {
        return parsedLegacy[langCode];
      }
    }
  } catch {
    // Ignore corrupt legacy cache
  }

  return null;
}

function writeLanguageCache(langCode: LanguageCode, data: Partial<Translations>): void {
  if (langCode === 'id') return;
  try {
    localStorage.setItem(`${PER_LANG_CACHE_PREFIX}${langCode}`, JSON.stringify(data));
  } catch {
    // If quota exceeded, clear older v2 language caches and legacy cache, then retry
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
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>(() => {
    return (localStorage.getItem('appLanguage') as LanguageCode) || 'id';
  });
  const [translations, setTranslations] = useState<Translations>(() => {
    const initialLang = (localStorage.getItem('appLanguage') as LanguageCode) || 'id';
    if (initialLang === 'id') return idStrings;
    const cached = readLanguageCache(initialLang);
    return cached ? ({ ...idStrings, ...cached } as Translations) : idStrings;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = currentLanguage;
  }, [currentLanguage]);

  const translateAndApply = useCallback(
    async (langCode: LanguageCode, { background = false }: { background?: boolean } = {}) => {
      setTranslationError(null);

      if (langCode === 'id') {
        setTranslations(idStrings);
        setCurrentLanguage('id');
        localStorage.setItem('appLanguage', 'id');
        return;
      }

      const cached = readLanguageCache(langCode) || {};
      const allKeys = Object.keys(idStrings) as TranslationKeys[];
      const missingEntries: Record<string, string> = {};

      for (const key of allKeys) {
        const cachedValue = cached[key];
        if (typeof cachedValue !== 'string' || cachedValue.trim().length === 0) {
          missingEntries[key] = idStrings[key];
        }
      }

      if (Object.keys(missingEntries).length === 0) {
        setTranslations({ ...idStrings, ...cached } as Translations);
        setCurrentLanguage(langCode);
        localStorage.setItem('appLanguage', langCode);
        return;
      }

      // Apply whatever cached strings exist right away while missing keys translate
      if (Object.keys(cached).length > 0) {
        setTranslations({ ...idStrings, ...cached } as Translations);
      }

      if (!background) {
        setIsLoading(true);
      }

      try {
        const languageName = languages.find((l) => l.code === langCode)?.name || langCode;
        const deltaTranslations = await translateTexts(missingEntries, languageName);

        if (!deltaTranslations || Object.keys(deltaTranslations).length === 0) {
          throw new Error('Translation returned no keys.');
        }

        const mergedRaw: Partial<Translations> = {
          ...cached,
          ...deltaTranslations,
        };
        writeLanguageCache(langCode, mergedRaw);

        const fullTranslations: Translations = {
          ...idStrings,
          ...mergedRaw,
        } as Translations;

        setTranslations(fullTranslations);
        setCurrentLanguage(langCode);
        localStorage.setItem('appLanguage', langCode);
      } catch (error: any) {
        console.error('Failed to translate:', error);
        if (!background) {
          setTranslationError(
            error?.message || `Failed to switch language to ${langCode}. Please try again.`
          );
        }
      } finally {
        if (!background) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  // On mount, if persisted language is non-'id' and has missing keys, fill them in background
  useEffect(() => {
    if (currentLanguage !== 'id') {
      const cached = readLanguageCache(currentLanguage) || {};
      const hasMissing = (Object.keys(idStrings) as TranslationKeys[]).some(
        (key) => typeof cached[key] !== 'string' || cached[key]!.trim().length === 0
      );
      if (hasMissing) {
        translateAndApply(currentLanguage, { background: true });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeLanguage = useCallback(
    async (langCode: LanguageCode) => {
      if (langCode === currentLanguage && langCode === 'id') return;
      await translateAndApply(langCode, { background: false });
    },
    [currentLanguage, translateAndApply]
  );

  const t = useCallback(
    (key: TranslationKeys, options?: Record<string, string | number>): string => {
      let text = translations[key] ?? idStrings[key] ?? String(key);
      if (options) {
        for (const optKey in options) {
          text = text.replace(new RegExp(`{{${optKey}}}`, 'g'), String(options[optKey]));
        }
      }
      return text;
    },
    [translations]
  );

  return (
    <LanguageContext.Provider
      value={{ currentLanguage, translations, changeLanguage, isLoading, translationError, t }}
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
