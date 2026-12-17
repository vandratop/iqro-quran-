import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info, Volume2, X, Eye, EyeOff } from 'lucide-react';
import { HIJAIYAH_LETTERS, HijaiyahLetter } from '../data/hijaiyahData';
import { useTranslation, TranslationKeys, languages } from '../contexts/LanguageContext';
import { enStrings } from '../locales/en';
import { idStrings } from '../locales/id';
import { translateTexts } from '../services/geminiService';
import {
  resolveAccentLocale,
  speakWithWebSpeech,
  stopWebSpeech,
} from '../utils/webSpeech';

const waitMs = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const HijaiyahPage: React.FC = () => {
  const { t, currentLanguage, isRTL } = useTranslation();
  const [showLatin, setShowLatin] = useState(true);
  const [activeLetterId, setActiveLetterId] = useState<number | null>(null);
  const [playbackHint, setPlaybackHint] = useState<string | null>(null);
  const [selectedMakhraj, setSelectedMakhraj] = useState<HijaiyahLetter | null>(null);
  const [makhrajOverrides, setMakhrajOverrides] = useState<Record<string, string>>({});

  const sessionTokenRef = useRef(0);

  useEffect(() => {
    return () => {
      sessionTokenRef.current += 1;
      stopWebSpeech();
    };
  }, []);

  useEffect(() => {
    setMakhrajOverrides({});
  }, [currentLanguage]);

  useEffect(() => {
    if (!selectedMakhraj) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sessionTokenRef.current += 1;
        stopWebSpeech();
        setActiveLetterId(null);
        setSelectedMakhraj(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedMakhraj]);

  const handlePlayLetterSequence = async (letter: HijaiyahLetter) => {
    const token = ++sessionTokenRef.current;
    stopWebSpeech();
    setActiveLetterId(letter.id);
    setPlaybackHint(`${letter.latin} · 1/3`);

    const userLocale = await resolveAccentLocale({
      selectedLangCode: currentLanguage,
      hasExplicitTarget: true,
    });
    if (sessionTokenRef.current !== token) return;

    // 1st slow pronunciation
    await speakWithWebSpeech({
      text: letter.spokenArabic,
      lang: 'ar-SA',
      isArabic: true,
      rate: 0.65,
    });
    if (sessionTokenRef.current !== token) return;

    await waitMs(220);
    if (sessionTokenRef.current !== token) return;

    // Localized "Repeat" + 2nd pronunciation
    const repeatText = t('hijaiyahRepeatPrompt' as TranslationKeys);
    setPlaybackHint(`${repeatText} · 2/3`);
    await speakWithWebSpeech({
      text: repeatText,
      lang: userLocale,
      isArabic: currentLanguage === 'ar' && /[\u0600-\u06FF]/.test(repeatText),
      rate: 0.92,
    });
    if (sessionTokenRef.current !== token) return;

    await waitMs(150);
    if (sessionTokenRef.current !== token) return;

    await speakWithWebSpeech({
      text: letter.spokenArabic,
      lang: 'ar-SA',
      isArabic: true,
      rate: 0.65,
    });
    if (sessionTokenRef.current !== token) return;

    await waitMs(220);
    if (sessionTokenRef.current !== token) return;

    // Localized "Repeat again" + 3rd pronunciation
    const repeatAgainText = t('hijaiyahRepeatAgainPrompt' as TranslationKeys);
    setPlaybackHint(`${repeatAgainText} · 3/3`);
    await speakWithWebSpeech({
      text: repeatAgainText,
      lang: userLocale,
      isArabic: currentLanguage === 'ar' && /[\u0600-\u06FF]/.test(repeatAgainText),
      rate: 0.92,
    });
    if (sessionTokenRef.current !== token) return;

    await waitMs(150);
    if (sessionTokenRef.current !== token) return;

    await speakWithWebSpeech({
      text: letter.spokenArabic,
      lang: 'ar-SA',
      isArabic: true,
      rate: 0.65,
    });

    if (sessionTokenRef.current === token) {
      setActiveLetterId(null);
      setPlaybackHint(null);
    }
  };

  const resolveMakhrajText = async (letter: HijaiyahLetter): Promise<string> => {
    const cached = makhrajOverrides[letter.makhrajKey];
    if (cached) return cached;

    const currentText = t(letter.makhrajKey);
    const englishSource = enStrings[letter.makhrajKey];
    const needsDynamicTranslate =
      currentLanguage !== 'en' &&
      currentLanguage !== 'id' &&
      Boolean(englishSource) &&
      currentText.trim() === englishSource.trim();

    if (!needsDynamicTranslate) {
      return currentText;
    }

    try {
      const langName =
        languages.find((l) => l.code === currentLanguage)?.name || currentLanguage;
      const sourceText = englishSource || idStrings[letter.makhrajKey] || currentText;
      const translated = await translateTexts({ [letter.makhrajKey]: sourceText }, langName);
      const nextText = translated[letter.makhrajKey];
      if (nextText && nextText.trim()) {
        setMakhrajOverrides((prev) => ({
          ...prev,
          [letter.makhrajKey]: nextText.trim(),
        }));
        return nextText.trim();
      }
    } catch {
      // Keep existing fallback gracefully when offline
    }
    return currentText;
  };

  const speakMakhrajGuide = async (letter: HijaiyahLetter) => {
    const token = ++sessionTokenRef.current;
    stopWebSpeech();
    setActiveLetterId(letter.id);
    setPlaybackHint(null);

    const [guideText, userLocale] = await Promise.all([
      resolveMakhrajText(letter),
      resolveAccentLocale({
        selectedLangCode: currentLanguage,
        hasExplicitTarget: true,
      }),
    ]);
    if (sessionTokenRef.current !== token) return;

    await speakWithWebSpeech({
      text: `${letter.latin}. ${guideText}`,
      lang: userLocale,
      isArabic: currentLanguage === 'ar' && /[\u0600-\u06FF]/.test(guideText),
      rate: 0.92,
    });

    if (sessionTokenRef.current === token) {
      setActiveLetterId(null);
    }
  };

  const handleOpenMakhrajTooltip = (
    e: React.MouseEvent<HTMLButtonElement>,
    letter: HijaiyahLetter
  ) => {
    e.stopPropagation();
    setSelectedMakhraj(letter);
    void speakMakhrajGuide(letter);
  };

  const handleCloseMakhrajTooltip = () => {
    sessionTokenRef.current += 1;
    stopWebSpeech();
    setActiveLetterId(null);
    setSelectedMakhraj(null);
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="w-full max-w-5xl mx-auto space-y-5 sm:space-y-6 pb-8">
      {/* Header & Back link */}
      <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-6 shadow-sm space-y-4">
        <Link
          to="/iqro"
          onClick={() => {
            sessionTokenRef.current += 1;
            stopWebSpeech();
          }}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-dark dark:text-emerald-light hover:underline min-h-[36px]"
        >
          <ArrowLeft size={16} className={isRTL ? 'rotate-180' : ''} />
          <span>{t('iqroDigitalTitle' as TranslationKeys)}</span>
        </Link>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-dark dark:text-white leading-tight">
            {t('hijaiyahTitle' as TranslationKeys)}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl">
            {t('hijaiyahDesc' as TranslationKeys)}
          </p>
        </div>

        {/* Bacaan Latin Toggle positioned directly below Title & Description */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => setShowLatin((prev) => !prev)}
            aria-pressed={showLatin}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition min-h-[42px] whitespace-nowrap ${
              showLatin
                ? 'bg-emerald-dark text-white border-emerald-dark shadow-sm'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            {showLatin ? <Eye size={16} /> : <EyeOff size={16} />}
            <span>{t('hijaiyahLatinToggle' as TranslationKeys)}</span>
          </button>

          {playbackHint && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
              <Volume2 size={14} className="animate-pulse shrink-0" />
              <span>{playbackHint}</span>
            </div>
          )}
        </div>
      </div>

      {/* 28 Hijaiyah Cards Grid strictly Left-to-Right (ا top-left -> ي bottom-right) */}
      <div
        dir="ltr"
        className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 sm:gap-3.5"
      >
        {HIJAIYAH_LETTERS.map((letter) => {
          const isActive = activeLetterId === letter.id;
          return (
            <div
              key={letter.id}
              role="button"
              tabIndex={0}
              onClick={() => void handlePlayLetterSequence(letter)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  void handlePlayLetterSequence(letter);
                }
              }}
              aria-label={`${letter.latin} (${letter.arabic})`}
              className={`group relative flex flex-col items-center justify-center rounded-2xl p-4 sm:p-5 border-2 cursor-pointer select-none transition-all min-h-[124px] sm:min-h-[136px] ${
                isActive
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-dark dark:border-emerald-400 shadow-lg scale-[1.02]'
                  : 'bg-white dark:bg-dark-blue-card border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-400 shadow-sm hover:shadow-md'
              }`}
            >
              {/* Letter index number (top-left) */}
              <span className="absolute top-2.5 left-3 text-[11px] font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                {letter.id}
              </span>

              {/* Info (i) Makhraj button (top-right) */}
              <button
                type="button"
                onClick={(e) => handleOpenMakhrajTooltip(e, letter)}
                aria-label={`${t('hijaiyahMakhrajBtnAria' as TranslationKeys)} ${letter.latin}`}
                title={t('hijaiyahMakhrajTitle' as TranslationKeys)}
                className="absolute top-2 right-2 p-1.5 rounded-full text-slate-500 dark:text-slate-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 hover:text-emerald-700 dark:hover:text-emerald-300 transition min-h-[32px] min-w-[32px] flex items-center justify-center"
              >
                <Info size={16} />
              </button>

              {/* Isolated Arabic Letter (zero harakat) */}
              <span
                dir="rtl"
                lang="ar"
                className="font-arabic text-5xl sm:text-6xl text-slate-900 dark:text-white leading-normal mt-2"
              >
                {letter.arabic}
              </span>

              {/* Latin transliteration */}
              {showLatin && (
                <span className="mt-1.5 text-xs sm:text-sm font-extrabold text-emerald-dark dark:text-emerald-light tracking-wide">
                  {letter.latin}
                </span>
              )}

              {/* Subtle audio status dot */}
              {isActive && (
                <Volume2
                  size={14}
                  className="absolute bottom-2.5 right-3 text-emerald-dark dark:text-emerald-300 animate-pulse"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Makhraj Guide Tooltip / Modal */}
      {selectedMakhraj && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          onClick={handleCloseMakhrajTooltip}
          role="dialog"
          aria-modal="true"
          aria-labelledby="hijaiyah-makhraj-modal-title"
        >
          <div
            dir={isRTL ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-dark-blue-card rounded-2xl border-2 border-emerald-500/40 shadow-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 flex items-center justify-center shrink-0">
                  <span dir="rtl" lang="ar" className="font-arabic text-4xl text-emerald-dark dark:text-emerald-300">
                    {selectedMakhraj.arabic}
                  </span>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    {t('hijaiyahMakhrajTitle' as TranslationKeys)}
                  </p>
                  <h2
                    id="hijaiyah-makhraj-modal-title"
                    className="text-lg font-extrabold text-slate-900 dark:text-white"
                  >
                    {selectedMakhraj.latin}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseMakhrajTooltip}
                aria-label={t('close' as TranslationKeys)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 min-h-[38px] min-w-[38px] flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              {makhrajOverrides[selectedMakhraj.makhrajKey] || t(selectedMakhraj.makhrajKey)}
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => void handlePlayLetterSequence(selectedMakhraj)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold min-h-[40px]"
              >
                <Volume2 size={15} />
                <span>{selectedMakhraj.latin} (3x)</span>
              </button>
              <button
                type="button"
                onClick={() => void speakMakhrajGuide(selectedMakhraj)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-dark hover:bg-emerald-800 text-white text-xs font-bold min-h-[40px]"
              >
                <Volume2 size={15} />
                <span>{t('makhraj3dBtnListenGuide' as TranslationKeys)}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HijaiyahPage;
