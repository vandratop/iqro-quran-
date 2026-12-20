import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  BookOpen,
  Compass,
  GraduationCap,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  ARTICULATION_POINTS,
  CONFUSED_LETTER_GROUPS,
  HARAKAT_GUIDE_ITEMS,
  MAKHRAJ_CATEGORIES,
  MAKHRAJ_INTRO_CONTENT,
  MAKHRAJ_QUIZ_QUESTIONS,
  SIFAT_HURUF_OVERVIEW,
  getArticulationPointById,
  getCategoryById,
  getPointsByCategory,
  type ArticulationPoint,
  type MakhrajCategoryId,
  type MakhrajHighlightId,
} from '../data/makhrajData';
import { languages, useTranslation, type TranslationKeys } from '../contexts/LanguageContext';
import { translateTexts } from '../services/geminiService';
import {
  isAutoSpeechEnabled,
  mapLanguageToBcp47,
  setAutoSpeechEnabled,
  speakWithWebSpeech,
  stopWebSpeech,
} from '../utils/webSpeech';

const MakhrajHeadViewer = lazy(() => import('../components/makhraj/MakhrajHeadViewer'));

type LearningLevel = 'level1' | 'level2' | 'level3';
type Level3Tab = 'quiz' | 'confused' | 'sifat' | 'harakat';

const ARABIC_SLOW_RATE = 0.68;

