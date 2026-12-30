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
  Eye,
  EyeOff,
  BookOpen,
} from 'lucide-react';
import {
  fetchJuz,
  fetchTranslationEditions,
  fetchAyahSingleEditions,
  QuranPageAyah,
} from '../services/quranService';
import { formatHonorifics } from '../utils/honorifics';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { useBookmarks } from '../contexts/BookmarkContext';
import { useTheme } from '../contexts/ThemeContext';
import { useUI } from '../contexts/UIContext';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { Ayah, Surah } from '../types';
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
  isExplicitLanguageSelected,
  resolveAccentLocale,
  speakWithWebSpeech,
  stopWebSpeech,
} from '../utils/webSpeech';
import {
  buildQuranAyahAudioCandidates,
  playAudioWithFallback,
} from '../utils/mediaPlayback';
import { recordLastJuz } from '../utils/lastLearning';
import {
  JUZ_PAGE_RANGES,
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

const JuzDetail: React.FC = () => {
  const { number } = useParams<{ number: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, currentLanguage } = useTranslation();
  const { theme } = useTheme();
  const { isReadingMode, setReadingMode } = useUI();
  const { settings, updateSettings } = useMushafSettings();
  const mushafUi = getMushafUI(currentLanguage);

  const juzNum = Math.max(1, Math.min(30, parseInt(number || '1', 10) || 1));
  const juzMeta = JUZ_PAGE_RANGES.find((j) => j.juz === juzNum) || JUZ_PAGE_RANGES[0];

  const initialModeParam = searchParams.get('mode') as MushafReadingMode | null;
  const readingMode: MushafReadingMode =
    initialModeParam && VALID_MODES.includes(initialModeParam)
      ? initialModeParam
      : 'list';
  const [flipbookPage, setFlipbookPage] = useState<number>(juzMeta.startPage);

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

  // Modals
  const [surahDropdownOpen, setSurahDropdownOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [tajwidModalOpen, setTajwidModalOpen] = useState(false);
  const [detailAyah, setDetailAyah] = useState<AyahDetailData | null>(null);
  const [detailArabicLoading, setDetailArabicLoading] = useState(false);
  const [sharePayload, setSharePayload] = useState<MushafShareVersePayload | null>(null);

  // Audio player state
  const [playerVisible, setPlayerVisible] = useState(false);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [activeAyahIndex, setActiveAyahIndex] = useState(0);
  const [fullAutoAdvance, setFullAutoAdvance] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [repeatMode, setRepeatMode] = useState(false);
  const [ayahProgress, setAyahProgress] = useState<number>(0);
  const [playingTTS, setPlayingTTS] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();
  const { markReadingActivity } = useReadingProgress();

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

  useEffect(() => {
    setFlipbookPage(juzMeta.startPage);
    setActiveAyahIndex(0);
  }, [juzMeta.startPage, juzNum]);

  useEffect(() => {
    setTranslationLang(getQuranEditionForLanguage(currentLanguage));
    setHasManualTranslationChange(false);
  }, [currentLanguage]);

  useEffect(() => {
    return () => {
      audioSessionRef.current += 1;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      audioRef.current?.pause();
      stopWebSpeech();
    };
  }, []);

  const load = async () => {
    if (!number) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetchJuz(juzNum, translationLang);
      setData(res);
      markReadingActivity();
      recordLastJuz(juzNum, 1);
      if (availableTranslations.length === 0) {
        const editions = await fetchTranslationEditions();
        setAvailableTranslations(editions);
      }
    } catch (err: any) {
      console.error('Failed to load juz:', err);
      setError(err.message || t('failedToLoadJuzData' as TranslationKeys));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [juzNum, translationLang]);

  // Removed Gemini AI slice(0, 60) translation loop; all Juz ayahs use official translations from quranService.ts.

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
        setAyahProgress(Math.min(1, audio.currentTime / audio.duration));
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
  }, [playingAyah, isPaused]);

  const stopAudio = useCallback(() => {
    audioSessionRef.current += 1;
    audioRef.current?.pause();
    audioRef.current = null;
    stopWebSpeech();
    setPlayingAyah(null);
    setPlayingTTS(null);
    setIsPaused(false);
    setAyahProgress(0);
  }, []);

  const playAyahAtIndex = useCallback(
    (index: number, autoAdvance: boolean) => {
      const ayahs: Ayah[] = data?.[0]?.ayahs || [];
      const target = ayahs[index];
      if (!target) {
        stopAudio();
        return;
      }
      stopWebSpeech();
      setPlayingTTS(null);
      audioRef.current?.pause();

      const sessionId = ++audioSessionRef.current;
      setPlayerVisible(true);
      setActiveAyahIndex(index);
      setFullAutoAdvance(autoAdvance);
      setPlayingAyah(target.number);
      setIsPaused(false);
      setAyahProgress(0);
      recordLastJuz(juzNum, target.numberInSurah || 1);

      const candidates = buildQuranAyahAudioCandidates({
        ayahNumber: target.number,
        surahNumber: target.surah?.number,
        ayahInSurah: target.numberInSurah,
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
    [data, juzNum, playbackRate, repeatMode, selectedQori, stopAudio]
  );

  const handleTogglePlayJuz = () => {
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
    const ayahs: Ayah[] = data?.[0]?.ayahs || [];
    const idx = ayahs.findIndex((a) => a.number === ayahNum);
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

  const handleTTS = async (text: string, ayahNum: number) => {
    stopAudio();
    if (playingTTS === ayahNum) {
      setPlayingTTS(null);
      return;
    }
    setPlayingTTS(ayahNum);
    try {
      const editionLanguage = availableTranslations.find(
        (et) => et.identifier === translationLang
      )?.language;
      const hasExplicitTarget = hasManualTranslationChange || isExplicitLanguageSelected();
      const targetLocale = await resolveAccentLocale({
        selectedLangCode: currentLanguage,
        editionLanguage,
        hasExplicitTarget,
      });
      const status = await speakWithWebSpeech({
        text,
        lang: targetLocale,
        isArabic: targetLocale.startsWith('ar'),
        rate: targetLocale.startsWith('ar') ? 0.88 : 0.95,
      });
      if (status !== 'interrupted') setPlayingTTS(null);
    } catch {
      setPlayingTTS(null);
    }
  };

  const handleChangeMode = (nextMode: MushafReadingMode) => {
    stopAudio();
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('mode', nextMode);
    setSearchParams(nextParams, { replace: true });
  };

  const openAyahDetailFromList = (index: number) => {
    const ar: Ayah | undefined = data?.[0]?.ayahs?.[index];
    if (!ar || !ar.surah) return;
    const tr = data?.[1]?.ayahs?.[index]?.text || '';
    const lt = data?.[2]?.ayahs?.[index]?.text || '';
    setDetailArabicLoading(false);
    setDetailAyah({
      surahNumber: ar.surah.number,
      surahName: SURAH_META_MAP[ar.surah.number]?.latinName || ar.surah.englishName,
      surahArabicName: ar.surah.name,
      totalAyahsInSurah: ar.surah.numberOfAyahs || 7,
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

  const copyAyah = (ayah: Ayah, trans: string) => {
    const surahName = ayah.surah?.englishName || t('surah' as TranslationKeys);
    const text = `${surahName} · Ayat ${ayah.numberInSurah}\n\n${ayah.text}\n\n"${trans}"\n\nshare via IQRO QURAN`;
    void navigator.clipboard.writeText(text);
    setCopiedId(ayah.number);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const findSurahForPage = (page: number): number => {
    const match = Object.values(SURAH_META_MAP).find(
      (s) => page >= s.startPage && page <= s.endPage
    );
    return match?.number || 1;
  };

  if (loading && readingMode === 'list') {
    return (
      <div className="flex flex-col items-center justify-center h-full py-48 gap-6">
        <Loader2 className="animate-spin text-[#146c43]" size={52} />
        <p className="text-slate-500 font-semibold text-base animate-pulse">
          {t('loadingJuz' as TranslationKeys, { juzNumber: number })}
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
  const firstSurahNum = arabicEd?.ayahs?.[0]?.surah?.number || findSurahForPage(juzMeta.startPage);
  const activeFlipbookSurahNum =
    readingMode === 'flipbook' ? findSurahForPage(flipbookPage) : firstSurahNum;
  const activeFlipbookSurahMeta = SURAH_META_MAP[activeFlipbookSurahNum];
  const headerTitleLabel =
    readingMode === 'flipbook' && activeFlipbookSurahMeta
      ? `${activeFlipbookSurahNum}. ${activeFlipbookSurahMeta.latinName}`
      : `${mushafUi.juzLabel} ${juzNum}`;
  const activeAyahObj: Ayah | undefined = arabicEd?.ayahs?.[activeAyahIndex];
  const activeLangLabel = getLanguageDisplayName(currentLanguage);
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
  let lastSurahNumber = -1;

  return (
    <div
      style={softSurfaceStyle}
      className={`max-w-4xl mx-auto pb-44 px-2 sm:px-5 rounded-3xl transition-colors ${
        isSepia ? 'bg-[#f6efe2] text-[#2b2116] py-2' : !isDarkGlobal ? `${softTheme.cssClass} py-2` : ''
      }`}
    >
      <PageSEO
        title={`Al-Qur'an Juz ${number || '1'} – Mushaf Digital & Terjemahan - IQRO QURAN`}
        description={`Baca Al-Qur'an Juz ${number || '1'} (halaman ${juzMeta.startPage}–${juzMeta.endPage}) lengkap dengan teks Utsmani, terjemahan, audio tilawah, dan bookmark ayat.`}
        keywords={`juz ${number || '1'}, alquran juz ${number || '1'}, mushaf digital, baca quran online, terjemahan alquran, iqro quran`}
        path={`/juz/${number || '1'}`}
      />
      <MushafHeaderBar
        titleLabel={headerTitleLabel}
        pageLabel={`${mushafUi.pageLabel} ${readingMode === 'flipbook' ? flipbookPage : juzMeta.startPage}`}
        juzLabel={`${mushafUi.tabPage} ${juzMeta.startPage}–${juzMeta.endPage}`}
        readingMode={readingMode}
        onChangeMode={handleChangeMode}
        onOpenSurahDropdown={() => setSurahDropdownOpen(true)}
        onTogglePlaySurah={handleTogglePlayJuz}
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

      {readingMode === 'flipbook' && (
        <MushafFlipbookView
          currentPage={flipbookPage}
          onPageChange={setFlipbookPage}
          settings={settings}
          activePlayingAyahNumber={playingAyah}
          onAyahClick={(ayah) => void openAyahDetailFromPage(ayah)}
          languageCode={currentLanguage}
        />
      )}

      {readingMode === 'arabic-pages' && (
        <MushafFullPagesView
          mode="arabic"
          scopeType="juz"
          scopeNumber={juzNum}
          translationEdition={translationLang}
          translationLabel={activeLangLabel}
          settings={settings}
          activePlayingAyahNumber={playingAyah}
          onAyahClick={(ayah) => void openAyahDetailFromPage(ayah)}
          languageCode={currentLanguage}
        />
      )}

      {readingMode === 'translation-pages' && (
        <MushafFullPagesView
          mode="translation"
          scopeType="juz"
          scopeNumber={juzNum}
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

      {readingMode === 'list' && arabicEd && (
        <>
          <div className="bg-white dark:bg-dark-blue-card rounded-3xl p-5 mb-6 shadow-sm border border-[#e3ebe5] dark:border-slate-800 text-center relative">
            <div className="absolute left-2 top-1/2 -translate-y-1/2">
              {juzNum > 1 && (
                <button
                  onClick={() => navigate(`/juz/${juzNum - 1}`)}
                  className="p-2 bg-[#edf2ef] dark:bg-emerald-900/30 text-[#146c43] dark:text-emerald-300 rounded-full min-h-[40px] min-w-[40px] flex items-center justify-center"
                  aria-label={t('previousJuz' as TranslationKeys)}
                >
                  <ChevronLeft size={24} />
                </button>
              )}
            </div>
            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              {juzNum < 30 && (
                <button
                  onClick={() => navigate(`/juz/${juzNum + 1}`)}
                  className="p-2 bg-[#edf2ef] dark:bg-emerald-900/30 text-[#146c43] dark:text-emerald-300 rounded-full min-h-[40px] min-w-[40px] flex items-center justify-center"
                  aria-label={t('nextJuz' as TranslationKeys)}
                >
                  <ChevronRight size={24} />
                </button>
              )}
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">
              {t('juz' as TranslationKeys)} {juzNum}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {juzMeta.startSurah} · {arabicEd.ayahs.length} {t('ayahSuffix' as TranslationKeys)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-6 px-1">
            <button
              type="button"
              onClick={() => setShowLatin((v) => !v)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                showLatin
                  ? 'bg-[#146c43] text-white'
                  : 'bg-[#edf2ef] dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {showLatin ? <EyeOff size={13} /> : <Eye size={13} />} {mushafUi.latinBtn}
            </button>
            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                showTranslation
                  ? 'bg-[#146c43] text-white'
                  : 'bg-[#edf2ef] dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {showTranslation ? <EyeOff size={13} /> : <Eye size={13} />} {mushafUi.translationLabel}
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

          <div className="space-y-2 divide-y divide-[#e3ece6] dark:divide-slate-800">
            {arabicEd.ayahs.map((ayah: Ayah, index: number) => {
              const showSurahHeader = ayah.surah.number !== lastSurahNumber;
              lastSurahNumber = ayah.surah.number;

              const verseText = stripLeadingBismillah(
                ayah.text,
                ayah.surah.number,
                ayah.numberInSurah
              );

              const rawTranslationText = translationEd.ayahs[index]?.text || '';
              const translationText = rawTranslationText;
              const formattedTranslation = formatHonorifics(translationText);
              const latinText = transliterationEd?.ayahs[index]?.text || '';
              const isBookmarkedAyah = isBookmarked(ayah.number);
              const isActivePlayingAyah = playingAyah === ayah.number;
              const surahLatin =
                SURAH_META_MAP[ayah.surah.number]?.latinName || ayah.surah.englishName;

              return (
                <React.Fragment key={ayah.number}>
                  {showSurahHeader && (
                    <div className="pt-8 pb-4 text-center">
                      <div className="mushaf-surah-banner rounded-2xl py-3 px-4 mb-3">
                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-mushaf-amiri text-3xl text-[#0f3d28] dark:text-emerald-200 leading-snug"
                        >
                          {ayah.surah.name}
                        </p>
                        <p className="text-xs font-bold text-[#146c43] dark:text-emerald-400">
                          {ayah.surah.number}. {surahLatin}
                        </p>
                      </div>
                      {ayah.numberInSurah === 1 &&
                        ayah.surah.number !== 1 &&
                        ayah.surah.number !== 9 && (
                          <p
                            dir="rtl"
                            lang="ar"
                            className={`${arabicFontClass} text-2xl sm:text-3xl text-slate-900 dark:text-white leading-[2.2]`}
                          >
                            {BISMILLAH_DISPLAY_AR}
                          </p>
                        )}
                    </div>
                  )}

                  <div
                    className={`py-5 px-3 sm:px-5 rounded-2xl transition-colors ${
                      isActivePlayingAyah
                        ? 'bg-[#e8f3ec] dark:bg-emerald-900/25 ring-1 ring-[#146c43]/30'
                        : 'hover:bg-[#f7faf8] dark:hover:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <button
                        type="button"
                        onClick={() => openAyahDetailFromList(index)}
                        className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#146c43] tabular-nums"
                      >
                        {ayah.surah.number}:{ayah.numberInSurah} · {surahLatin}
                      </button>

                      <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                        <button
                          type="button"
                          onClick={() => handlePlaySingleAyah(ayah.number)}
                          aria-label={t('playAyahMurottal' as TranslationKeys)}
                          className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full ${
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
                            isBookmarkedAyah
                              ? removeBookmark(ayah.number)
                              : addBookmark(ayah, ayah.surah as Surah)
                          }
                          aria-label={
                            isBookmarkedAyah
                              ? t('removeBookmark' as TranslationKeys)
                              : t('addBookmark' as TranslationKeys)
                          }
                          className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full ${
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
                            aria-label={t('listenTranslation' as TranslationKeys)}
                            className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full ${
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
                          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-[#edf2ef] dark:hover:bg-slate-800"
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
                              surahNumber: ayah.surah.number,
                              surahName: surahLatin,
                              ayahNumber: ayah.numberInSurah,
                              arabic: ayah.text,
                              translation: formattedTranslation,
                              latin: latinText,
                            })
                          }
                          aria-label={t('shareAyah' as TranslationKeys)}
                          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-[#edf2ef] dark:hover:bg-slate-800"
                        >
                          <Share2 size={17} />
                        </button>
                      </div>
                    </div>

                    <RtlHighlightedAyah
                      verseText={verseText}
                      isPlaying={isActivePlayingAyah && !isPaused}
                      progress={isActivePlayingAyah ? ayahProgress : 0}
                      ayahNumberInSurah={ayah.numberInSurah}
                      ayahCircleAriaLabel={`${t('ayahCircleLabel' as TranslationKeys)} ${ayah.numberInSurah}`}
                      fontSize={arabicFontPx}
                      fontFamilyClass={arabicFontClass}
                      scriptMode={settings.scriptMode}
                      onAyahClick={() => openAyahDetailFromList(index)}
                    />

                    <div className="mt-4 space-y-2">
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
                          className="cursor-pointer space-y-1.5"
                        >
                          <p
                            className="text-slate-700 dark:text-slate-300 leading-relaxed"
                            style={{ fontSize: `${translationFontPx}px` }}
                          >
                            {formattedTranslation}
                          </p>
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                            <BookOpen size={13} /> Tafsir
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </>
      )}

      <FloatingMurotalPlayer
        visible={playerVisible}
        isPlaying={playingAyah !== null && !isPaused}
        surahName={activeAyahObj?.surah?.englishName || `${mushafUi.juzLabel} ${juzNum}`}
        ayahLabel={activeAyahObj ? `${mushafUi.ayahPrefix} ${activeAyahObj.numberInSurah}` : mushafUi.basmalahLabel}
        qoriName={selectedQori.name}
        progress={ayahProgress}
        playbackRate={playbackRate}
        repeatMode={repeatMode}
        languageCode={currentLanguage}
        onTogglePlay={handleTogglePlayJuz}
        onPrevAyah={() =>
          activeAyahIndex > 0 && playAyahAtIndex(activeAyahIndex - 1, fullAutoAdvance)
        }
        onNextAyah={() =>
          arabicEd &&
          activeAyahIndex + 1 < arabicEd.ayahs.length &&
          playAyahAtIndex(activeAyahIndex + 1, fullAutoAdvance)
        }
        onToggleRepeat={() => setRepeatMode((r) => !r)}
        onCycleSpeed={() => {
          const speeds = [0.75, 1, 1.25, 1.5];
          const nextRate = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
          setPlaybackRate(nextRate);
          if (audioRef.current) audioRef.current.playbackRate = nextRate;
        }}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onClose={() => {
          stopAudio();
          setPlayerVisible(false);
        }}
      />

      <SurahDropdownModal
        isOpen={surahDropdownOpen}
        onClose={() => setSurahDropdownOpen(false)}
        currentSurahNumber={activeFlipbookSurahNum}
        currentPage={flipbookPage}
        languageCode={currentLanguage}
        onSelectSurah={(surahNo) => navigate(`/surah/${surahNo}`)}
        onSelectJuz={(nextJuz) => {
          const qs = readingMode !== 'list' ? `?mode=${readingMode}` : '';
          navigate(`/juz/${nextJuz}${qs}`);
        }}
        onSelectPage={(pageNum) => {
          const targetSurah = findSurahForPage(pageNum);
          navigate(`/surah/${targetSurah}?mode=flipbook&page=${pageNum}`);
        }}
      />

      <SurahInfoModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        surahNumber={activeFlipbookSurahNum}
        tafsirId={activeTafsir.quranComTafsirId}
        tafsirSource={settings.tafsirSource}
        languageCode={currentLanguage}
      />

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

      <TajwidInfoModal
        isOpen={tajwidModalOpen}
        onClose={() => setTajwidModalOpen(false)}
        isTajwidActive={settings.scriptMode === 'tajwid'}
        onToggleTajwid={() =>
          updateSettings({ scriptMode: settings.scriptMode === 'tajwid' ? 'usmani' : 'tajwid' })
        }
        languageCode={currentLanguage}
      />

      <AyahDetailModal
        isOpen={Boolean(detailAyah)}
        onClose={() => {
          stopAudio();
          setDetailAyah(null);
        }}
        ayah={detailAyah}
        arabicLoading={detailArabicLoading}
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
              (a: Ayah) => a.number === detailAyah.globalAyahNumber
            );
            if (matchedAyah && matchedAyah.surah) {
              addBookmark(matchedAyah, matchedAyah.surah);
            }
          }
        }}
        onNavigateAyah={(nextNo) => void handleNavigateDetailAyah(nextNo)}
        onShare={(payload) => setSharePayload(payload)}
      />

      <MushafShareModal
        isOpen={Boolean(sharePayload)}
        onClose={() => setSharePayload(null)}
        verse={sharePayload}
        languageCode={currentLanguage}
      />
    </div>
  );
};

export default JuzDetail;
