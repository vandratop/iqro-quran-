
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2, List, Layers, BookUp, BookOpen } from 'lucide-react';
import { Surah } from '../types';
import { fetchAllSurahs } from '../services/quranService';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { ErrorMessage } from '../components/ui/Feedback'; // Import ErrorMessage
import HadithCard from '../components/ui/HadithCard';
import { SurahDropdownModal } from '../components/mushaf/SurahDropdownModal';
import { JUZ_PAGE_RANGES, SURAH_META_MAP } from '../data/mushafMeta';
import { getMushafUI } from '../utils/mushafI18n';

const Mushaf: React.FC = () => {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null); // NEW: Error state
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'surah' | 'juz'>('surah');
  const [jumpModalOpen, setJumpModalOpen] = useState(false);
  const navigate = useNavigate();
  const { t, currentLanguage } = useTranslation();
  const mushafUi = getMushafUI(currentLanguage);

  useEffect(() => {
    const loadSurahs = async () => {
        try {
            setLoading(true);
            setError(null); // Clear previous errors
            const data = await fetchAllSurahs();
            setSurahs(data);
        } catch (err: any) {
            console.error("Failed to fetch surahs:", err);
            setError(err.message || t('failedToLoadSurahList' as TranslationKeys)); // Set specific error message
        } finally {
            setLoading(false);
        }
    };
    loadSurahs();
  }, [t]);

  const cleanSearch = search.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  const filteredSurahs = surahs.filter(s => {
    const cleanEnglishName = s.englishName.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    return cleanEnglishName.includes(cleanSearch) || 
           s.name.includes(search) || // Direct match for Arabic
           s.number.toString().includes(search);
  });

  const handleJump = () => {
    setJumpModalOpen(true);
  };

  const findSurahForPage = (page: number): number => {
    const match = Object.values(SURAH_META_MAP).find(
      (s) => page >= s.startPage && page <= s.endPage
    );
    return match?.number || 1;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-6">
        <Loader2 className="animate-spin text-emerald-600" size={60} />
        <p className="text-slate-500 font-black text-xl animate-pulse">{t('connectingToMushaf' as TranslationKeys)}...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-4 pb-20">
        <ErrorMessage message={error} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4 pb-20 px-4">
      <div className="pt-2">
        <HadithCard />
      </div>
      <div className="text-center py-4">
        <h2 className="text-2xl font-bold text-emerald-dark dark:text-emerald-light">
          {t('surahList' as TranslationKeys)}
        </h2>
      </div>

      <div className="sticky top-[72px] bg-soft-white/90 dark:bg-dark-blue/90 backdrop-blur-xl z-20 py-2 space-y-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
            <div className="relative flex-grow">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text" 
                placeholder={t('searchSurah' as TranslationKeys)}
                className="pl-12 pr-6 py-3 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-full focus:ring-4 focus:ring-emerald-500/10 outline-none w-full shadow-sm font-bold transition-all text-slate-900 dark:text-white min-h-[44px]"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={t('searchSurah' as TranslationKeys)}
              />
            </div>
            <button onClick={handleJump} className="p-3 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-full shadow-sm text-emerald-dark dark:text-emerald-light min-h-[44px] min-w-[44px]" aria-label={t('jumpToSurah' as TranslationKeys)}>
                <BookUp size={20} />
            </button>
        </div>
        
        {/* Smooth Single-Row 5-Tab Bar */}
        <div
          role="tablist"
          aria-label={t('surahList' as TranslationKeys)}
          className="flex items-center gap-1 bg-[#edf2ef] dark:bg-slate-800/90 p-1 rounded-2xl border border-[#d6e4da] dark:border-slate-700 overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'surah'}
            onClick={() => setViewMode('surah')}
            className={`flex-1 min-w-[72px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all min-h-[42px] ${
              viewMode === 'surah'
                ? 'bg-[#036666] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700/60'
            }`}
            aria-label={t('displaySurahList' as TranslationKeys)}
          >
            <List size={15} className="shrink-0" />
            <span>{mushafUi.tabSurah}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'juz'}
            onClick={() => setViewMode('juz')}
            className={`flex-1 min-w-[64px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all min-h-[42px] ${
              viewMode === 'juz'
                ? 'bg-[#036666] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700/60'
            }`}
            aria-label={t('displayJuzList' as TranslationKeys)}
          >
            <Layers size={15} className="shrink-0" />
            <span>{mushafUi.tabJuz}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={false}
            onClick={() => navigate('/surah/1?mode=flipbook&page=1')}
            className="flex-1 min-w-[100px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap text-[#146c43] dark:text-emerald-300 hover:bg-white/80 dark:hover:bg-slate-700/70 transition-all min-h-[42px]"
          >
            <BookOpen size={15} className="shrink-0" />
            <span>{mushafUi.tabMushafFlip}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={false}
            onClick={() => navigate('/surah/1?mode=arabic-pages')}
            className="flex-1 min-w-[108px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap text-[#146c43] dark:text-emerald-300 hover:bg-white/80 dark:hover:bg-slate-700/70 transition-all min-h-[42px]"
          >
            <span className="inline-flex items-center justify-center w-4 h-4 rounded border border-current text-[11px] font-bold leading-none shrink-0">
              ع
            </span>
            <span>{mushafUi.tabMushafArabic}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={false}
            onClick={() => navigate('/surah/1?mode=translation-pages')}
            className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap text-[#146c43] dark:text-emerald-300 hover:bg-white/80 dark:hover:bg-slate-700/70 transition-all min-h-[42px]"
          >
            <span className="inline-flex items-center justify-center w-4 h-4 rounded border border-current text-[10px] font-extrabold leading-none shrink-0">
              T
            </span>
            <span>{mushafUi.tabMushafTranslate}</span>
          </button>
        </div>
      </div>

      <div className="pt-4">
        {viewMode === 'surah' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSurahs.map((surah) => (
              <button 
                key={surah.number}
                onClick={() => navigate(`/surah/${surah.number}`)}
                className="flex items-center gap-4 p-4 bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-emerald-500 transition-all text-left shadow-sm group min-h-[88px]"
                aria-label={`${t('read' as TranslationKeys)} ${t('surah' as TranslationKeys)} ${surah.englishName} (${surah.name})`}
              >
                <div className="text-2xl font-bold text-emerald-dark dark:text-emerald-light">
                  {surah.number}.
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">{surah.englishName}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{surah.englishNameTranslation}</p>
                </div>
                <div className="text-right">
                  <p className="font-arabic text-2xl text-emerald-dark dark:text-emerald-light">{surah.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{surah.numberOfAyahs} {t('ayahSuffix' as TranslationKeys)}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {JUZ_PAGE_RANGES.map((juzMeta) => (
                    <button 
                        key={juzMeta.juz}
                        onClick={() => navigate(`/juz/${juzMeta.juz}`)}
                        className="flex items-center gap-4 p-4 bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-emerald-500 transition-all text-left shadow-sm group min-h-[88px]"
                        aria-label={`${t('read' as TranslationKeys)} ${t('juz' as TranslationKeys)} ${juzMeta.juz}`}
                    >
                        <div className="text-2xl font-bold text-emerald-dark dark:text-emerald-light tabular-nums">
                        {juzMeta.juz}.
                        </div>
                        <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">{t('juz' as TranslationKeys)} {juzMeta.juz}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {juzMeta.startSurah} · {mushafUi.tabPage} {juzMeta.startPage}–{juzMeta.endPage}
                        </p>
                        </div>
                    </button>
                ))}
            </div>
        )}
      </div>

      <p className="text-center text-[10px] sm:text-[11px] text-slate-500/85 dark:text-slate-400/85 pt-4">
        Teks: Uthmani · Terjemahan: QuranEnc / Kemenag RI · Audio: Mp3Quran.net
      </p>

      <SurahDropdownModal
        isOpen={jumpModalOpen}
        onClose={() => setJumpModalOpen(false)}
        currentSurahNumber={1}
        currentSurahAyahCount={7}
        currentPage={1}
        languageCode={currentLanguage}
        onSelectSurah={(surahNum) => navigate(`/surah/${surahNum}`)}
        onSelectJuz={(juzNum) => navigate(`/juz/${juzNum}`)}
        onSelectPage={(pageNum) => navigate(`/surah/${findSurahForPage(pageNum)}?mode=flipbook&page=${pageNum}`)}
      />
    </div>
  );
};

export default Mushaf;
