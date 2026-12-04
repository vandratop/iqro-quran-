import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Share2, RefreshCw, BookOpen, Loader2, Volume2 } from 'lucide-react';
import { fetchRandomAyah, RandomAyahResult } from '../../services/quranService';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import ShareModal from '../ShareModal';
import { ErrorMessage } from '../ui/Feedback';
import {
  getQuranEditionForLanguage,
  needsDynamicMeaningTranslation,
  translateQuranMeaning,
} from '../../utils/quranTranslations';
import { resolveAccentLocale, speakWithWebSpeech, stopWebSpeech } from '../../utils/webSpeech';

const DAILY_REFLECTION_STORAGE_KEY = 'daily_reflection_ayah';

function getTodayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const ReflectionOfTheDay: React.FC = () => {
  const { t, currentLanguage } = useTranslation();
  const [reflection, setReflection] = useState<RandomAyahResult | null>(null);
  const [dynamicMeaning, setDynamicMeaning] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSpeakingTranslation, setIsSpeakingTranslation] = useState(false);

  useEffect(() => {
    return () => {
      stopWebSpeech();
    };
  }, []);

  const loadReflection = useCallback(async (forceRandom: boolean = false) => {
    const todayKey = getTodayDateKey();
    const targetEdition = getQuranEditionForLanguage(currentLanguage);
    let cachedAyahNumber: number | undefined;

    if (!forceRandom) {
      try {
        const cachedRaw = localStorage.getItem(DAILY_REFLECTION_STORAGE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (cached?.date === todayKey && cached?.ayah?.arabic) {
            cachedAyahNumber = cached.ayah.number;
            const hasRequestedEdition =
              targetEdition === 'id.indonesian' ||
              targetEdition === 'en.sahih' ||
              cached.ayah.translationEdition === targetEdition;
            if (hasRequestedEdition) {
              setReflection(cached.ayah);
              setLoading(false);
              return;
            }
          }
        }
      } catch {
        // Ignore invalid cache and fetch fresh
      }
    }

    try {
      if (forceRandom) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const ayahData = await fetchRandomAyah(
        forceRandom ? undefined : cachedAyahNumber,
        targetEdition
      );
      setReflection(ayahData);
      try {
        localStorage.setItem(
          DAILY_REFLECTION_STORAGE_KEY,
          JSON.stringify({ date: todayKey, ayah: ayahData })
        );
      } catch {
        // Ignore storage quota issues
      }
    } catch (err: any) {
      console.error('Failed to fetch Reflection of the Day:', err);
      setError(err?.message || t('failedToLoadReflection' as TranslationKeys));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentLanguage, t]);

  useEffect(() => {
    void loadReflection(false);
  }, [loadReflection]);

  useEffect(() => {
    if (!reflection || !needsDynamicMeaningTranslation(currentLanguage)) {
      setDynamicMeaning('');
      return;
    }
    let cancelled = false;
    void translateQuranMeaning(
      `reflection_${reflection.number}`,
      reflection.translationEn,
      currentLanguage
    ).then((translated) => {
      if (!cancelled) setDynamicMeaning(translated);
    });
    return () => {
      cancelled = true;
    };
  }, [reflection, currentLanguage]);

  const displayedTranslation = reflection
    ? needsDynamicMeaningTranslation(currentLanguage) && dynamicMeaning
      ? dynamicMeaning
      : currentLanguage === 'id'
      ? reflection.translationId
      : currentLanguage === 'en'
      ? reflection.translationEn
      : reflection.translationLocalized || reflection.translationEn
    : '';

  const handleToggleTranslationAudio = async () => {
    if (!displayedTranslation) return;
    if (isSpeakingTranslation) {
      stopWebSpeech();
      setIsSpeakingTranslation(false);
      return;
    }
    const locale = await resolveAccentLocale({ selectedLangCode: currentLanguage });
    await speakWithWebSpeech({
      text: displayedTranslation,
      lang: locale,
      isArabic: locale.startsWith('ar'),
      rate: locale.startsWith('ar') ? 0.88 : 0.95,
      onStart: () => setIsSpeakingTranslation(true),
      onEnd: () => setIsSpeakingTranslation(false),
    });
  };

  return (
    <>
      <section
        aria-label={t('reflectionOfTheDay' as TranslationKeys)}
        className="bg-white dark:bg-dark-blue-card rounded-2xl shadow-md border border-emerald-dark/15 dark:border-gray-700 overflow-hidden min-w-0"
      >
        <div className="bg-gradient-to-r from-emerald-dark/10 via-gold-dark/10 to-emerald-light/20 dark:from-emerald-dark/30 dark:via-slate-800 dark:to-slate-800 px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-dark/15 dark:bg-gold-light/15 text-gold-dark dark:text-gold-light flex items-center justify-center shrink-0">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-emerald-dark dark:text-white leading-tight">
                {t('reflectionOfTheDay' as TranslationKeys)}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t('reflectionSubtitle' as TranslationKeys)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleToggleTranslationAudio()}
              disabled={!displayedTranslation || loading}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition min-h-[44px] disabled:opacity-50 ${
                isSpeakingTranslation
                  ? 'bg-emerald-dark text-white border-emerald-dark animate-pulse'
                  : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-slate-600'
              }`}
              aria-label={t('listenTranslation' as TranslationKeys)}
              title={t('listenTranslation' as TranslationKeys)}
            >
              <Volume2 size={15} />
            </button>
            <button
              type="button"
              onClick={() => loadReflection(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-slate-600 transition min-h-[44px] disabled:opacity-50"
              aria-label={t('newReflection' as TranslationKeys)}
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              <span>{t('newReflection' as TranslationKeys)}</span>
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {loading ? (
            <div className="flex justify-center items-center py-10">
              <Loader2 className="animate-spin text-emerald-dark dark:text-emerald-light" size={28} />
            </div>
          ) : error && !reflection ? (
            <div className="space-y-3">
              <ErrorMessage message={error} />
              <button
                type="button"
                onClick={() => loadReflection(true)}
                className="px-4 py-2 rounded-xl bg-emerald-dark text-white text-sm font-semibold hover:opacity-90 transition min-h-[44px]"
              >
                {t('tryAgain' as TranslationKeys)}
              </button>
            </div>
          ) : reflection ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-dark/10 text-emerald-dark dark:bg-emerald-light/15 dark:text-emerald-light max-w-full break-words">
                  <BookOpen size={14} className="shrink-0" />
                  QS. {reflection.surahEnglishName} ({reflection.surahName}): {reflection.numberInSurah}
                </span>
              </div>

              <p
                className="font-arabic text-xl sm:text-2xl md:text-3xl text-right text-gray-900 dark:text-white leading-[2.2] py-2 break-words"
                dir="rtl"
              >
                {reflection.arabic}
              </p>

              <blockquote className="text-sm md:text-base text-gray-700 dark:text-gray-300 italic border-l-4 border-gold-dark pl-4 py-1 leading-relaxed">
                "{displayedTranslation}"
              </blockquote>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to={`/surah/${reflection.surahNumber}`}
                  className="text-sm font-semibold text-emerald-dark dark:text-emerald-light hover:underline inline-flex items-center gap-1.5 min-h-[44px]"
                >
                  <BookOpen size={16} />
                  <span>{t('readSurah' as TranslationKeys)}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setIsShareOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-dark hover:bg-amber-600 text-white font-bold text-sm shadow-sm transition min-h-[44px]"
                  aria-label={t('shareReflection' as TranslationKeys)}
                >
                  <Share2 size={16} />
                  <span>{t('shareReflection' as TranslationKeys)}</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {reflection && (
        <ShareModal
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          verse={{
            arabic: reflection.arabic,
            translation: displayedTranslation,
            surah: reflection.surahEnglishName,
            ayah: reflection.numberInSurah,
          }}
        />
      )}
    </>
  );
};

export default ReflectionOfTheDay;
