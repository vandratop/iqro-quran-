import React, { useEffect, useState, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Loader2, BookOpen } from 'lucide-react';
import {
  fetchQuranPage,
  QuranPageAyah,
  QuranPageResponse,
} from '../../services/quranService';
import { toArabicNumerals } from '../../utils/arabicNumbers';
import { SURAH_META_MAP, getSoftThemePreset } from '../../data/mushafMeta';
import {
  MushafSettingsState,
  getArabicFontPxFromLevel,
  getMushafFontClass,
  playPageFlipSound,
  renderTajwidArabic,
} from '../../utils/mushafSettings';
import { getMushafUI } from '../../utils/mushafI18n';
import { BISMILLAH_DISPLAY_AR, stripLeadingBismillah } from '../../utils/quranText';
import { useTheme } from '../../contexts/ThemeContext';
import { SurahOrnamentBanner } from './SurahOrnamentBanner';

interface MushafFlipbookViewProps {
  currentPage: number;
  onPageChange: (page: number) => void;
  settings: MushafSettingsState;
  activePlayingAyahNumber?: number | null;
  onAyahClick: (ayah: QuranPageAyah) => void;
  languageCode?: string;
}

function groupAyahsBySurah(ayahs: QuranPageAyah[]): Array<{
  surah: QuranPageAyah['surah'];
  ayahs: QuranPageAyah[];
}> {
  const groups: Array<{ surah: QuranPageAyah['surah']; ayahs: QuranPageAyah[] }> = [];
  for (const ayah of ayahs) {
    const last = groups[groups.length - 1];
    if (!last || last.surah.number !== ayah.surah.number) {
      groups.push({ surah: ayah.surah, ayahs: [ayah] });
    } else {
      last.ayahs.push(ayah);
    }
  }
  return groups;
}

