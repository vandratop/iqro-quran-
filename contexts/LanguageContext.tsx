import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { idStrings } from '../locales/id';
import { enStrings } from '../locales/en';
import { loadLocaleStrings } from '../locales';
import { isTranslationApiAvailable, translateTexts } from '../services/geminiService';
import { isRtlLanguage } from '../utils/quranTranslations';
import { getSingletonContext } from '../utils/singletonContext';
import {
  fetchReviewStats,
  getCachedReviewStats,
  REVIEW_STATS_UPDATED_EVENT,
  ReviewStats,
} from '../services/reviewService';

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
  { code: 'bn', name: 'বাংলা (Bengali)' },
  { code: 'ms', name: 'Malay (Bahasa Melayu)' },
  { code: 'fil', name: 'Filipino' },
  { code: 'ur', name: 'Urdu (اردو)' },
  { code: 'th', name: 'Thai (ไทย)' },
  { code: 'vi', name: 'Vietnamese (Tiếng Việt)' },
  { code: 'fa', name: 'Persian (فارسی)' },
  { code: 'ku', name: 'Kurdish (Kurdî)' },
  { code: 'uz', name: 'Uzbek (Oʻzbekcha)' },
];

export type BengaliRegion = 'bn-BD' | 'bn-IN';
type LanguageCode = typeof languages[number]['code'];
export type TranslationKeys = keyof typeof idStrings;
type Translations = Record<TranslationKeys, string>;

interface LanguageContextType {
  currentLanguage: LanguageCode;
  bnRegion: BengaliRegion;
  setBnRegion: (region: BengaliRegion) => void;
  isRTL: boolean;
  translations: Translations;
  changeLanguage: (langCode: LanguageCode) => Promise<void>;
  isLoading: boolean;
  translationError: string | null;
  t: (key: TranslationKeys, options?: Record<string, string | number>) => string;
}

const LanguageContext = getSingletonContext<LanguageContextType | undefined>(
  'language',
  undefined
);
const PER_LANG_CACHE_PREFIX = 'iqro_lang_cache_v4_';
const EXPLICIT_LANG_FLAG = 'iqro_lang_explicit_v2';
const BN_REGION_STORAGE_KEY = 'iqro_bn_region';

function normalizeLangCode(raw: string): LanguageCode {
  const trimmed = (raw || '').trim();
  const lower = trimmed.toLowerCase();
  if (lower === 'bn-bd' || lower === 'bn-in' || lower === 'bn_bd' || lower === 'bn_in' || lower === 'bn') {
    return 'bn';
  }
  return languages.some((l) => l.code === trimmed) ? trimmed : 'en';
}

function getInitialBengaliRegion(): BengaliRegion {
  try {
    const saved = localStorage.getItem(BN_REGION_STORAGE_KEY);
    if (saved === 'bn-BD' || saved === 'bn-IN') {
      return saved;
    }
    const appLang = (localStorage.getItem('appLanguage') || '').toLowerCase();
    if (appLang === 'bn-in' || appLang === 'bn_in') {
      return 'bn-IN';
    }
  } catch {
    // ignore storage read errors
  }
  if (typeof navigator !== 'undefined' && typeof navigator.language === 'string') {
    if (navigator.language.toLowerCase().startsWith('bn-in')) {
      return 'bn-IN';
    }
  }
  return 'bn-BD';
}

