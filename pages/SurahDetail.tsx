import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import PageSEO from '../components/PageSEO';
import {
  Play,
  Pause,
  Share2,
  Loader2,
  Copy,
  Check,
  Languages,
  Volume2,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Download,
  Eye,
  EyeOff,
  BookOpen,
} from 'lucide-react';
import {
  fetchSurahWithTranslation,
  fetchTranslationEditions,
  fetchAyahSingleEditions,
  fetchMp3QuranV4SurahTimings,
  findActiveWordIndexFromTimings,
  Mp3QuranV4SurahTimingData,
  QuranActiveSourceMeta,
  QuranPageAyah,
} from '../services/quranService';
import { formatHonorifics } from '../utils/honorifics';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { useBookmarks } from '../contexts/BookmarkContext';
import { useTheme } from '../contexts/ThemeContext';
import { useUI } from '../contexts/UIContext';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { ErrorMessage } from '../components/ui/Feedback';
import { RtlHighlightedAyah } from '../components/mushaf/RtlHighlightedAyah';
import { MushafHeaderBar } from '../components/mushaf/MushafHeaderBar';
import { SurahDropdownModal } from '../components/mushaf/SurahDropdownModal';
import { SurahInfoModal } from '../components/mushaf/SurahInfoModal';
import { MushafSettingsModal } from '../components/mushaf/MushafSettingsModal';
import { FloatingMurotalPlayer } from '../components/mushaf/FloatingMurotalPlayer';
import { MushafFlipbookView } from '../components/mushaf/MushafFlipbookView';
import { MushafFullPagesView } from '../components/mushaf/MushafFullPagesView';
import { TajwidInfoModal } from '../components/mushaf/TajwidInfoModal';
import {
  AyahDetailModal,
  AyahDetailData,
  MushafShareModal,
  MushafShareVersePayload,
} from '../components/mushaf/AyahDetailModal';
import {
  getQuranEditionForLanguage,
  getLanguageDisplayName,
} from '../utils/quranTranslations';
import {
  buildQuranAyahAudioCandidates,
  playAudioWithFallback,
} from '../utils/mediaPlayback';
import {
  playTranslationAudioWithFallback,
  stopActiveTranslationAudio,
} from '../services/translationAudioService';
import { recordLastSurah } from '../utils/lastLearning';
import {
  SURAH_META_MAP,
  MUSHAF_TAFSIR_OPTIONS,
  getQoriById,
  getSoftThemePreset,
} from '../data/mushafMeta';
import {
  MushafReadingMode,
  useMushafSettings,
  getArabicFontPxFromLevel,
  getTranslationFontPxFromLevel,
  getMushafFontClass,
} from '../utils/mushafSettings';
import { getMushafUI } from '../utils/mushafI18n';
import { BISMILLAH_DISPLAY_AR, stripLeadingBismillah } from '../utils/quranText';

const VALID_MODES: MushafReadingMode[] = [
  'list',
  'flipbook',
  'arabic-pages',
  'translation-pages',
];