export const MushafFlipbookView: React.FC<MushafFlipbookViewProps> = ({
  currentPage,
  onPageChange,
  settings,
  activePlayingAyahNumber,
  onAyahClick,
  languageCode,
}) => {
  const { theme } = useTheme();
  const ui = getMushafUI(languageCode);
  const softTheme = getSoftThemePreset(settings.softTheme);
  const isDarkGlobal = theme === 'dark' || settings.readingTheme === 'dark';

  const [pageData, setPageData] = useState<QuranPageResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null);
  const [flipSnapshot, setFlipSnapshot] = useState<QuranPageResponse | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const flipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setIsTouchDevice(
      typeof window !== 'undefined' &&
        ('ontouchstart' in window || navigator.maxTouchPoints > 0)
    );
    return () => {
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchQuranPage(currentPage, 'quran-uthmani')
      .then((res) => {
        if (!cancelled) {
          setPageData(res);
          if (currentPage < 604) void fetchQuranPage(currentPage + 1, 'quran-uthmani').catch(() => undefined);
          if (currentPage > 1) void fetchQuranPage(currentPage - 1, 'quran-uthmani').catch(() => undefined);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || ui.retryBtn);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, ui.retryBtn]);

  const triggerFlip = useCallback(
    (direction: 'next' | 'prev') => {
      const targetPage = direction === 'next' ? currentPage + 1 : currentPage - 1;
      if (targetPage < 1 || targetPage > 604) return;

      if (settings.pageFlipSound) {
        playPageFlipSound();
      }
      setFlipSnapshot(pageData);
      setFlipDirection(direction);
      onPageChange(targetPage);

      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = window.setTimeout(() => {
        setFlipDirection(null);
        setFlipSnapshot(null);
      }, 540);
    },
    [currentPage, onPageChange, pageData, settings.pageFlipSound]
  );

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const dt = Date.now() - start.time;

    if (dt < 700 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      if (dx > 0) {
        triggerFlip('next');
      } else {
        triggerFlip('prev');
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') triggerFlip('next');
      if (e.key === 'ArrowRight') triggerFlip('prev');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerFlip]);

  const fontClass = getMushafFontClass(settings.fontFamily);
  const rawArabicPx = getArabicFontPxFromLevel(settings.arabicFontSizeLevel);
  // Keep font scaling crisp and balanced across mobile, tablet, desktop & SmartTV
  const arabicPx = Math.max(22, Math.min(46, rawArabicPx - 2));
  const isSepia = settings.readingTheme === 'sepia' && !isDarkGlobal;

  const pageSurfaceStyle: React.CSSProperties | undefined =
    isDarkGlobal || isSepia
      ? undefined
      : {
          backgroundColor: softTheme.surface,
          borderColor: softTheme.border,
          color: softTheme.ink,
        };

  const bannerAccent = isDarkGlobal ? '#15803d' : isSepia ? '#14532d' : '#0f6e44';

  const renderPageContent = (data: QuranPageResponse, interactive = true) => {
    const groups = groupAyahsBySurah(data.ayahs || []);
    const firstAyah = data.ayahs?.[0];
    const firstSurahMeta = firstAyah ? SURAH_META_MAP[firstAyah.surah.number] : undefined;
    const juzNum = firstAyah?.juz || 1;
    const pageSurahLabel = (
      firstSurahMeta?.latinName || firstAyah?.surah.englishName || ''
    ).toUpperCase();

    const isOpeningClassicPage = data.number === 1 || data.number === 2;

    return (
      <div
        className={`relative rounded-[20px] sm:rounded-[26px] overflow-hidden flex flex-col px-3.5 sm:px-7 md:px-9 py-4 sm:py-6 border transition-colors ${
          isDarkGlobal
            ? 'bg-slate-900 border-slate-700 text-slate-100'
            : isSepia
            ? 'mushaf-paper-sepia border-[#d6c2a0]'
            : `mushaf-page-surface ${softTheme.cssClass}`
        }`}
        style={pageSurfaceStyle}
      >
        {/* RTL printed-book spine shadow always grounded on the right edge */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-6 mushaf-spine-shadow-right"
          aria-hidden="true"
        />

        {/* Top Page Meta Strip */}
        <div
          className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b text-[10.5px] sm:text-xs font-semibold tracking-wider uppercase"
          style={
            !isDarkGlobal && !isSepia
              ? { borderColor: softTheme.border, color: softTheme.muted }
              : undefined
          }
        >
          <span className="truncate">{pageSurahLabel}</span>
          <span className="inline-flex items-center gap-1.5 shrink-0 tabular-nums">
            <BookOpen
              size={13}
              className="text-[#146c43] dark:text-emerald-400"
              style={!isDarkGlobal && !isSepia ? { color: softTheme.accent } : undefined}
            />
            {ui.pageLabel.toUpperCase()} {data.number}
          </span>
          <span className="shrink-0 tabular-nums">
            {ui.juzLabel.toUpperCase()} {juzNum}
          </span>
        </div>

        {/* Arabic-Only Body (Mushaf Print Flow with natural compact spacing) */}
        <div
          className={`flex flex-col ${
            isOpeningClassicPage ? 'justify-center py-2 sm:py-4' : 'justify-start'
          } space-y-3.5`}
        >
          {groups.map((group) => {
            const startsAtBeginning = group.ayahs[0]?.numberInSurah === 1;
            const showBasmalah =
              startsAtBeginning && group.surah.number !== 1 && group.surah.number !== 9;
            const isClassicFatihah = data.number === 1 && group.surah.number === 1;
            const isClassicBaqarah = data.number === 2 && group.surah.number === 2;
            const surahArabicTitle =
              SURAH_META_MAP[group.surah.number]?.arabicName || group.surah.name;

            return (
              <div key={`${data.number}-${group.surah.number}`} className="space-y-2">
                {startsAtBeginning && (
                  <SurahOrnamentBanner
                    arabicTitle={surahArabicTitle}
                    accentColor={bannerAccent}
                    className={isOpeningClassicPage ? 'mb-2' : 'mt-1 mb-1'}
                  />
                )}

                {showBasmalah && (
                  <p
                    dir="rtl"
                    lang="ar"
                    className={`${fontClass} text-center leading-[1.6] ${
                      isClassicBaqarah ? 'opacity-60' : 'opacity-90'
                    } ${
                      isDarkGlobal
                        ? 'text-slate-200'
                        : isSepia
                        ? 'text-[#3c2f20]'
                        : ''
                    }`}
                    style={{
                      fontSize: `${Math.max(20, Math.min(30, arabicPx - 4))}px`,
                      ...(!isDarkGlobal && !isSepia ? { color: softTheme.ink } : undefined),
                    }}
                  >
                    {BISMILLAH_DISPLAY_AR}
                  </p>
                )}

                <p
                  dir="rtl"
                  lang="ar"
                  className={`${fontClass} text-center ${
                    isClassicFatihah || isClassicBaqarah
                      ? 'leading-[2.25] sm:leading-[2.4] max-w-[600px] mx-auto'
                      : 'leading-[2.15] sm:leading-[2.3]'
                  } ${
                    isDarkGlobal
                      ? 'text-slate-100'
                      : isSepia
                      ? 'text-[#241a10]'
                      : ''
                  }`}
                  style={{
                    fontSize: `${
                      isClassicFatihah
                        ? Math.max(24, Math.min(44, arabicPx + 2))
                        : arabicPx
                    }px`,
                    ...(!isDarkGlobal && !isSepia ? { color: softTheme.ink } : undefined),
                  }}
                >
                  {group.ayahs.map((ayah) => {
                    const verseText = stripLeadingBismillah(
                      ayah.text,
                      group.surah.number,
                      ayah.numberInSurah
                    );
                    const isActive = activePlayingAyahNumber === ayah.number;
                    return (
                      <React.Fragment key={ayah.number}>
                        <span
                          role={interactive ? 'button' : undefined}
                          tabIndex={interactive ? 0 : undefined}
                          onClick={(e) => {
                            if (!interactive) return;
                            e.stopPropagation();
                            onAyahClick(ayah);
                          }}
                          onKeyDown={(e) => {
                            if (interactive && (e.key === 'Enter' || e.key === ' ')) {
                              e.preventDefault();
                              onAyahClick(ayah);
                            }
                          }}
                          className={`rounded transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-emerald-200/80 dark:bg-emerald-800/50'
                              : 'hover:bg-black/5 dark:hover:bg-emerald-900/30'
                          }`}
                        >
                          {settings.scriptMode === 'tajwid'
                            ? renderTajwidArabic(verseText)
                            : verseText}{' '}
                          <span
                            className="mushaf-ayah-marker"
                            aria-label={`${ui.ayahPrefix} ${ayah.numberInSurah}`}
                          >
                            {toArabicNumerals(ayah.numberInSurah)}
                          </span>
                        </span>{' '}
                      </React.Fragment>
                    );
                  })}
                </p>
              </div>
            );
          })}
        </div>

        {/* Minimal Page Footer inside page card */}
        <div
          className="pt-2.5 mt-4 border-t flex items-center justify-between gap-2 text-[11px] font-medium"
          style={
            !isDarkGlobal && !isSepia
              ? { borderColor: softTheme.border, color: softTheme.muted }
              : undefined
          }
        >
          <span className="truncate">
            {isTouchDevice ? ui.flipHintTouch : ui.flipHintDesktop}
          </span>
          <span
            className="px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-slate-800 font-bold tabular-nums shrink-0"
            style={!isDarkGlobal && !isSepia ? { color: softTheme.accent } : undefined}
          >
            {data.number}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-3xl lg:max-w-4xl 2xl:max-w-5xl mx-auto space-y-3.5">
      {/* Book Stage */}
      <div
        className="mushaf-book-stage relative select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* RTL non-touch desktop edge click zones: LEFT edge = NEXT, RIGHT edge = PREVIOUS */}
        <button
          type="button"
          onClick={() => triggerFlip('next')}
          disabled={currentPage >= 604}
          aria-label={ui.nextPage}
          className="hidden sm:flex absolute left-0 top-10 bottom-10 w-10 z-20 items-center justify-start pl-1.5 text-slate-400/50 hover:text-[#146c43] disabled:opacity-0 transition-colors cursor-pointer"
        >
          <ChevronLeft size={24} />
        </button>

        <button
          type="button"
          onClick={() => triggerFlip('prev')}
          disabled={currentPage <= 1}
          aria-label={ui.previousPage}
          className="hidden sm:flex absolute right-0 top-10 bottom-10 w-10 z-20 items-center justify-end pr-1.5 text-slate-400/50 hover:text-[#146c43] disabled:opacity-0 transition-colors cursor-pointer"
        >
          <ChevronRight size={24} />
        </button>

        {/* Animated departing leaf overlay during RTL right-hinged paper curl */}
        {flipDirection && flipSnapshot && (
          <div
            className={`pointer-events-none absolute inset-0 z-30 ${
              flipDirection === 'next' ? 'mushaf-flip-next-leaf' : 'mushaf-flip-prev-leaf'
            }`}
            aria-hidden="true"
          >
            {renderPageContent(flipSnapshot, false)}
            <div className="pointer-events-none absolute inset-0 z-30 mushaf-curl-crease rounded-[20px] sm:rounded-[26px]" />
          </div>
        )}

        {/* Active Page */}
        {loading && !pageData ? (
          <div
            className="min-h-[48dvh] rounded-[24px] bg-[#fbfcf9] dark:bg-slate-900 border border-[#d9e5dd] dark:border-slate-700 flex flex-col items-center justify-center gap-3 p-8"
            style={pageSurfaceStyle}
          >
            <Loader2 className="animate-spin text-[#146c43]" size={40} />
            <p className="text-sm font-medium text-slate-500">
              {ui.loadingPage.replace('{page}', String(currentPage))}
            </p>
          </div>
        ) : error ? (
          <div className="min-h-[38dvh] rounded-[24px] bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900 p-8 flex flex-col items-center justify-center text-center gap-3">
            <p className="text-sm font-semibold text-rose-700 dark:text-rose-400">{error}</p>
            <button
              type="button"
              onClick={() => onPageChange(currentPage)}
              className="px-4 py-2 rounded-xl bg-[#146c43] text-white text-sm font-semibold"
            >
              {ui.retryBtn}
            </button>
          </div>
        ) : (
          pageData && (
            <div className={flipDirection ? 'mushaf-page-reveal' : ''}>
              {renderPageContent(pageData, true)}
            </div>
          )
        )}
      </div>

      {/* Clean Flipbook Footer: Next on LEFT, Previous on RIGHT (no Page X of 604 or An-Nas <- Al-Fatihah text) */}
      <div className="flex items-center justify-between gap-3 px-1">
        <button
          type="button"
          onClick={() => triggerFlip('next')}
          disabled={currentPage >= 604}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#146c43] text-white text-sm font-semibold hover:bg-[#105736] disabled:opacity-40 transition-all shadow-sm"
        >
          <ChevronLeft size={17} /> {ui.nextPage}
        </button>

        <button
          type="button"
          onClick={() => triggerFlip('prev')}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#d9e5dd] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-[#146c43] disabled:opacity-40 transition-all shadow-sm"
        >
          {ui.previousPage} <ChevronRight size={17} />
        </button>
      </div>

      {/* Subtle edition & source credibility caption */}
      <p className="text-center text-[10px] sm:text-[11px] text-slate-500/85 dark:text-slate-400/85 px-2">
        Teks &amp; Terjemahan: QuranEnc.com / IslamHouse ({pageData?._sourceLabel || 'Uthmani'}) · Audio: MP3Quran.net v4
      </p>
    </div>
  );
};