function getInitialLanguageCode(): LanguageCode {
  try {
    const hasExplicit = localStorage.getItem(EXPLICIT_LANG_FLAG) === 'true';
    const saved = localStorage.getItem('appLanguage');
    if (hasExplicit && saved) {
      const normalized = normalizeLangCode(saved);
      if (languages.some((l) => l.code === normalized) && (normalized !== 'en' || saved === 'en')) {
        return normalized;
      }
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
  const [bnRegion, setBnRegionState] = useState<BengaliRegion>(() => getInitialBengaliRegion());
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

  const setBnRegion = useCallback((region: BengaliRegion) => {
    setBnRegionState(region);
    try {
      localStorage.setItem(BN_REGION_STORAGE_KEY, region);
    } catch {
      // ignore storage errors
    }
  }, []);

  const isRTL = isRtlLanguage(currentLanguage);

  const [ipSeoBundle, setIpSeoBundle] = useState<{
    langCode: LanguageCode;
    bundle: Partial<Translations>;
  } | null>(null);

  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(() =>
    getCachedReviewStats()
  );

  useEffect(() => {
    let active = true;
    void fetchReviewStats().then((stats) => {
      if (active && stats) setReviewStats(stats);
    });
    const handleReviewUpdated = (evt: Event) => {
      const detail = (evt as CustomEvent<ReviewStats>).detail;
      if (detail) setReviewStats(detail);
    };
    window.addEventListener(REVIEW_STATS_UPDATED_EVENT, handleReviewUpdated);
    return () => {
      active = false;
      window.removeEventListener(REVIEW_STATS_UPDATED_EVENT, handleReviewUpdated);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = currentLanguage === 'bn' ? bnRegion : currentLanguage;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
  }, [currentLanguage, bnRegion, isRTL]);

  // Resolve device IP language for SEO meta tags & keywords when no explicit language was picked
  useEffect(() => {
    let cancelled = false;
    const hasExplicit = (() => {
      try {
        return localStorage.getItem(EXPLICIT_LANG_FLAG) === 'true';
      } catch {
        return false;
      }
    })();

    if (hasExplicit) {
      setIpSeoBundle(null);
      return;
    }

    const resolveIpSeo = async () => {
      try {
        const res = await fetch('/api/device-locale', {
          method: 'GET',
          signal: AbortSignal.timeout(2500),
        });
        if (!res.ok) return;
        const data = (await res.json().catch(() => null)) as {
          countryCode?: string | null;
          locale?: string;
        } | null;

        const countryToLang: Record<string, LanguageCode> = {
          ID: 'id',
          MY: 'ms',
          SG: 'en',
          BN: 'ms',
          SA: 'ar',
          AE: 'ar',
          EG: 'ar',
          QA: 'ar',
          KW: 'ar',
          BH: 'ar',
          OM: 'ar',
          JO: 'ar',
          LB: 'ar',
          RU: 'ru',
          DE: 'de',
          AT: 'de',
          CH: 'de',
          FR: 'fr',
          ES: 'es',
          MX: 'es',
          AR: 'es',
          NL: 'nl',
          BE: 'nl',
          TR: 'tr',
          IT: 'it',
          SE: 'sv',
          PL: 'pl',
          PT: 'pt',
          BR: 'pt',
          CN: 'zh',
          TW: 'zh',
          HK: 'zh',
          JP: 'ja',
          KR: 'ko',
          IN: 'hi',
          BD: 'bn',
          PH: 'fil',
          PK: 'ur',
          TH: 'th',
          VN: 'vi',
          IR: 'fa',
          IQ: 'ku',
          UZ: 'uz',
        };

        const cc = (data?.countryCode || '').toUpperCase();
        const localeBase = (data?.locale || '').split(/[-_]/)[0].toLowerCase();
        const mappedLang: LanguageCode =
          (cc && countryToLang[cc]) ||
          (languages.some((l) => l.code === localeBase) ? (localeBase as LanguageCode) : 'en');

        if (!data?.countryCode && mappedLang === 'en') return;

        const bundle = await loadLocaleStrings(mappedLang);
        if (!cancelled) {
          setIpSeoBundle({ langCode: mappedLang, bundle });
        }
      } catch {
        // Default cleanly to English ('en')
      }
    };

    void resolveIpSeo();
    return () => {
      cancelled = true;
    };
  }, [currentLanguage]);

  // Synchronize <head> SEO title, description, keywords, OpenGraph, Twitter, canonical, and JSON-LD
  useEffect(() => {
    const hasExplicit = (() => {
      try {
        return localStorage.getItem(EXPLICIT_LANG_FLAG) === 'true';
      } catch {
        return false;
      }
    })();

    const activeSeoLang = !hasExplicit && ipSeoBundle ? ipSeoBundle.langCode : currentLanguage;
    const resolvedSeoHtmlLang = activeSeoLang === 'bn' ? bnRegion : activeSeoLang;
    const activeSeoStrings = !hasExplicit && ipSeoBundle ? ipSeoBundle.bundle : translations;

    const seoTitle = activeSeoStrings.seoTitle || enStrings.seoTitle;
    const seoDescription = activeSeoStrings.seoDescription || enStrings.seoDescription;
    const seoKeywords = activeSeoStrings.seoKeywords || enStrings.seoKeywords;

    const hasReviews = Boolean(reviewStats && reviewStats.reviewCount > 0);
    const formattedAvgRating = hasReviews ? reviewStats!.averageRating.toFixed(1) : null;
    const seoTitleWithRating =
      hasReviews && formattedAvgRating
        ? `${seoTitle} · ★ ${formattedAvgRating}/5 (${reviewStats!.reviewCount})`
        : seoTitle;

    document.title = seoTitleWithRating;

    const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    upsertMeta('name', 'description', seoDescription);
    upsertMeta('name', 'keywords', seoKeywords);
    upsertMeta('property', 'og:title', seoTitleWithRating);
    upsertMeta('property', 'og:description', seoDescription);
    upsertMeta(
      'property',
      'og:locale',
      activeSeoLang === 'en'
        ? 'en_US'
        : activeSeoLang === 'bn'
          ? bnRegion.replace('-', '_')
          : activeSeoLang
    );
    upsertMeta('name', 'twitter:title', seoTitleWithRating);
    upsertMeta('name', 'twitter:description', seoDescription);
    if (hasReviews && formattedAvgRating) {
      upsertMeta('name', 'rating', `${formattedAvgRating}/5`);
    }

    if (typeof window !== 'undefined') {
      const currentUrl = `${window.location.origin}${window.location.pathname}`;
      upsertMeta('property', 'og:url', currentUrl);
      let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', currentUrl);
    }

    const jsonLdEl = document.getElementById('iqro-jsonld');
    if (jsonLdEl) {
      const jsonLdPayload: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'IQRO Quran Digital',
        alternateName: 'IQRO QURAN',
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'All',
        inLanguage: resolvedSeoHtmlLang,
        description: seoDescription,
        keywords: seoKeywords,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      };
      if (hasReviews && formattedAvgRating) {
        jsonLdPayload.aggregateRating = {
          '@type': 'AggregateRating',
          ratingValue: formattedAvgRating,
          ratingCount: reviewStats!.reviewCount,
          bestRating: '5',
          worstRating: '1',
        };
      }
      jsonLdEl.textContent = JSON.stringify(jsonLdPayload);
    }
  }, [currentLanguage, bnRegion, translations, ipSeoBundle, reviewStats]);

  const translateAndApply = useCallback(
    async (
      langCode: LanguageCode,
      { background = false, explicit = false }: { background?: boolean; explicit?: boolean } = {}
    ) => {
      setTranslationError(null);

      const lowerRaw = (langCode || '').toLowerCase();
      if (lowerRaw === 'bn-bd' || lowerRaw === 'bn_bd') {
        setBnRegion('bn-BD');
      } else if (lowerRaw === 'bn-in' || lowerRaw === 'bn_in') {
        setBnRegion('bn-IN');
      }
      langCode = normalizeLangCode(langCode);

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
        const enVal = enStrings[key];
        const isUntranslatedEnglishCopy =
          langCode !== 'en' &&
          typeof val === 'string' &&
          typeof enVal === 'string' &&
          val.trim() === enVal.trim() &&
          (key.startsWith('hijaiyahMakhraj_') ||
            key.startsWith('dashboardMenu') ||
            key.startsWith('makhrajMod') ||
            key.startsWith('aiRec') ||
            key === 'mainLearningMenuHeading' ||
            enVal.trim().length >= 20);
        if (typeof val !== 'string' || val.trim().length === 0 || isUntranslatedEnglishCopy) {
          missingEntries[key] = enVal || idStrings[key];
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

      if (!isTranslationApiAvailable()) {
        setTranslations({ ...idStrings, ...enStrings, ...combinedInitial } as Translations);
        setCurrentLanguage(langCode);
        return;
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
        } else if (showSpinner && !error?.quotaExceeded && !error?.requiresGoogleLogin) {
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
    [setBnRegion]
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
      value={{
        currentLanguage,
        bnRegion,
        setBnRegion,
        isRTL,
        translations,
        changeLanguage,
        isLoading,
        translationError,
        t,
      }}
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
