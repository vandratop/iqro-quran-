import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Share2, RefreshCw, BookOpen, Loader2, Volume2, Play, Pause, ScrollText } from 'lucide-react';
import { fetchRandomAyah, RandomAyahResult } from '../../services/quranService';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { MushafShareModal } from '../mushaf/AyahDetailModal';
import { ErrorMessage } from '../ui/Feedback';
import { getQuranEditionForLanguage } from '../../utils/quranTranslations';
import {
  playTranslationAudioWithFallback,
  stopActiveTranslationAudio,
} from '../../services/translationAudioService';
import {
  buildQuranAyahAudioCandidates,
  playAudioWithFallback,
  safePlayMedia,
} from '../../utils/mediaPlayback';

const DAILY_REFLECTION_STORAGE_KEY = 'daily_reflection_ayah';

// Curated global ayah IDs focused on rahmat, sustenance, ibadah, tauhid, and inner peace:
// 2:186 (193), 2:286 (293), 3:139 (432), 9:51 (1286), 13:28 (1735), 14:7 (1757),
// 16:97 (1998), 29:69 (3409), 39:53 (4111), 55:13 (4914), 65:2 (5219), 65:3 (5220),
// 93:5 (6084), 94:5 (6095), 94:6 (6096), 112:1 (6222)
const CURATED_REFLECTION_AYAHS: readonly number[] = [
  193, 293, 432, 1286, 1735, 1757, 1998, 3409, 4111, 4914, 5219, 5220, 6084, 6095, 6096, 6222,
];

function getTodayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDailyCuratedAyahNumber(): number {
  const now = new Date();
  const daySeed = Math.floor(now.getTime() / 86_400_000);
  return CURATED_REFLECTION_AYAHS[daySeed % CURATED_REFLECTION_AYAHS.length];
}

function pickNextCuratedAyahNumber(excludeAyah?: number): number {
  const pool =
    excludeAyah !== undefined
      ? CURATED_REFLECTION_AYAHS.filter((id) => id !== excludeAyah)
      : [...CURATED_REFLECTION_AYAHS];
  const candidates = pool.length > 0 ? pool : [...CURATED_REFLECTION_AYAHS];
  return candidates[Math.floor(Math.random() * candidates.length)];
}

