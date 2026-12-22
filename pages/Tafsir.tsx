import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  fetchAllSurahs,
  fetchTafsir,
  fetchTafsirEnc,
  TafsirEncEntry,
  TafsirEncResponse,
} from '../services/quranService';
import { Surah } from '../types';
import { LoadingSpinner, ErrorMessage } from '../components/ui/Feedback';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { formatHonorifics } from '../utils/honorifics';
import { BookOpen, Globe2, Info, Library, Search, UserCheck } from 'lucide-react';
import { translateTexts } from '../services/geminiService';
import {
  getLanguageDisplayName,
  getTafsirEditionForLanguage,
} from '../utils/quranTranslations';
import {
  TAFSIR_SOURCES,
  TafsirSourceId,
  getDefaultTafsirLanguageKey,
} from '../data/tafsirCatalog';

const TAFSIR_CACHE_PREFIX = 'iqro_tafsir_v1_';

const Tafsir: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSurahParam = parseInt(searchParams.get('surah') || '', 10);
  const initialAyahParam = parseInt(searchParams.get('ayah') || '', 10);

  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<number>(
    Number.isFinite(initialSurahParam) && initialSurahParam >= 1 && initialSurahParam <= 114
      ? initialSurahParam
      : 1
  );
  const [targetAyah, setTargetAyah] = useState<number | null>(
    Number.isFinite(initialAyahParam) && initialAyahParam >= 1 ? initialAyahParam : null
  );
  const [selectedSource, setSelectedSource] = useState<TafsirSourceId>('jalalayn');
  const [selectedEditionKey, setSelectedEditionKey] = useState<string>('');
  const [jalalaynData, setJalalaynData] = useState<any>(null);
  const [encData, setEncData] = useState<TafsirEncResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [surahListLoading, setSurahListLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { t, currentLanguage } = useTranslation();

  const lastScrolledKeyRef = useRef<string>('');

  const activeSourceMeta = useMemo(
    () => TAFSIR_SOURCES.find((s) => s.id === selectedSource) || TAFSIR_SOURCES[0],
    [selectedSource]
  );

  const activeLangMeta = useMemo(
    () => activeSourceMeta.languages.find((l) => l.key === selectedEditionKey) || activeSourceMeta.languages[0],
    [activeSourceMeta, selectedEditionKey]
  );

  // Sync URL query params when navigating directly from Reflection of the Day ("Taddabur")
  useEffect(() => {
    const s = parseInt(searchParams.get('surah') || '', 10);
    const a = parseInt(searchParams.get('ayah') || '', 10);
    if (Number.isFinite(s) && s >= 1 && s <= 114) {
      setSelectedSurah(s);
    }
    if (Number.isFinite(a) && a >= 1) {
      setTargetAyah(a);
    } else {
      setTargetAyah(null);
    }
  }, [searchParams]);

  // Auto-select appropriate edition language when switching Tafsir source or app language
  useEffect(() => {
    if (selectedSource === 'jalalayn') {
      setSelectedEditionKey('');
      return;
    }
    const defaultKey = getDefaultTafsirLanguageKey(selectedSource, currentLanguage);
    setSelectedEditionKey(defaultKey);
  }, [selectedSource, currentLanguage]);

  useEffect(() => {
    const loadSurahs = async () => {
      try {
        setSurahListLoading(true);
        setError(null);
        const data = await fetchAllSurahs();
        setSurahs(data);
      } catch (err: any) {
        console.error('Failed to load surah list for tafsir:', err);
        setError(err.message || t('failedToLoadSurahList' as TranslationKeys));
      } finally {
        setSurahListLoading(false);
      }
    };
    void loadSurahs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load Tafsir Al-Jalalayn
  useEffect(() => {
    if (selectedSource !== 'jalalayn' || !selectedSurah) return;

    let cancelled = false;
    const loadJalalayn = async () => {
      setLoading(true);
      setError(null);
      try {
        const edition = getTafsirEditionForLanguage(currentLanguage);
        const data = await fetchTafsir(selectedSurah, edition);
        if (cancelled) return;

        if (currentLanguage === 'id' || currentLanguage === 'ar' || !Array.isArray(data?.ayahs)) {
          setJalalaynData(data);
          return;
        }

        const cacheKey = `${TAFSIR_CACHE_PREFIX}${selectedSurah}_${currentLanguage}`;
        let cachedMap: Record<string, string> = {};
        try {
          const raw = sessionStorage.getItem(cacheKey);
          if (raw) cachedMap = JSON.parse(raw) || {};
        } catch {
          cachedMap = {};
        }

        const missingEntries: Record<string, string> = {};
        for (const ayah of data.ayahs) {
          const key = `a_${ayah.numberInSurah}`;
          if (!cachedMap[key]) {
            missingEntries[key] = ayah.text;
          }
        }

        if (Object.keys(missingEntries).length > 0) {
          try {
            const translated = await translateTexts(
              missingEntries,
              getLanguageDisplayName(currentLanguage)
            );
            cachedMap = { ...cachedMap, ...translated };
            try {
              sessionStorage.setItem(cacheKey, JSON.stringify(cachedMap));
            } catch {
              // ignore storage quota errors
            }
          } catch (translateErr) {
            console.warn('Tafsir translation fallback to Indonesian:', translateErr);
          }
        }

        if (!cancelled) {
          setJalalaynData({
            ...data,
            ayahs: data.ayahs.map((ayah: any) => ({
              ...ayah,
              text: cachedMap[`a_${ayah.numberInSurah}`] || ayah.text,
            })),
          });
        }
      } catch (err: any) {
        console.error('Failed to fetch tafsir:', err);
        if (!cancelled) {
          setError(err.message || t('failedToLoadTafsir' as TranslationKeys));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    void loadJalalayn();
    return () => {
      cancelled = true;
    };
  }, [selectedSource, selectedSurah, currentLanguage, t]);

  // Load Tafsir Al-Saadi or Tafsir Al-Mukhtasar
  useEffect(() => {
    if (selectedSource === 'jalalayn' || !selectedSurah) return;

    const editionToLoad =
      selectedEditionKey && activeSourceMeta.languages.some((l) => l.key === selectedEditionKey)
        ? selectedEditionKey
        : getDefaultTafsirLanguageKey(selectedSource, currentLanguage);

    if (!editionToLoad) return;

    let cancelled = false;
    const loadEncTafsir = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchTafsirEnc(editionToLoad, selectedSurah);
        if (!cancelled) {
          setEncData(data);
        }
      } catch (err: any) {
        console.error('Failed to fetch tafsir edition:', err);
        if (!cancelled) {
          setError(err?.message || t('failedToLoadTafsir' as TranslationKeys));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadEncTafsir();
    return () => {
      cancelled = true;
    };
  }, [selectedSource, selectedEditionKey, selectedSurah, currentLanguage, activeSourceMeta, t]);

  // Smoothly scroll to targeted ayah once data loads
  useEffect(() => {
    if (loading || !targetAyah) return;
    const hasData = selectedSource === 'jalalayn' ? Boolean(jalalaynData?.ayahs?.length) : Boolean(encData?.entries?.length);
    if (!hasData) return;

    const scrollKey = `${selectedSource}:${selectedSurah}:${targetAyah}`;
    if (lastScrolledKeyRef.current === scrollKey) return;

    const targetId = `tafsir-ayah-${targetAyah}`;
    const timer = window.setTimeout(() => {
      const exactEl = document.getElementById(targetId);
      if (exactEl) {
        lastScrolledKeyRef.current = scrollKey;
        exactEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      // Fallback for multi-ayah commentary ranges (fromAyah..toAyah)
      if (selectedSource !== 'jalalayn' && encData?.entries) {
        const matchingEntry = encData.entries.find(
          (e) => e.fromAyah > 0 && targetAyah >= e.fromAyah && targetAyah <= e.toAyah
        );
        if (matchingEntry) {
          const rangeEl = document.getElementById(`tafsir-entry-${matchingEntry.id}`);
          if (rangeEl) {
            lastScrolledKeyRef.current = scrollKey;
            rangeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }
    }, 180);

    return () => window.clearTimeout(timer);
  }, [loading, targetAyah, selectedSource, selectedSurah, jalalaynData, encData]);

  const handleSurahChange = (nextSurah: number) => {
    setSelectedSurah(nextSurah);
    setTargetAyah(null);
    lastScrolledKeyRef.current = '';
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('surah', String(nextSurah));
    nextParams.delete('ayah');
    setSearchParams(nextParams, { replace: true });
  };

  const renderAyahBadgeLabel = (entry: TafsirEncEntry): string => {
    if (entry.fromAyah <= 0) {
      return t('tafsirSurahIntroLabel' as TranslationKeys) || 'Surah Introduction';
    }
    if (entry.toAyah > entry.fromAyah) {
      return `${t('ayah' as TranslationKeys)} ${entry.fromAyah}–${entry.toAyah}`;
    }
    return `${t('ayah' as TranslationKeys)} ${entry.fromAyah}`;
  };

  const currentSurahMeta = surahs.find((s) => s.number === selectedSurah);

  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 pb-24 px-4 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-black text-emerald-dark dark:text-white tracking-tight uppercase">
          {t('tafsirTitle' as TranslationKeys)}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium italic text-sm sm:text-base">
          {t('tafsirIntroText' as TranslationKeys)}
        </p>
      </div>

      {/* Tafsir Source Selector Cards */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400 px-1">
          <Library size={14} className="text-emerald-600 dark:text-emerald-400" />
          <span>{t('tafsirSourceLabel' as TranslationKeys)}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3" role="tablist" aria-label={t('tafsirSourceLabel' as TranslationKeys)}>
          {TAFSIR_SOURCES.map((source) => {
            const isActive = source.id === selectedSource;
            return (
              <button
                key={source.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedSource(source.id)}
                className={`text-left p-4 rounded-2xl border-2 transition-all min-h-[104px] flex flex-col justify-between gap-2 ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-600/20'
                    : 'bg-white dark:bg-dark-blue-card text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-black text-sm sm:text-base leading-tight">
                      {source.name}
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {source.languageCountLabel}
                    </span>
                  </div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className={`font-arabic text-base leading-snug ${
                      isActive ? 'text-emerald-50' : 'text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {source.arabicName}
                  </p>
                </div>
                <p
                  className={`text-[11px] leading-snug line-clamp-2 ${
                    isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {source.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls: Surah & Tafsir Language */}
      <div className="sticky top-20 bg-soft-white/95 dark:bg-dark-blue/95 backdrop-blur-md z-30 py-4 sm:py-5 px-4 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-end gap-3.5">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-11 h-11 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Search size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <label
                htmlFor="surah-select-tafsir"
                className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.22em] mb-1"
              >
                {t('selectSurah' as TranslationKeys)}
              </label>
              <select
                id="surah-select-tafsir"
                value={selectedSurah}
                onChange={(e) => handleSurahChange(parseInt(e.target.value, 10))}
                disabled={surahListLoading}
                className="w-full p-3 bg-white dark:bg-dark-blue border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-4 focus:ring-emerald-500/15 outline-none font-bold text-sm sm:text-base transition-all disabled:opacity-50 min-h-[44px]"
                aria-label={t('selectSurahTafsir' as TranslationKeys)}
              >
                {surahListLoading ? (
                  <option>{t('loadingSurahs' as TranslationKeys)}...</option>
                ) : (
                  surahs.map((surah) => (
                    <option key={surah.number} value={surah.number}>
                      {surah.number}. {surah.englishName} ({surah.name})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {selectedSource !== 'jalalayn' && activeSourceMeta.languages.length > 0 && (
            <div className="flex items-center gap-3 md:w-[270px] shrink-0">
              <div className="w-11 h-11 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center text-teal-700 dark:text-teal-300 shrink-0">
                <Globe2 size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="tafsir-language-select"
                  className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.22em] mb-1"
                >
                  {t('tafsirLanguageLabel' as TranslationKeys)}
                </label>
                <select
                  id="tafsir-language-select"
                  value={selectedEditionKey}
                  onChange={(e) => setSelectedEditionKey(e.target.value)}
                  className="w-full p-3 bg-white dark:bg-dark-blue border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-4 focus:ring-teal-500/15 outline-none font-bold text-sm transition-all min-h-[44px]"
                  aria-label={t('tafsirLanguageLabel' as TranslationKeys)}
                >
                  {activeSourceMeta.languages.map((langOpt) => (
                    <option key={langOpt.key} value={langOpt.key}>
                      {langOpt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Active Tafsir Metadata Strip (zero external links) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-semibold min-w-0">
            <UserCheck size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">
              <strong className="text-slate-800 dark:text-white">{activeSourceMeta.name}</strong> — {activeSourceMeta.author}
            </span>
          </div>
          {targetAyah && currentSurahMeta && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 font-bold text-[11px]">
              QS. {currentSurahMeta.englishName}: {targetAyah}
            </span>
          )}
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 dark:bg-blue-900/10 p-5 sm:p-6 rounded-3xl border border-blue-100 dark:border-blue-900/20 flex gap-4 text-blue-800 dark:text-blue-300 shadow-inner">
        <Info className="shrink-0 text-blue-500 mt-0.5" />
        <div className="space-y-1 text-sm font-semibold leading-relaxed">
          <p className="font-black text-blue-900 dark:text-blue-200">
            {activeSourceMeta.name} — {activeSourceMeta.subtitle}
          </p>
          <p className="font-medium">{t('tafsirInfoBox' as TranslationKeys)}</p>
        </div>
      </div>

      {/* Tafsir Entries */}
      <div className="space-y-5 sm:space-y-6">
        {loading ? (
          <div className="py-20">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <ErrorMessage message={error} />
        ) : selectedSource === 'jalalayn' ? (
          jalalaynData?.ayahs?.length ? (
            jalalaynData.ayahs.map((ayah: any) => {
              const isHighlighted = targetAyah === ayah.numberInSurah;
              return (
                <article
                  key={ayah.number}
                  id={`tafsir-ayah-${ayah.numberInSurah}`}
                  className={`bg-white dark:bg-dark-blue-card p-6 sm:p-8 md:p-10 rounded-[2rem] shadow-md border-2 transition-all ${
                    isHighlighted
                      ? 'border-amber-400 ring-4 ring-amber-300/30 dark:ring-amber-500/20'
                      : 'border-slate-100 dark:border-slate-800 hover:border-emerald-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
                    <span className="text-xs font-black bg-emerald-600 text-white px-4 py-2 rounded-full uppercase tracking-widest shadow-sm shadow-emerald-600/20 min-h-[38px] flex items-center">
                      {t('ayah' as TranslationKeys)} {ayah.numberInSurah}
                    </span>
                    {isHighlighted && (
                      <span className="text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/30 px-3 py-1 rounded-full">
                        {t('taddaburBtn' as TranslationKeys)}
                      </span>
                    )}
                  </div>
                  <p
                    dir={currentLanguage === 'ar' ? 'rtl' : 'ltr'}
                    className={`text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed text-lg sm:text-xl md:text-2xl font-semibold tracking-tight ${
                      currentLanguage === 'ar' ? 'font-arabic text-right leading-[2.2]' : ''
                    }`}
                  >
                    {formatHonorifics(ayah.text)}
                  </p>
                </article>
              );
            })
          ) : (
            <div className="text-center py-20 bg-slate-50 dark:bg-dark-blue-card rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700">
              <BookOpen size={48} className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-400 font-bold">{t('selectSurahForTafsir' as TranslationKeys)}</p>
            </div>
          )
        ) : encData?.entries?.length ? (
          encData.entries.map((entry) => {
            const isHighlighted =
              targetAyah !== null &&
              entry.fromAyah > 0 &&
              targetAyah >= entry.fromAyah &&
              targetAyah <= entry.toAyah;
            const isVerseIntro = entry.fromAyah <= 0;
            const textDir = activeLangMeta?.dir || 'ltr';

            return (
              <article
                key={entry.id}
                id={entry.fromAyah > 0 ? `tafsir-entry-${entry.id}` : undefined}
                data-ayah-anchor={entry.fromAyah > 0 ? entry.fromAyah : undefined}
                className={`p-6 sm:p-8 md:p-9 rounded-[2rem] shadow-md border-2 transition-all ${
                  isVerseIntro
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                    : isHighlighted
                    ? 'bg-white dark:bg-dark-blue-card border-amber-400 ring-4 ring-amber-300/30 dark:ring-amber-500/20'
                    : 'bg-white dark:bg-dark-blue-card border-slate-100 dark:border-slate-800 hover:border-emerald-500/50'
                }`}
              >
                {/* Invisible anchor for exact ayah number match */}
                {entry.fromAyah > 0 && entry.fromAyah === entry.toAyah && (
                  <span id={`tafsir-ayah-${entry.fromAyah}`} className="sr-only" aria-hidden="true" />
                )}

                <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                  <span
                    className={`text-xs font-black px-4 py-2 rounded-full uppercase tracking-wider shadow-sm min-h-[38px] flex items-center ${
                      isVerseIntro
                        ? 'bg-teal-700 text-white'
                        : 'bg-emerald-600 text-white shadow-emerald-600/20'
                    }`}
                  >
                    {renderAyahBadgeLabel(entry)}
                  </span>
                  {isHighlighted && (
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/30 px-3 py-1 rounded-full">
                      {t('taddaburBtn' as TranslationKeys)}
                    </span>
                  )}
                </div>

                {entry.arabicText && (
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-2xl sm:text-3xl text-right text-emerald-950 dark:text-emerald-100 leading-[2.3] mb-5 pb-4 border-b border-slate-100 dark:border-slate-800"
                  >
                    {entry.arabicText}
                  </p>
                )}

                <p
                  dir={textDir}
                  className={`text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed text-base sm:text-lg md:text-xl font-medium ${
                    textDir === 'rtl' ? 'text-right font-arabic text-xl sm:text-2xl leading-[2.15]' : ''
                  }`}
                >
                  {formatHonorifics(entry.text)}
                </p>

                {entry.footnotes && (
                  <div
                    dir={textDir}
                    className={`mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 text-sm sm:text-base text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl ${
                      textDir === 'rtl' ? 'text-right' : ''
                    }`}
                  >
                    {formatHonorifics(entry.footnotes)}
                  </div>
                )}
              </article>
            );
          })
        ) : (
          <div className="text-center py-20 bg-slate-50 dark:bg-dark-blue-card rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700">
            <BookOpen size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-400 font-bold">{t('selectSurahForTafsir' as TranslationKeys)}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tafsir;
