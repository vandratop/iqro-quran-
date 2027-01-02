
import React, { useState, useEffect, useRef } from 'react';
import { Search, Share2, Copy, Check, Languages, Play, Pause, ChevronDown, Volume2 } from 'lucide-react';
import { DOA_LIST } from '../constants';
import { fetchTranslationEditions } from '../services/quranService';
import { formatHonorifics } from '../utils/honorifics';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { getQuranEditionForLanguage } from '../utils/quranTranslations';
import {
  isAutoSpeechEnabled,
  setAutoSpeechEnabled,
  isExplicitLanguageSelected,
  resolveAccentLocale,
  speakWithWebSpeech,
  stopWebSpeech,
} from '../utils/webSpeech';
import DailyDuaWidget from './dashboard/DailyDuaWidget';

const DoaModule: React.FC = () => {
  const { t, currentLanguage } = useTranslation();
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showLatin, setShowLatin] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [translationLang, setTranslationLang] = useState(() => getQuranEditionForLanguage(currentLanguage));
  const [hasManualEditionSelection, setHasManualEditionSelection] = useState(false);
  const [availableTranslations, setAvailableTranslations] = useState<any[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [playingLatinId, setPlayingLatinId] = useState<string | null>(null);
  const [autoSpeechOn, setAutoSpeechOn] = useState<boolean>(() => isAutoSpeechEnabled());
  const playbackSessionRef = useRef(0);

  useEffect(() => {
    setTranslationLang(getQuranEditionForLanguage(currentLanguage));
    setHasManualEditionSelection(false);
  }, [currentLanguage]);

  useEffect(() => {
    fetchTranslationEditions().then(setAvailableTranslations).catch(() => {});
    return () => {
      playbackSessionRef.current += 1;
      stopWebSpeech();
    };
  }, []);

  const localizedDoas = DOA_LIST.map((d) => ({
    ...d,
    localizedTitle: t(`doa_${d.id}_title` as TranslationKeys),
    localizedTranslation: t(`doa_${d.id}_translation` as TranslationKeys),
    localizedSource: t(`doa_${d.id}_source` as TranslationKeys),
  }));

  const filteredDoa = localizedDoas.filter(d => {
    const q = search.toLowerCase();
    return (
      d.localizedTitle.toLowerCase().includes(q) ||
      d.localizedTranslation.toLowerCase().includes(q) ||
      d.latin.toLowerCase().includes(q) ||
      d.arabic.includes(search)
    );
  });

  const resolveDoaAccentLocale = async (): Promise<string> => {
    const editionLangName = hasManualEditionSelection
      ? availableTranslations.find(et => et.identifier === translationLang)?.language
      : undefined;

    return resolveAccentLocale({
      selectedLangCode: currentLanguage,
      editionLanguage: editionLangName,
      hasExplicitTarget: hasManualEditionSelection || isExplicitLanguageSelected(),
    });
  };

  const handleCopy = (doa: typeof localizedDoas[number]) => {
    const text = `${doa.arabic}\n\n${doa.localizedTranslation}\n(${doa.localizedSource})\n\nShare via Iqro Quran Digital | by Te_eR™ Inovative`;
    navigator.clipboard.writeText(text);
    setCopiedId(doa.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleNativeShare = async (doa: typeof localizedDoas[number]) => {
    const shareData = {
      title: t('doaTitle' as TranslationKeys) + ' - ' + doa.localizedTitle,
      text: `${doa.arabic}\n\n${doa.localizedTranslation}\n(${doa.localizedSource})\n\nShare via Iqro Quran Digital | by Te_eR™ Inovative`,
      url: window.location.href
    };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch (e) {}
    } else {
      handleCopy(doa);
    }
  };

  const handleToggleAutoSpeech = () => {
    const next = !autoSpeechOn;
    setAutoSpeechOn(next);
    setAutoSpeechEnabled(next);
    if (!next) {
      playbackSessionRef.current += 1;
      stopWebSpeech();
      setPlayingId(null);
      setPlayingLatinId(null);
    }
  };

  const handlePlayLatinOnly = async (doa: typeof localizedDoas[number]) => {
    const session = ++playbackSessionRef.current;
    if (playingLatinId === doa.id) {
      stopWebSpeech();
      setPlayingLatinId(null);
      return;
    }

    setPlayingId(null);
    setPlayingLatinId(doa.id);
    const locale = await resolveDoaAccentLocale();
    if (session !== playbackSessionRef.current) return;

    const status = await speakWithWebSpeech({
      text: doa.latin,
      isArabic: false,
      lang: locale,
      rate: 0.78,
      pitch: 1.0,
    });
    if (session === playbackSessionRef.current && status !== 'interrupted') {
      setPlayingLatinId(null);
    }
  };

  const handlePlayDoa = async (doa: typeof localizedDoas[number], arabicOnly: boolean = false) => {
    const session = ++playbackSessionRef.current;
    if (playingId === doa.id) {
      stopWebSpeech();
      setPlayingId(null);
      return;
    }

    setPlayingLatinId(null);
    setPlayingId(doa.id);

    const arabicStatus = await speakWithWebSpeech({
      text: doa.arabic,
      isArabic: true,
      lang: 'ar-SA',
      rate: 0.88,
    });
    if (session !== playbackSessionRef.current || arabicStatus === 'interrupted') {
      return;
    }

    if (!arabicOnly && (showLatin || showTranslation)) {
      const locale = await resolveDoaAccentLocale();
      if (session !== playbackSessionRef.current) return;

      if (showLatin && doa.latin) {
        const latinStatus = await speakWithWebSpeech({
          text: doa.latin,
          isArabic: false,
          lang: locale,
          rate: 0.78,
          pitch: 1.0,
        });
        if (session !== playbackSessionRef.current || latinStatus === 'interrupted') {
          return;
        }
      }

      if (showTranslation && doa.localizedTranslation) {
        const transStatus = await speakWithWebSpeech({
          text: doa.localizedTranslation,
          isArabic: locale.startsWith('ar'),
          lang: locale,
          rate: 0.78,
          pitch: 1.0,
        });
        if (session !== playbackSessionRef.current || transStatus === 'interrupted') {
          return;
        }
      }
    }

    if (session === playbackSessionRef.current) {
      setPlayingId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-emerald-dark dark:text-white">{t('doaTitle' as TranslationKeys)}</h1>
        <div className="flex items-center gap-2 flex-wrap md:flex-nowrap">
            <div className="relative flex-grow w-full md:w-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text" 
                placeholder={t('searchDoa' as TranslationKeys)}
                className="pl-12 pr-6 py-3 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-full focus:ring-4 focus:ring-emerald-500/10 outline-none w-full shadow-sm font-bold transition-all text-slate-900 dark:text-white min-h-[44px]"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={t('searchDoa' as TranslationKeys)}
              />
            </div>
            <button
              type="button"
              onClick={handleToggleAutoSpeech}
              className={`px-3 py-2 rounded-xl font-extrabold text-xs uppercase transition-all min-h-[44px] inline-flex items-center gap-1.5 ${
                autoSpeechOn ? 'bg-emerald-dark text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
              aria-pressed={autoSpeechOn}
            >
              <Volume2 size={14} />
              <span>Auto: {autoSpeechOn ? t('onLabel' as TranslationKeys) : t('offLabel' as TranslationKeys)}</span>
            </button>
            <button 
              onClick={() => setShowLatin(!showLatin)}
              className={`px-4 py-2 rounded-xl font-extrabold text-xs uppercase transition-all min-h-[44px] min-w-[44px] ${showLatin ? 'bg-gold-dark text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
              aria-label={showLatin ? t('hideLatin' as TranslationKeys) : t('showLatin' as TranslationKeys)}
            >
              {t('latin' as TranslationKeys)}: {showLatin ? t('onLabel' as TranslationKeys) : t('offLabel' as TranslationKeys)}
            </button>
            <button 
              onClick={() => setShowTranslation(!showTranslation)}
              className={`px-4 py-2 rounded-xl font-extrabold text-xs uppercase transition-all min-h-[44px] min-w-[44px] ${showTranslation ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
              aria-label={showTranslation ? t('hideTranslation' as TranslationKeys) : t('showTranslation' as TranslationKeys)}
            >
              {t('translation' as TranslationKeys)}: {showTranslation ? t('onLabel' as TranslationKeys) : t('offLabel' as TranslationKeys)}
            </button>
        </div>
      </div>

      <DailyDuaWidget hideFooterLink />

      {showTranslation && availableTranslations.length > 0 && (
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-700 flex-shrink min-w-0 mb-6">
          <Languages size={14} className="text-emerald-500 flex-shrink-0" />
          <select 
            value={translationLang}
            onChange={(e) => {
              setTranslationLang(e.target.value);
              setHasManualEditionSelection(true);
            }}
            className="bg-transparent text-[11px] font-bold outline-none cursor-pointer w-full min-h-[44px] px-2 py-1"
            aria-label={t('selectTranslationLanguage' as TranslationKeys)}
          >
            {availableTranslations.map(et => (
              <option key={et.identifier} value={et.identifier}>{et.name} ({et.language})</option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-6">
        {filteredDoa.length > 0 ? (
          filteredDoa.map(doa => (
            <details 
              key={doa.id} 
              onToggle={(e) => {
                if (e.currentTarget.open && autoSpeechOn) {
                  void handlePlayDoa(doa, false);
                }
              }}
              className="group bg-white dark:bg-dark-blue-card p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden transition-all duration-300 open:ring-2 open:ring-emerald-500/20"
            >
              <summary className="list-none cursor-pointer flex justify-between items-start font-bold text-lg text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors mb-4 min-h-[44px]">
                <h2 className="flex-grow text-left pr-4">{doa.localizedTitle}</h2>
                <span className="text-xs font-black bg-emerald-light/20 text-emerald-dark dark:text-emerald-light px-3 py-1 rounded-full shrink-0">{doa.localizedSource}</span>
                <ChevronDown className="text-gray-400 group-open:rotate-180 transition-transform ml-2 shrink-0" size={20} />
              </summary>
                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                    <p className="text-right font-arabic text-2xl sm:text-3xl text-slate-900 dark:text-white leading-[2.45] mb-6 break-words" dir="rtl" lang="ar">{doa.arabic}</p>
                    <div className="space-y-3 mb-4">
                        {showLatin && <p className="text-emerald-600 dark:text-emerald-400 text-sm italic">{doa.latin}</p>}
                        {showTranslation && <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">"{formatHonorifics(doa.localizedTranslation)}"</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 justify-end pt-4 border-t border-slate-100 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => void handlePlayLatinOnly(doa)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition shadow-sm min-h-[44px] ${
                          playingLatinId === doa.id
                            ? 'bg-gold-dark text-white animate-pulse'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-600'
                        }`}
                        aria-label={`${t('latin' as TranslationKeys)} ${doa.localizedTitle}`}
                      >
                        <Volume2 size={15} />
                        <span>{t('latin' as TranslationKeys)}</span>
                      </button>
                      <button 
                        onClick={() => void handlePlayDoa(doa)} 
                        className={`p-2.5 rounded-xl transition shadow-sm min-h-[44px] min-w-[44px] flex items-center justify-center ${playingId === doa.id ? 'bg-emerald-600 text-white animate-pulse' : 'bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-emerald-600'}`}
                        aria-label={`${t('playDoa' as TranslationKeys)} ${doa.localizedTitle}`}
                      >
                        {playingId === doa.id ? <Pause size={16} /> : <Play size={16} />}
                      </button>
                      <button 
                        onClick={() => handleCopy(doa)}
                        className={`p-2.5 rounded-xl transition shadow-sm min-h-[44px] min-w-[44px] flex items-center justify-center ${copiedId === doa.id ? 'bg-blue-600 text-white' : 'bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-blue-500'}`}
                        aria-label={`${t('copyDoa' as TranslationKeys)} ${doa.localizedTitle}`}
                      >
                        {copiedId === doa.id ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                      <button 
                        onClick={() => handleNativeShare(doa)} 
                        className="p-2.5 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-xl hover:bg-emerald-600 hover:text-white transition shadow-sm min-h-[44px] min-w-[44px] flex items-center justify-center"
                        aria-label={`${t('shareDoa' as TranslationKeys)} ${doa.localizedTitle}`}
                      >
                        <Share2 size={16} />
                      </button>
                    </div>
                </div>
            </details>
          ))
        ) : (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">
            <p>{t('noDoaFound' as TranslationKeys)}</p>
          </div>
        )}
      </div>
      <p className="text-center text-[10px] sm:text-[11px] text-slate-500/85 dark:text-slate-400/85 pt-2">
        Teks &amp; Terjemahan: QuranEnc.com / IslamHouse · Audio: MP3Quran.net v4
      </p>
    </div>
  );
};

export default DoaModule;