const SurahDetail: React.FC = () => {
  const { number } = useParams<{ number: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, currentLanguage } = useTranslation();
  const { theme } = useTheme();
  const { isReadingMode, setReadingMode } = useUI();
  const { settings, updateSettings } = useMushafSettings();
  const mushafUi = getMushafUI(currentLanguage);

  const surahNum = Math.max(1, Math.min(114, parseInt(number || '1', 10) || 1));
  const initialModeParam = searchParams.get('mode') as MushafReadingMode | null;
  const readingMode: MushafReadingMode =
    initialModeParam && VALID_MODES.includes(initialModeParam)
      ? initialModeParam
      : 'list';
  const initialPageParam = parseInt(searchParams.get('page') || '', 10);
  const defaultSurahStartPage = SURAH_META_MAP[surahNum]?.startPage || 1;
  const [flipbookPage, setFlipbookPage] = useState<number>(
    !Number.isNaN(initialPageParam) && initialPageParam >= 1 && initialPageParam <= 604
      ? initialPageParam
      : defaultSurahStartPage
  );

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showLatin, setShowLatin] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [translationLang, setTranslationLang] = useState(() =>
    getQuranEditionForLanguage(currentLanguage)
  );
  const [hasManualTranslationChange, setHasManualTranslationChange] = useState(false);
  const [availableTranslations, setAvailableTranslations] = useState<any[]>([]);
  const [sourceMeta, setSourceMeta] = useState<QuranActiveSourceMeta | null>(null);
  const [timingData, setTimingData] = useState<Mp3QuranV4SurahTimingData | null>(null);
  const [activeWordIndex, setActiveWordIndex] = useState<number | undefined>(undefined);

  // Modals & Pop-ups
  const [surahDropdownOpen, setSurahDropdownOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [tajwidModalOpen, setTajwidModalOpen] = useState(false);
  const [detailAyah, setDetailAyah] = useState<AyahDetailData | null>(null);
  const [detailArabicLoading, setDetailArabicLoading] = useState(false);
  const [sharePayload, setSharePayload] = useState<MushafShareVersePayload | null>(null);

  // Audio player state (supports full-surah sequential playback + single ayah play)
  const [playerVisible, setPlayerVisible] = useState(false);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [activeAyahIndex, setActiveAyahIndex] = useState<number>(0);
  const [fullSurahAutoAdvance, setFullSurahAutoAdvance] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [repeatMode, setRepeatMode] = useState(false);
  const [ayahProgress, setAyahProgress] = useState<number>(0);
  const [playingTTS, setPlayingTTS] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();
  const { markSurahAsRead } = useReadingProgress();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioSessionRef = useRef(0);

  const selectedQori = getQoriById(settings.selectedQoriId);
  const activeTafsir =
    MUSHAF_TAFSIR_OPTIONS.find((opt) => opt.id === settings.tafsirSource) ||
    MUSHAF_TAFSIR_OPTIONS[0];
  const arabicFontPx = getArabicFontPxFromLevel(settings.arabicFontSizeLevel);
  const translationFontPx = getTranslationFontPxFromLevel(settings.translationFontSizeLevel);
  const arabicFontClass = getMushafFontClass(settings.fontFamily);

  // Sync flipbook page & clean up audio when surah changes
  useEffect(() => {
    audioSessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      try {
        audioRef.current.currentTime = 0;
      } catch {
        // Ignore media reset error
      }
      audioRef.current = null;
    }
    stopActiveTranslationAudio();
    setPlayingAyah(null);
    setPlayingTTS(null);
    setIsPaused(false);
    setAyahProgress(0);
    setActiveWordIndex(undefined);
    setTimingData(null);

    const paramPage = parseInt(searchParams.get('page') || '', 10);
    if (!Number.isNaN(paramPage) && paramPage >= 1 && paramPage <= 604) {
      setFlipbookPage(paramPage);
    } else {
      setFlipbookPage(SURAH_META_MAP[surahNum]?.startPage || 1);
    }
    setActiveAyahIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surahNum]);

  useEffect(() => {
    setTranslationLang(getQuranEditionForLanguage(currentLanguage));
    setHasManualTranslationChange(false);
  }, [currentLanguage]);

  useEffect(() => {
    return () => {
      audioSessionRef.current += 1;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        try {
          audioRef.current.currentTime = 0;
        } catch {
          // Ignore media reset error
        }
        audioRef.current = null;
      }
      stopActiveTranslationAudio();
    };
  }, []);

  // Load Surah Data
  const load = async () => {
    if (!number) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetchSurahWithTranslation(surahNum, translationLang);
      setData(res);
      setSourceMeta((res as any)?._sourceMeta || null);
      const ayahCount = res?.[0]?.ayahs?.length || 10;
      const estimatedPages = Math.max(1, Math.round(ayahCount / 15));
      markSurahAsRead(surahNum, estimatedPages);
      if (res?.[0]?.englishName) {
        recordLastSurah(surahNum, res[0].englishName, 1, res[0].name);
      }
      if (availableTranslations.length === 0) {
        const editions = await fetchTranslationEditions();
        setAvailableTranslations(editions);
      }
    } catch (err: any) {
      console.error('Failed to load surah:', err);
      setError(err.message || t('failedToLoadSurahData' as TranslationKeys));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surahNum, translationLang]);

  // Bug B fix: Removed Gemini AI slice(0, 60) translation loop.
  // All ayahs in every surah now consistently use official editions from quranService.ts.

  // Lazy-load Mp3Quran.net API v4 ayah/word timings for current surah + qori
  useEffect(() => {
    let cancelled = false;
    const query = selectedQori.mp3quranV4Code || selectedQori.mp3quranV4Query || selectedQori.name;
    void fetchMp3QuranV4SurahTimings(query, surahNum).then((res) => {
      if (!cancelled) {
        setTimingData(res);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [surahNum, selectedQori.mp3quranV4Code, selectedQori.mp3quranV4Query, selectedQori.name]);

  useEffect(() => {
    if (playingAyah === null || isPaused) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const updateProgress = () => {
      const audio = audioRef.current;
      if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        const ratio = Math.min(1, audio.currentTime / audio.duration);
        setAyahProgress(ratio);

        // If Mp3Quran v4 word-timings are available for the currently playing ayah, sync exact word index
        const currentAyahObj = data?.[0]?.ayahs?.[activeAyahIndex];
        if (currentAyahObj && timingData?.wordTimings?.length) {
          const ayahSpan = timingData.ayahTimings.find(
            (t) => t.ayah === currentAyahObj.numberInSurah
          );
          if (ayahSpan) {
            const relativeMs = ayahSpan.startMs + audio.currentTime * 1000;
            setActiveWordIndex(
              findActiveWordIndexFromTimings(
                timingData.wordTimings,
                currentAyahObj.numberInSurah,
                relativeMs
              )
            );
          } else {
            setActiveWordIndex(undefined);
          }
        } else {
          setActiveWordIndex(undefined);
        }
      }
      rafRef.current = requestAnimationFrame(updateProgress);
    };

    rafRef.current = requestAnimationFrame(updateProgress);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [playingAyah, isPaused, data, activeAyahIndex, timingData]);

  const stopAudio = useCallback(() => {
    audioSessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      try {
        audioRef.current.currentTime = 0;
      } catch {
        // Ignore media reset error
      }
      audioRef.current = null;
    }
    stopActiveTranslationAudio();
    setPlayingAyah(null);
    setPlayingTTS(null);
    setIsPaused(false);
    setAyahProgress(0);
    setActiveWordIndex(undefined);
  }, []);

  const playAyahAtIndex = useCallback(
    (index: number, autoAdvance: boolean) => {
      const ayahs = data?.[0]?.ayahs || [];
      if (!ayahs[index]) {
        stopAudio();
        return;
      }

      const targetAyah = ayahs[index];
      stopActiveTranslationAudio();
      setPlayingTTS(null);
      if (audioRef.current) {
        audioRef.current.pause();
        try {
          audioRef.current.currentTime = 0;
        } catch {
          // Ignore reset error
        }
      }

      const sessionId = ++audioSessionRef.current;
      setPlayerVisible(true);
      setActiveAyahIndex(index);
      setFullSurahAutoAdvance(autoAdvance);
      setPlayingAyah(targetAyah.number);
      setIsPaused(false);
      setAyahProgress(0);

      if (data?.[0]?.englishName) {
        recordLastSurah(
          surahNum,
          data[0].englishName,
          targetAyah.numberInSurah || 1,
          data[0].name
        );
      }

      const candidates = buildQuranAyahAudioCandidates({
        ayahNumber: targetAyah.number,
        surahNumber: surahNum,
        ayahInSurah: targetAyah.numberInSurah,
        qoriFolder: selectedQori.everyayahFolder,
        qoriEdition: selectedQori.alquranEdition,
      });

      void playAudioWithFallback({
        urls: candidates,
        isCancelled: () => audioSessionRef.current !== sessionId,
        onAudioCreated: (audio) => {
          audio.playbackRate = playbackRate;
          audioRef.current = audio;
        },
        onTimeUpdate: (audio) => {
          if (audioSessionRef.current !== sessionId) return;
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            setAyahProgress(Math.min(1, audio.currentTime / audio.duration));
          }
        },
        onEnded: () => {
          if (audioSessionRef.current !== sessionId) return;
          if (repeatMode) {
            playAyahAtIndex(index, autoAdvance);
            return;
          }
          if (autoAdvance && index + 1 < ayahs.length) {
            playAyahAtIndex(index + 1, true);
          } else {
            setPlayingAyah(null);
            setIsPaused(false);
            setAyahProgress(0);
          }
        },
        onAllFailed: () => {
          if (audioSessionRef.current !== sessionId) return;
          setPlayingAyah(null);
          setIsPaused(false);
          setAyahProgress(0);
        },
      });
    },
    [data, playbackRate, repeatMode, selectedQori, stopAudio, surahNum]
  );

  // Header Play button: plays full surah from ayah 1 (or resumes active)
  const handleTogglePlayFullSurah = () => {
    if (playingAyah !== null) {
      if (isPaused) {
        void audioRef.current?.play();
        setIsPaused(false);
      } else {
        audioRef.current?.pause();
        setIsPaused(true);
      }
      return;
    }
    playAyahAtIndex(0, true);
  };

  const handlePlaySingleAyah = (ayahNum: number) => {
    const ayahs = data?.[0]?.ayahs || [];
    const idx = ayahs.findIndex((a: any) => a.number === ayahNum);
    if (idx === -1) return;
    if (playingAyah === ayahNum && !isPaused) {
      audioRef.current?.pause();
      setIsPaused(true);
      return;
    }
    if (playingAyah === ayahNum && isPaused) {
      void audioRef.current?.play();
      setIsPaused(false);
      return;
    }
    playAyahAtIndex(idx, false);
  };

  const handleCycleSpeed = () => {
    const speeds = [0.75, 1, 1.25, 1.5];
    const nextIdx = (speeds.indexOf(playbackRate) + 1) % speeds.length;
    const nextRate = speeds[nextIdx];
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  // Translation Audio: QuranEnc static MP3 -> slow Web Speech TTS fallback (rate 0.78, pitch 1.0)
  const handleTTS = async (text: string, ayahNum: number) => {
    const wasPlaying = playingTTS === ayahNum;
    stopAudio();
    if (wasPlaying) {
      setPlayingTTS(null);
      return;
    }
    const ayahs = data?.[0]?.ayahs || [];
    const targetAyah = ayahs.find((a: any) => a.number === ayahNum);
    const sessionId = ++audioSessionRef.current;
    setPlayingTTS(ayahNum);
    try {
      await playTranslationAudioWithFallback({
        surahNumber: surahNum,
        ayahNumber: targetAyah?.numberInSurah,
        translationText: text,
        languageCode: currentLanguage,
        isCancelled: () => audioSessionRef.current !== sessionId,
        onAudioCreated: (audio) => {
          audioRef.current = audio;
        },
        onEnded: () => {
          if (audioSessionRef.current === sessionId) {
            setPlayingTTS(null);
          }
        },
      });
    } catch {
      if (audioSessionRef.current === sessionId) {
        setPlayingTTS(null);
      }
    }
  };

  const handleChangeMode = (nextMode: MushafReadingMode) => {
    stopAudio();
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('mode', nextMode);
    if (nextMode === 'flipbook') {
      nextParams.set('page', String(flipbookPage));
    } else {
      nextParams.delete('page');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleFlipbookPageChange = (nextPage: number) => {
    if (nextPage !== flipbookPage) {
      stopAudio();
    }
    setFlipbookPage(nextPage);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('mode', 'flipbook');
    nextParams.set('page', String(nextPage));
    setSearchParams(nextParams, { replace: true });
  };

  const findSurahForPage = (page: number): number => {
    const match = Object.values(SURAH_META_MAP).find(
      (s) => page >= s.startPage && page <= s.endPage
    );
    return match?.number || 1;
  };

  // Open Ayah Detail Pop-up from ANY mode (list, flipbook, full pages)
  const openAyahDetailFromList = (index: number) => {
    if (!data) return;
    const ar = data[0]?.ayahs?.[index];
    if (!ar) return;
    const tr = data[1]?.ayahs?.[index]?.text || '';
    const lt = data[2]?.ayahs?.[index]?.text || '';
    setDetailArabicLoading(false);
    setDetailAyah({
      surahNumber: data[0].number,
      surahName: SURAH_META_MAP[data[0].number]?.latinName || data[0].englishName,
      surahArabicName: data[0].name,
      totalAyahsInSurah: data[0].numberOfAyahs || data[0].ayahs.length,
      ayahNumberInSurah: ar.numberInSurah,
      globalAyahNumber: ar.number,
      arabic: ar.text,
      latin: lt,
      translation: formatHonorifics(tr),
    });
  };

  const openAyahDetailFromPage = async (
    ayah: QuranPageAyah,
    knownTranslation?: string,
    arabicMissing: boolean = false
  ) => {
    const meta = SURAH_META_MAP[ayah.surah.number];
    const initialArabic = arabicMissing ? '' : ayah.text;
    setDetailArabicLoading(!initialArabic);
    // Immediate open with available data (NEVER placing translation text inside arabic)
    setDetailAyah({
      surahNumber: ayah.surah.number,
      surahName: meta?.latinName || ayah.surah.englishName,
      surahArabicName: ayah.surah.name,
      totalAyahsInSurah: ayah.surah.numberOfAyahs || 7,
      ayahNumberInSurah: ayah.numberInSurah,
      globalAyahNumber: ayah.number,
      arabic: initialArabic,
      latin: '',
      translation: knownTranslation ? formatHonorifics(knownTranslation) : mushafUi.loadingTranslation,
    });

    // Hydrate Arabic Uthmani, official translation & Latin transliteration accurately
    const enriched = await fetchAyahSingleEditions(
      ayah.surah.number,
      ayah.numberInSurah,
      translationLang
    );
    setDetailArabicLoading(false);
    if (enriched) {
      setDetailAyah((prev) =>
        prev &&
        prev.surahNumber === ayah.surah.number &&
        prev.ayahNumberInSurah === ayah.numberInSurah
          ? {
              ...prev,
              arabic: enriched.arabic || prev.arabic,
              translation: formatHonorifics(enriched.translation || prev.translation),
              latin: enriched.transliteration || '',
              globalAyahNumber: enriched.globalAyahNumber || prev.globalAyahNumber,
            }
          : prev
      );
    }
  };

  const handleNavigateDetailAyah = async (nextAyahInSurah: number) => {
    if (!detailAyah) return;
    if (data && detailAyah.surahNumber === data[0]?.number) {
      const idx = data[0].ayahs.findIndex((a: any) => a.numberInSurah === nextAyahInSurah);
      if (idx !== -1) {
        openAyahDetailFromList(idx);
        return;
      }
    }
    const enriched = await fetchAyahSingleEditions(
      detailAyah.surahNumber,
      nextAyahInSurah,
      translationLang
    );
    if (enriched) {
      setDetailAyah({
        ...detailAyah,
        ayahNumberInSurah: nextAyahInSurah,
        globalAyahNumber: enriched.globalAyahNumber,
        arabic: enriched.arabic,
        translation: formatHonorifics(enriched.translation),
        latin: enriched.transliteration,
      });
    }
  };

  const copyAyah = (ayah: any, trans: string) => {
    const surahLabel = SURAH_META_MAP[surahNum]?.latinName || data[0].englishName;
    const text = `${surahLabel} · Ayat ${ayah.numberInSurah}\n\n${ayah.text}\n\n"${trans}"\n\nshare via IQRO QURAN`;
    void navigator.clipboard.writeText(text);
    setCopiedId(ayah.number);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = () => {
    if (!data) return;
    const arabicEd = data[0];
    const translationEd = data[1];
    const transliterationEd = data[2];
    let content = `Surah ${arabicEd.englishName} (${arabicEd.name})\n========================================\n\n`;
    arabicEd.ayahs.forEach((ayah: any, index: number) => {
      content += `[${ayah.numberInSurah}] ${ayah.text}\n`;
      if (transliterationEd?.ayahs[index]?.text) {
        content += `${transliterationEd.ayahs[index].text}\n`;
      }
      if (translationEd?.ayahs[index]?.text) {
        content += `"${translationEd.ayahs[index].text}"\n`;
      }
      content += `\n`;
    });
    content += `\n${t('downloadedFromIqroQuranDigital' as TranslationKeys)}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Surah_${arabicEd.number}_${arabicEd.englishName}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading && readingMode === 'list') {
    return (
      <div className="flex flex-col items-center justify-center h-full py-48 gap-6">
        <Loader2 className="animate-spin text-[#146c43]" size={52} />
        <p className="text-slate-500 font-semibold text-base animate-pulse">
          {t('connectingToMushaf' as TranslationKeys)}...
        </p>
      </div>
    );
  }

  if (error && readingMode === 'list') {
    return (
      <div className="p-16 text-center">
        <ErrorMessage message={error} />
      </div>
    );
  }

  const arabicEd = data?.[0];
  const translationEd = data?.[1];
  const transliterationEd = data?.[2];
  const activeFlipbookSurahNum =
    readingMode === 'flipbook' ? findSurahForPage(flipbookPage) : surahNum;
  const surahMeta = SURAH_META_MAP[surahNum];
  const activeFlipbookSurahMeta = SURAH_META_MAP[activeFlipbookSurahNum] || surahMeta;
  const surahDisplayName =
    readingMode === 'flipbook'
      ? activeFlipbookSurahMeta?.latinName || `Surah ${activeFlipbookSurahNum}`
      : surahMeta?.latinName || arabicEd?.englishName || `Surah ${surahNum}`;
  const isDarkGlobal = theme === 'dark' || settings.readingTheme === 'dark';
  const isSepia = settings.readingTheme === 'sepia' && !isDarkGlobal;
  const softTheme = getSoftThemePreset(settings.softTheme);
  const softSurfaceStyle: React.CSSProperties | undefined =
    isDarkGlobal || isSepia
      ? undefined
      : {
          backgroundColor: softTheme.bg,
          color: softTheme.ink,
        };
  const headerSurfaceStyle: React.CSSProperties | undefined =
    isDarkGlobal || isSepia
      ? undefined
      : {
          backgroundColor: `${softTheme.surface}f2`,
          borderColor: softTheme.border,
          color: softTheme.ink,
        };
  const activePlayingMeta = arabicEd?.ayahs?.[activeAyahIndex];
  const activeLangLabel = getLanguageDisplayName(currentLanguage);

  return (
    <div
      style={softSurfaceStyle}
      className={`max-w-4xl mx-auto pb-44 px-2 sm:px-5 rounded-3xl transition-colors ${
        isSepia ? 'bg-[#f6efe2] text-[#2b2116] py-2' : !isDarkGlobal ? `${softTheme.cssClass} py-2` : ''
      }`}
    >
      <PageSEO
        title={`Surah ${surahDisplayName} (${activeFlipbookSurahNum}) – Mushaf & Terjemahan - IQRO QURAN`}
        description={`Baca Surah ${surahDisplayName} lengkap dengan teks Arab Utsmani, 4 mode baca Mushaf, terjemahan multi-bahasa, bookmark, dan audio murottal per ayat.`}
        keywords={`surah ${surahDisplayName}, surah ${activeFlipbookSurahNum}, baca alquran, terjemahan ${surahDisplayName}, mushaf digital, audio murottal, iqro quran`}
        path={`/surah/${activeFlipbookSurahNum}`}
      />
      {/* Redesigned Mushaf Header Bar */}
      <MushafHeaderBar
        titleLabel={`${activeFlipbookSurahNum}. ${surahDisplayName}`}
        pageLabel={`${mushafUi.pageLabel} ${readingMode === 'flipbook' ? flipbookPage : surahMeta?.startPage || 1}`}
        juzLabel={`${mushafUi.juzLabel} ${activeFlipbookSurahMeta?.juzStart || 1}`}
        readingMode={readingMode}
        onChangeMode={handleChangeMode}
        onOpenSurahDropdown={() => setSurahDropdownOpen(true)}
        onTogglePlaySurah={handleTogglePlayFullSurah}
        isPlayingSurah={playingAyah !== null && !isPaused}
        onOpenInfo={() => setInfoModalOpen(true)}
        onOpenSettings={() => setSettingsModalOpen(true)}
        isFullscreen={isReadingMode}
        onToggleFullscreen={() => setReadingMode(!isReadingMode)}
        isTajwidActive={settings.scriptMode === 'tajwid'}
        onOpenTajwidInfo={() => setTajwidModalOpen(true)}
        languageCode={currentLanguage}
        surfaceStyle={headerSurfaceStyle}
      />

      {/* ========== MODE 1: FLIPBOOK ARABIC-ONLY (RTL Swipe/Click) ========== */}
      {readingMode === 'flipbook' && (
        <MushafFlipbookView
          currentPage={flipbookPage}
          onPageChange={handleFlipbookPageChange}
          settings={settings}
          activePlayingAyahNumber={playingAyah}
          onAyahClick={(ayah) => void openAyahDetailFromPage(ayah)}
          languageCode={currentLanguage}
        />
      )}

      {/* ========== MODE 2: ARABIC FULL-PAGE SCROLLING ========== */}
      {readingMode === 'arabic-pages' && (
        <MushafFullPagesView
          mode="arabic"
          scopeType="surah"
          scopeNumber={surahNum}
          translationEdition={translationLang}
          translationLabel={activeLangLabel}
          settings={settings}
          activePlayingAyahNumber={playingAyah}
          onAyahClick={(ayah) => void openAyahDetailFromPage(ayah)}
          languageCode={currentLanguage}
        />
      )}

      {/* ========== MODE 3: TRANSLATION FULL-PAGE SCROLLING ========== */}
      {readingMode === 'translation-pages' && (
        <MushafFullPagesView
          mode="translation"
          scopeType="surah"
          scopeNumber={surahNum}
          translationEdition={translationLang}
          translationLabel={activeLangLabel}
          settings={settings}
          activePlayingAyahNumber={playingAyah}
          onAyahClick={(ayah, trText, arabicMissing) =>
            void openAyahDetailFromPage(ayah, trText, arabicMissing)
          }
          languageCode={currentLanguage}
        />
      )}

      {/* ========== MODE 4: DEFAULT LIST / 1-PAGE PER SURAH ========== */}
      {readingMode === 'list' && arabicEd && (
        <>
          {/* Compact Surah Title Banner */}
          <div className="bg-white dark:bg-dark-blue-card rounded-3xl p-5 mb-6 shadow-sm border border-[#e3ebe5] dark:border-slate-800 text-center relative overflow-hidden">
            <div className="absolute left-2 top-1/2 -translate-y-1/2 z-10">
              {surahNum > 1 && (
                <button
                  onClick={() => navigate(`/surah/${surahNum - 1}`)}
                  className="p-2 bg-[#edf2ef] dark:bg-emerald-900/30 text-[#146c43] dark:text-emerald-300 rounded-full hover:scale-105 transition min-h-[40px] min-w-[40px] flex items-center justify-center"
                  aria-label={t('previousSurah' as TranslationKeys)}
                >
                  <ChevronLeft size={24} />
                </button>
              )}
            </div>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 z-10">
              {surahNum < 114 && (
                <button
                  onClick={() => navigate(`/surah/${surahNum + 1}`)}
                  className="p-2 bg-[#edf2ef] dark:bg-emerald-900/30 text-[#146c43] dark:text-emerald-300 rounded-full hover:scale-105 transition min-h-[40px] min-w-[40px] flex items-center justify-center"
                  aria-label={t('nextSurah' as TranslationKeys)}
                >
                  <ChevronRight size={24} />
                </button>
              )}
            </div>

            <h1
              dir="rtl"
              lang="ar"
              className="font-mushaf-amiri text-4xl sm:text-5xl text-[#146c43] dark:text-emerald-300 leading-[1.85] mb-0.5"
            >
              {arabicEd.name}
            </h1>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              {surahDisplayName}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
              {arabicEd.revelationType === 'Medinan' ? mushafUi.madaniyah : mushafUi.makkiyah} ·{' '}
              {arabicEd.numberOfAyahs} {t('ayahSuffix' as TranslationKeys)} · {mushafUi.tabPage}{' '}
              {surahMeta?.startPage}–{surahMeta?.endPage}
            </p>
          </div>

          {/* Slim Secondary Toggle Row (Latin, Translation, Language, Download) */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowLatin((v) => !v)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  showLatin
                    ? 'bg-[#146c43] text-white'
                    : 'bg-[#edf2ef] dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {showLatin ? <EyeOff size={13} /> : <Eye size={13} />}
                {mushafUi.latinBtn}
              </button>
              <button
                type="button"
                onClick={() => setShowTranslation((v) => !v)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  showTranslation
                    ? 'bg-[#146c43] text-white'
                    : 'bg-[#edf2ef] dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {showTranslation ? <EyeOff size={13} /> : <Eye size={13} />}
                {mushafUi.translationLabel}
              </button>

              {showTranslation && availableTranslations.length > 0 && (
                <div className="inline-flex items-center gap-1.5 bg-[#edf2ef] dark:bg-slate-800 px-3 py-1 rounded-full">
                  <Languages size={13} className="text-[#146c43] dark:text-emerald-400" />
                  <select
                    value={translationLang}
                    onChange={(e) => {
                      setTranslationLang(e.target.value);
                      setHasManualTranslationChange(true);
                    }}
                    className="bg-transparent text-xs font-medium outline-none cursor-pointer max-w-[140px] py-1 text-slate-800 dark:text-slate-200"
                    aria-label={t('selectTranslationLanguage' as TranslationKeys)}
                  >
                    {availableTranslations.map((et) => (
                      <option key={et.identifier} value={et.identifier}>
                        {et.name} ({et.language})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleDownload}
              className="px-3 py-2 rounded-full bg-[#edf2ef] dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-[#146c43] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              aria-label={t('downloadSurahContent' as TranslationKeys)}
            >
              <Download size={14} /> {mushafUi.downloadTxtBtn}
            </button>
          </div>

          {arabicEd.number !== 1 && arabicEd.number !== 9 && (
            <div className="text-center py-6 mb-8 border-y border-[#e1ece5] dark:border-emerald-900/30">
              <p
                dir="rtl"
                lang="ar"
                className={`${arabicFontClass} text-3xl sm:text-4xl text-slate-900 dark:text-white leading-[2.2]`}
              >
                {BISMILLAH_DISPLAY_AR}
              </p>
            </div>
          )}

          {/* Ayah List matching PDF p.5 clean hairline style */}
          <div className="divide-y divide-[#e3ece6] dark:divide-slate-800">
            {arabicEd.ayahs.map((ayah: any, index: number) => {
              const verseText = stripLeadingBismillah(
                ayah.text,
                arabicEd.number,
                ayah.numberInSurah
              );

              const rawTranslationText = translationEd.ayahs[index]?.text || '';
              const translationText = rawTranslationText;
              const formattedTranslation = formatHonorifics(translationText);
              const latinText = transliterationEd?.ayahs[index]?.text || '';
              const isBookmarkedAyah = isBookmarked(ayah.number);
              const isActivePlayingAyah = playingAyah === ayah.number;

              return (
                <div
                  key={ayah.number}
                  className={`py-6 px-3 sm:px-5 transition-colors rounded-2xl ${
                    isActivePlayingAyah
                      ? 'bg-[#e8f3ec] dark:bg-emerald-900/25 ring-1 ring-[#146c43]/30'
                      : 'hover:bg-[#f7faf8] dark:hover:bg-slate-800/30'
                  }`}
                >
                  {/* Top action row matching PDF p.5 */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <button
                      type="button"
                      onClick={() => openAyahDetailFromList(index)}
                      className="text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-[#146c43] tabular-nums"
                    >
                      {surahNum}:{ayah.numberInSurah}
                    </button>

                    <div className="flex items-center gap-1 sm:gap-1.5 text-slate-600 dark:text-slate-400">
                      <button
                        type="button"
                        onClick={() => handlePlaySingleAyah(ayah.number)}
                        aria-label={t('playAyahMurottal' as TranslationKeys)}
                        className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full transition-colors ${
                          isActivePlayingAyah && !isPaused
                            ? 'bg-[#146c43] text-white'
                            : 'hover:bg-[#edf2ef] dark:hover:bg-slate-800'
                        }`}
                      >
                        {isActivePlayingAyah && !isPaused ? <Pause size={17} /> : <Play size={17} />}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          isBookmarkedAyah ? removeBookmark(ayah.number) : addBookmark(ayah, arabicEd)
                        }
                        aria-label={
                          isBookmarkedAyah
                            ? t('removeBookmark' as TranslationKeys)
                            : t('addBookmark' as TranslationKeys)
                        }
                        className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full transition-colors ${
                          isBookmarkedAyah
                            ? 'text-[#146c43] bg-[#e8f3ec] dark:bg-emerald-900/40'
                            : 'hover:bg-[#edf2ef] dark:hover:bg-slate-800'
                        }`}
                      >
                        <Bookmark size={17} fill={isBookmarkedAyah ? 'currentColor' : 'none'} />
                      </button>
                      {showTranslation && (
                        <button
                          type="button"
                          onClick={() => void handleTTS(translationText, ayah.number)}
                          title={t('listenTranslation' as TranslationKeys)}
                          aria-label={t('listenTranslation' as TranslationKeys)}
                          className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full transition-colors ${
                            playingTTS === ayah.number
                              ? 'bg-sky-700 text-white'
                              : 'hover:bg-[#edf2ef] dark:hover:bg-slate-800'
                          }`}
                        >
                          <Volume2 size={17} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => copyAyah(ayah, formattedTranslation)}
                        aria-label={t('copyAyah' as TranslationKeys)}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-[#edf2ef] dark:hover:bg-slate-800 transition-colors"
                      >
                        {copiedId === ayah.number ? (
                          <Check size={17} className="text-[#146c43]" />
                        ) : (
                          <Copy size={17} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSharePayload({
                            surahNumber: surahNum,
                            surahName: surahDisplayName,
                            ayahNumber: ayah.numberInSurah,
                            arabic: ayah.text,
                            translation: formattedTranslation,
                            latin: latinText,
                          })
                        }
                        aria-label={t('shareAyah' as TranslationKeys)}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-[#edf2ef] dark:hover:bg-slate-800 transition-colors"
                      >
                        <Share2 size={17} />
                      </button>
                    </div>
                  </div>

                  {/* Clickable Arabic Verse (opens AyahDetailModal) */}
                  <RtlHighlightedAyah
                    verseText={verseText}
                    isPlaying={isActivePlayingAyah && !isPaused}
                    progress={isActivePlayingAyah ? ayahProgress : 0}
                    activeWordIndex={isActivePlayingAyah ? activeWordIndex : undefined}
                    ayahNumberInSurah={ayah.numberInSurah}
                    ayahCircleAriaLabel={`${t('ayahCircleLabel' as TranslationKeys)} ${ayah.numberInSurah}`}
                    fontSize={arabicFontPx}
                    fontFamilyClass={arabicFontClass}
                    scriptMode={settings.scriptMode}
                    onAyahClick={() => openAyahDetailFromList(index)}
                  />

                  {/* Latin & Translation */}
                  <div className="mt-4 space-y-2.5">
                    {showLatin && latinText && (
                      <p className="text-[#146c43] dark:text-emerald-400 italic text-sm sm:text-base leading-relaxed text-right">
                        {latinText}
                      </p>
                    )}
                    {showTranslation && formattedTranslation && (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => openAyahDetailFromList(index)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') openAyahDetailFromList(index);
                        }}
                        className="cursor-pointer space-y-2"
                      >
                        <p
                          className="text-slate-700 dark:text-slate-300 leading-relaxed"
                          style={{ fontSize: `${translationFontPx}px` }}
                        >
                          {formattedTranslation}
                        </p>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#146c43] dark:text-slate-400">
                          <BookOpen size={13} /> Tafsir
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Subtle edition & source credibility caption */}
          <div className="mt-6 pt-4 border-t border-[#e3ebe5] dark:border-slate-800 text-center">
            <p className="text-[10px] sm:text-[11px] text-slate-500/90 dark:text-slate-400/90">
              Teks &amp; Terjemahan: QuranEnc.com / IslamHouse ({sourceMeta?.arabicSource || 'Uthmani'} ·{' '}
              {sourceMeta?.translationSource || 'QuranEnc / Kemenag RI'}) · Audio: MP3Quran.net v4
              {timingData?.wordTimings?.length ? ' (Sync Kata Aktif)' : ''}
            </p>
          </div>
        </>
      )}

      {/* Floating Full-Surah Murottal Player */}
      <FloatingMurotalPlayer
        visible={playerVisible}
        isPlaying={playingAyah !== null && !isPaused}
        surahName={surahDisplayName}
        ayahLabel={
          activePlayingMeta
            ? `${mushafUi.ayahPrefix} ${activePlayingMeta.numberInSurah}`
            : mushafUi.basmalahLabel
        }
        qoriName={selectedQori.name}
        progress={ayahProgress}
        playbackRate={playbackRate}
        repeatMode={repeatMode}
        languageCode={currentLanguage}
        onTogglePlay={handleTogglePlayFullSurah}
        onPrevAyah={() =>
          activeAyahIndex > 0 && playAyahAtIndex(activeAyahIndex - 1, fullSurahAutoAdvance)
        }
        onNextAyah={() =>
          arabicEd &&
          activeAyahIndex + 1 < arabicEd.ayahs.length &&
          playAyahAtIndex(activeAyahIndex + 1, fullSurahAutoAdvance)
        }
        onToggleRepeat={() => setRepeatMode((r) => !r)}
        onCycleSpeed={handleCycleSpeed}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onClose={() => {
          stopAudio();
          setPlayerVisible(false);
        }}
      />

      {/* Surah Dropdown Navigation Drawer */}
      <SurahDropdownModal
        isOpen={surahDropdownOpen}
        onClose={() => setSurahDropdownOpen(false)}
        currentSurahNumber={activeFlipbookSurahNum}
        currentSurahAyahCount={
          activeFlipbookSurahNum === surahNum ? arabicEd?.numberOfAyahs || 7 : undefined
        }
        currentPage={flipbookPage}
        languageCode={currentLanguage}
        onSelectSurah={(nextSurah, targetAyah) => {
          const qs = readingMode !== 'list' ? `?mode=${readingMode}` : '';
          navigate(`/surah/${nextSurah}${qs}`);
          if (targetAyah && nextSurah === surahNum) {
            const idx = arabicEd?.ayahs?.findIndex((a: any) => a.numberInSurah === targetAyah);
            if (idx !== undefined && idx >= 0) openAyahDetailFromList(idx);
          }
        }}
        onSelectJuz={(juzNum) => navigate(`/juz/${juzNum}`)}
        onSelectPage={(pageNum) => {
          const targetSurah = findSurahForPage(pageNum);
          navigate(`/surah/${targetSurah}?mode=flipbook&page=${pageNum}`);
        }}
      />

      {/* Surah Info / History & Tafsir Bottom Sheet */}
      <SurahInfoModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        surahNumber={activeFlipbookSurahNum}
        englishName={
          activeFlipbookSurahNum === surahNum
            ? arabicEd?.englishName
            : activeFlipbookSurahMeta?.latinName
        }
        englishNameTranslation={
          activeFlipbookSurahNum === surahNum ? arabicEd?.englishNameTranslation : undefined
        }
        revelationType={
          activeFlipbookSurahNum === surahNum ? arabicEd?.revelationType : undefined
        }
        numberOfAyahs={
          activeFlipbookSurahNum === surahNum ? arabicEd?.numberOfAyahs : undefined
        }
        activeAyahInSurah={
          activeFlipbookSurahNum === surahNum ? activePlayingMeta?.numberInSurah || 1 : 1
        }
        tafsirId={activeTafsir.quranComTafsirId}
        tafsirSource={settings.tafsirSource}
        languageCode={currentLanguage}
      />

      {/* Mushaf Settings Modal (with Themes tab & all 3 Tafsir sources) */}
      <MushafSettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        settings={settings}
        onUpdate={updateSettings}
        activeLanguageLabel={activeLangLabel}
        translationSourceLabel={
          availableTranslations.find((et) => et.identifier === translationLang)?.name ||
          translationLang
        }
        languageCode={currentLanguage}
      />

      {/* Color-Coded Tajwid Guide Modal */}
      <TajwidInfoModal
        isOpen={tajwidModalOpen}
        onClose={() => setTajwidModalOpen(false)}
        isTajwidActive={settings.scriptMode === 'tajwid'}
        onToggleTajwid={() =>
          updateSettings({ scriptMode: settings.scriptMode === 'tajwid' ? 'usmani' : 'tajwid' })
        }
        languageCode={currentLanguage}
      />

      {/* Ayah Click Detail Pop-up */}
      <AyahDetailModal
        isOpen={Boolean(detailAyah)}
        onClose={() => {
          stopAudio();
          setDetailAyah(null);
        }}
        ayah={detailAyah}
        arabicLoading={detailArabicLoading}
        onRetryArabic={() => {
          if (!detailAyah) return;
          setDetailArabicLoading(true);
          void fetchAyahSingleEditions(
            detailAyah.surahNumber,
            detailAyah.ayahNumberInSurah,
            translationLang
          )
            .then((enriched) => {
              if (enriched?.arabic) {
                setDetailAyah((prev) =>
                  prev &&
                  prev.surahNumber === detailAyah.surahNumber &&
                  prev.ayahNumberInSurah === detailAyah.ayahNumberInSurah
                    ? {
                        ...prev,
                        arabic: enriched.arabic,
                        translation: formatHonorifics(enriched.translation || prev.translation),
                        latin: enriched.transliteration || prev.latin,
                        globalAyahNumber: enriched.globalAyahNumber || prev.globalAyahNumber,
                      }
                    : prev
                );
              }
            })
            .finally(() => setDetailArabicLoading(false));
        }}
        languageCode={currentLanguage}
        qoriFolder={selectedQori.everyayahFolder}
        qoriEdition={selectedQori.alquranEdition}
        qoriName={selectedQori.name}
        arabicFontClass={arabicFontClass}
        scriptMode={settings.scriptMode}
        arabicFontSizePx={arabicFontPx}
        translationFontSizePx={translationFontPx}
        tafsirId={activeTafsir.quranComTafsirId}
        tafsirSource={settings.tafsirSource}
        autoPlayOnOpen={settings.autoPlayOnAyahClick}
        isBookmarked={detailAyah ? isBookmarked(detailAyah.globalAyahNumber) : false}
        onToggleBookmark={() => {
          if (!detailAyah) return;
          if (isBookmarked(detailAyah.globalAyahNumber)) {
            removeBookmark(detailAyah.globalAyahNumber);
          } else {
            const matchedAyah = arabicEd?.ayahs?.find(
              (a: any) => a.number === detailAyah.globalAyahNumber
            );
            if (matchedAyah && arabicEd) {
              addBookmark(matchedAyah, arabicEd);
            }
          }
        }}
        onNavigateAyah={(nextNo) => void handleNavigateDetailAyah(nextNo)}
        onShare={(payload) => setSharePayload(payload)}
      />

      {/* Upgraded Share Modal (Text + Canvas Image with 8 aspect ratios) */}
      <MushafShareModal
        isOpen={Boolean(sharePayload)}
        onClose={() => setSharePayload(null)}
        verse={sharePayload}
        languageCode={currentLanguage}
      />
    </div>
  );
};

export default SurahDetail;