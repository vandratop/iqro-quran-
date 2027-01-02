import React, { useEffect, useState } from 'react';
import { Loader2, BookOpen } from 'lucide-react';
import { fetchQuranPage, QuranPageAyah, QuranPageResponse } from '../../services/quranService';
import { toArabicNumerals } from '../../utils/arabicNumbers';
import {
  SURAH_META_MAP,
  getSurahPages,
  getJuzPages,
  getSoftThemePreset,
} from '../../data/mushafMeta';
import {
  MushafSettingsState,
  getArabicFontPxFromLevel,
  getTranslationFontPxFromLevel,
  getMushafFontClass,
  renderTajwidArabic,
} from '../../utils/mushafSettings';
import { formatHonorifics } from '../../utils/honorifics';
import { getMushafUI } from '../../utils/mushafI18n';
import { BISMILLAH_DISPLAY_AR, stripLeadingBismillah } from '../../utils/quranText';
import { useTheme } from '../../contexts/ThemeContext';
import { SurahOrnamentBanner } from './SurahOrnamentBanner';

interface MushafFullPagesViewProps {
  mode: 'arabic' | 'translation';
  scopeType: 'surah' | 'juz';
  scopeNumber: number;
  translationEdition: string;
  translationLabel?: string;
  settings: MushafSettingsState;
  activePlayingAyahNumber?: number | null;
  onAyahClick: (ayah: QuranPageAyah, translationText?: string, arabicMissing?: boolean) => void;
  languageCode?: string;
}

// Bismillah display & Unicode-safe stripping live in utils/quranText.ts

