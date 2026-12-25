import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
  Grid,
  Check,
  ShieldCheck,
} from 'lucide-react';
import {
  ANATOMY_ORGAN_LABELS,
  CONFUSED_LETTER_GROUPS,
  HARAKAT_GUIDE_ITEMS,
  MAKHRAJ_CATEGORIES,
  MAKHRAJ_QUIZ_QUESTIONS,
  SIFAT_HURUF_OVERVIEW,
  getAllArticulationPoints,
  getArticulationPointById,
  getCategoryById,
  getOrgansForPoint,
  getPointsByCategory,
  type ArticulationPoint,
  type MakhrajCategoryId,
  type MakhrajHighlightId,
} from '../data/makhrajData';
import { HIJAIYAH_LETTERS } from '../data/hijaiyahData';
import {
  getChapterByNumber,
  getChaptersByStage,
  getPrevNextChapter,
  type TajwidStageId,
} from '../data/tajwidCurriculum';
import { languages, useTranslation, type TranslationKeys } from '../contexts/LanguageContext';
import { isTranslationApiAvailable, translateTexts } from '../services/geminiService';
import {
  isAutoSpeechEnabled,
  mapLanguageToBcp47,
  setAutoSpeechEnabled,
  speakWithWebSpeech,
  stopWebSpeech,
} from '../utils/webSpeech';
import MakhrajPracticeLab from '../components/makhraj/MakhrajPracticeLab';
import MakhrajCurriculumDropdown from '../components/makhraj/MakhrajCurriculumDropdown';
import HijaiyahTabPanel from '../components/makhraj/HijaiyahTabPanel';
import TajwidLessonPanel from '../components/makhraj/TajwidLessonPanel';
import type { AnatomyDetailPreset } from '../components/makhraj/MakhrajHeadViewer';

const MakhrajHeadViewer = lazy(() => import('../components/makhraj/MakhrajHeadViewer'));

interface ViewerErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle: string;
  retryLabel: string;
}

interface ViewerErrorBoundaryState {
  hasError: boolean;
}

class MakhrajViewerErrorBoundary extends React.Component<
  ViewerErrorBoundaryProps,
  ViewerErrorBoundaryState
