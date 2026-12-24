import React, { useState, useMemo } from 'react';
import { X, Search } from 'lucide-react';
import { ALL_SURAH_META, JUZ_PAGE_RANGES, QURAN_THEMES, SURAH_META_MAP } from '../../data/mushafMeta';
import { getMushafUI } from '../../utils/mushafI18n';

export type SurahDrawerTab = 'surah' | 'ayat' | 'juz' | 'hlm' | 'judul' | 'tema';

interface SurahDropdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSurahNumber: number;
  currentSurahAyahCount?: number;
  currentPage?: number;
  languageCode?: string;
  onSelectSurah: (surahNumber: number, ayahNumber?: number) => void;
  onSelectJuz: (juzNumber: number) => void;
  onSelectPage: (pageNumber: number) => void;
}

export const SurahDropdownModal: React.FC<SurahDropdownModalProps> = ({
  isOpen,
  onClose,
  currentSurahNumber,
  currentSurahAyahCount = 7,
  currentPage = 1,
  languageCode,
  onSelectSurah,
  onSelectJuz,
  onSelectPage,
}) => {
  const ui = getMushafUI(languageCode);
  const [activeTab, setActiveTab] = useState<SurahDrawerTab>('surah');
  const [query, setQuery] = useState('');
  const [pageInput, setPageInput] = useState(String(currentPage));

  const tabs: Array<{ id: SurahDrawerTab; label: string }> = [
    { id: 'surah', label: ui.tabSurah },
    { id: 'ayat', label: ui.tabAyah },
    { id: 'juz', label: ui.tabJuz },
    { id: 'hlm', label: ui.tabPage },
    { id: 'judul', label: ui.tabTitle },
    { id: 'tema', label: ui.tabThemeTopic },
  ];

  const cleanQuery = query.toLowerCase().replace(/[^a-z0-9\s\u0600-\u06ff]/gi, '').trim();

  const filteredSurahs = useMemo(() => {
    if (!cleanQuery) return ALL_SURAH_META;
    return ALL_SURAH_META.filter((s) => {
      const latinClean = s.latinName.toLowerCase().replace(/[^a-z0-9\s]/g, '');
      const meaningClean = s.meaningId.toLowerCase();
      return (
        latinClean.includes(cleanQuery) ||
        meaningClean.includes(cleanQuery) ||
        s.arabicName.includes(query.trim()) ||
        String(s.number).includes(cleanQuery)
      );
    });
  }, [cleanQuery, query]);

  const filteredThemes = useMemo(() => {
    if (!cleanQuery) return QURAN_THEMES;
    return QURAN_THEMES.filter(
      (t) =>
        t.title.toLowerCase().includes(cleanQuery) ||
        t.description.toLowerCase().includes(cleanQuery) ||
        t.category.toLowerCase().includes(cleanQuery)
    );
  }, [cleanQuery]);

  if (!isOpen) return null;

  const currentMeta = SURAH_META_MAP[currentSurahNumber];
  const ayahCount = currentSurahAyahCount || 7;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-start bg-black/45 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${ui.tabSurah}, ${ui.tabAyah}, ${ui.tabJuz}, ${ui.tabPage}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[390px] h-full max-h-[100dvh] bg-white dark:bg-dark-blue-card shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="flex items-center gap-2 px-3 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex-1 flex items-center bg-[#edf2ef] dark:bg-slate-800 p-1 rounded-full overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setQuery('');
                }}
                className={`px-2.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeLabel}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {(activeTab === 'surah' || activeTab === 'judul' || activeTab === 'tema' || activeTab === 'juz') && (
          <div className="px-4 py-3">
            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  activeTab === 'tema'
                    ? ui.searchThemePlaceholder
                    : activeTab === 'juz'
                    ? ui.searchJuzPlaceholder
                    : ui.searchSurahPlaceholder
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-[#146c43] focus:ring-2 focus:ring-[#146c43]/15 transition-all"
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-3 pb-8">
          {activeTab === 'surah' && (
            <ul className="space-y-0.5">
              {filteredSurahs.map((s) => {
                const isActive = s.number === currentSurahNumber;
                return (
                  <li key={s.number}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSurah(s.number);
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                        isActive
                          ? 'bg-[#e8f3ec] dark:bg-emerald-900/35 text-[#146c43] dark:text-emerald-300 font-semibold'
                          : 'text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`text-sm w-6 text-right tabular-nums shrink-0 ${
                            isActive ? 'text-[#146c43] dark:text-emerald-300 font-bold' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {s.number}
                        </span>
                        <span className="text-[15px] truncate">{s.latinName}</span>
                      </div>
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-mushaf-amiri text-[22px] leading-none text-slate-900 dark:text-slate-100 shrink-0"
                      >
                        {s.arabicName.replace(/^سُورَةُ\s+/, '')}
                      </span>
                    </button>
                  </li>
                );
              })}
              {filteredSurahs.length === 0 && (
                <li className="text-center py-10 text-sm text-slate-400">{ui.surahNotFound}</li>
              )}
            </ul>
          )}

          {activeTab === 'ayat' && (
            <div className="p-2 space-y-3">
              <div className="px-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {ui.selectAyahLabel} · {currentMeta?.latinName || `${ui.tabSurah} ${currentSurahNumber}`}
                </p>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: ayahCount }, (_, i) => i + 1).map((ayahNo) => (
                  <button
                    key={ayahNo}
                    type="button"
                    onClick={() => {
                      onSelectSurah(currentSurahNumber, ayahNo);
                      onClose();
                    }}
                    className="h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-[#e8f3ec] hover:border-[#146c43] hover:text-[#146c43] dark:hover:bg-emerald-900/40 dark:hover:text-emerald-300 text-sm font-semibold text-slate-800 dark:text-slate-200 tabular-nums transition-colors"
                  >
                    {ayahNo}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'juz' && (
            <ul className="space-y-1">
              {JUZ_PAGE_RANGES.filter(
                (j) =>
                  !cleanQuery ||
                  String(j.juz).includes(cleanQuery) ||
                  j.startSurah.toLowerCase().includes(cleanQuery)
              ).map((j) => (
                <li key={j.juz}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectJuz(j.juz);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-[#e8f3ec]/70 dark:hover:bg-slate-800 text-left transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">
                        {ui.juzLabel} {j.juz}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {ui.startsAt}: {j.startSurah}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#146c43] dark:text-emerald-400 tabular-nums">
                      {ui.tabPage} {j.startPage}–{j.endPage}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {activeTab === 'hlm' && (
            <div className="p-3 space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const num = parseInt(pageInput, 10);
                  if (!Number.isNaN(num) && num >= 1 && num <= 604) {
                    onSelectPage(num);
                    onClose();
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="number"
                  min={1}
                  max={604}
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  placeholder={ui.pageNumberPlaceholder}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-[#146c43]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#146c43] text-white text-sm font-semibold hover:bg-[#105736] transition-colors"
                >
                  {ui.openBtn}
                </button>
              </form>

              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  {ui.quickJumpPages}
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 50, 77, 106, 128, 151, 187, 208, 282, 293, 385, 440, 531, 562, 582, 604].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        onSelectPage(p);
                        onClose();
                      }}
                      className={`py-2 rounded-xl border text-xs font-semibold tabular-nums transition-colors ${
                        p === currentPage
                          ? 'bg-[#e8f3ec] border-[#146c43] text-[#146c43]'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#146c43]'
                      }`}
                    >
                      {ui.tabPage} {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'judul' && (
            <ul className="space-y-1">
              {filteredSurahs.map((s) => (
                <li key={s.number}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSurah(s.number);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl hover:bg-[#e8f3ec]/70 dark:hover:bg-slate-800 text-left transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {s.number}. {s.meaningId}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {s.latinName} · {ui.tabPage} {s.startPage}–{s.endPage}
                      </p>
                    </div>
                    <span className="text-xs text-[#146c43] dark:text-emerald-400 font-medium shrink-0">
                      {ui.juzLabel} {s.juzStart}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {activeTab === 'tema' && (
            <ul className="space-y-1.5">
              {filteredThemes.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSurah(item.surah, item.ayah);
                      onClose();
                    }}
                    className="w-full p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 hover:border-[#146c43] text-left transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#e8f3ec] dark:bg-emerald-900/40 text-[#146c43] dark:text-emerald-300 shrink-0">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.description}</p>
                  </button>
                </li>
              ))}
              {filteredThemes.length === 0 && (
                <li className="text-center py-10 text-sm text-slate-400">{ui.themeNotFound}</li>
              )}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