const ReflectionOfTheDay: React.FC = () => {
  const { t, currentLanguage } = useTranslation();
  const [reflection, setReflection] = useState<RandomAyahResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSpeakingTranslation, setIsSpeakingTranslation] = useState(false);
  const [isPlayingAyah, setIsPlayingAyah] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioSessionRef = useRef(0);

  useEffect(() => {
    return () => {
      audioSessionRef.current += 1;
      if (audioRef.current) {
        audioRef.current.pause();
        try {
          audioRef.current.currentTime = 0;
        } catch {
          // Ignore reset errors
        }
        audioRef.current = null;
      }
      stopActiveTranslationAudio();
    };
  }, []);

  const stopAyahAudio = useCallback(() => {
    audioSessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      try {
        audioRef.current.currentTime = 0;
      } catch {
        // Ignore reset errors
      }
      audioRef.current = null;
    }
    stopActiveTranslationAudio();
    setIsPlayingAyah(false);
    setIsSpeakingTranslation(false);
  }, []);

  const loadReflection = useCallback(async (forceRandom: boolean = false) => {
    const todayKey = getTodayDateKey();
    const targetEdition = getQuranEditionForLanguage(currentLanguage);
    let cachedAyahNumber: number | undefined;

    stopAyahAudio();

    if (!forceRandom) {
      try {
        const cachedRaw = localStorage.getItem(DAILY_REFLECTION_STORAGE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          const isCurated =
            typeof cached?.ayah?.number === 'number' &&
            CURATED_REFLECTION_AYAHS.includes(cached.ayah.number);
          if (cached?.date === todayKey && cached?.ayah?.arabic && isCurated) {
            cachedAyahNumber = cached.ayah.number;
            const hasRequestedEdition =
              targetEdition === 'id.indonesian' ||
              targetEdition === 'en.sahih' ||
              cached.ayah.translationEdition === targetEdition;
            if (hasRequestedEdition) {
              const ayahWithAudio: RandomAyahResult = {
                ...cached.ayah,
                audio:
                  cached.ayah.audio ||
                  `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${cached.ayah.number}.mp3`,
              };
              setReflection(ayahWithAudio);
              setLoading(false);
              return;
            }
          }
        }
      } catch {
        // Ignore invalid cache and fetch fresh
      }
    }

    const selectedAyahNumber = forceRandom
      ? pickNextCuratedAyahNumber(reflection?.number)
      : cachedAyahNumber ?? getDailyCuratedAyahNumber();

    try {
      if (forceRandom) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const ayahData = await fetchRandomAyah(selectedAyahNumber, targetEdition);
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
  }, [currentLanguage, reflection?.number, stopAyahAudio, t]);

  useEffect(() => {
    void loadReflection(false);
  }, [loadReflection]);

  const displayedTranslation = reflection
    ? currentLanguage === 'id'
      ? reflection.translationId
      : currentLanguage === 'en'
      ? reflection.translationEn
      : reflection.translationLocalized || reflection.translationEn
    : '';

  const handleTogglePlayAyah = () => {
    if (!reflection) return;
    stopActiveTranslationAudio();
    setIsSpeakingTranslation(false);

    if (audioRef.current && isPlayingAyah) {
      audioSessionRef.current += 1;
      audioRef.current.pause();
      try {
        audioRef.current.currentTime = 0;
      } catch {
        // Ignore reset error
      }
      setIsPlayingAyah(false);
      return;
    }

    if (audioRef.current && !isPlayingAyah && audioRef.current.src) {
      void safePlayMedia(audioRef.current, () => setIsPlayingAyah(false));
      return;
    }

    const sessionId = ++audioSessionRef.current;
    const candidates = buildQuranAyahAudioCandidates({
      ayahNumber: reflection.number,
      surahNumber: reflection.surahNumber,
      ayahInSurah: reflection.numberInSurah,
      preferredUrl: reflection.audio,
    });

    setIsPlayingAyah(true);
    void playAudioWithFallback({
      urls: candidates,
      isCancelled: () => audioSessionRef.current !== sessionId,
      onAudioCreated: (audio) => {
        audioRef.current = audio;
      },
      onPlay: () => {
        if (audioSessionRef.current === sessionId) {
          setIsPlayingAyah(true);
        }
      },
      onPause: () => {
        if (audioSessionRef.current === sessionId) {
          setIsPlayingAyah(false);
        }
      },
      onEnded: () => {
        if (audioSessionRef.current === sessionId) {
          setIsPlayingAyah(false);
        }
      },
      onAllFailed: () => {
        if (audioSessionRef.current === sessionId) {
          setIsPlayingAyah(false);
        }
      },
    });
  };

  const handleToggleTranslationAudio = async () => {
    if (!displayedTranslation || !reflection) return;
    if (isSpeakingTranslation) {
      audioSessionRef.current += 1;
      stopActiveTranslationAudio();
      setIsSpeakingTranslation(false);
      return;
    }
    audioSessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      try {
        audioRef.current.currentTime = 0;
      } catch {
        // Ignore reset error
      }
      audioRef.current = null;
    }
    setIsPlayingAyah(false);

    const sessionId = ++audioSessionRef.current;
    setIsSpeakingTranslation(true);
    await playTranslationAudioWithFallback({
      surahNumber: reflection.surahNumber,
      ayahNumber: reflection.numberInSurah,
      translationText: displayedTranslation,
      languageCode: currentLanguage,
      isCancelled: () => audioSessionRef.current !== sessionId,
      onAudioCreated: (el) => {
        audioRef.current = el;
      },
      onStart: () => {
        if (audioSessionRef.current === sessionId) setIsSpeakingTranslation(true);
      },
      onEnded: () => {
        if (audioSessionRef.current === sessionId) setIsSpeakingTranslation(false);
      },
    });
  };

  return (
    <>
      <section
        aria-label={t('reflectionOfTheDay' as TranslationKeys)}
        className="bg-[#036666] dark:bg-[#054e4e] text-white p-4 sm:p-5 md:p-6 rounded-2xl shadow-md border border-[#0d9488] relative min-h-[200px] min-w-0"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#024d4d] text-amber-300 flex items-center justify-center shrink-0">
              <Sparkles size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                {t('reflectionOfTheDay' as TranslationKeys)}
              </h2>
              <p className="text-xs text-emerald-100 leading-snug">
                {t('reflectionSubtitle' as TranslationKeys)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadReflection(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold bg-[#024d4d] hover:bg-[#013b3b] text-white transition-colors min-h-[44px] disabled:opacity-50"
              aria-label={t('newReflection' as TranslationKeys)}
              title={t('newReflection' as TranslationKeys)}
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">{t('newReflection' as TranslationKeys)}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleToggleTranslationAudio()}
              disabled={!displayedTranslation || loading}
              className={`p-2 rounded-full transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center disabled:opacity-50 ${
                isSpeakingTranslation
                  ? 'bg-amber-400 text-slate-900'
                  : 'bg-[#024d4d] hover:bg-[#013b3b] text-white'
              }`}
              aria-label={t('listenTranslation' as TranslationKeys)}
              title={t('listenTranslation' as TranslationKeys)}
            >
              <Volume2 size={20} />
            </button>

            <button
              type="button"
              onClick={handleTogglePlayAyah}
              disabled={!reflection || loading || !!error}
              className={`p-2.5 rounded-full transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center shadow-sm disabled:opacity-50 ${
                isPlayingAyah
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-[#024d4d] hover:bg-[#013b3b] text-white'
              }`}
              aria-label={
                isPlayingAyah
                  ? t('pauseAyahAudio' as TranslationKeys)
                  : t('playAyahAudio' as TranslationKeys)
              }
              title={
                isPlayingAyah
                  ? t('pauseAyahAudio' as TranslationKeys)
                  : t('playAyahAudio' as TranslationKeys)
              }
            >
              {isPlayingAyah ? <Pause size={20} /> : <Play size={20} />}
            </button>
          </div>
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <Loader2 className="animate-spin text-white" size={28} />
            </div>
          ) : error && !reflection ? (
            <div className="space-y-3">
              <ErrorMessage message={error} />
              <button
                type="button"
                onClick={() => loadReflection(true)}
                className="px-4 py-2 rounded-xl bg-white/25 hover:bg-white/40 text-white text-sm font-semibold transition min-h-[44px]"
              >
                {t('tryAgain' as TranslationKeys)}
              </button>
            </div>
          ) : reflection ? (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-white max-w-full break-words">
                  <BookOpen size={14} className="shrink-0" />
                  QS. {reflection.surahEnglishName} ({reflection.surahName}): {reflection.numberInSurah}
                </span>
              </div>

              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-2xl sm:text-3xl text-right text-white my-2 leading-[2.45] break-words"
              >
                {reflection.arabic}
              </p>

              <blockquote className="text-xs sm:text-sm md:text-base text-white/95 italic border-l-4 border-amber-300 pl-3.5 py-1 leading-relaxed break-words">
                "{displayedTranslation}"
              </blockquote>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                <Link
                  to={`/surah/${reflection.surahNumber}`}
                  className="bg-white/25 hover:bg-white/40 text-white font-bold py-2 px-4 rounded-full transition text-xs sm:text-sm min-h-[42px] inline-flex items-center justify-center gap-1.5"
                >
                  <BookOpen size={15} />
                  <span>{t('readSurah' as TranslationKeys)}</span>
                </Link>

                <Link
                  to={`/tafsir?surah=${reflection.surahNumber}&ayah=${reflection.numberInSurah}`}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 px-4 rounded-full transition text-xs sm:text-sm shadow-sm min-h-[42px] inline-flex items-center justify-center gap-1.5"
                  aria-label={t('taddaburBtn' as TranslationKeys)}
                >
                  <ScrollText size={15} />
                  <span>{t('taddaburBtn' as TranslationKeys)}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setIsShareOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm shadow-sm transition min-h-[42px]"
                  aria-label={t('shareReflection' as TranslationKeys)}
                >
                  <Share2 size={15} />
                  <span>{t('shareReflection' as TranslationKeys)}</span>
                </button>
              </div>
              <p className="text-[10px] text-emerald-100/80 text-right pt-1">
                Teks &amp; Terjemahan: QuranEnc.com / IslamHouse · Audio: MP3Quran.net v4
              </p>
            </div>
          ) : null}
        </div>
      </section>

      {reflection && (
        <MushafShareModal
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          languageCode={currentLanguage}
          verse={{
            surahNumber: reflection.surahNumber,
            surahName: reflection.surahEnglishName,
            ayahNumber: reflection.numberInSurah,
            arabic: reflection.arabic,
            translation: displayedTranslation,
          }}
        />
      )}
    </>
  );
};

export default ReflectionOfTheDay;