function groupAyahsBySurah(ayahs: QuranPageAyah[]) {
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

export const MushafFullPagesView: React.FC<MushafFullPagesViewProps> = ({
  mode,
  scopeType,
  scopeNumber,
  translationEdition,
  translationLabel,
  settings,
  activePlayingAyahNumber,
  onAyahClick,
  languageCode,
}) => {
  const { theme } = useTheme();
  const ui = getMushafUI(languageCode);
  const softTheme = getSoftThemePreset(settings.softTheme);
  const isDarkGlobal = theme === 'dark' || settings.readingTheme === 'dark';

  const resolvedTranslationLabel = translationLabel || ui.translationLabel;
  const allPages =
    scopeType === 'surah' ? getSurahPages(scopeNumber) : getJuzPages(scopeNumber);

  const [visibleCount, setVisibleCount] = useState(6);
  const [loadedPages, setLoadedPages] = useState<Record<number, QuranPageResponse>>({});
  const [arabicLookup, setArabicLookup] = useState<Record<number, QuranPageAyah>>({});
  const [arabicFailedPages, setArabicFailedPages] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setVisibleCount(6);
    setLoadedPages({});
    setArabicLookup({});
    setArabicFailedPages({});
  }, [scopeType, scopeNumber, mode, translationEdition]);

  const pagesToFetch = allPages.slice(0, visibleCount);
  const edition = mode === 'arabic' ? 'quran-uthmani' : translationEdition || 'id.indonesian';

  useEffect(() => {
    let cancelled = false;
    const missing = pagesToFetch.filter((p) => !loadedPages[p]);
    if (missing.length === 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    Promise.all(
      missing.map(async (pageNum) => {
        const pageRes = await fetchQuranPage(pageNum, edition);
        let arRes: QuranPageResponse | null = null;
        if (mode === 'translation') {
          arRes = await fetchQuranPage(pageNum, 'quran-uthmani').catch(() => null);
        }
        return { pageNum, pageRes, arRes };
      })
    )
      .then((results) => {
        if (cancelled) return;
        setLoadedPages((prev) => {
          const next = { ...prev };
          for (const r of results) next[r.pageNum] = r.pageRes;
          return next;
        });
        if (mode === 'translation') {
          setArabicLookup((prev) => {
            const next = { ...prev };
            for (const r of results) {
              for (const a of r.arRes?.ayahs || []) {
                next[a.number] = a;
              }
            }
            return next;
          });
          setArabicFailedPages((prev) => {
            const next = { ...prev };
            for (const r of results) {
              if (r.arRes?.ayahs?.length) {
                delete next[r.pageNum];
              } else {
                next[r.pageNum] = true;
              }
            }
            return next;
          });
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleCount, scopeType, scopeNumber, edition, mode]);

  const fontClass = getMushafFontClass(settings.fontFamily);
  const arabicPx = Math.max(24, Math.min(44, getArabicFontPxFromLevel(settings.arabicFontSizeLevel) - 2));
  const transPx = getTranslationFontPxFromLevel(settings.translationFontSizeLevel);
  const isSepia = settings.readingTheme === 'sepia' && !isDarkGlobal;

  const pageSurfaceStyle: React.CSSProperties | undefined =
    isDarkGlobal || isSepia
      ? undefined
      : {
          backgroundColor: softTheme.surface,
          borderColor: softTheme.border,
          color: softTheme.ink,
        };

  return (
    <div className="w-full max-w-3xl lg:max-w-4xl 2xl:max-w-5xl mx-auto space-y-5 pb-12">
      {/* Subtle scope summary line */}
      <div className="flex items-center justify-between gap-2 px-1 text-xs font-medium text-slate-500 dark:text-slate-400">
        <span>
          {mode === 'arabic'
            ? ui.arabicPagesModeHint
            : `${ui.translatePagesModeHint} · ${resolvedTranslationLabel}`}
        </span>
        <span className="tabular-nums font-semibold text-[#146c43] dark:text-emerald-400">
          {ui.tabPage} {allPages[0]}–{allPages[allPages.length - 1]} ({allPages.length} {ui.pagesWord})
        </span>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 text-center">
          {error}
        </div>
      )}

      {/* Stacked Scrolling Physical Pages */}
      {pagesToFetch.map((pageNum) => {
        const data = loadedPages[pageNum];
        if (!data) {
          return (
            <div
              key={`skeleton-${pageNum}`}
              className="rounded-3xl border border-[#dce6df] dark:border-slate-700 bg-[#fbfcf9] dark:bg-slate-900 p-10 flex flex-col items-center justify-center gap-3 min-h-[280px]"
              style={pageSurfaceStyle}
            >
              <Loader2 size={30} className="animate-spin text-[#146c43]" />
              <p className="text-xs text-slate-500">
                {ui.loadingPage.replace('{page}', String(pageNum))}
              </p>
            </div>
          );
        }

        const scopedAyahs =
          scopeType === 'surah'
            ? (data.ayahs || []).filter((a) => a.surah.number === scopeNumber)
            : data.ayahs || [];
        if (scopedAyahs.length === 0) return null;

        const groups = groupAyahsBySurah(scopedAyahs);
        const firstAyah = scopedAyahs[0];
        const firstSurahMeta = SURAH_META_MAP[firstAyah.surah.number];
        const surahHeaderLabel = (
          firstSurahMeta?.latinName || firstAyah.surah.englishName
        ).toUpperCase();

        return (
          <article
            key={`page-${pageNum}-${mode}`}
            aria-label={`${ui.pageLabel} ${pageNum}`}
            className={`rounded-[20px] sm:rounded-[26px] border px-3.5 sm:px-7 md:px-9 py-4 sm:py-6 space-y-3.5 transition-colors ${
              isDarkGlobal
                ? 'bg-slate-900 border-slate-700 text-slate-100'
                : isSepia
                ? 'mushaf-paper-sepia border-[#d6c2a0]'
                : `mushaf-page-surface ${softTheme.cssClass}`
            }`}
            style={pageSurfaceStyle}
          >
            {/* Physical Page Header */}
            <div
              className="flex items-center justify-between gap-2 pb-3 border-b text-[11px] sm:text-xs font-semibold tracking-wider uppercase"
              style={
                !isDarkGlobal && !isSepia
                  ? { borderColor: softTheme.border, color: softTheme.muted }
                  : undefined
              }
            >
              <span className="truncate">{surahHeaderLabel}</span>
              <span className="inline-flex items-center gap-1.5 shrink-0 tabular-nums">
                <BookOpen
                  size={13}
                  className="text-[#146c43] dark:text-emerald-400"
                  style={!isDarkGlobal && !isSepia ? { color: softTheme.accent } : undefined}
                />
                {ui.pageLabel.toUpperCase()} {pageNum}
              </span>
              <span className="shrink-0 tabular-nums">
                {ui.juzLabel.toUpperCase()} {firstAyah.juz}
              </span>
            </div>

            {groups.map((group) => {
              const startsAtBeginning = group.ayahs[0]?.numberInSurah === 1;
              const surahArabicTitle =
                SURAH_META_MAP[group.surah.number]?.arabicName || group.surah.name;
              const surahLatinTitle =
                SURAH_META_MAP[group.surah.number]?.latinName || group.surah.englishName;

              const isClassicFatihah = pageNum === 1 && group.surah.number === 1;
              const isClassicBaqarah = pageNum === 2 && group.surah.number === 2;

              return (
                <div key={`${pageNum}-${group.surah.number}`} className="space-y-2">
                  {startsAtBeginning && mode === 'arabic' && (
                    <>
                      <SurahOrnamentBanner
                        arabicTitle={surahArabicTitle}
                        accentColor={isDarkGlobal ? '#15803d' : isSepia ? '#14532d' : '#0f6e44'}
                        className="mt-1 mb-1"
                      />
                      {group.surah.number !== 1 && group.surah.number !== 9 && (
                        <p
                          dir="rtl"
                          lang="ar"
                          className={`${fontClass} text-center leading-[1.6] ${
                            isClassicBaqarah ? 'opacity-60' : 'opacity-90'
                          } ${
                            isDarkGlobal ? 'text-slate-200' : isSepia ? 'text-[#3c2f20]' : ''
                          }`}
                          style={{
                            fontSize: `${Math.max(20, Math.min(30, arabicPx - 4))}px`,
                            ...(!isDarkGlobal && !isSepia ? { color: softTheme.ink } : undefined),
                          }}
                        >
                          {BISMILLAH_DISPLAY_AR}
                        </p>
                      )}
                    </>
                  )}

                  {startsAtBeginning && mode === 'translation' && (
                    <div
                      className="py-2.5 px-4 rounded-xl bg-black/5 dark:bg-slate-800 text-center"
                    >
                      <p
                        className="text-sm font-bold text-[#146c43] dark:text-emerald-300"
                        style={!isDarkGlobal && !isSepia ? { color: softTheme.accent } : undefined}
                      >
                        {group.surah.number}. Surah {surahLatinTitle}
                      </p>
                    </div>
                  )}

                  {mode === 'arabic' ? (
                    <p
                      dir="rtl"
                      lang="ar"
                      className={`${fontClass} text-center ${
                        isClassicFatihah || isClassicBaqarah
                          ? 'leading-[2.25] sm:leading-[2.4] max-w-[600px] mx-auto'
                          : 'leading-[2.15] sm:leading-[2.3]'
                      } ${
                        isDarkGlobal ? 'text-slate-100' : isSepia ? 'text-[#241a10]' : ''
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
                              role="button"
                              tabIndex={0}
                              onClick={() => onAyahClick(ayah)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  onAyahClick(ayah);
                                }
                              }}
                              className={`rounded cursor-pointer transition-colors ${
                                isActive
                                  ? 'bg-emerald-200/80 dark:bg-emerald-800/50'
                                  : 'hover:bg-black/5 dark:hover:bg-emerald-900/30'
                              }`}
                            >
                              {settings.scriptMode === 'tajwid'
                                ? renderTajwidArabic(verseText)
                                : verseText}{' '}
                              <span className="mushaf-ayah-marker">
                                {toArabicNumerals(ayah.numberInSurah)}
                              </span>
                            </span>{' '}
                          </React.Fragment>
                        );
                      })}
                    </p>
                  ) : (
                    /* Translation-only full-page scrolling mode */
                    <div className="space-y-3.5" style={{ fontSize: `${transPx}px` }}>
                      {group.ayahs.map((ayah) => {
                        const formatted = formatHonorifics(ayah.text);
                        const isActive = activePlayingAyahNumber === ayah.number;
                        const matchedArabic = arabicLookup[ayah.number];
                        // Bug C safeguard: NEVER pass translation text inside `ayah.text` when Arabic lookup is missing
                        const safeArabicPayload: QuranPageAyah = matchedArabic || {
                          ...ayah,
                          text: '',
                        };
                        const isArabicMissing = !matchedArabic;
                        const pageArabicFailed = Boolean(arabicFailedPages[pageNum]);

                        const handleRetryArabicPage = (e: React.MouseEvent) => {
                          e.stopPropagation();
                          void fetchQuranPage(pageNum, 'quran-uthmani')
                            .then((arRes) => {
                              if (arRes?.ayahs?.length) {
                                setArabicLookup((prev) => {
                                  const next = { ...prev };
                                  for (const a of arRes.ayahs) next[a.number] = a;
                                  return next;
                                });
                                setArabicFailedPages((prev) => {
                                  const next = { ...prev };
                                  delete next[pageNum];
                                  return next;
                                });
                              }
                            })
                            .catch(() => {
                              setArabicFailedPages((prev) => ({ ...prev, [pageNum]: true }));
                            });
                        };

                        return (
                          <div
                            key={ayah.number}
                            role="button"
                            tabIndex={0}
                            onClick={() => onAyahClick(safeArabicPayload, ayah.text, isArabicMissing)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onAyahClick(safeArabicPayload, ayah.text, isArabicMissing);
                              }
                            }}
                            className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-colors border ${
                              isActive
                                ? 'bg-[#e8f3ec] dark:bg-emerald-900/30 border-[#146c43]/40'
                                : 'border-transparent hover:bg-black/5 dark:hover:bg-slate-800/60'
                            }`}
                          >
                            <span
                              className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-black/5 dark:bg-slate-800 text-[#146c43] dark:text-emerald-300 tabular-nums shrink-0 mt-1"
                              style={!isDarkGlobal && !isSepia ? { color: softTheme.accent } : undefined}
                            >
                              {group.surah.number}:{ayah.numberInSurah}
                            </span>
                            <div className="flex-1 space-y-1.5">
                              <p
                                className={`leading-relaxed ${
                                  isDarkGlobal ? 'text-slate-200' : isSepia ? 'text-[#2b2116]' : ''
                                }`}
                                style={!isDarkGlobal && !isSepia ? { color: softTheme.ink } : undefined}
                              >
                                {formatted}
                              </p>
                              {isArabicMissing && pageArabicFailed && (
                                <button
                                  type="button"
                                  onClick={handleRetryArabicPage}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300 underline hover:opacity-80"
                                >
                                  {ui.retryBtn} (Teks Arab)
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Page footer */}
            <div
              className="pt-2 border-t flex items-center justify-center"
              style={!isDarkGlobal && !isSepia ? { borderColor: softTheme.border } : undefined}
            >
              <span
                className="text-xs font-bold text-[#146c43] dark:text-emerald-400 tabular-nums"
                style={!isDarkGlobal && !isSepia ? { color: softTheme.accent } : undefined}
              >
                {pageNum}
              </span>
            </div>
          </article>
        );
      })}

      {/* Load More Pages button for long surahs */}
      {visibleCount < allPages.length && (
        <div className="text-center pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => setVisibleCount((c) => Math.min(allPages.length, c + 6))}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#146c43] text-white text-sm font-semibold hover:bg-[#105736] disabled:opacity-60 shadow-sm transition-all"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {ui.loadMorePages} ({visibleCount}/{allPages.length})
          </button>
        </div>
      )}

      {/* Subtle edition & source credibility caption */}
      <p className="text-center text-[10px] sm:text-[11px] text-slate-500/85 dark:text-slate-400/85 px-2">
        {mode === 'arabic'
          ? `Teks & Terjemahan: QuranEnc.com / IslamHouse (${loadedPages[pagesToFetch[0]]?._sourceLabel || 'Uthmani'}) · Audio: MP3Quran.net v4`
          : `Teks & Terjemahan: QuranEnc.com / IslamHouse (${loadedPages[pagesToFetch[0]]?._sourceLabel || resolvedTranslationLabel}) · Audio: MP3Quran.net v4`}
      </p>
    </div>
  );
};