const Makhraj3D: React.FC = () => {
  const { t, currentLanguage, isRTL } = useTranslation();
  const contentLang: 'en' | 'id' = currentLanguage === 'id' ? 'id' : 'en';
  const targetLanguageName = useMemo(() => {
    const match = languages.find((l) => l.code === currentLanguage);
    return match?.name || 'English';
  }, [currentLanguage]);

  const [learningLevel, setLearningLevel] = useState<LearningLevel>('level2');
  const [selectedCategoryId, setSelectedCategoryId] = useState<MakhrajCategoryId>('al-lisan');
  const [selectedPointId, setSelectedPointId] = useState<string>('qaf');
  const [showIntro81, setShowIntro81] = useState<boolean>(true);
  const [level3Tab, setLevel3Tab] = useState<Level3Tab>('quiz');
  const [autoSpeak, setAutoSpeak] = useState<boolean>(() => isAutoSpeechEnabled());
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, answered: 0 });

  // Dynamic translation cache for curriculum prose when language is not EN/ID
  const [translatedMap, setTranslatedMap] = useState<Record<string, string>>({});
  const inFlightKeysRef = useRef<Set<string>>(new Set());

  const selectedPoint = useMemo(
    () => getArticulationPointById(selectedPointId),
    [selectedPointId]
  );
  const selectedCategory = useMemo(
    () => getCategoryById(selectedCategoryId),
    [selectedCategoryId]
  );
  const categoryPoints = useMemo(
    () => getPointsByCategory(selectedCategoryId),
    [selectedCategoryId]
  );
  const currentQuiz = MAKHRAJ_QUIZ_QUESTIONS[quizIndex] || MAKHRAJ_QUIZ_QUESTIONS[0];

  const localizedText = (textObj: { en: string; id: string }, cacheKey: string): string => {
    if (currentLanguage === 'id') return textObj.id;
    if (currentLanguage === 'en') return textObj.en;
    const fullKey = `${currentLanguage}::${cacheKey}`;
    return translatedMap[fullKey] || textObj.en;
  };

  // Auto-translate active point & section prose when user picks another language (non-EN/ID)
  useEffect(() => {
    if (currentLanguage === 'en' || currentLanguage === 'id') return;

    const batch: Record<string, string> = {};
    const register = (key: string, enSource: string) => {
      const fullKey = `${currentLanguage}::${key}`;
      if (!translatedMap[fullKey] && !inFlightKeysRef.current.has(fullKey)) {
        batch[key] = enSource;
      }
    };

    register(`pt_${selectedPoint.id}_sub`, selectedPoint.subPoint.en);
    register(`pt_${selectedPoint.id}_loc`, selectedPoint.anatomicalLocation.en);
    register(`pt_${selectedPoint.id}_mech`, selectedPoint.articulationMechanism.en);
    register(`pt_${selectedPoint.id}_err`, selectedPoint.commonMistakes.en);
    register(`pt_${selectedPoint.id}_fix`, selectedPoint.correctionTips.en);
    register(`pt_${selectedPoint.id}_ex`, selectedPoint.exampleMeaning.en);

    register(`cat_${selectedCategory.id}_sum`, selectedCategory.summary.en);
    register(`cat_${selectedCategory.id}_zone`, selectedCategory.anatomicalZone.en);

    if (learningLevel === 'level1') {
      register('intro_title', MAKHRAJ_INTRO_CONTENT.title.en);
      register('intro_def', MAKHRAJ_INTRO_CONTENT.definition.en);
      register('intro_count', MAKHRAJ_INTRO_CONTENT.countSummary.en);
      register('intro_test', MAKHRAJ_INTRO_CONTENT.testMethod.en);
      MAKHRAJ_CATEGORIES.forEach((cat) => {
        register(`cat_${cat.id}_sum`, cat.summary.en);
        register(`cat_${cat.id}_zone`, cat.anatomicalZone.en);
      });
    }

    if (learningLevel === 'level3' && level3Tab === 'quiz') {
      register(`q_${currentQuiz.id}_q`, currentQuiz.question.en);
      register(`q_${currentQuiz.id}_exp`, currentQuiz.explanation.en);
      currentQuiz.options.forEach((opt) => {
        register(`q_${currentQuiz.id}_opt_${opt.id}`, opt.label.en);
      });
    }

    if (learningLevel === 'level3' && level3Tab === 'confused') {
      CONFUSED_LETTER_GROUPS.forEach((grp) => {
        register(`cf_${grp.id}_diff`, grp.coreDifference.en);
        register(`cf_${grp.id}_err`, grp.commonError.en);
        register(`cf_${grp.id}_fix`, grp.howToFix.en);
      });
    }

    const keys = Object.keys(batch);
    if (keys.length === 0) return;
    keys.forEach((k) => inFlightKeysRef.current.add(`${currentLanguage}::${k}`));

    let cancelled = false;
    void translateTexts(batch, targetLanguageName)
      .then((res) => {
        if (cancelled || !res) return;
        setTranslatedMap((prev) => {
          const next = { ...prev };
          for (const [k, v] of Object.entries(res)) {
            if (typeof v === 'string' && v.trim()) {
              next[`${currentLanguage}::${k}`] = v.trim();
            }
          }
          return next;
        });
      })
      .finally(() => {
        keys.forEach((k) => inFlightKeysRef.current.delete(`${currentLanguage}::${k}`));
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLanguage, targetLanguageName, selectedPoint.id, selectedCategory.id, learningLevel, level3Tab, currentQuiz.id]);

  // Stop speech when leaving page
  useEffect(() => () => stopWebSpeech(), []);

  const handleToggleAutoSpeak = () => {
    setAutoSpeak((prev) => {
      const next = !prev;
      setAutoSpeechEnabled(next);
      if (!next) stopWebSpeech();
      return next;
    });
  };

  const speakArabicSlow = async (arabicText: string) => {
    setIsSpeaking(true);
    await speakWithWebSpeech({
      text: arabicText,
      lang: 'ar-SA',
      isArabic: true,
      rate: ARABIC_SLOW_RATE,
      onEnd: () => setIsSpeaking(false),
    });
    setIsSpeaking(false);
  };

  const speakExplanation = async (latinText: string) => {
    setIsSpeaking(true);
    await speakWithWebSpeech({
      text: latinText,
      lang: mapLanguageToBcp47(currentLanguage),
      isArabic: currentLanguage === 'ar',
      rate: currentLanguage === 'ar' ? ARABIC_SLOW_RATE : 0.94,
      onEnd: () => setIsSpeaking(false),
    });
    setIsSpeaking(false);
  };

  const selectLetter = (pt: ArticulationPoint, triggerAudio = autoSpeak) => {
    setSelectedPointId(pt.id);
    setSelectedCategoryId(pt.category);
    if (triggerAudio) {
      void speakArabicSlow(pt.spokenArabicSlow);
    }
  };

  const handleSelectHighlight = (highlightId: MakhrajHighlightId) => {
    const match = ARTICULATION_POINTS.find((pt) => pt.modelHighlightId === highlightId);
    if (match) {
      selectLetter(match, autoSpeak);
      setLearningLevel('level2');
    }
  };

  const handleSelectCategory = (catId: MakhrajCategoryId) => {
    setSelectedCategoryId(catId);
    const cat = getCategoryById(catId);
    const defaultPt = getArticulationPointById(cat.defaultLetterId);
    setSelectedPointId(defaultPt.id);
    if (autoSpeak) {
      void speakArabicSlow(cat.spokenSample);
    }
  };

  const currentGlobalIndex = ARTICULATION_POINTS.findIndex((p) => p.id === selectedPoint.id);
  const goPrevLetter = () => {
    const prevIdx = (currentGlobalIndex - 1 + ARTICULATION_POINTS.length) % ARTICULATION_POINTS.length;
    selectLetter(ARTICULATION_POINTS[prevIdx], autoSpeak);
  };
  const goNextLetter = () => {
    const nextIdx = (currentGlobalIndex + 1) % ARTICULATION_POINTS.length;
    selectLetter(ARTICULATION_POINTS[nextIdx], autoSpeak);
  };

  const handleAnswerQuiz = (optId: string, isCorrect: boolean) => {
    if (selectedOptionId !== null) return;
    setSelectedOptionId(optId);
    setQuizScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      answered: prev.answered + 1,
    }));
    const targetPt = getArticulationPointById(currentQuiz.targetLetterId);
    setSelectedPointId(targetPt.id);
    setSelectedCategoryId(targetPt.category);
  };

  const handleNextQuiz = () => {
    setSelectedOptionId(null);
    setQuizIndex((prev) => (prev + 1) % MAKHRAJ_QUIZ_QUESTIONS.length);
  };

  const handleRestartQuiz = () => {
    setSelectedOptionId(null);
    setQuizIndex(0);
    setQuizScore({ correct: 0, answered: 0 });
  };

  const confusedPartners = useMemo(
    () =>
      selectedPoint.confusedWith
        .map((id) => ARTICULATION_POINTS.find((p) => p.id === id))
        .filter((p): p is ArticulationPoint => Boolean(p)),
    [selectedPoint]
  );

  const viewerLabels = {
    resetView: t('makhraj3dBtnResetCam' as TranslationKeys),
    layersBtn: t('makhrajModLayers' as TranslationKeys),
    airflowBtn: t('makhraj3dBtnAirflow' as TranslationKeys),
    transparencyLabel: t('makhrajModTransparency' as TranslationKeys),
    layerShell: t('makhrajModLayerShell' as TranslationKeys),
    layerSkull: t('makhrajModLayerSkull' as TranslationKeys),
    layerTongue: t('makhrajModLayerTongue' as TranslationKeys),
    layerThroat: t('makhrajModLayerThroat' as TranslationKeys),
    layerNasal: t('makhrajModLayerNasal' as TranslationKeys),
    layerAirflow: t('makhrajModLayerAirflow' as TranslationKeys),
    fallbackNotice: t('makhrajModWebglFallback' as TranslationKeys),
    angleLabel: t('makhrajModAngleLabel' as TranslationKeys),
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="w-full max-w-[1440px] mx-auto space-y-4 pb-8 min-w-0">
      {/* Header & 3-Level Switcher */}
      <header className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-sm space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div className="space-y-1 max-w-2xl min-w-0">
            <Link
              to="/iqro"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline mb-0.5"
            >
              <ChevronLeft size={14} className={isRTL ? 'rotate-180' : ''} />
              <span>{t('learnIqro' as TranslationKeys)}</span>
            </Link>
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {t('makhrajModKicker' as TranslationKeys)}
            </p>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t('makhrajModTitle' as TranslationKeys)}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleToggleAutoSpeak}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition shrink-0 min-h-[44px] self-start ${
              autoSpeak
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {autoSpeak ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span className="whitespace-nowrap">
              {autoSpeak
                ? t('makhrajModAutoAudioOn' as TranslationKeys)
                : t('makhrajModAutoAudioOff' as TranslationKeys)}
            </span>
          </button>
        </div>

        {/* 3-Level Progressive Learning Navigation */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 w-full sm:w-fit">
          {(
            [
              { id: 'level1', label: t('makhrajModLevel1' as TranslationKeys), icon: BookOpen },
              { id: 'level2', label: t('makhrajModLevel2' as TranslationKeys), icon: Compass },
              { id: 'level3', label: t('makhrajModLevel3' as TranslationKeys), icon: GraduationCap },
            ] as Array<{ id: LearningLevel; label: string; icon: React.ComponentType<{ size?: number }> }>
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setLearningLevel(id)}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition min-h-[40px] ${
                learningLevel === id
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Mandatory Accuracy Disclaimer */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-100 leading-relaxed">
          <AlertCircle size={16} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p>{t('makhrajModDisclaimer' as TranslationKeys)}</p>
        </div>
      </header>

      {/* Main Responsive Two-Zone Stage (Smartphone -> Smart TV) */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.9fr)] xl:grid-cols-[minmax(0,1.35fr)_minmax(380px,0.95fr)] gap-4 items-start min-w-0">
        {/* Left/Top Zone: Interactive 3D Anatomical Head Viewer */}
        <div className="space-y-3 min-w-0">
          <Suspense
            fallback={
              <div className="w-full aspect-[16/10] sm:aspect-[16/9] max-h-[36vh] sm:max-h-[44vh] lg:max-h-[56vh] min-h-[200px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 flex items-center justify-center text-sm text-slate-300">
                {t('loading' as TranslationKeys)}
              </div>
            }
          >
            <MakhrajHeadViewer
              selectedPoint={selectedPoint}
              onSelectHighlight={handleSelectHighlight}
              lang={contentLang}
              labels={viewerLabels}
            />
          </Suspense>

          {/* 5-Group Quick Selector Strip — Fully Wrapped */}
          <div className="flex flex-wrap items-center gap-2">
            {MAKHRAJ_CATEGORIES.map((cat) => {
              const active = cat.id === selectedCategoryId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-start transition min-h-[40px] ${
                    active
                      ? 'bg-slate-900 dark:bg-emerald-700 text-white border-slate-900 dark:border-emerald-600 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.colorHex }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-semibold whitespace-nowrap">{cat.latinName}</span>
                  <span className="font-arabic text-sm opacity-90" dir="rtl" lang="ar">
                    {cat.arabicName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right/Bottom Zone: Level-Specific Curriculum & Practice Deck */}
        <section className="space-y-4 min-w-0">
          {/* LEVEL 1: Understand Makhraj (8.1 + 5 Major Groups) */}
          {learningLevel === 'level1' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {MAKHRAJ_INTRO_CONTENT.chapterCode} · {t('makhrajModIntroBadge' as TranslationKeys)}
                  </p>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {localizedText(MAKHRAJ_INTRO_CONTENT.title, 'intro_title')}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIntro81((prev) => !prev)}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
                >
                  {showIntro81
                    ? t('makhraj3dBtnCollapse' as TranslationKeys)
                    : t('makhraj3dBtnExpand' as TranslationKeys)}
                </button>
              </div>

              {showIntro81 && (
                <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <p>{localizedText(MAKHRAJ_INTRO_CONTENT.definition, 'intro_def')}</p>
                  <p>{localizedText(MAKHRAJ_INTRO_CONTENT.countSummary, 'intro_count')}</p>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {localizedText(MAKHRAJ_INTRO_CONTENT.testMethod, 'intro_test')}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {MAKHRAJ_INTRO_CONTENT.testSteps.map((step) => (
                        <button
                          key={step.arabic}
                          type="button"
                          onClick={() => void speakArabicSlow(step.arabic)}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 transition text-start min-h-[44px]"
                        >
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {step.latin}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {step.label[contentLang]}
                            </p>
                          </div>
                          <span className="font-arabic text-xl text-emerald-700 dark:text-emerald-300" dir="rtl" lang="ar">
                            {step.arabic}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2.5 pt-2">
                {MAKHRAJ_CATEGORIES.map((cat) => {
                  const active = cat.id === selectedCategoryId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        handleSelectCategory(cat.id);
                        setLearningLevel('level2');
                      }}
                      className={`w-full text-start p-3.5 rounded-xl border transition space-y-1.5 ${
                        active
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700'
                          : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                            {cat.chapterCode}
                          </span>
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {cat.latinName}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            · {cat.subPointCount} {t('makhrajModSubPointsUnit' as TranslationKeys)}
                          </span>
                        </div>
                        <span className="font-arabic text-lg text-emerald-700 dark:text-emerald-300 shrink-0" dir="rtl" lang="ar">
                          {cat.arabicName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {localizedText(cat.summary, `cat_${cat.id}_sum`)}
                      </p>
                      <p className="font-arabic text-base text-slate-800 dark:text-slate-200 pt-0.5" dir="rtl" lang="ar">
                        {cat.lettersPreview}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* LEVEL 2: Articulation Points & Letter Inspector */}
          {learningLevel === 'level2' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 shadow-sm">
              {/* Category Header + Letter Grid */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {selectedCategory.chapterCode} · {localizedText(selectedCategory.anatomicalZone, `cat_${selectedCategory.id}_zone`)}
                    </p>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {selectedCategory.latinName}
                    </h2>
                  </div>
                  <span className="font-arabic text-xl text-emerald-700 dark:text-emerald-300" dir="rtl" lang="ar">
                    {selectedCategory.arabicName}
                  </span>
                </div>

                {/* Arabic Letter Picker inside selected category */}
                <div className="flex flex-wrap gap-1.5">
                  {categoryPoints.map((pt) => {
                    const active = pt.id === selectedPoint.id;
                    return (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => selectLetter(pt, autoSpeak)}
                        className={`min-w-[46px] min-h-[46px] px-2.5 py-1.5 rounded-xl border text-center transition ${
                          active
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-emerald-400'
                        }`}
                      >
                        <span className="font-arabic text-lg leading-none block" dir="rtl" lang="ar">
                          {pt.arabic}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <hr className="border-slate-100 dark:border-slate-800" />

              {/* Selected Letter Detail Card */}
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {selectedPoint.latinName}
                    </h3>
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {localizedText(selectedPoint.subPoint, `pt_${selectedPoint.id}_sub`)}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {selectedPoint.sifatTags.join(' · ')}
                    </p>
                  </div>
                  <div className="shrink-0 text-center px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="font-arabic text-4xl text-emerald-700 dark:text-emerald-300 leading-tight" dir="rtl" lang="ar">
                      {selectedPoint.arabic}
                    </div>
                    <div className="font-arabic text-sm text-slate-500 dark:text-slate-300 mt-0.5" dir="rtl" lang="ar">
                      {selectedPoint.testForm}
                    </div>
                  </div>
                </div>

                {/* Anatomical Location & Articulator Movement */}
                <div className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                      {t('makhrajModLocationLabel' as TranslationKeys)}
                    </p>
                    <p>{localizedText(selectedPoint.anatomicalLocation, `pt_${selectedPoint.id}_loc`)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                      {t('makhrajModMechanismLabel' as TranslationKeys)}
                    </p>
                    <p>{localizedText(selectedPoint.articulationMechanism, `pt_${selectedPoint.id}_mech`)}</p>
                  </div>
                </div>

                {/* Common Mistakes & How to Correct */}
                <div className="grid grid-cols-1 gap-2.5 pt-1">
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-900 dark:text-rose-100 leading-relaxed">
                    <span className="font-bold block mb-0.5">
                      {t('makhrajModCommonErrorLabel' as TranslationKeys)}
                    </span>
                    {localizedText(selectedPoint.commonMistakes, `pt_${selectedPoint.id}_err`)}
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900/50 text-xs text-emerald-900 dark:text-emerald-100 leading-relaxed">
                    <span className="font-bold block mb-0.5">
                      {t('makhrajModCorrectionLabel' as TranslationKeys)}
                    </span>
                    {localizedText(selectedPoint.correctionTips, `pt_${selectedPoint.id}_fix`)}
                  </div>
                </div>

                {/* Qur'an Example */}
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t('makhrajModExampleLabel' as TranslationKeys)}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {selectedPoint.exampleLatin}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {localizedText(selectedPoint.exampleMeaning, `pt_${selectedPoint.id}_ex`)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void speakArabicSlow(selectedPoint.exampleArabic)}
                    className="font-arabic text-2xl text-emerald-700 dark:text-emerald-300 hover:underline shrink-0"
                    dir="rtl"
                    lang="ar"
                  >
                    {selectedPoint.exampleArabic}
                  </button>
                </div>

                {/* Confused Letter Partners */}
                {confusedPartners.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t('makhrajModConfusedWithLabel' as TranslationKeys)}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {confusedPartners.map((partner) => (
                        <button
                          key={partner.id}
                          type="button"
                          onClick={() => selectLetter(partner, autoSpeak)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 min-h-[36px]"
                        >
                          <span className="font-arabic text-base" dir="rtl" lang="ar">
                            {partner.arabic}
                          </span>
                          <span>{partner.latinName}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Dual TTS Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void speakArabicSlow(selectedPoint.spokenArabicSlow)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold min-h-[44px] transition"
                  >
                    <Volume2 size={16} />
                    <span className="whitespace-nowrap">
                      {t('makhrajModListenSlowArabic' as TranslationKeys)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void speakExplanation(
                        `${selectedPoint.latinName}. ${localizedText(selectedPoint.subPoint, `pt_${selectedPoint.id}_sub`)}. ${localizedText(selectedPoint.articulationMechanism, `pt_${selectedPoint.id}_mech`)}`
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white text-xs font-semibold min-h-[44px] transition"
                  >
                    <Volume2 size={16} />
                    <span className="whitespace-nowrap">
                      {isSpeaking
                        ? t('makhrajModSpeaking' as TranslationKeys)
                        : t('makhraj3dBtnListenGuide' as TranslationKeys)}
                    </span>
                  </button>
                </div>

                {/* Previous / Next / Repeat */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={goPrevLetter}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[40px]"
                  >
                    <ChevronLeft size={15} />
                    <span>{t('previous' as TranslationKeys)}</span>
                  </button>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {currentGlobalIndex + 1} / {ARTICULATION_POINTS.length}
                  </span>
                  <button
                    type="button"
                    onClick={goNextLetter}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[40px]"
                  >
                    <span>{t('next' as TranslationKeys)}</span>
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* LEVEL 3: Practice Quiz, Confused Letters (Ch. 10), Sifat (Ch. 9), Harakat (Ch. 11) */}
          {learningLevel === 'level3' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 shadow-sm">
              {/* Sub-tab switcher — Fully visible grid on mobile, inline on larger screens */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                {(
                  [
                    { id: 'quiz', label: t('makhrajModTabQuiz' as TranslationKeys) },
                    { id: 'confused', label: t('makhrajModTabConfused' as TranslationKeys) },
                    { id: 'sifat', label: t('makhrajModTabSifat' as TranslationKeys) },
                    { id: 'harakat', label: t('makhrajModTabHarakat' as TranslationKeys) },
                  ] as Array<{ id: Level3Tab; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLevel3Tab(tab.id)}
                    className={`sm:flex-1 px-2.5 py-2 rounded-lg text-xs font-semibold transition min-h-[38px] leading-tight ${
                      level3Tab === tab.id
                        ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* QUIZ */}
              {level3Tab === 'quiz' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="tabular-nums">
                      {quizIndex + 1} / {MAKHRAJ_QUIZ_QUESTIONS.length}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {t('makhrajModScoreLabel' as TranslationKeys)}: {quizScore.correct}/{quizScore.answered}
                      </span>
                      <button
                        type="button"
                        onClick={handleRestartQuiz}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                      >
                        <RotateCcw size={13} />
                        <span>{t('makhrajModRestartQuiz' as TranslationKeys)}</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-center space-y-2">
                    <button
                      type="button"
                      onClick={() => void speakArabicSlow(getArticulationPointById(currentQuiz.targetLetterId).spokenArabicSlow)}
                      className="font-arabic text-3xl text-emerald-700 dark:text-emerald-300 hover:underline"
                      dir="rtl"
                      lang="ar"
                    >
                      {currentQuiz.arabicDisplay}
                    </button>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {localizedText(currentQuiz.question, `q_${currentQuiz.id}_q`)}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {currentQuiz.options.map((opt) => {
                      const picked = selectedOptionId === opt.id;
                      const showResult = selectedOptionId !== null;
                      let btnStyle =
                        'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-emerald-400';
                      if (showResult && opt.isCorrect) {
                        btnStyle =
                          'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-100';
                      } else if (showResult && picked && !opt.isCorrect) {
                        btnStyle =
                          'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-100';
                      }
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleAnswerQuiz(opt.id, opt.isCorrect)}
                          className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl border text-start text-xs sm:text-sm font-medium transition min-h-[46px] ${btnStyle}`}
                        >
                          <span>
                            {localizedText(opt.label, `q_${currentQuiz.id}_opt_${opt.id}`)}
                          </span>
                          {showResult && opt.isCorrect && (
                            <CheckCircle2 size={17} className="text-emerald-600 shrink-0" />
                          )}
                          {showResult && picked && !opt.isCorrect && (
                            <XCircle size={17} className="text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOptionId !== null && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2.5">
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {localizedText(currentQuiz.explanation, `q_${currentQuiz.id}_exp`)}
                      </p>
                      <button
                        type="button"
                        onClick={handleNextQuiz}
                        className="inline-flex items-center justify-center gap-1.5 w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold min-h-[44px]"
                      >
                        <Sparkles size={15} />
                        <span>{t('makhrajModNextQuestion' as TranslationKeys)}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* CONFUSED LETTERS (Chapter 10) */}
              {level3Tab === 'confused' && (
                <div className="space-y-3 max-h-[540px] overflow-y-auto pe-1">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t('makhrajModConfusedIntro' as TranslationKeys)}
                  </p>
                  {CONFUSED_LETTER_GROUPS.map((grp) => (
                    <div
                      key={grp.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {grp.latinPair}
                        </span>
                        <button
                          type="button"
                          onClick={() => void speakArabicSlow(grp.contrastExampleArabic)}
                          className="font-arabic text-lg text-emerald-700 dark:text-emerald-300 hover:underline"
                          dir="rtl"
                          lang="ar"
                        >
                          {grp.arabicPair}
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {localizedText(grp.coreDifference, `cf_${grp.id}_diff`)}
                      </p>
                      <p className="text-xs text-rose-700 dark:text-rose-300 leading-relaxed">
                        <strong>{t('makhrajModCommonErrorLabel' as TranslationKeys)}:</strong>{' '}
                        {localizedText(grp.commonError, `cf_${grp.id}_err`)}
                      </p>
                      <p className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                        <strong>{t('makhrajModCorrectionLabel' as TranslationKeys)}:</strong>{' '}
                        {localizedText(grp.howToFix, `cf_${grp.id}_fix`)}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200 dark:border-slate-700">
                        <div className="flex flex-wrap gap-1">
                          {grp.letterIds.map((lid) => {
                            const pt = getArticulationPointById(lid);
                            return (
                              <button
                                key={lid}
                                type="button"
                                onClick={() => selectLetter(pt, autoSpeak)}
                                className="px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-arabic text-slate-800 dark:text-slate-100 hover:border-emerald-400"
                                dir="rtl"
                                lang="ar"
                              >
                                {pt.arabic}
                              </button>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() => void speakArabicSlow(grp.contrastExampleArabic)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400"
                        >
                          <Volume2 size={13} />
                          <span>{grp.contrastExampleLatin}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SIFAT HURUF (Chapter 9) */}
              {level3Tab === 'sifat' && (
                <div className="space-y-2.5 max-h-[540px] overflow-y-auto pe-1">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t('makhrajModSifatIntro' as TranslationKeys)}
                  </p>
                  {SIFAT_HURUF_OVERVIEW.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          {item.latinName}
                        </h3>
                        <span className="font-arabic text-sm text-emerald-700 dark:text-emerald-300 shrink-0" dir="rtl" lang="ar">
                          {item.arabicName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.description[contentLang]}
                      </p>
                      <p className="font-arabic text-base text-slate-900 dark:text-slate-100" dir="rtl" lang="ar">
                        {item.lettersArabic}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* HARAKAT PERFECTION (Chapter 11) */}
              {level3Tab === 'harakat' && (
                <div className="space-y-2.5 max-h-[540px] overflow-y-auto pe-1">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t('makhrajModHarakatIntro' as TranslationKeys)}
                  </p>
                  {HARAKAT_GUIDE_ITEMS.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-arabic text-2xl text-emerald-700 dark:text-emerald-300" dir="rtl" lang="ar">
                            {item.arabicSymbol}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            {item.name[contentLang]}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => void speakArabicSlow(item.exampleArabic)}
                          className="font-arabic text-lg text-emerald-700 dark:text-emerald-300 hover:underline"
                          dir="rtl"
                          lang="ar"
                        >
                          {item.exampleArabic}
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {item.howToArticulate[contentLang]}
                      </p>
                      <p className="text-xs text-rose-700 dark:text-rose-300">
                        {item.commonError[contentLang]}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Makhraj3D;