> {
  constructor(props: ViewerErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ViewerErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.warn('[MakhrajHeadViewer] WebGL/viewer error caught locally:', error?.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full min-h-[168px] max-h-[30vh] sm:max-h-[36vh] rounded-2xl border border-teal-800/70 bg-[#162d35] flex flex-col items-center justify-center gap-2.5 p-5 text-center text-teal-100">
          <AlertCircle size={26} className="text-amber-300" />
          <p className="text-xs sm:text-sm font-medium max-w-sm leading-relaxed">
            {this.props.fallbackTitle}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
          >
            <RotateCcw size={13} />
            <span>{this.props.retryLabel}</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const STATIC_MAKHRAJ_LABELS: Record<string, { en: string; id: string }> = {
  reg_nasal: { en: 'Nasal Cavity', id: 'Rongga Hidung' },
  reg_pharynx: { en: 'Pharynx', id: 'Tenggorokan' },
  reg_tongue: { en: 'Tongue', id: 'Lidah' },
  uxmode_child: { en: 'Child', id: 'Anak' },
  uxmode_general: { en: 'General', id: 'Umum' },
  uxmode_accessibility: { en: 'Elderly / Access', id: 'Manula' },
  preset_simple: { en: 'Simple', id: 'Sederhana' },
  preset_detail: { en: 'Detail', id: 'Detail' },
  preset_full: { en: 'Full Anatomy', id: 'Anatomi Lengkap' },
  step1_heading: { en: 'Step 1 — Choose a makhraj group', id: 'Langkah 1 — Pilih kelompok makhraj' },
  step2_heading: { en: 'Step 2 — Pick a letter', id: 'Langkah 2 — Pilih huruf' },
  step3_heading: { en: 'Step 3 — Learn & practice', id: 'Langkah 3 — Pelajari & latih huruf' },
  step4_heading: { en: 'Step 4 — Check your understanding', id: 'Langkah 4 — Uji pemahaman' },
};

type Stage1Tab = 'hijaiyah' | 'tajwid';
type Stage2Ch8Mode = 'lab' | 'theory' | 'quiz';
type ActiveSpeechTarget = 'arabic_slow' | 'arabic_normal' | 'guide' | null;
type LearningDisplayMode = 'child' | 'general' | 'accessibility';
type ReadingTextSize = 'normal' | 'large' | 'extra-large';

const UX_MODE_STORAGE_KEY = 'iqro_makhraj_ux_mode_v1';
const TEXT_SIZE_STORAGE_KEY = 'iqro_makhraj_text_size_v1';

const READING_SIZE_BODY_CLASSES: Record<ReadingTextSize, string> = {
  normal: 'text-sm sm:text-base',
  large: 'text-base sm:text-lg',
  'extra-large': 'text-lg sm:text-xl',
};

const READING_SIZE_LABEL_CLASSES: Record<ReadingTextSize, string> = {
  normal: 'text-xs sm:text-sm',
  large: 'text-sm sm:text-base',
  'extra-large': 'text-base sm:text-lg',
};

const READING_SIZE_ARABIC_CLASSES: Record<ReadingTextSize, string> = {
  normal: 'text-4xl sm:text-5xl',
  large: 'text-5xl sm:text-6xl',
  'extra-large': 'text-5xl sm:text-7xl',
};

const ARABIC_SLOW_RATE = 0.68;
const ARABIC_NORMAL_RATE = 0.95;
const MASTERY_STORAGE_KEY = 'iqro_makhraj_progress_v1';

interface MakhrajProgressState {
  masteredIds: string[];
  missedQuizIds: string[];
}

function readLocalMastery(): MakhrajProgressState {
  if (typeof window === 'undefined') {
    return { masteredIds: [], missedQuizIds: [] };
  }
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return { masteredIds: [], missedQuizIds: [] };
    const parsed = JSON.parse(raw) as Partial<MakhrajProgressState>;
    return {
      masteredIds: Array.isArray(parsed.masteredIds)
        ? parsed.masteredIds.filter((id): id is string => typeof id === 'string')
        : [],
      missedQuizIds: Array.isArray(parsed.missedQuizIds)
        ? parsed.missedQuizIds.filter((id): id is string => typeof id === 'string')
        : [],
    };
  } catch {
    return { masteredIds: [], missedQuizIds: [] };
  }
}

function writeLocalMastery(next: MakhrajProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

function parseInitialStage(param: string | null): TajwidStageId {
  if (param === 'stage1' || param === 'stage2' || param === 'stage3' || param === 'stage4') {
    return param;
  }
  return 'stage1';
}

const SINGLE_LETTER_TTS_MAP: Record<string, string> = {
  ...Object.fromEntries(HIJAIYAH_LETTERS.map((l) => [l.arabic, l.spokenArabic])),
  'ء': 'هَمْزَةْ',
  'أ': 'أَلِفْ',
  'إ': 'أَلِفْ',
  'آ': 'أَلِفْ',
  'هـ': 'هَاءْ',
  'ة': 'تَاءْ مَرْبُوطَةْ',
  'ى': 'يَاءْ',
};

function resolveArabicForTts(displayedArabic: string): string {
  const cleaned = displayedArabic
    .replace(/[·/—–,|()[\]{}]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';

  // Map a single bare Hijaiyah letter to its exact Arabic letter name so TTS speaks accurately.
  if (SINGLE_LETTER_TTS_MAP[cleaned]) {
    return SINGLE_LETTER_TTS_MAP[cleaned];
  }

  // If the text is a list of isolated bare letters (e.g. "ص س ث"), expand each letter cleanly.
  const tokens = cleaned.split(' ');
  if (tokens.length > 1 && tokens.every((tok) => Boolean(SINGLE_LETTER_TTS_MAP[tok]))) {
    return tokens.map((tok) => SINGLE_LETTER_TTS_MAP[tok]).join(' ، ');
  }

  return cleaned;
}

const Makhraj3D: React.FC = () => {
  const { t, currentLanguage, isRTL } = useTranslation();
  const [searchParams] = useSearchParams();

  const contentLang: 'en' | 'id' = currentLanguage === 'id' ? 'id' : 'en';
  const targetLanguageName = useMemo(() => {
    const match = languages.find((l) => l.code === currentLanguage);
    return match?.name || 'English';
  }, [currentLanguage]);

  const allPoints = useMemo(() => getAllArticulationPoints(), []);

  // Navigation state driven by compact Stage + Chapter dropdowns (4 Stages, 29 Chapters)
  const initialStage = parseInitialStage(searchParams.get('stage'));
  const initialChapterParam = Number(searchParams.get('chapter'));
  const hasExplicitChapter =
    !Number.isNaN(initialChapterParam) && initialChapterParam >= 1 && initialChapterParam <= 29;
  const initialChapterNum = hasExplicitChapter
    ? initialChapterParam
    : getChaptersByStage(initialStage)[0].number;
  const initialTabParam = searchParams.get('tab');

  const [selectedStageId, setSelectedStageId] = useState<TajwidStageId>(
    getChapterByNumber(initialChapterNum).stageId
  );
  const [selectedChapterNum, setSelectedChapterNum] = useState<number>(initialChapterNum);
  const [selectedSectionCode, setSelectedSectionCode] = useState<string>(
    getChapterByNumber(initialChapterNum).sections[0].code
  );
  const [stage1Tab, setStage1Tab] = useState<Stage1Tab>(
    initialTabParam === 'tajwid' || (hasExplicitChapter && initialChapterNum <= 7)
      ? 'tajwid'
      : 'hijaiyah'
  );
  const [stage2Ch8Mode, setStage2Ch8Mode] = useState<Stage2Ch8Mode>('lab');

  // All-age Learning Display Mode (Child / General / Accessibility) & Global Reading Size
  const [learningMode, setLearningMode] = useState<LearningDisplayMode>(() => {
    try {
      const saved = window.localStorage.getItem(UX_MODE_STORAGE_KEY);
      if (saved === 'child' || saved === 'general' || saved === 'accessibility') return saved;
    } catch {
      // Ignore storage failures
    }
    return 'general';
  });
  const [readingSize, setReadingSize] = useState<ReadingTextSize>(() => {
    try {
      const saved = window.localStorage.getItem(TEXT_SIZE_STORAGE_KEY);
      if (saved === 'normal' || saved === 'large' || saved === 'extra-large') return saved;
    } catch {
      // Ignore storage failures
    }
    return 'normal';
  });
  const [anatomyPreset, setAnatomyPreset] = useState<AnatomyDetailPreset>('detail');

  // Floating/sticky compact viewer state for smartphones & tablets
  const [isScrolledFloating, setIsScrolledFloating] = useState(false);
  const [userCompactOverride, setUserCompactOverride] = useState<boolean | null>(null);
  const isCompactFloating = userCompactOverride ?? isScrolledFloating;

  const isHighContrast = learningMode === 'accessibility';
  const isReducedMotion = learningMode === 'accessibility';
  const bodySizeClass = READING_SIZE_BODY_CLASSES[readingSize];
  const labelSizeClass = READING_SIZE_LABEL_CLASSES[readingSize];
  const arabicHeroClass = READING_SIZE_ARABIC_CLASSES[readingSize];

  const handleSelectLearningMode = (mode: LearningDisplayMode) => {
    setLearningMode(mode);
    try {
      window.localStorage.setItem(UX_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage failures
    }
    if (mode === 'child') {
      setReadingSize('large');
      setAnatomyPreset('simple');
      try {
        window.localStorage.setItem(TEXT_SIZE_STORAGE_KEY, 'large');
      } catch {
        // Ignore
      }
    } else if (mode === 'accessibility') {
      setReadingSize('extra-large');
      setAnatomyPreset('simple');
      try {
        window.localStorage.setItem(TEXT_SIZE_STORAGE_KEY, 'extra-large');
      } catch {
        // Ignore
      }
    } else {
      setReadingSize('normal');
      setAnatomyPreset('detail');
      try {
        window.localStorage.setItem(TEXT_SIZE_STORAGE_KEY, 'normal');
      } catch {
        // Ignore
      }
    }
  };

  const handleSelectReadingSize = (size: ReadingTextSize) => {
    setReadingSize(size);
    try {
      window.localStorage.setItem(TEXT_SIZE_STORAGE_KEY, size);
    } catch {
      // Ignore storage failures
    }
  };

  // 3D Lab selection state
  const [selectedCategoryId, setSelectedCategoryId] = useState<MakhrajCategoryId>('al-lisan');
  const [selectedPointId, setSelectedPointId] = useState<string>('qaf');
  const [showAllLettersGrid, setShowAllLettersGrid] = useState<boolean>(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(() => isAutoSpeechEnabled());
  const [activeSpeechTarget, setActiveSpeechTarget] = useState<ActiveSpeechTarget>(null);
  const [animReplayKey, setAnimReplayKey] = useState<number>(0);

  // Local mastery progress (kept in localStorage without extra Firestore writes)
  const [progress, setProgress] = useState<MakhrajProgressState>(() => readLocalMastery());

  // Quiz state
  const [quizMode, setQuizMode] = useState<'all' | 'weak'>('all');
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, answered: 0 });

  // Dynamic translation cache for curriculum prose when language is not EN/ID
  const [translatedMap, setTranslatedMap] = useState<Record<string, string>>({});
  const inFlightKeysRef = useRef<Set<string>>(new Set());

  const activeChapter = useMemo(() => getChapterByNumber(selectedChapterNum), [selectedChapterNum]);
  const activeSection = useMemo(
    () =>
      activeChapter.sections.find((s) => s.code === selectedSectionCode) ||
      activeChapter.sections[0],
    [activeChapter, selectedSectionCode]
  );
  const { prev: prevChapter, next: nextChapter } = useMemo(
    () => getPrevNextChapter(activeChapter.number),
    [activeChapter.number]
  );

  const selectedPoint = useMemo(() => getArticulationPointById(selectedPointId), [selectedPointId]);
  const selectedCategory = useMemo(() => getCategoryById(selectedCategoryId), [selectedCategoryId]);
  const categoryPoints = useMemo(() => getPointsByCategory(selectedCategoryId), [selectedCategoryId]);
  const displayedPickerPoints = showAllLettersGrid ? allPoints : categoryPoints;
  const selectedOrgans = useMemo(() => getOrgansForPoint(selectedPoint), [selectedPoint]);

  const activeQuizPool = useMemo(() => {
    if (quizMode === 'weak') {
      const missedSet = new Set(progress.missedQuizIds);
      const masteredSet = new Set(progress.masteredIds);
      const filtered = MAKHRAJ_QUIZ_QUESTIONS.filter(
        (q) => missedSet.has(q.id) || !masteredSet.has(q.targetLetterId)
      );
      if (filtered.length > 0) return filtered;
    }
    return MAKHRAJ_QUIZ_QUESTIONS;
  }, [quizMode, progress.missedQuizIds, progress.masteredIds]);

  const currentQuiz = activeQuizPool[quizIndex % activeQuizPool.length] || MAKHRAJ_QUIZ_QUESTIONS[0];
  const masteredSet = useMemo(() => new Set(progress.masteredIds), [progress.masteredIds]);

  // Track scroll position so the 3D/2D viewer shrinks cleanly into a floating top dock on mobile/tablet
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolledFloating((prev) => {
        if (y > 180) return true;
        if (y < 60) return false;
        return prev;
      });
      if (y < 40) {
        setUserCompactOverride(null);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync URL query params if user navigates directly to /iqro/makhraj-3d?stage=stage1&tab=hijaiyah
  useEffect(() => {
    const st = searchParams.get('stage');
    const tab = searchParams.get('tab');
    const ch = Number(searchParams.get('chapter'));
    if (!Number.isNaN(ch) && ch >= 1 && ch <= 29) {
      const target = getChapterByNumber(ch);
      setSelectedStageId(target.stageId);
      setSelectedChapterNum(target.number);
      setSelectedSectionCode(target.sections[0].code);
      if (target.stageId === 'stage1' && tab !== 'hijaiyah') {
        setStage1Tab('tajwid');
      }
    } else if (st === 'stage1' || st === 'stage2' || st === 'stage3' || st === 'stage4') {
      setSelectedStageId(st);
      const first = getChaptersByStage(st)[0];
      setSelectedChapterNum(first.number);
      setSelectedSectionCode(first.sections[0].code);
    }
    if (tab === 'hijaiyah' || tab === 'tajwid') {
      setStage1Tab(tab);
    }
  }, [searchParams]);

  const persistProgress = (updater: (prev: MakhrajProgressState) => MakhrajProgressState) => {
    setProgress((prev) => {
      const next = updater(prev);
      writeLocalMastery(next);
      return next;
    });
  };

  const markLetterMastered = (letterId: string) => {
    persistProgress((prev) => {
      if (prev.masteredIds.includes(letterId)) return prev;
      return { ...prev, masteredIds: [...prev.masteredIds, letterId] };
    });
  };

  const localizedText = (textObj: { en: string; id: string }, cacheKey: string): string => {
    if (currentLanguage === 'id') return textObj.id;
    if (currentLanguage === 'en') return textObj.en;
    const fullKey = `${currentLanguage}::${cacheKey}`;
    if (translatedMap[fullKey]) return translatedMap[fullKey];
    const staticEntry = STATIC_MAKHRAJ_LABELS[cacheKey];
    if (staticEntry) {
      return currentLanguage === 'ms' ? staticEntry.id : staticEntry.en;
    }
    return textObj.en;
  };

  // Auto-translate active letter, chapter, section, and quiz prose for non-EN/ID languages
  useEffect(() => {
    if (currentLanguage === 'en' || currentLanguage === 'id' || !isTranslationApiAvailable()) return;

    const batch: Record<string, string> = {};
    const register = (key: string, enSource: string) => {
      const fullKey = `${currentLanguage}::${key}`;
      if (!translatedMap[fullKey] && !inFlightKeysRef.current.has(fullKey)) {
        batch[key] = enSource;
      }
    };

    // Only translate genuinely missing active prose (NOT static UI labels or entire curriculum bulk lists)
    register(`ch_${activeChapter.number}_title`, activeChapter.title.en);
    register(`ch_${activeChapter.number}_sum`, activeChapter.summary.en);

    // Active section prose
    register(`sec_${activeSection.id}_title`, activeSection.title.en);
    register(`sec_${activeSection.id}_sum`, activeSection.summary.en);
    activeSection.keyPoints.forEach((kp, i) => register(`sec_${activeSection.id}_kp_${i}`, kp.en));
    activeSection.examples.forEach((ex, i) => register(`sec_${activeSection.id}_ex_${i}`, ex.meaning.en));
    if (activeSection.table) {
      activeSection.table.headers.forEach((h, hi) =>
        register(`sec_${activeSection.id}_th_${hi}`, h.en)
      );
      activeSection.table.rows.forEach((row, ri) => {
        register(`sec_${activeSection.id}_tr_${ri}_c1`, row.col1.en);
        register(`sec_${activeSection.id}_tr_${ri}_c2`, row.col2.en);
      });
    }

    // Active 3D letter details
    register(`pt_${selectedPoint.id}_sub`, selectedPoint.subPoint.en);
    register(`pt_${selectedPoint.id}_loc`, selectedPoint.anatomicalLocation.en);
    register(`pt_${selectedPoint.id}_mech`, selectedPoint.articulationMechanism.en);
    register(`pt_${selectedPoint.id}_err`, selectedPoint.commonMistakes.en);
    register(`pt_${selectedPoint.id}_fix`, selectedPoint.correctionTips.en);
    register(`pt_${selectedPoint.id}_ex`, selectedPoint.exampleMeaning.en);
    selectedOrgans.forEach((oid) => register(`org_${oid}`, ANATOMY_ORGAN_LABELS[oid].en));

    register(`cat_${selectedCategory.id}_sum`, selectedCategory.summary.en);
    register(`cat_${selectedCategory.id}_zone`, selectedCategory.anatomicalZone.en);

    if (selectedStageId === 'stage2' && selectedChapterNum === 8 && stage2Ch8Mode === 'quiz') {
      register(`q_${currentQuiz.id}_q`, currentQuiz.question.en);
      register(`q_${currentQuiz.id}_exp`, currentQuiz.explanation.en);
      currentQuiz.options.forEach((opt) =>
        register(`q_${currentQuiz.id}_opt_${opt.id}`, opt.label.en)
      );
    }

    if (selectedStageId === 'stage2' && selectedChapterNum === 10) {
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
      .catch(() => {
        // Fallback to bundled English prose when translation is unavailable or rate-limited
      })
      .finally(() => {
        keys.forEach((k) => inFlightKeysRef.current.delete(`${currentLanguage}::${k}`));
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentLanguage,
    targetLanguageName,
    selectedStageId,
    selectedChapterNum,
    selectedSectionCode,
    stage2Ch8Mode,
    selectedPoint.id,
    selectedCategory.id,
    currentQuiz.id,
  ]);

  useEffect(() => () => stopWebSpeech(), []);

  useEffect(() => {
    if (
      selectedStageId === 'stage2' &&
      selectedChapterNum === 8 &&
      stage2Ch8Mode === 'quiz' &&
      selectedOptionId === null &&
      currentQuiz.promptType === 'guess_from_point'
    ) {
      const targetPt = getArticulationPointById(currentQuiz.targetLetterId);
      setSelectedPointId(targetPt.id);
      setSelectedCategoryId(targetPt.category);
    }
  }, [selectedStageId, selectedChapterNum, stage2Ch8Mode, currentQuiz.id, currentQuiz.promptType, currentQuiz.targetLetterId, selectedOptionId]);

  const handleToggleAutoSpeak = () => {
    setAutoSpeak((prev) => {
      const next = !prev;
      setAutoSpeechEnabled(next);
      if (!next) {
        stopWebSpeech();
        setActiveSpeechTarget(null);
      }
      return next;
    });
  };

  const speakArabic = async (
    arabicText: string,
    target: 'arabic_slow' | 'arabic_normal' = 'arabic_slow'
  ) => {
    const resolved = resolveArabicForTts(arabicText);
    if (!resolved) return;
    setActiveSpeechTarget(target);
    await speakWithWebSpeech({
      text: resolved,
      lang: 'ar-SA',
      isArabic: true,
      rate: target === 'arabic_slow' ? ARABIC_SLOW_RATE : ARABIC_NORMAL_RATE,
      onEnd: () => setActiveSpeechTarget(null),
    });
    setActiveSpeechTarget((prev) => (prev === target ? null : prev));
  };

  const speakExplanation = async (latinText: string) => {
    setActiveSpeechTarget('guide');
    await speakWithWebSpeech({
      text: latinText,
      lang: mapLanguageToBcp47(currentLanguage),
      isArabic: currentLanguage === 'ar',
      rate: currentLanguage === 'ar' ? ARABIC_SLOW_RATE : 0.94,
      onEnd: () => setActiveSpeechTarget(null),
    });
    setActiveSpeechTarget((prev) => (prev === 'guide' ? null : prev));
  };

  const stopNarration = () => {
    stopWebSpeech();
    setActiveSpeechTarget(null);
  };

  const highlightLetterById = (letterId: string, triggerAudio = false) => {
    stopNarration();
    const pt = getArticulationPointById(letterId);
    setSelectedPointId(pt.id);
    setSelectedCategoryId(pt.category);
    setAnimReplayKey((k) => k + 1);
    if (triggerAudio) {
      void speakArabic(pt.arabic, 'arabic_slow');
    }
  };

  const selectLetter = (pt: ArticulationPoint, triggerAudio = autoSpeak) => {
    stopNarration();
    setSelectedPointId(pt.id);
    setSelectedCategoryId(pt.category);
    setAnimReplayKey((k) => k + 1);
    if (triggerAudio) {
      void speakArabic(pt.arabic, 'arabic_slow');
    }
  };

  const handleSelectHighlight = (highlightId: MakhrajHighlightId) => {
    if (
      selectedStageId === 'stage2' &&
      selectedChapterNum === 8 &&
      stage2Ch8Mode === 'quiz' &&
      currentQuiz.promptType === 'guess_from_point' &&
      selectedOptionId === null
    ) {
      return;
    }
    const match = allPoints.find((pt) => pt.modelHighlightId === highlightId);
    if (match) {
      selectLetter(match, autoSpeak);
      setSelectedStageId('stage2');
      setSelectedChapterNum(8);
      setStage2Ch8Mode('lab');
    }
  };

  const handleSelectCategory = (catId: MakhrajCategoryId) => {
    stopNarration();
    setShowAllLettersGrid(false);
    setSelectedCategoryId(catId);
    const cat = getCategoryById(catId);
    const defaultPt = getArticulationPointById(cat.defaultLetterId);
    setSelectedPointId(defaultPt.id);
    setAnimReplayKey((k) => k + 1);
    if (autoSpeak) {
      void speakArabic(defaultPt.arabic, 'arabic_slow');
    }
  };

  const handleSelectStage = (stageId: TajwidStageId) => {
    stopNarration();
    setSelectedStageId(stageId);
    const first = getChaptersByStage(stageId)[0];
    setSelectedChapterNum(first.number);
    setSelectedSectionCode(first.sections[0].code);
    if (stageId === 'stage1') {
      setStage1Tab('hijaiyah');
    }
    if (stageId === 'stage2') {
      setStage2Ch8Mode('lab');
    }
  };

  const handleSelectChapter = (chapterNumber: number) => {
    stopNarration();
    const target = getChapterByNumber(chapterNumber);
    setSelectedStageId(target.stageId);
    setSelectedChapterNum(target.number);
    setSelectedSectionCode(target.sections[0].code);
    if (target.stageId === 'stage1') {
      setStage1Tab('tajwid');
    }
    if (target.number === 8) {
      setStage2Ch8Mode('lab');
    }
  };

  const currentGlobalIndex = allPoints.findIndex((p) => p.id === selectedPoint.id);
  const goPrevLetter = () => {
    const prevIdx = (currentGlobalIndex - 1 + allPoints.length) % allPoints.length;
    selectLetter(allPoints[prevIdx], autoSpeak);
  };
  const goNextLetter = () => {
    const nextIdx = (currentGlobalIndex + 1) % allPoints.length;
    selectLetter(allPoints[nextIdx], autoSpeak);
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
    setAnimReplayKey((k) => k + 1);

    persistProgress((prev) => {
      const nextMastered = isCorrect
        ? Array.from(new Set([...prev.masteredIds, targetPt.id]))
        : prev.masteredIds;
      const nextMissed = isCorrect
        ? prev.missedQuizIds.filter((id) => id !== currentQuiz.id)
        : Array.from(new Set([...prev.missedQuizIds, currentQuiz.id]));
      return { masteredIds: nextMastered, missedQuizIds: nextMissed };
    });
  };

  const handleNextQuiz = () => {
    setSelectedOptionId(null);
    setQuizIndex((prev) => (prev + 1) % activeQuizPool.length);
  };

  const handleRestartQuiz = () => {
    setSelectedOptionId(null);
    setQuizIndex(0);
    setQuizScore({ correct: 0, answered: 0 });
  };

  const handleSwitchQuizMode = (mode: 'all' | 'weak') => {
    setQuizMode(mode);
    setSelectedOptionId(null);
    setQuizIndex(0);
    setQuizScore({ correct: 0, answered: 0 });
  };

  const confusedPartners = useMemo(
    () =>
      selectedPoint.confusedWith
        .map((id) => allPoints.find((p) => p.id === id))
        .filter((p): p is ArticulationPoint => Boolean(p)),
    [allPoints, selectedPoint]
  );

  const hideMarkerIdentity =
    selectedStageId === 'stage2' &&
    selectedChapterNum === 8 &&
    stage2Ch8Mode === 'quiz' &&
    currentQuiz.promptType === 'guess_from_point' &&
    selectedOptionId === null;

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
    modeSagittal: t('makhrajModModeSagittal' as TranslationKeys),
    modeFront: t('makhrajModModeFront' as TranslationKeys),
    modeTransparent: t('makhrajModModeTransparent' as TranslationKeys),
    modeFocus: t('makhrajModModeFocus' as TranslationKeys),
    render3dBtn: t('makhrajModRender3d' as TranslationKeys),
    render2dBtn: t('makhrajModRender2d' as TranslationKeys),
    lowPowerBtn: t('makhrajModLowPower' as TranslationKeys),
    zoomInLabel: t('makhrajModZoomIn' as TranslationKeys),
    zoomOutLabel: t('makhrajModZoomOut' as TranslationKeys),
    playAnimLabel: t('makhrajModPlayAnim' as TranslationKeys),
    pauseAnimLabel: t('makhrajModPauseAnim' as TranslationKeys),
    replayAnimLabel: t('makhrajModReplayAnim' as TranslationKeys),
    stepInitial: t('makhrajModStepInitial' as TranslationKeys),
    stepContact: t('makhrajModStepContact' as TranslationKeys),
    stepAirflow: t('makhrajModStepAirflow' as TranslationKeys),
    organsLabel: t('makhrajModOrgansLabel' as TranslationKeys),
    dragHint: t('makhrajModDragHint' as TranslationKeys),
    mysteryLabel: t('makhrajModMysteryLabel' as TranslationKeys),
  };

  const practiceLabels = {
    stepListen: t('makhrajModStepListen' as TranslationKeys),
    stepObserve: t('makhrajModStepObserve' as TranslationKeys),
    stepPractice: t('makhrajModStepPractice' as TranslationKeys),
    listenSlowArabic: t('makhrajModListenSlowArabic' as TranslationKeys),
    listenNormalArabic: t('makhrajModListenNormalArabic' as TranslationKeys),
    listenGuide: t('makhraj3dBtnListenGuide' as TranslationKeys),
    speaking: t('makhrajModSpeaking' as TranslationKeys),
    replayAnim: t('makhrajModReplayAnim' as TranslationKeys),
    recordStart: t('makhrajModRecordStart' as TranslationKeys),
    recordStop: t('makhrajModRecordStop' as TranslationKeys),
    playMine: t('makhrajModPlayMine' as TranslationKeys),
    stopMine: t('makhrajModStopMine' as TranslationKeys),
    deleteMine: t('makhrajModDeleteMine' as TranslationKeys),
    recordingHint: t('makhrajModRecordingHint' as TranslationKeys),
    micDenied: t('makhrajModMicDenied' as TranslationKeys),
    aiDisclaimer: t('makhrajModAiDisclaimer' as TranslationKeys),
    compareTip: t('makhrajModCompareTip' as TranslationKeys),
  };

  const lessonLabels = {
    subSectionLabel: t('makhrajModSectionLabel' as TranslationKeys),
    keyPointsLabel: t('makhrajModKeyPointsLabel' as TranslationKeys),
    examplesLabel: t('makhrajModExampleLabel' as TranslationKeys),
    listenArabicLabel: t('makhrajModListenSlowArabic' as TranslationKeys),
    listenGuideLabel: t('makhraj3dBtnListenGuide' as TranslationKeys),
    highlight3dHint: t('makhrajModTapHighlight3d' as TranslationKeys),
    prevChapterLabel: t('previous' as TranslationKeys),
    nextChapterLabel: t('next' as TranslationKeys),
    teacherBadge: t('makhrajModTeacherReviewBadge' as TranslationKeys),
  };

  const dropdownLabels = {
    stagePrefix: t('makhrajModStageLabel' as TranslationKeys),
    chapterLabel: t('makhrajModChapterLabel' as TranslationKeys),
    selectStageTitle: t('makhrajModSelectStageTitle' as TranslationKeys),
    selectChapterTitle: t('makhrajModSelectChapterTitle' as TranslationKeys),
    closeLabel: t('close' as TranslationKeys),
    sectionsCountLabel: t('makhrajModTopicsUnit' as TranslationKeys),
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="w-full max-w-5xl xl:max-w-6xl mx-auto space-y-3.5 pb-36 md:pb-16 min-w-0">
      {/* Compact Top Header: Back Link, Mastery Count, Translated Title, Auto-Audio Toggle */}
      <header
        className={`rounded-2xl border bg-white dark:bg-slate-900 px-3.5 py-3 sm:px-5 sm:py-3.5 shadow-sm ${
          isHighContrast
            ? 'border-2 border-emerald-600 dark:border-emerald-400'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold">
              <Link
                to="/iqro"
                className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
              >
                <ChevronLeft size={16} className={isRTL ? 'rotate-180' : ''} />
                <span>{t('learnIqro' as TranslationKeys)}</span>
              </Link>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 tabular-nums truncate">
                <CheckCircle2 size={14} className="shrink-0" />
                {t('makhrajModMasteryLabel' as TranslationKeys)}: {progress.masteredIds.length}/{allPoints.length}
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
              {t('makhrajModTitle' as TranslationKeys)}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleToggleAutoSpeak}
            aria-label={
              autoSpeak
                ? t('makhrajModAutoAudioOn' as TranslationKeys)
                : t('makhrajModAutoAudioOff' as TranslationKeys)
            }
            className={`inline-flex items-center gap-2 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition shrink-0 min-h-[44px] ${
              autoSpeak
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-600 text-emerald-900 dark:text-emerald-100'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {autoSpeak ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span className="hidden sm:inline whitespace-nowrap">
              {autoSpeak
                ? t('makhrajModAutoAudioOn' as TranslationKeys)
                : t('makhrajModAutoAudioOff' as TranslationKeys)}
            </span>
          </button>
        </div>
      </header>

      {/* Main YouTube-Style Stacked Stage: Sticky 3D/2D Player -> 4 Controls -> Step 1 Filter -> Learning Materials */}
      <div className="space-y-4 min-w-0">
        {/* Sticky Top Zone: Interactive 3D & 2D Anatomical Head Player (docked like YouTube while scrolling) */}
        <div
          className={`sticky top-[59px] sm:top-[75px] lg:top-[80px] z-20 min-w-0 transition-all duration-200 ${
            isScrolledFloating
              ? 'bg-[#0b1b21]/95 backdrop-blur-md pb-1.5 -mx-1 px-1 rounded-b-2xl shadow-xl ring-1 ring-teal-900/60'
              : ''
          }`}
        >
          <MakhrajViewerErrorBoundary
            fallbackTitle={t('makhrajModWebglFallback' as TranslationKeys)}
            retryLabel={currentLanguage === 'id' ? 'Muat Ulang Viewer' : 'Reload Viewer'}
          >
            <Suspense
              fallback={
                <div className="w-full aspect-[16/10] max-h-[30vh] lg:max-h-[56vh] min-h-[156px] sm:min-h-[210px] rounded-2xl border border-teal-900/60 bg-[#162d35] flex items-center justify-center text-sm text-teal-100">
                  {t('loading' as TranslationKeys)}
                </div>
              }
            >
              <MakhrajHeadViewer
                selectedPoint={selectedPoint}
                onSelectHighlight={handleSelectHighlight}
                lang={contentLang}
                hideMarkerIdentity={hideMarkerIdentity}
                externalAnimReplayKey={animReplayKey}
                translateLabel={localizedText}
                isFloating={isScrolledFloating}
                isCompactFloating={isCompactFloating}
                onToggleCompact={() => setUserCompactOverride((p) => !(p ?? isScrolledFloating))}
                anatomyPreset={anatomyPreset}
                onChangeAnatomyPreset={setAnatomyPreset}
                reducedMotion={isReducedMotion}
                highContrast={isHighContrast}
                readingSize={readingSize}
                presetLabels={{
                  simple: localizedText({ id: 'Sederhana', en: 'Simple' }, 'preset_simple'),
                  detail: localizedText({ id: 'Detail', en: 'Detail' }, 'preset_detail'),
                  full: localizedText({ id: 'Anatomi Lengkap', en: 'Full Anatomy' }, 'preset_full'),
                  bothBtn: '3D + 2D',
                }}
                labels={viewerLabels}
              />
            </Suspense>
          </MakhrajViewerErrorBoundary>
        </div>

        {/* 4 Learning Controls Directly Below Visual 3D/2D Player & Above All Learning Materials */}
        <section
          className={`rounded-2xl border bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-sm space-y-3 min-w-0 ${
            isHighContrast
              ? 'border-2 border-emerald-600 dark:border-emerald-400'
              : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* 1. All-Age Mode Switcher (Child / General / Accessibility) */}
            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              role="group"
              aria-label={currentLanguage === 'id' ? 'Mode tampilan belajar' : 'Learning display mode'}
            >
              {(
                [
                  { id: 'child', label: { id: 'Anak', en: 'Child' } },
                  { id: 'general', label: { id: 'Umum', en: 'General' } },
                  { id: 'accessibility', label: { id: 'Manula', en: 'Access' } },
                ] as Array<{ id: LearningDisplayMode; label: { id: string; en: string } }>
              ).map((opt) => {
                const active = learningMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectLearningMode(opt.id)}
                    className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition min-h-[40px] whitespace-nowrap ${
                      active
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    {localizedText(opt.label, `uxmode_${opt.id}`)}
                  </button>
                );
              })}
            </div>

            {/* 2. Reading Font Size Switcher (A / A+ / A++) */}
            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              role="group"
              aria-label={currentLanguage === 'id' ? 'Ukuran teks' : 'Text size'}
            >
              {(
                [
                  { id: 'normal', label: 'A' },
                  { id: 'large', label: 'A+' },
                  { id: 'extra-large', label: 'A++' },
                ] as Array<{ id: ReadingTextSize; label: string }>
              ).map((sz) => {
                const active = readingSize === sz.id;
                return (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => handleSelectReadingSize(sz.id)}
                    aria-label={`${currentLanguage === 'id' ? 'Ukuran teks' : 'Text size'} ${sz.id}`}
                    className={`px-3 py-2 rounded-lg font-extrabold transition min-h-[40px] min-w-[42px] ${
                      sz.id === 'normal' ? 'text-xs' : sz.id === 'large' ? 'text-sm' : 'text-base'
                    } ${
                      active
                        ? 'bg-slate-900 dark:bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    {sz.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 & 4. Compact Stage (1–4) + Chapter (1–29) Select Dropdowns */}
          <MakhrajCurriculumDropdown
            selectedStageId={selectedStageId}
            selectedChapter={activeChapter}
            contentLang={contentLang}
            isRTL={isRTL}
            onSelectStage={handleSelectStage}
            onSelectChapter={handleSelectChapter}
            translateText={localizedText}
            labels={dropdownLabels}
          />
        </section>

        {/* Scrollable Learning Zone: Step 1 Filter + Active Stage / Chapter Deck */}
        <section className="space-y-3.5 min-w-0">
          {/* Step 1: 5-Group Quick Filter Strip + All Letters Toggle (48px accessible touch targets) */}
          <div className="space-y-1.5">
            <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 px-1">
              {localizedText(
                { id: 'Langkah 1 — Pilih kelompok makhraj', en: 'Step 1 — Choose a makhraj group' },
                'step1_heading'
              )}
            </p>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
              <button
                type="button"
                onClick={() => {
                  setShowAllLettersGrid((prev) => !prev);
                  setSelectedStageId('stage2');
                  setSelectedChapterNum(8);
                  setStage2Ch8Mode('lab');
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border-2 transition min-h-[48px] shrink-0 ${
                  showAllLettersGrid
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:border-emerald-400'
                }`}
              >
                <Grid size={16} className="shrink-0" />
                <span className="text-sm font-bold whitespace-nowrap">
                  {t('makhrajModAllLettersBtn' as TranslationKeys)} ({allPoints.length})
                </span>
              </button>

              {MAKHRAJ_CATEGORIES.map((cat) => {
                const active = !showAllLettersGrid && cat.id === selectedCategoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      handleSelectCategory(cat.id);
                      setSelectedStageId('stage2');
                      setSelectedChapterNum(8);
                      setStage2Ch8Mode('lab');
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border-2 text-start transition min-h-[48px] shrink-0 ${
                      active
                        ? 'bg-slate-900 dark:bg-emerald-700 text-white border-slate-900 dark:border-emerald-500 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: cat.colorHex }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-bold whitespace-nowrap">{cat.latinName}</span>
                    <span className="font-arabic text-lg leading-none opacity-95" dir="rtl" lang="ar">
                      {cat.arabicName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          {/* STAGE 1: MENGENAL HURUF (Tab 1: Huruf Hijaiyah | Tab 2: Tajwid Ch. 1–7) */}
          {selectedStageId === 'stage1' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 shadow-sm">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    stopNarration();
                    setStage1Tab('hijaiyah');
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition min-h-[38px] ${
                    stage1Tab === 'hijaiyah'
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Compass size={14} />
                  <span>{t('makhrajModTabHijaiyah' as TranslationKeys)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopNarration();
                    setStage1Tab('tajwid');
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition min-h-[38px] ${
                    stage1Tab === 'tajwid'
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <BookOpen size={14} />
                  <span>{t('makhrajModTabTajwid' as TranslationKeys)} (1–7)</span>
                </button>
              </div>

              {stage1Tab === 'hijaiyah' ? (
                <HijaiyahTabPanel
                  activeArticulationLetterId={selectedPointId}
                  onHighlightLetterId={(id) => highlightLetterById(id, false)}
                />
              ) : (
                <TajwidLessonPanel
                  chapter={activeChapter}
                  sectionCode={selectedSectionCode}
                  onSelectSection={setSelectedSectionCode}
                  onPrevChapter={prevChapter ? () => handleSelectChapter(prevChapter.number) : undefined}
                  onNextChapter={nextChapter ? () => handleSelectChapter(nextChapter.number) : undefined}
                  prevChapterLabel={prevChapter ? `${prevChapter.number}.` : undefined}
                  nextChapterLabel={nextChapter ? `${nextChapter.number}.` : undefined}
                  onHighlightLetterId={(id) => highlightLetterById(id, false)}
                  onSpeakArabicSlow={(ar) => void speakArabic(ar, 'arabic_slow')}
                  onSpeakGuideText={(txt) => void speakExplanation(txt)}
                  translateText={localizedText}
                  isRTL={isRTL}
                  labels={lessonLabels}
                />
              )}
            </div>
          )}

          {/* STAGE 2, Chapter 8: MAKHARIJUL HURUF (3D Lab | Theory 8.1–8.6 | Quiz 10) */}
          {selectedStageId === 'stage2' && selectedChapterNum === 8 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 shadow-sm">
              {/* Compact 3-mode switch for Chapter 8 */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    stopNarration();
                    setStage2Ch8Mode('lab');
                  }}
                  className={`inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-[11px] sm:text-xs font-bold transition min-h-[38px] ${
                    stage2Ch8Mode === 'lab'
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Compass size={13} className="shrink-0 hidden sm:inline" />
                  <span className="truncate">{t('makhrajModLabTab' as TranslationKeys)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopNarration();
                    setStage2Ch8Mode('theory');
                  }}
                  className={`inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-[11px] sm:text-xs font-bold transition min-h-[38px] ${
                    stage2Ch8Mode === 'theory'
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <BookOpen size={13} className="shrink-0 hidden sm:inline" />
                  <span className="truncate">8.1–8.6</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopNarration();
                    setStage2Ch8Mode('quiz');
                  }}
                  className={`inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-[11px] sm:text-xs font-bold transition min-h-[38px] ${
                    stage2Ch8Mode === 'quiz'
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <GraduationCap size={13} className="shrink-0 hidden sm:inline" />
                  <span className="truncate">{t('makhrajModTabQuiz' as TranslationKeys)}</span>
                </button>
              </div>

              {stage2Ch8Mode === 'theory' && (
                <TajwidLessonPanel
                  chapter={activeChapter}
                  sectionCode={selectedSectionCode}
                  onSelectSection={setSelectedSectionCode}
                  onPrevChapter={prevChapter ? () => handleSelectChapter(prevChapter.number) : undefined}
                  onNextChapter={nextChapter ? () => handleSelectChapter(nextChapter.number) : undefined}
                  prevChapterLabel={prevChapter ? `${prevChapter.number}.` : undefined}
                  nextChapterLabel={nextChapter ? `${nextChapter.number}.` : undefined}
                  onHighlightLetterId={(id) => highlightLetterById(id, false)}
                  onSpeakArabicSlow={(ar) => void speakArabic(ar, 'arabic_slow')}
                  onSpeakGuideText={(txt) => void speakExplanation(txt)}
                  translateText={localizedText}
                  isRTL={isRTL}
                  labels={lessonLabels}
                />
              )}

              {stage2Ch8Mode === 'lab' && (
                <div className="space-y-4">
                  {/* Step 2: Letter Picker Header + Larger 4-Col Grid */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className={`${labelSizeClass} font-bold text-emerald-700 dark:text-emerald-400 truncate`}>
                          {localizedText(
                            { id: 'Langkah 2 — Pilih huruf', en: 'Step 2 — Pick a letter' },
                            'step2_heading'
                          )}
                          {' · '}
                          {showAllLettersGrid
                            ? t('makhrajModPickLetterLabel' as TranslationKeys)
                            : `${selectedCategory.chapterCode}`}
                        </p>
                        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                          {showAllLettersGrid
                            ? `${t('makhrajModAllLettersBtn' as TranslationKeys)} (${allPoints.length})`
                            : selectedCategory.latinName}
                        </h2>
                      </div>
                      {!showAllLettersGrid && (
                        <span className="font-arabic text-3xl text-emerald-700 dark:text-emerald-300 shrink-0" dir="rtl" lang="ar">
                          {selectedCategory.arabicName}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-6 gap-2" dir="rtl">
                      {displayedPickerPoints.map((pt) => {
                        const active = pt.id === selectedPoint.id;
                        const mastered = masteredSet.has(pt.id);
                        return (
                          <button
                            key={pt.id}
                            type="button"
                            onClick={() => selectLetter(pt, autoSpeak)}
                            title={pt.latinName}
                            aria-label={`${pt.latinName} ${pt.arabic}`}
                            className={`relative min-h-[60px] px-2 py-2 rounded-xl border-2 text-center transition flex flex-col items-center justify-center focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                              active
                                ? 'bg-emerald-700 border-emerald-700 text-white shadow-sm'
                                : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-emerald-400'
                            }`}
                          >
                            {mastered && (
                              <span
                                className={`absolute top-1 left-1 w-4 h-4 rounded-full flex items-center justify-center ${
                                  active
                                    ? 'bg-white text-emerald-700'
                                    : 'bg-emerald-100 dark:bg-emerald-900/70 text-emerald-700 dark:text-emerald-300'
                                }`}
                              >
                                <Check size={10} strokeWidth={3} />
                              </span>
                            )}
                            <span className="font-arabic text-2xl sm:text-3xl leading-none" lang="ar">
                              {pt.arabic}
                            </span>
                            <span
                              dir="ltr"
                              className={`text-xs leading-tight mt-1 truncate max-w-full ${
                                active ? 'text-emerald-50 font-bold' : 'text-slate-600 dark:text-slate-300 font-semibold'
                              }`}
                            >
                              {pt.transliteration}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <hr className="border-slate-200 dark:border-slate-800" />

                  {/* Step 3: Selected Letter Details & Audio/Practice */}
                  <div className="space-y-4">
                    <p className={`${labelSizeClass} font-bold text-emerald-700 dark:text-emerald-400`}>
                      {localizedText(
                        { id: 'Langkah 3 — Pelajari & latih huruf', en: 'Step 3 — Learn & practice' },
                        'step3_heading'
                      )}
                    </p>
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                            {selectedPoint.latinName}
                          </h3>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: selectedCategory.colorHex }}
                              aria-hidden="true"
                            />
                            {selectedCategory.latinName}
                          </span>
                        </div>
                        <p className={`${bodySizeClass} font-semibold text-emerald-700 dark:text-emerald-400 leading-snug`}>
                          {localizedText(selectedPoint.subPoint, `pt_${selectedPoint.id}_sub`)}
                        </p>
                        {learningMode !== 'child' && (
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                            {selectedPoint.sifatTags.join(' · ')}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 text-center px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-emerald-400/60 min-w-[88px]">
                        <div className={`font-arabic ${arabicHeroClass} text-emerald-700 dark:text-emerald-300 leading-tight`} dir="rtl" lang="ar">
                          {selectedPoint.arabic}
                        </div>
                        <div className="font-arabic text-lg sm:text-xl text-slate-700 dark:text-slate-200 mt-1" dir="rtl" lang="ar">
                          {selectedPoint.testForm}
                        </div>
                      </div>
                    </div>

                    {selectedOrgans.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
                          {t('makhrajModOrgansLabel' as TranslationKeys)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {selectedOrgans.map((oid) => (
                            <span
                              key={oid}
                              className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-xs sm:text-sm font-bold text-emerald-900 dark:text-emerald-100"
                            >
                              {localizedText(ANATOMY_ORGAN_LABELS[oid], `org_${oid}`)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className={`space-y-3 ${bodySizeClass} text-slate-800 dark:text-slate-100 leading-relaxed`}>
                      <div>
                        <p className={`${labelSizeClass} font-bold text-slate-600 dark:text-slate-300 mb-1`}>
                          {t('makhrajModLocationLabel' as TranslationKeys)}
                        </p>
                        <p>{localizedText(selectedPoint.anatomicalLocation, `pt_${selectedPoint.id}_loc`)}</p>
                      </div>
                      <div>
                        <p className={`${labelSizeClass} font-bold text-slate-600 dark:text-slate-300 mb-1`}>
                          {t('makhrajModMechanismLabel' as TranslationKeys)}
                        </p>
                        <p>{localizedText(selectedPoint.articulationMechanism, `pt_${selectedPoint.id}_mech`)}</p>
                      </div>
                    </div>

                    <MakhrajPracticeLab
                      letterId={selectedPoint.id}
                      activeSpeechTarget={activeSpeechTarget}
                      onPlayArabicSlow={() => {
                        markLetterMastered(selectedPoint.id);
                        void speakArabic(selectedPoint.arabic, 'arabic_slow');
                      }}
                      onPlayArabicNormal={() => {
                        markLetterMastered(selectedPoint.id);
                        void speakArabic(selectedPoint.exampleArabic, 'arabic_normal');
                      }}
                      onPlayGuide={() =>
                        void speakExplanation(
                          `${selectedPoint.latinName}. ${localizedText(selectedPoint.subPoint, `pt_${selectedPoint.id}_sub`)}. ${localizedText(selectedPoint.articulationMechanism, `pt_${selectedPoint.id}_mech`)}`
                        )
                      }
                      onReplayAnimation={() => setAnimReplayKey((k) => k + 1)}
                      labels={practiceLabels}
                    />

                    {learningMode !== 'child' && (
                      <div className="grid grid-cols-1 gap-2.5 pt-0.5">
                        <div className={`p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 ${labelSizeClass} text-rose-950 dark:text-rose-100 leading-relaxed`}>
                          <span className="font-bold block mb-1">
                            {t('makhrajModCommonErrorLabel' as TranslationKeys)}
                          </span>
                          {localizedText(selectedPoint.commonMistakes, `pt_${selectedPoint.id}_err`)}
                        </div>
                        <div className={`p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 ${labelSizeClass} text-emerald-950 dark:text-emerald-100 leading-relaxed`}>
                          <span className="font-bold block mb-1">
                            {t('makhrajModCorrectionLabel' as TranslationKeys)}
                          </span>
                          {localizedText(selectedPoint.correctionTips, `pt_${selectedPoint.id}_fix`)}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
                          {t('makhrajModExampleLabel' as TranslationKeys)}
                        </p>
                        <p className={`${bodySizeClass} font-bold text-slate-900 dark:text-white`}>
                          {selectedPoint.exampleLatin}
                        </p>
                        <p className={`${labelSizeClass} text-slate-700 dark:text-slate-200`}>
                          {localizedText(selectedPoint.exampleMeaning, `pt_${selectedPoint.id}_ex`)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void speakArabic(selectedPoint.exampleArabic, 'arabic_slow')}
                        className="font-arabic text-4xl sm:text-5xl text-emerald-700 dark:text-emerald-300 hover:underline shrink-0 leading-relaxed"
                        dir="rtl"
                        lang="ar"
                      >
                        {selectedPoint.exampleArabic}
                      </button>
                    </div>

                    {confusedPartners.length > 0 && (
                      <div className="space-y-2">
                        <p className={`${labelSizeClass} font-bold text-slate-600 dark:text-slate-300`}>
                          {t('makhrajModConfusedWithLabel' as TranslationKeys)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {confusedPartners.map((partner) => (
                            <button
                              key={partner.id}
                              type="button"
                              onClick={() => selectLetter(partner, autoSpeak)}
                              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 min-h-[48px] border border-slate-300 dark:border-slate-700"
                            >
                              <span className="font-arabic text-2xl leading-none" dir="rtl" lang="ar">
                                {partner.arabic}
                              </span>
                              <span>{partner.latinName}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Previous / Next bar with extra right clearance on mobile so scroll capsule never covers Next */}
                    <div className="flex items-center justify-between gap-2 pt-3 pe-12 sm:pe-0 border-t border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={goPrevLetter}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-slate-300 dark:border-slate-700 text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[48px]"
                      >
                        <ChevronLeft size={17} className={isRTL ? 'rotate-180' : ''} />
                        <span>{t('previous' as TranslationKeys)}</span>
                      </button>
                      <span className="text-sm font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                        {currentGlobalIndex + 1} / {allPoints.length}
                      </span>
                      <button
                        type="button"
                        onClick={goNextLetter}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-emerald-600 bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-600 min-h-[48px]"
                      >
                        <span>{t('next' as TranslationKeys)}</span>
                        <ChevronRight size={17} className={isRTL ? 'rotate-180' : ''} />
                      </button>
                    </div>

                    <p className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 pt-1">
                      <ShieldCheck size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>{t('makhrajModTeacherReviewBadge' as TranslationKeys)}</span>
                    </p>
                  </div>
                </div>
              )}

              {stage2Ch8Mode === 'quiz' && (
                <div className="space-y-4">
                  <p className={`${labelSizeClass} font-bold text-emerald-700 dark:text-emerald-400`}>
                    {localizedText(
                      { id: 'Langkah 4 — Uji pemahaman', en: 'Step 4 — Check your understanding' },
                      'step4_heading'
                    )}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSwitchQuizMode('all')}
                        className={`px-3.5 py-2 rounded-xl border-2 font-bold transition min-h-[44px] ${
                          quizMode === 'all'
                            ? 'bg-slate-900 dark:bg-emerald-700 text-white border-slate-900 dark:border-emerald-500'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {t('makhrajModAllQuizBtn' as TranslationKeys)} ({MAKHRAJ_QUIZ_QUESTIONS.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchQuizMode('weak')}
                        className={`px-3.5 py-2 rounded-xl border-2 font-bold transition min-h-[44px] ${
                          quizMode === 'weak'
                            ? 'bg-amber-600 text-white border-amber-500'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {t('makhrajModRetryWeakBtn' as TranslationKeys)}
                      </button>
                    </div>

                    <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                      <span className="tabular-nums">
                        {(quizIndex % activeQuizPool.length) + 1} / {activeQuizPool.length}
                      </span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {t('makhrajModScoreLabel' as TranslationKeys)}: {quizScore.correct}/{quizScore.answered}
                      </span>
                      <button
                        type="button"
                        onClick={handleRestartQuiz}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                        aria-label={t('makhrajModRestartQuiz' as TranslationKeys)}
                      >
                        <RotateCcw size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-center space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (currentQuiz.promptType !== 'guess_from_point' || selectedOptionId !== null) {
                          const displayedQuizArabic =
                            currentQuiz.promptType === 'guess_from_point' && selectedOptionId !== null
                              ? getArticulationPointById(currentQuiz.targetLetterId).arabic
                              : currentQuiz.arabicDisplay;
                          void speakArabic(displayedQuizArabic, 'arabic_slow');
                        }
                      }}
                      className="font-arabic text-4xl text-emerald-700 dark:text-emerald-300 hover:underline leading-relaxed"
                      dir="rtl"
                      lang="ar"
                    >
                      {currentQuiz.promptType === 'guess_from_point' && selectedOptionId !== null
                        ? getArticulationPointById(currentQuiz.targetLetterId).arabic
                        : currentQuiz.arabicDisplay}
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
                          className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border-2 text-start ${labelSizeClass} font-bold transition min-h-[52px] focus-visible:ring-2 focus-visible:ring-emerald-400 ${btnStyle}`}
                        >
                          <span>
                            {localizedText(opt.label, `q_${currentQuiz.id}_opt_${opt.id}`)}
                          </span>
                          {showResult && opt.isCorrect && (
                            <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                          )}
                          {showResult && picked && !opt.isCorrect && (
                            <XCircle size={20} className="text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOptionId !== null && (() => {
                    const pickedOpt = currentQuiz.options.find((o) => o.id === selectedOptionId);
                    const wasCorrect = Boolean(pickedOpt?.isCorrect);
                    return (
                      <div
                        className={`p-4 rounded-xl border-2 space-y-3 ${
                          wasCorrect
                            ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-400 dark:border-emerald-700'
                            : 'bg-rose-50/80 dark:bg-rose-950/35 border-rose-400 dark:border-rose-700'
                        }`}
                      >
                        <p className={`${bodySizeClass} text-slate-900 dark:text-slate-100 leading-relaxed`}>
                          {localizedText(currentQuiz.explanation, `q_${currentQuiz.id}_exp`)}
                        </p>
                        <button
                          type="button"
                          onClick={handleNextQuiz}
                          className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-bold min-h-[50px]"
                        >
                          <Sparkles size={17} />
                          <span>{t('makhrajModNextQuestion' as TranslationKeys)}</span>
                        </button>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* ALL OTHER CHAPTERS (9–29): Structured Tajwid Lesson + Optional Legacy Reference Cards */}
          {!(selectedStageId === 'stage1') && !(selectedStageId === 'stage2' && selectedChapterNum === 8) && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 shadow-sm">
              <TajwidLessonPanel
                chapter={activeChapter}
                sectionCode={selectedSectionCode}
                onSelectSection={setSelectedSectionCode}
                onPrevChapter={prevChapter ? () => handleSelectChapter(prevChapter.number) : undefined}
                onNextChapter={nextChapter ? () => handleSelectChapter(nextChapter.number) : undefined}
                prevChapterLabel={prevChapter ? `${prevChapter.number}.` : undefined}
                nextChapterLabel={nextChapter ? `${nextChapter.number}.` : undefined}
                onHighlightLetterId={(id) => highlightLetterById(id, false)}
                onSpeakArabicSlow={(ar) => void speakArabic(ar, 'arabic_slow')}
                onSpeakGuideText={(txt) => void speakExplanation(txt)}
                translateText={localizedText}
                isRTL={isRTL}
                labels={lessonLabels}
              />

              {/* Interactive supplemental decks preserved for Ch. 9, 10, 11 */}
              {selectedChapterNum === 9 && (
                <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 max-h-[420px] overflow-y-auto pe-1">
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {t('makhrajModSifatIntro' as TranslationKeys)}
                  </p>
                  {SIFAT_HURUF_OVERVIEW.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-bold text-slate-900 dark:text-white">{item.latinName}</h3>
                        <span className="font-arabic text-base text-emerald-700 dark:text-emerald-300 shrink-0" dir="rtl" lang="ar">
                          {item.arabicName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{item.description[contentLang]}</p>
                      <button
                        type="button"
                        onClick={() => void speakArabic(item.lettersArabic, 'arabic_slow')}
                        className="font-arabic text-lg text-slate-900 dark:text-slate-100 hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline text-start"
                        dir="rtl"
                        lang="ar"
                      >
                        {item.lettersArabic}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {selectedChapterNum === 10 && (
                <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 max-h-[420px] overflow-y-auto pe-1">
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {t('makhrajModConfusedIntro' as TranslationKeys)}
                  </p>
                  {CONFUSED_LETTER_GROUPS.map((grp) => (
                    <div
                      key={grp.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">{grp.latinPair}</span>
                        <button
                          type="button"
                          onClick={() => void speakArabic(grp.arabicPair, 'arabic_slow')}
                          className="font-arabic text-lg text-emerald-700 dark:text-emerald-300 hover:underline"
                          dir="rtl"
                          lang="ar"
                        >
                          {grp.arabicPair}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => void speakArabic(grp.contrastExampleArabic, 'arabic_slow')}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-arabic text-base sm:text-lg text-emerald-700 dark:text-emerald-300 hover:border-emerald-400"
                        dir="rtl"
                        lang="ar"
                      >
                        <Volume2 size={13} className="shrink-0" />
                        <span>{grp.contrastExampleArabic}</span>
                      </button>
                      <p className="text-xs text-slate-700 dark:text-slate-200">{localizedText(grp.coreDifference, `cf_${grp.id}_diff`)}</p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {grp.letterIds.map((lid) => {
                          const pt = getArticulationPointById(lid);
                          return (
                            <button
                              key={lid}
                              type="button"
                              onClick={() => highlightLetterById(lid, autoSpeak)}
                              className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-base font-arabic text-slate-800 dark:text-slate-100 hover:border-emerald-400"
                              dir="rtl"
                              lang="ar"
                            >
                              {pt.arabic}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedChapterNum === 11 && (
                <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 max-h-[420px] overflow-y-auto pe-1">
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {t('makhrajModHarakatIntro' as TranslationKeys)}
                  </p>
                  {HARAKAT_GUIDE_ITEMS.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-arabic text-2xl text-emerald-700 dark:text-emerald-300 leading-none" dir="rtl" lang="ar">
                            {item.arabicSymbol}
                          </span>
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">{item.name[contentLang]}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => void speakArabic(item.exampleArabic, 'arabic_slow')}
                          className="font-arabic text-lg text-emerald-700 dark:text-emerald-300 hover:underline"
                          dir="rtl"
                          lang="ar"
                        >
                          {item.exampleArabic}
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200">{item.howToArticulate[contentLang]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Compact Disclaimer Banner */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-[11px] sm:text-xs text-amber-900 dark:text-amber-100 leading-relaxed">
            <AlertCircle size={15} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p>{t('makhrajModDisclaimer' as TranslationKeys)}</p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Makhraj3D;
