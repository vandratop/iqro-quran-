import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Info, Volume2, X } from 'lucide-react';
import { HIJAIYAH_LETTERS, type HijaiyahLetter } from '../../data/hijaiyahData';
import { HIJAIYAH_ID_TO_ARTICULATION_ID } from '../../data/tajwidCurriculum';
import { useTranslation, languages, type TranslationKeys } from '../../contexts/LanguageContext';
import { enStrings } from '../../locales/en';
import { idStrings } from '../../locales/id';
import { isTranslationApiAvailable, translateTexts } from '../../services/geminiService';
import { resolveAccentLocale, speakWithWebSpeech, stopWebSpeech } from '../../utils/webSpeech';

interface HijaiyahTabPanelProps {
  activeArticulationLetterId?: string;
  onHighlightLetterId: (articulationId: string) => void;
}

const HijaiyahTabPanel: React.FC<HijaiyahTabPanelProps> = ({
  activeArticulationLetterId,
  onHighlightLetterId,
}) => {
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

  const highlightOn3D = (letter: HijaiyahLetter) => {
    const mapped = HIJAIYAH_ID_TO_ARTICULATION_ID[letter.id];
    if (mapped) onHighlightLetterId(mapped);
  };

  const handlePlayLetterSequence = async (letter: HijaiyahLetter) => {
    highlightOn3D(letter);
    const token = ++sessionTokenRef.current;
    stopWebSpeech();
    setActiveLetterId(letter.id);
    setPlaybackHint(letter.latin);

    await speakWithWebSpeech({
      text: letter.spokenArabic,
      lang: 'ar-SA',
      isArabic: true,
      rate: 0.72,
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

    if (!needsDynamicTranslate || !isTranslationApiAvailable()) return currentText;

    try {
      const langName = languages.find((l) => l.code === currentLanguage)?.name || currentLanguage;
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
      // Offline fallback keeps base locale text
    }
    return currentText;
  };

  const speakMakhrajGuide = async (letter: HijaiyahLetter) => {
    highlightOn3D(letter);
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

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-3.5">
      <div className="space-y-1">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
          {t('hijaiyahTitle' as TranslationKeys)}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {t('hijaiyahDesc' as TranslationKeys)}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowLatin((prev) => !prev)}
          aria-pressed={showLatin}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition min-h-[38px] ${
            showLatin
              ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
          }`}
        >
          {showLatin ? <Eye size={14} /> : <EyeOff size={14} />}
          <span>{t('hijaiyahLatinToggle' as TranslationKeys)}</span>
        </button>

        {playbackHint && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-[11px] font-bold">
            <Volume2 size={13} className="animate-pulse shrink-0" />
            <span>{playbackHint}</span>
          </div>
        )}
      </div>

      {/* 28 Hijaiyah Cards Grid strictly Left-to-Right (ا -> ي), tapping highlights 3D makhraj */}
      <div dir="ltr" className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-4 xl:grid-cols-5 gap-2">
        {HIJAIYAH_LETTERS.map((letter) => {
          const mappedId = HIJAIYAH_ID_TO_ARTICULATION_ID[letter.id];
          const isSelectedOn3D = mappedId && mappedId === activeArticulationLetterId;
          const isPlaying = activeLetterId === letter.id;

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
              className={`relative flex flex-col items-center justify-center rounded-xl px-2 py-3 border-2 cursor-pointer select-none transition min-h-[82px] ${
                isPlaying || isSelectedOn3D
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 shadow-sm'
                  : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
              }`}
            >
              <span className="absolute top-1 left-1.5 text-[9px] font-bold text-slate-400 tabular-nums">
                {letter.id}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedMakhraj(letter);
                  void speakMakhrajGuide(letter);
                }}
                aria-label={`${t('hijaiyahMakhrajBtnAria' as TranslationKeys)} ${letter.latin}`}
                className="absolute top-0.5 right-0.5 p-1 rounded-full text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-300"
              >
                <Info size={13} />
              </button>

              <span dir="rtl" lang="ar" className="font-arabic text-3xl text-slate-900 dark:text-white leading-none mt-2">
                {letter.arabic}
              </span>
              {showLatin && (
                <span className="mt-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 leading-tight truncate max-w-full">
                  {letter.latin}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Inline/Modal Makhraj Explanation Drawer */}
      {selectedMakhraj && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
          onClick={() => {
            sessionTokenRef.current += 1;
            stopWebSpeech();
            setActiveLetterId(null);
            setSelectedMakhraj(null);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            dir={isRTL ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-emerald-400/50 shadow-2xl p-5 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 flex items-center justify-center shrink-0">
                  <span dir="rtl" lang="ar" className="font-arabic text-3xl text-emerald-700 dark:text-emerald-300">
                    {selectedMakhraj.arabic}
                  </span>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    {t('hijaiyahMakhrajTitle' as TranslationKeys)}
                  </p>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {selectedMakhraj.latin}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sessionTokenRef.current += 1;
                  stopWebSpeech();
                  setActiveLetterId(null);
                  setSelectedMakhraj(null);
                }}
                aria-label={t('close' as TranslationKeys)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-800/80 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
              {makhrajOverrides[selectedMakhraj.makhrajKey] || t(selectedMakhraj.makhrajKey)}
            </p>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => void handlePlayLetterSequence(selectedMakhraj)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold min-h-[38px]"
              >
                <Volume2 size={14} />
                <span>{selectedMakhraj.latin}</span>
              </button>
              <button
                type="button"
                onClick={() => void speakMakhrajGuide(selectedMakhraj)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold min-h-[38px]"
              >
                <Volume2 size={14} />
                <span>{t('makhraj3dBtnListenGuide' as TranslationKeys)}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HijaiyahTabPanel;
