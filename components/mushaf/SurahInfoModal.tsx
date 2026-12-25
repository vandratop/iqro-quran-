import React, { useEffect, useState } from 'react';
import { X, ChevronDown, Loader2 } from 'lucide-react';
import {
  CURATED_SURAH_INTRO_ID,
  MUSHAF_TAFSIR_OPTIONS,
  SURAH_META_MAP,
} from '../../data/mushafMeta';
import {
  fetchQuranComChapterInfo,
  fetchQuranComTafsirByAyah,
  fetchTafsir,
  fetchTafsirEnc,
  QuranComChapterInfo,
} from '../../services/quranService';
import { getExactTafsirLanguageKey } from '../../data/tafsirCatalog';
import { MushafTafsirId, stripHtmlToParagraphs } from '../../utils/mushafSettings';
import { getMushafUI } from '../../utils/mushafI18n';

interface SurahInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  surahNumber: number;
  englishName?: string;
  englishNameTranslation?: string;
  revelationType?: string;
  numberOfAyahs?: number;
  activeAyahInSurah?: number;
  tafsirId?: number;
  tafsirSource?: MushafTafsirId;
  languageCode?: string;
}

export const SurahInfoModal: React.FC<SurahInfoModalProps> = ({
  isOpen,
  onClose,
  surahNumber,
  englishName,
  englishNameTranslation,
  revelationType,
  numberOfAyahs,
  activeAyahInSurah = 1,
  tafsirId = 169,
  tafsirSource = 'jalalayn',
  languageCode = 'en',
}) => {
  const ui = getMushafUI(languageCode);
  const [info, setInfo] = useState<QuranComChapterInfo | null>(null);
  const [tafsirText, setTafsirText] = useState<{ text: string; resourceName: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  const selectedTafsirMeta =
    MUSHAF_TAFSIR_OPTIONS.find((t) => t.id === tafsirSource) || MUSHAF_TAFSIR_OPTIONS[0];

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoading(true);
    setInfo(null);
    setTafsirText(null);
    setOpenAccordion(null);

    const loadTafsirSnippet = async (): Promise<{ text: string; resourceName: string } | null> => {
      const lang = (languageCode || 'en').toLowerCase().split('-')[0];
      try {
        if (tafsirSource === 'jalalayn' && (lang === 'ar' || lang === 'id' || lang === 'ms')) {
          const edition = lang === 'ar' ? 'ar.jalalayn' : 'id.jalalayn';
          const res = await fetchTafsir(surahNumber, edition);
          const ayahs = Array.isArray(res?.ayahs) ? res.ayahs : [];
          const found = ayahs.find((a: { numberInSurah?: number; text?: string }) => a.numberInSurah === activeAyahInSurah);
          if (found?.text) {
            return { text: found.text, resourceName: selectedTafsirMeta.label };
          }
        } else {
          const exactKey =
            (tafsirSource !== 'jalalayn' ? getExactTafsirLanguageKey(tafsirSource, lang) : null) ||
            getExactTafsirLanguageKey('mokhtasar', lang) ||
            getExactTafsirLanguageKey('saadi', lang);
          if (exactKey) {
            const res = await fetchTafsirEnc(exactKey, surahNumber);
            const entry = res?.entries?.find(
              (e) => activeAyahInSurah >= e.fromAyah && activeAyahInSurah <= e.toAyah
            );
            if (entry?.text) {
              const label = exactKey.includes('saadi')
                ? 'Tafsir Al-Saadi'
                : 'Tafsir Al-Mukhtasar';
              return { text: entry.text, resourceName: label };
            }
          }
        }
      } catch {
        // Fallback cleanly to Quran.com Tafsir endpoint below
      }
      return fetchQuranComTafsirByAyah(`${surahNumber}:${activeAyahInSurah}`, tafsirId);
    };

    Promise.all([
      fetchQuranComChapterInfo(surahNumber, languageCode),
      loadTafsirSnippet(),
    ])
      .then(([chInfo, tafsir]) => {
        if (cancelled) return;
        setInfo(chInfo);
        setTafsirText(tafsir);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, surahNumber, activeAyahInSurah, tafsirId, tafsirSource, languageCode, selectedTafsirMeta.label]);

  if (!isOpen) return null;

  const meta = SURAH_META_MAP[surahNumber];
  const curated = languageCode?.toLowerCase().startsWith('id') ? CURATED_SURAH_INTRO_ID[surahNumber] : undefined;
  const displayName = meta?.latinName || englishName || `Surah ${surahNumber}`;
  const displayMeaning = englishNameTranslation || meta?.meaningId || '';
  const displayArabic = meta?.arabicName?.replace(/^سُورَةُ\s+/, '') || '';
  const tempatTurun =
    revelationType === 'Medinan'
      ? ui.madaniyah
      : revelationType === 'Meccan'
      ? ui.makkiyah
      : meta && [2, 3, 4, 5, 8, 9, 13, 22, 24, 33, 47, 48, 49, 55, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 76, 98, 99, 110].includes(surahNumber)
      ? ui.madaniyah
      : ui.makkiyah;

  const juzRange = meta
    ? meta.juzStart === meta.juzEnd
      ? `${meta.juzStart}`
      : `${meta.juzStart}–${meta.juzEnd}`
    : '1';
  const pageRange = meta
    ? meta.startPage === meta.endPage
      ? `${meta.startPage}`
      : `${meta.startPage}–${meta.endPage}`
    : '1';

  const remoteParagraphs = info?.text ? stripHtmlToParagraphs(info.text) : [];
  const tafsirParagraphs = tafsirText?.text ? stripHtmlToParagraphs(tafsirText.text) : [];

  const accordionItems = curated?.points || [
    {
      title: ui.defaultTopic1Title,
      body: `Surah ${displayName} (${displayMeaning}) — ${tempatTurun}, ${numberOfAyahs || ''} ${ui.ayahCount.toLowerCase()}.`,
    },
    {
      title: ui.defaultTopic2Title,
      body: `${ui.mushafPages}: ${pageRange} · ${ui.juzLabel} ${juzRange}.`,
    },
    {
      title: ui.defaultTopic3Title,
      body:
        tafsirParagraphs.length > 0
          ? tafsirParagraphs.slice(0, 2).join(' ')
          : ui.tafsirSnippetFallback,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ui.aboutSurah}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[88dvh] bg-white dark:bg-dark-blue-card rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{ui.aboutSurah}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeLabel}
            className="p-2 -mr-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="flex items-center gap-4">
            <div
              dir="rtl"
              lang="ar"
              className="font-mushaf-amiri text-[44px] leading-none text-slate-900 dark:text-white shrink-0"
            >
              {displayArabic}
            </div>
            <div className="min-w-0">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                {surahNumber}. Surah {displayName}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{displayMeaning}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-4 p-4 rounded-2xl bg-[#f1f6f3] dark:bg-slate-800/80 border border-[#e0ebe4] dark:border-slate-700">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{ui.placeOfRevelation}</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{tempatTurun}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{ui.ayahCount}</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {numberOfAyahs || '-'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{ui.mushafOrder}</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {surahNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{ui.revelationOrder}</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {meta?.revelationOrder || '-'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{ui.juzLabel}</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {juzRange}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{ui.mushafPages}</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {pageRange}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-[15px] font-bold text-slate-900 dark:text-white">
              {ui.aboutSurahSection}
            </h4>
            {loading ? (
              <div className="flex items-center gap-2 py-4 text-sm text-slate-500">
                <Loader2 size={16} className="animate-spin text-[#146c43]" />
                <span>{ui.loadingSurahHistory}</span>
              </div>
            ) : remoteParagraphs.length > 0 ? (
              <div className="space-y-3 text-[14.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                {remoteParagraphs.slice(0, 6).map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            ) : (
              <p className="text-[14.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                {curated?.summary ||
                  `Surah ${displayName} (${displayMeaning}) — #${surahNumber} · ${tempatTurun} · ${numberOfAyahs || ''} ${ui.ayahCount.toLowerCase()} · ${ui.mushafPages} ${pageRange}.`}
              </p>
            )}
          </div>

          {tafsirParagraphs.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#fbfcf9] dark:bg-slate-800/50 border border-[#dfe8e2] dark:border-slate-700 space-y-2">
              <h4 className="text-sm font-bold text-[#146c43] dark:text-emerald-400">
                {tafsirText?.resourceName || selectedTafsirMeta.label} · {displayName} {surahNumber}:{activeAyahInSurah}
              </h4>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {tafsirParagraphs.slice(0, 2).join(' ')}
              </p>
              <p className="text-[11px] text-slate-400">
                {ui.sourceLabel}: {tafsirText?.resourceName || selectedTafsirMeta.label}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {ui.mainTopics}
            </h4>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-700 overflow-hidden">
              {accordionItems.map((item) => {
                const isOpenItem = openAccordion === item.title;
                return (
                  <div key={item.title}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpenItem ? null : item.title)}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-medium text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <span>{item.title}</span>
                      <ChevronDown
                        size={17}
                        className={`text-slate-500 transition-transform ${isOpenItem ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpenItem && (
                      <div className="px-4 pb-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50/70 dark:bg-slate-800/30">
                        {item.body}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 pb-2">
            {ui.sourceLabel}: {info?.source || 'King Fahad Complex / AlQuran Cloud'} · Quran.com · QuranEnc. {ui.infoFooterNote}
          </p>
        </div>
      </div>
    </div>
  );
};
