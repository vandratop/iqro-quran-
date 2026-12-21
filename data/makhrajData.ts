// Structured Makharijul Huruf, Sifat Huruf, Harakat, and Confused Letters dataset
// Adapted as educational curriculum data aligned with IQRO QURAN Tajwid lessons.
// Note: External reference URLs are intentionally excluded from app data & UI.

export type MakhrajCategoryId =
  | 'al-jauf'
  | 'al-halq'
  | 'al-lisan'
  | 'asy-syafatan'
  | 'al-khaisyum';

export type MakhrajSectionId = 'intro' | MakhrajCategoryId;

export type MakhrajHighlightId =
  | 'jauf_cavity'
  | 'halq_deep'
  | 'halq_mid'
  | 'halq_upper'
  | 'lisan_root_qaf'
  | 'lisan_root_kaf'
  | 'lisan_mid'
  | 'lisan_edge_dad'
  | 'lisan_lam'
  | 'lisan_nun'
  | 'lisan_ra'
  | 'lisan_tip_alveolar'
  | 'lisan_tip_sibilant'
  | 'lisan_tip_dental'
  | 'syafatan_fa'
  | 'syafatan_bm_w'
  | 'khaisyum_nasal';

export type ArticulatorMotionType =
  | 'open_cavity'
  | 'throat_deep'
  | 'throat_mid'
  | 'throat_upper'
  | 'tongue_root_qaf'
  | 'tongue_root_kaf'
  | 'tongue_mid'
  | 'tongue_edge'
  | 'tongue_tip_gum'
  | 'tongue_tip_alveolar'
  | 'tongue_tip_sibilant'
  | 'tongue_tip_dental'
  | 'lip_tooth'
  | 'lips_close'
  | 'lips_round'
  | 'nasal_flow';

export type ReferenceAngleId = 'left' | 'right' | 'front' | 'back' | 'top';

export interface LocalizedText {
  en: string;
  id: string;
}

export interface MakhrajCategory {
  id: MakhrajCategoryId;
  chapterCode: string;
  arabicName: string;
  latinName: string;
  colorHex: string;
  accentClass: string;
  borderClass: string;
  subPointCount: number;
  summary: LocalizedText;
  anatomicalZone: LocalizedText;
  lettersPreview: string;
  defaultLetterId: string;
  spokenSample: string;
  viewPreset: ReferenceAngleId;
  exampleArabic: string;
  exampleLatin: string;
}

export type AnatomyOrganId =
  | 'deep_throat'
  | 'mid_throat'
  | 'upper_throat'
  | 'vocal_folds'
  | 'epiglottis'
  | 'tongue_root'
  | 'tongue_mid'
  | 'tongue_edge'
  | 'tongue_tip'
  | 'hard_palate'
  | 'soft_palate'
  | 'upper_gums'
  | 'upper_incisors'
  | 'lower_incisors'
  | 'upper_molars'
  | 'upper_lip'
  | 'lower_lip'
  | 'nasal_cavity';

export const ANATOMY_ORGAN_LABELS: Record<AnatomyOrganId, LocalizedText> = {
  deep_throat: { en: 'Deep Throat', id: 'Pangkal Tenggorokan' },
  mid_throat: { en: 'Middle Throat', id: 'Tengah Tenggorokan' },
  upper_throat: { en: 'Upper Throat', id: 'Ujung Tenggorokan' },
  vocal_folds: { en: 'Vocal Folds', id: 'Pita Suara' },
  epiglottis: { en: 'Epiglottis', id: 'Katup Epiglotis' },
  tongue_root: { en: 'Tongue Root', id: 'Pangkal Lidah' },
  tongue_mid: { en: 'Middle Tongue', id: 'Tengah Lidah' },
  tongue_edge: { en: 'Tongue Side Edge', id: 'Tepi Lidah' },
  tongue_tip: { en: 'Tongue Tip', id: 'Ujung Lidah' },
  hard_palate: { en: 'Hard Palate', id: 'Langit-Langit Keras' },
  soft_palate: { en: 'Soft Palate (Velum)', id: 'Langit-Langit Lunak' },
  upper_gums: { en: 'Upper Gum Ridge', id: 'Gusi Atas' },
  upper_incisors: { en: 'Upper Front Teeth', id: 'Gigi Seri Atas' },
  lower_incisors: { en: 'Lower Front Teeth', id: 'Gigi Seri Bawah' },
  upper_molars: { en: 'Upper Molars', id: 'Gigi Geraham Atas' },
  upper_lip: { en: 'Upper Lip', id: 'Bibir Atas' },
  lower_lip: { en: 'Lower Lip', id: 'Bibir Bawah' },
  nasal_cavity: { en: 'Nasal Cavity', id: 'Rongga Hidung' },
};

export const HIGHLIGHT_ORGANS_MAP: Record<MakhrajHighlightId, AnatomyOrganId[]> = {
  jauf_cavity: ['deep_throat', 'mid_throat', 'hard_palate', 'tongue_mid'],
  halq_deep: ['deep_throat', 'vocal_folds'],
  halq_mid: ['mid_throat', 'epiglottis'],
  halq_upper: ['upper_throat', 'soft_palate', 'tongue_root'],
  lisan_root_qaf: ['tongue_root', 'soft_palate'],
  lisan_root_kaf: ['tongue_root', 'hard_palate', 'soft_palate'],
  lisan_mid: ['tongue_mid', 'hard_palate'],
  lisan_edge_dad: ['tongue_edge', 'upper_molars'],
  lisan_lam: ['tongue_tip', 'upper_gums'],
  lisan_nun: ['tongue_tip', 'upper_gums', 'nasal_cavity'],
  lisan_ra: ['tongue_tip', 'upper_gums'],
  lisan_tip_alveolar: ['tongue_tip', 'upper_incisors', 'upper_gums'],
  lisan_tip_sibilant: ['tongue_tip', 'lower_incisors'],
  lisan_tip_dental: ['tongue_tip', 'upper_incisors'],
  syafatan_fa: ['upper_incisors', 'lower_lip'],
  syafatan_bm_w: ['upper_lip', 'lower_lip'],
  khaisyum_nasal: ['nasal_cavity', 'soft_palate'],
};

export interface ArticulationPoint {
  id: string;
  arabic: string;
  testForm: string;
  vowelForms: string;
  latinName: string;
  transliteration: string;
  category: MakhrajCategoryId;
  subPointArabic: string;
  subPoint: LocalizedText;
  anatomicalLocation: LocalizedText;
  articulationMechanism: LocalizedText;
  movementType: ArticulatorMotionType;
  modelHighlightId: MakhrajHighlightId;
  organIds?: AnatomyOrganId[];
  sifatTags: string[];
  commonMistakes: LocalizedText;
  correctionTips: LocalizedText;
  confusedWith: string[];
  exampleArabic: string;
  exampleLatin: string;
  exampleMeaning: LocalizedText;
  spokenArabicSlow: string;
  defaultAngle: ReferenceAngleId;
  verificationStatus: 'curriculum_reviewed' | 'teacher_verification_recommended';
}

export interface ConfusedLetterGroup {
  id: string;
  arabicPair: string;
  latinPair: string;
  letterIds: string[];
  coreDifference: LocalizedText;
  commonError: LocalizedText;
  howToFix: LocalizedText;
  contrastExampleArabic: string;
  contrastExampleLatin: string;
}

export interface SifatHurufItem {
  id: string;
  arabicName: string;
  latinName: string;
  pairWith?: string;
  group: 'paired' | 'unpaired';
  description: LocalizedText;
  lettersArabic: string;
}

export interface HarakatGuideItem {
  id: string;
  arabicSymbol: string;
  arabicName: string;
  name: LocalizedText;
  howToArticulate: LocalizedText;
  commonError: LocalizedText;
  exampleArabic: string;
  exampleLatin: string;
}

export interface ReferenceAngleAsset {
  id: ReferenceAngleId;
  label: LocalizedText;
  src: string;
  caption: LocalizedText;
  aspectClass: string;
}

export interface HighlightCoordinates {
  /** Normalized 0-100 coordinates on left sagittal cutaway image */
  left: { x: number; y: number };
  /** Normalized 0-100 coordinates on front eyeless cutaway image */
  front: { x: number; y: number };
  /** Normalized 0-100 coordinates on top view image */
  top: { x: number; y: number };
  /** Normalized 0-100 coordinates on back view image */
  back: { x: number; y: number };
  /** 3D position inside local head assembly coordinates */
  pos3d: [number, number, number];
  /** Color hex for the anatomical highlight */
  color: number;
  hex: string;
  /** Short localized anatomical label */
  label: LocalizedText;
}

export const ANATOMICAL_REFERENCE_ASSETS: ReferenceAngleAsset[] = [
  {
    id: 'left',
    label: { en: 'Left Sagittal', id: 'Samping Kiri (Sagital)' },
    src: '/assets/aistudio/ubah-bagian-tempurung-kepala-bagian-tulang-leher-b__1__a03a3b2e.webp',
    caption: {
      en: 'Primary sagittal cross-section showing nasal cavity, palate, tongue, teeth, lips, pharynx, and trachea without visible eyes.',
      id: 'Penampang sagital utama yang menampilkan rongga hidung, langit-langit, lidah, gigi, bibir, faring, dan trakea tanpa mata terlihat.',
    },
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'right',
    label: { en: 'Right Sagittal', id: 'Samping Kanan (Sagital)' },
    src: '/assets/aistudio/tampilkan-visual-wajah-sebelah-menghadap-ke-kanan_5e22dfa1.webp',
    caption: {
      en: 'Right-facing sagittal profile for viewing the same airway and articulator alignment from the opposite direction.',
      id: 'Profil sagital menghadap kanan untuk meninjau keselarasan saluran napas dan artikulator dari arah berlawanan.',
    },
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'front',
    label: { en: 'Front Cutaway', id: 'Tampak Depan' },
    src: '/assets/aistudio/bagian-mata-dan-hidung-dihapus-jangan-nampak-terli_835c2f7c.webp',
    caption: {
      en: 'Eyeless translucent frontal view illustrating upper/lower teeth symmetry, open jaw, and anterior tongue blade.',
      id: 'Tampilan depan transparan tanpa mata yang memperlihatkan simetri gigi atas/bawah, rahang terbuka, dan bagian depan lidah.',
    },
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'back',
    label: { en: 'Back View', id: 'Tampak Belakang' },
    src: '/assets/aistudio/tampilkan-visual-wajah-tampak-belakang-menghadap-k_972cb8da.webp',
    caption: {
      en: 'Posterior reference showing cervical spine alignment and supporting neck musculature for upright tartil posture.',
      id: 'Referensi tampak belakang yang menampilkan kelurusan tulang leher dan otot penyangga untuk postur tilawah tartil.',
    },
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'top',
    label: { en: 'Top View', id: 'Tampak Atas' },
    src: '/assets/aistudio/model-kepala-penampang-dari-arah-atas-mode-pengamb__1__db45a5fe.webp',
    caption: {
      en: 'Superior cranial overview emphasizing bilateral symmetry of the oral and nasal resonance chambers.',
      id: 'Tinjauan dari arah atas yang menekankan simetri kiri-kanan rongga resonansi mulut dan hidung.',
    },
    aspectClass: 'aspect-[4/5]',
  },
];

export const MAKHRAJ_INTRO_CONTENT = {
  chapterCode: '8.1',
  title: {
    en: 'Definition of Makhraj, Total Count & How to Test It',
    id: 'Pengertian Makhraj, Jumlahnya & Cara Mengujinya',
  },
  definition: {
    en: 'Makhraj (مَخْرَج) means the exact place where the sound of an Arabic letter emerges or terminates when spoken. Mastering makhraj preserves the distinct identity and meaning of every Qur’anic word.',
    id: 'Makhraj (مَخْرَج) adalah tempat keluar atau berhentinya suara suatu huruf Hijaiyah ketika dilafalkan. Ketepatan makhraj menjaga identitas bunyi dan keaslian makna setiap kata Al-Qur’an.',
  },
  countSummary: {
    en: 'Scholars group makhraj into 5 major regions (Al-Jauf, Al-Halq, Al-Lisan, Asy-Syafatan, and Al-Khaisyum), which branch into 17 specific articulation points covering every Arabic letter.',
    id: 'Para ulama tajwid mengelompokkan makhraj menjadi 5 wilayah utama (Al-Jauf, Al-Halq, Al-Lisan, Asy-Syafatan, dan Al-Khaisyum) yang bercabang menjadi 17 titik artikulasi khusus.',
  },
  testMethod: {
    en: 'How to test any letter’s makhraj: place a Sukun (ْ) or Tasydid (ّ) on the letter, add a Hamzah with a vowel (أَ / إِ / أُ) before it, and pronounce it aloud. Wherever the sound stops or cuts off—that is its exact makhraj.',
    id: 'Cara menguji makhraj suatu huruf: beri tanda Sukun (ْ) atau Tasydid (ّ) pada huruf tersebut, tambahkan Hamzah berharakat (أَ / إِ / أُ) di depannya, lalu ucapkan. Di titik mana suara itu berhenti atau tertahan, di situlah makhraj huruf tersebut.',
  },
  testSteps: [
    {
      arabic: 'أَقْ',
      latin: 'Aq',
      label: { en: 'Sukun test (back tongue)', id: 'Uji sukun (pangkal lidah)' },
    },
    {
      arabic: 'أَبْ',
      latin: 'Ab',
      label: { en: 'Sukun test (both lips)', id: 'Uji sukun (dua bibir)' },
    },
    {
      arabic: 'أَحْ',
      latin: 'Ah',
      label: { en: 'Sukun test (middle throat)', id: 'Uji sukun (tengah tenggorokan)' },
    },
    {
      arabic: 'أَنّ',
      latin: 'Ann',
      label: { en: 'Tasydid test (nasal resonance)', id: 'Uji tasydid (rongga hidung)' },
    },
  ],
};

/**
 * Coordinates calibrated to the attached eyeless medical-grade WebP images.
 * `left` image faces LEFT (nose/lips on left side around x=22%, throat x=45-55%, back skull x=75%).
 */
export const HIGHLIGHT_COORDINATES: Record<MakhrajHighlightId, HighlightCoordinates> = {
  jauf_cavity: {
    left: { x: 40, y: 56 },
    front: { x: 50, y: 63 },
    top: { x: 50, y: 38 },
    back: { x: 50, y: 62 },
    pos3d: [0.05, 1.48, 0.08],
    color: 0xf59e0b,
    hex: '#f59e0b',
    label: { en: 'Oral & Throat Cavity', id: 'Rongga Mulut & Tenggorokan' },
  },
  halq_deep: {
    left: { x: 52, y: 80 },
    front: { x: 50, y: 86 },
    top: { x: 50, y: 52 },
    back: { x: 50, y: 82 },
    pos3d: [-0.36, 0.68, 0.08],
    color: 0x059669,
    hex: '#059669',
    label: { en: 'Deep Throat (Aqshal Halq)', id: 'Pangkal Tenggorokan' },
  },
  halq_mid: {
    left: { x: 51, y: 72 },
    front: { x: 50, y: 79 },
    top: { x: 50, y: 48 },
    back: { x: 50, y: 75 },
    pos3d: [-0.3, 1.02, 0.08],
    color: 0x10b981,
    hex: '#10b981',
    label: { en: 'Middle Throat (Wasathul Halq)', id: 'Tengah Tenggorokan' },
  },
  halq_upper: {
    left: { x: 49, y: 63 },
    front: { x: 50, y: 73 },
    top: { x: 50, y: 44 },
    back: { x: 50, y: 68 },
    pos3d: [-0.22, 1.32, 0.08],
    color: 0x34d399,
    hex: '#34d399',
    label: { en: 'Upper Throat (Adnal Halq)', id: 'Ujung Tenggorokan' },
  },
  lisan_root_qaf: {
    left: { x: 45, y: 58 },
    front: { x: 50, y: 61 },
    top: { x: 50, y: 42 },
    back: { x: 50, y: 60 },
    pos3d: [-0.04, 1.46, 0.12],
    color: 0xea580c,
    hex: '#ea580c',
    label: { en: 'Deep Tongue Root + Soft Palate', id: 'Pangkal Lidah + Langit-Langit Lunak' },
  },
  lisan_root_kaf: {
    left: { x: 42, y: 56 },
    front: { x: 50, y: 60 },
    top: { x: 50, y: 39 },
    back: { x: 50, y: 58 },
    pos3d: [0.1, 1.5, 0.12],
    color: 0xf97316,
    hex: '#f97316',
    label: { en: 'Back Tongue + Hard/Soft Palate', id: 'Pangkal Lidah Sedikit ke Depan' },
  },
  lisan_mid: {
    left: { x: 37, y: 56 },
    front: { x: 50, y: 62 },
    top: { x: 50, y: 35 },
    back: { x: 50, y: 56 },
    pos3d: [0.32, 1.48, 0.13],
    color: 0xfb923c,
    hex: '#fb923c',
    label: { en: 'Middle Tongue + Palate', id: 'Tengah Lidah + Langit-Langit' },
  },
  lisan_edge_dad: {
    left: { x: 36, y: 61 },
    front: { x: 41, y: 63 },
    top: { x: 36, y: 36 },
    back: { x: 42, y: 60 },
    pos3d: [0.38, 1.38, 0.24],
    color: 0xd97706,
    hex: '#d97706',
    label: { en: 'Side Edge of Tongue + Upper Molars', id: 'Tepi Lidah + Geraham Atas' },
  },
  lisan_lam: {
    left: { x: 31, y: 56 },
    front: { x: 50, y: 59 },
    top: { x: 50, y: 29 },
    back: { x: 50, y: 55 },
    pos3d: [0.58, 1.46, 0.15],
    color: 0xf59e0b,
    hex: '#f59e0b',
    label: { en: 'Front Tongue Edge + Upper Gums', id: 'Tepi Depan Lidah + Gusi Atas' },
  },
  lisan_nun: {
    left: { x: 30, y: 55 },
    front: { x: 50, y: 58 },
    top: { x: 50, y: 27 },
    back: { x: 50, y: 53 },
    pos3d: [0.64, 1.49, 0.14],
    color: 0x0ea5e9,
    hex: '#0ea5e9',
    label: { en: 'Tongue Tip + Upper Gum Ridge', id: 'Ujung Lidah + Gusi Atas (Nun)' },
  },
  lisan_ra: {
    left: { x: 32, y: 54 },
    front: { x: 50, y: 57 },
    top: { x: 50, y: 28 },
    back: { x: 50, y: 52 },
    pos3d: [0.6, 1.52, 0.13],
    color: 0xfbbf24,
    hex: '#fbbf24',
    label: { en: 'Curved Tongue Tip + Gum Ridge', id: 'Punggung Ujung Lidah + Gusi Atas' },
  },
  lisan_tip_alveolar: {
    left: { x: 27, y: 57 },
    front: { x: 50, y: 58 },
    top: { x: 50, y: 25 },
    back: { x: 50, y: 56 },
    pos3d: [0.74, 1.48, 0.14],
    color: 0xf43f5e,
    hex: '#f43f5e',
    label: { en: 'Tongue Tip + Base of Upper Incisors', id: 'Ujung Lidah + Pangkal Gigi Seri Atas' },
  },
  lisan_tip_sibilant: {
    left: { x: 26, y: 63 },
    front: { x: 50, y: 66 },
    top: { x: 50, y: 23 },
    back: { x: 50, y: 62 },
    pos3d: [0.8, 1.29, 0.14],
    color: 0xe11d48,
    hex: '#e11d48',
    label: { en: 'Tongue Tip + Inner Lower Incisors', id: 'Ujung Lidah + Gigi Seri Bawah' },
  },
  lisan_tip_dental: {
    left: { x: 24, y: 59 },
    front: { x: 50, y: 61 },
    top: { x: 50, y: 22 },
    back: { x: 50, y: 58 },
    pos3d: [0.86, 1.4, 0.14],
    color: 0xfb7185,
    hex: '#fb7185',
    label: { en: 'Tongue Tip + Edge of Upper Incisors', id: 'Ujung Lidah + Ujung Gigi Seri Atas' },
  },
  syafatan_fa: {
    left: { x: 22, y: 62 },
    front: { x: 50, y: 68 },
    top: { x: 50, y: 20 },
    back: { x: 50, y: 65 },
    pos3d: [0.95, 1.32, 0.18],
    color: 0xdb2777,
    hex: '#db2777',
    label: { en: 'Upper Incisors + Inner Lower Lip', id: 'Gigi Seri Atas + Perut Bibir Bawah' },
  },
  syafatan_bm_w: {
    left: { x: 21, y: 58 },
    front: { x: 50, y: 64 },
    top: { x: 50, y: 18 },
    back: { x: 50, y: 61 },
    pos3d: [1.03, 1.38, 0.18],
    color: 0xec4899,
    hex: '#ec4899',
    label: { en: 'Upper & Lower Lips', id: 'Pertemuan Dua Bibir' },
  },
  khaisyum_nasal: {
    left: { x: 32, y: 45 },
    front: { x: 50, y: 46 },
    top: { x: 50, y: 26 },
    back: { x: 50, y: 45 },
    pos3d: [0.46, 1.92, 0.14],
    color: 0x38bdf8,
    hex: '#38bdf8',
    label: { en: 'Nasal Cavity (Ghunnah Passage)', id: 'Rongga Hidung (Pangkal Ghunnah)' },
  },
};

export const MAKHRAJ_CATEGORIES: MakhrajCategory[] = [
  {
    id: 'al-jauf',
    chapterCode: '8.2',
    arabicName: 'الجَوْفُ',
    latinName: 'Al-Jauf',
    colorHex: '#f59e0b',
    accentClass: 'text-amber-700 dark:text-amber-300',
    borderClass: 'border-amber-300 dark:border-amber-700/70',
    subPointCount: 1,
    summary: {
      en: 'Empty space spanning the throat and oral cavities where elongated Mad vowels (A, U, I) resonate freely.',
      id: 'Rongga kosong yang membentang dari tenggorokan hingga rongga mulut tempat keluarnya huruf Mad (panjang A, U, I).',
    },
    anatomicalZone: {
      en: 'Oral & Pharyngeal Airway Cavity',
      id: 'Rongga Mulut & Tenggorokan',
    },
    lettersPreview: 'ا  و  ي',
    defaultLetterId: 'mad_alif',
    spokenSample: 'آ  أُو  إِي',
    viewPreset: 'left',
    exampleArabic: 'نُوحِيهَا',
    exampleLatin: 'Nuu-hii-haa',
  },
  {
    id: 'al-halq',
    chapterCode: '8.3',
    arabicName: 'الحَلْقُ',
    latinName: 'Al-Halq',
    colorHex: '#10b981',
    accentClass: 'text-emerald-700 dark:text-emerald-300',
    borderClass: 'border-emerald-300 dark:border-emerald-700/70',
    subPointCount: 3,
    summary: {
      en: 'The throat region divided into three precise heights: deep throat (ء هـ), middle throat (ع ح), and upper throat (غ خ).',
      id: 'Wilayah tenggorokan yang terbagi menjadi tiga tingkat: pangkal (ء هـ), tengah (ع ح), dan ujung atas (غ خ).',
    },
    anatomicalZone: {
      en: 'Deep, Middle & Upper Pharynx',
      id: 'Tenggorokan Bawah, Tengah & Atas',
    },
    lettersPreview: 'ء هـ  ·  ع ح  ·  غ خ',
    defaultLetterId: 'ha_small',
    spokenSample: 'أَ هَ عَ حَ غَ خَ',
    viewPreset: 'left',
    exampleArabic: 'الْحَمْدُ لِلَّهِ',
    exampleLatin: 'Al-hamdu lillaah',
  },
  {
    id: 'al-lisan',
    chapterCode: '8.4',
    arabicName: 'اللِّسَانُ',
    latinName: 'Al-Lisan',
    colorHex: '#f97316',
    accentClass: 'text-orange-700 dark:text-orange-300',
    borderClass: 'border-orange-300 dark:border-orange-700/70',
    subPointCount: 10,
    summary: {
      en: 'The richest articulation region with 10 distinct sub-points covering 18 letters from tongue root to tip.',
      id: 'Wilayah artikulasi paling kaya dengan 10 titik khusus yang mencakup 18 huruf dari pangkal hingga ujung lidah.',
    },
    anatomicalZone: {
      en: 'Tongue Root, Middle, Side & Tip',
      id: 'Pangkal, Tengah, Tepi & Ujung Lidah',
    },
    lettersPreview: 'ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث',
    defaultLetterId: 'qaf',
    spokenSample: 'قَ كَ جَ شَ ضَ لَ نَ رَ طَ',
    viewPreset: 'left',
    exampleArabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
    exampleLatin: 'Qul huwallaahu ahad',
  },
  {
    id: 'asy-syafatan',
    chapterCode: '8.5',
    arabicName: 'الشَّفَتَانِ',
    latinName: 'Asy-Syafatan',
    colorHex: '#ec4899',
    accentClass: 'text-pink-700 dark:text-pink-300',
    borderClass: 'border-pink-300 dark:border-pink-700/70',
    subPointCount: 2,
    summary: {
      en: 'The two lips forming four letters: Fa (upper teeth on lower lip) and Ba, Mim, Waw (bilabial closure or rounding).',
      id: 'Dua bibir tempat keluarnya 4 huruf: Fa (gigi seri atas dan bibir bawah) serta Ba, Mim, dan Waw.',
    },
    anatomicalZone: {
      en: 'Upper/Lower Lips & Upper Incisors',
      id: 'Bibir Atas, Bibir Bawah & Gigi Seri Atas',
    },
    lettersPreview: 'ف  ·  ب م و',
    defaultLetterId: 'fa',
    spokenSample: 'فَ بَ مَ وَ',
    viewPreset: 'front',
    exampleArabic: 'فَبِأَيِّ آلَاءِ',
    exampleLatin: 'Fa bi-ayyi aalaa-i',
  },
  {
    id: 'al-khaisyum',
    chapterCode: '8.6',
    arabicName: 'الخَيْشُومُ',
    latinName: 'Al-Khaisyum',
    colorHex: '#0284c7',
    accentClass: 'text-sky-700 dark:text-sky-300',
    borderClass: 'border-sky-300 dark:border-sky-700/70',
    subPointCount: 1,
    summary: {
      en: 'The upper nasal passage producing Ghunnah (nasal resonance) accompanying Nun and Mim, especially during tasydid, idgham, iqlab, and ikhfa.',
      id: 'Rongga pangkal hidung tempat keluarnya dengung (Ghunnah) yang menyertai Nun dan Mim, terutama saat tasydid, idgham, iqlab, dan ikhfa.',
    },
    anatomicalZone: {
      en: 'Nasal Resonance Chamber',
      id: 'Rongga Hidung (Ghunnah)',
    },
    lettersPreview: 'نّ  مّ  (غُنَّة)',
    defaultLetterId: 'ghunnah',
    spokenSample: 'إِنَّ  عَمَّ',
    viewPreset: 'left',
    exampleArabic: 'إِنَّا أَعْطَيْنَاكَ',
    exampleLatin: 'Innaa a’thainaaka',
  },
];

export const ARTICULATION_POINTS: ArticulationPoint[] = [
  // ===== 8.2 AL-JAUF =====
  {
    id: 'mad_alif',
    arabic: 'ا / و / ي',
    testForm: 'بَا · بُو · بِي',
    vowelForms: 'آ   أُو   إِي',
    latinName: 'Huruf Mad (Alif, Waw, Ya)',
    transliteration: 'ā / ū / ī',
    category: 'al-jauf',
    subPointArabic: 'الجَوْفُ (حُرُوفُ المَدِّ)',
    subPoint: {
      en: 'Open Throat & Oral Cavity (All 3 Mad Letters)',
      id: 'Rongga Tenggorokan & Mulut (3 Huruf Mad)',
    },
    anatomicalLocation: {
      en: 'Continuous air column extending from the lower pharynx through the open mouth cavity.',
      id: 'Kolom udara yang membentang dari tenggorokan dalam hingga rongga mulut terbuka.',
    },
    articulationMechanism: {
      en: 'Alif after Fathah opens the jaw vertically; Waw after Dhammah rounds both lips forward; Ya after Kasrah lowers the jaw slightly and raises mid-tongue gently—without blocking airflow.',
      id: 'Alif setelah Fathah membuka rahang ke bawah; Waw setelah Dhammah memonyongkan kedua bibir; Ya setelah Kasrah menurunkan rahang sedikit dan mengangkat tengah lidah tanpa menyumbat udara.',
    },
    movementType: 'open_cavity',
    modelHighlightId: 'jauf_cavity',
    sifatTags: ['Jahr', 'Rakhawah', 'Infitah', 'Mad'],
    commonMistakes: {
      en: 'Ending Mad sounds with a nasal twang (Al-Khaisyum) or adding a sudden Hamzah stop.',
      id: 'Mengalirkan bunyi panjang ke hidung (sengau) atau menutupnya secara mendadak seperti Hamzah.',
    },
    correctionTips: {
      en: 'Pinch the nose briefly while sustaining "aa/uu/ii" to verify sound exits cleanly through the mouth, not the nose.',
      id: 'Tutup hidung sejenak saat memanjangkan bunyi "aa/uu/ii" untuk memastikan suara keluar bersih lewat mulut, bukan sengau.',
    },
    confusedWith: ['ghunnah', 'hamzah'],
    exampleArabic: 'نُوحِيهَا',
    exampleLatin: 'Nuu-hii-haa',
    exampleMeaning: {
      en: 'Combines all three Mad letters in one Qur’anic word.',
      id: 'Menggabungkan ketiga huruf Mad dalam satu kata Al-Qur’an.',
    },
    spokenArabicSlow: 'نُوحِيهَا',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },

  // ===== 8.3 AL-HALQ =====
  {
    id: 'hamzah',
    arabic: 'ء',
    testForm: 'أَءْ',
    vowelForms: 'أَ   إِ   أُ',
    latinName: 'Hamzah',
    transliteration: '’ / a',
    category: 'al-halq',
    subPointArabic: 'أَقْصَى الحَلْقِ',
    subPoint: {
      en: 'Deepest Throat (Aqshal Halq)',
      id: 'Pangkal Tenggorokan (Aqshal Halq)',
    },
    anatomicalLocation: {
      en: 'Base of the throat directly at the vocal cords, furthest from the mouth and closest to the chest.',
      id: 'Dasar tenggorokan tepat di pita suara, paling jauh dari mulut dan paling dekat dengan dada.',
    },
    articulationMechanism: {
      en: 'On sukun, the vocal cords close completely and cleanly; on vowel release, they open sharply without breathy friction or coughing tension.',
      id: 'Saat sukun pita suara menutup rapat dengan bersih; saat berharakat pita suara terbuka tegas tanpa desis atau bunyi seperti batuk.',
    },
    movementType: 'throat_deep',
    modelHighlightId: 'halq_deep',
    sifatTags: ['Jahr', 'Syiddah', 'Istifal', 'Infitah'],
    commonMistakes: {
      en: 'Pronouncing Hamzah softly like ‘Ain, bouncing it like Qalqalah, or straining it harshly.',
      id: 'Mengucapkan Hamzah mirip ‘Ain, memantulkannya seperti Qalqalah, atau menekannya terlalu keras.',
    },
    correctionTips: {
      en: 'Keep the jaw relaxed and make the release crisp and immediate without echo.',
      id: 'Jaga rahang tetap rileks dan lepaskan bunyi secara tegas tanpa pantulan suara.',
    },
    confusedWith: ['ain'],
    exampleArabic: 'أَقْرَأْ',
    exampleLatin: 'Iqra’',
    exampleMeaning: { en: 'Read!', id: 'Bacalah!' },
    spokenArabicSlow: 'أَ إِ أُ أَءْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'ha_big',
    arabic: 'ه',
    testForm: 'أَهْ',
    vowelForms: 'هَ   هِ   هُ',
    latinName: 'Ha (Besar / Haa)',
    transliteration: 'h',
    category: 'al-halq',
    subPointArabic: 'أَقْصَى الحَلْقِ',
    subPoint: {
      en: 'Deepest Throat (Aqshal Halq)',
      id: 'Pangkal Tenggorokan (Aqshal Halq)',
    },
    anatomicalLocation: {
      en: 'Lower throat at the vocal folds, just above the upper chest cavity.',
      id: 'Tenggorokan bawah di dekat pita suara, tepat di atas rongga dada bagian atas.',
    },
    articulationMechanism: {
      en: 'Vocal cords narrow slightly while warm, voiced breath flows steadily outward without throat scraping.',
      id: 'Pita suara sedikit menyempit sementara napas hangat mengalir lancar dari dada tanpa gesekan tajam.',
    },
    movementType: 'throat_deep',
    modelHighlightId: 'halq_deep',
    sifatTags: ['Hams', 'Rakhawah', 'Istifal', 'Infitah'],
    commonMistakes: {
      en: 'Dropping Ha at the end of a word (when sukun) or swapping it with the sharp middle-throat Haa (ح).',
      id: 'Menghilangkan bunyi Ha saat sukun di akhir kata atau menukarnya dengan Ha kecil (ح).',
    },
    correctionTips: {
      en: 'Let a calm chest exhale pass gently like warming cold hands, keeping the throat wide and relaxed.',
      id: 'Alirkan hembusan lembut dari dada dengan tenggorokan lapang dan rileks.',
    },
    confusedWith: ['ha_small', 'kha'],
    exampleArabic: 'اهْدِنَا',
    exampleLatin: 'Ihdinaa',
    exampleMeaning: { en: 'Guide us', id: 'Tunjukilah kami' },
    spokenArabicSlow: 'هَ هِ هُ أَهْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'ain',
    arabic: 'ع',
    testForm: 'أَعْ',
    vowelForms: 'عَ   عِ   عُ',
    latinName: '‘Ain',
    transliteration: '‘',
    category: 'al-halq',
    subPointArabic: 'وَسَطُ الحَلْقِ',
    subPoint: {
      en: 'Middle Throat (Wasathul Halq)',
      id: 'Tengah Tenggorokan (Wasathul Halq)',
    },
    anatomicalLocation: {
      en: 'Mid-pharynx region where the epiglottis tilts gently backward toward the back throat wall.',
      id: 'Tengah faring tempat katup pangkal lidah (epiglotis) mendekati dinding belakang tenggorokan.',
    },
    articulationMechanism: {
      en: 'The middle throat constricts smoothly with Tawassuth (moderate flow) to create a resonant, slightly velvety sound.',
      id: 'Tengah tenggorokan menyempit lembut dengan sifat Tawassuth sehingga menghasilkan gema bersih yang tidak terputus mendadak.',
    },
    movementType: 'throat_mid',
    modelHighlightId: 'halq_mid',
    sifatTags: ['Jahr', 'Tawassuth', 'Istifal', 'Infitah'],
    commonMistakes: {
      en: 'Pronouncing ‘Ain flat like Hamzah (أ) or overly tight/nasalized through the nose.',
      id: 'Melafalkan ‘Ain datar seperti Hamzah (أ) atau menekannya terlalu sempit hingga sengau.',
    },
    correctionTips: {
      en: 'Feel gentle engagement midway down the neck while keeping the nose clear and lips relaxed.',
      id: 'Rasakan tarikan halus di tengah tenggorokan sambil menjaga hidung tidak sengau.',
    },
    confusedWith: ['hamzah', 'ghain'],
    exampleArabic: 'نَعْبُدُ',
    exampleLatin: 'Na‘budu',
    exampleMeaning: { en: 'We worship', id: 'Kami menyembah' },
    spokenArabicSlow: 'عَ عِ عُ أَعْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'ha_small',
    arabic: 'ح',
    testForm: 'أَحْ',
    vowelForms: 'حَ   حِ   حُ',
    latinName: 'Ha (Kecil / Haa)',
    transliteration: 'ḥ',
    category: 'al-halq',
    subPointArabic: 'وَسَطُ الحَلْقِ',
    subPoint: {
      en: 'Middle Throat (Wasathul Halq)',
      id: 'Tengah Tenggorokan (Wasathul Halq)',
    },
    anatomicalLocation: {
      en: 'Same middle-throat level as ‘Ain, near the epiglottis and mid-pharynx.',
      id: 'Sejajar dengan ‘Ain di tengah tenggorokan dekat area epiglotis.',
    },
    articulationMechanism: {
      en: 'Clear, unvoiced breath flows briskly through a narrowed middle throat—crisp and pure without throat rasping.',
      id: 'Napas tak bersuara mengalir bersih melewati tengah tenggorokan yang menyempit tanpa bunyi serak/kasar.',
    },
    movementType: 'throat_mid',
    modelHighlightId: 'halq_mid',
    sifatTags: ['Hams', 'Rakhawah', 'Istifal', 'Infitah'],
    commonMistakes: {
      en: 'Confusing with chesty Ha (هـ) or scraping the upper throat like Kha (خ).',
      id: 'Tertukar dengan Ha besar (هـ) dari pangkal tenggorokan atau mengeruk tenggorokan atas seperti Kha (خ).',
    },
    correctionTips: {
      en: 'Whisper cleanly like fogging eyeglasses from the middle throat, ensuring zero uvula rattle.',
      id: 'Hembuskan napas bersih seperti mengembun kaca dari tengah tenggorokan tanpa getaran anak lidah.',
    },
    confusedWith: ['ha_big', 'kha'],
    exampleArabic: 'الرَّحْمَنِ',
    exampleLatin: 'Ar-rahmaan',
    exampleMeaning: { en: 'The Most Merciful', id: 'Yang Maha Pengasih' },
    spokenArabicSlow: 'حَ حِ حُ أَحْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'ghain',
    arabic: 'غ',
    testForm: 'أَغْ',
    vowelForms: 'غَ   غِ   غُ',
    latinName: 'Ghain',
    transliteration: 'gh',
    category: 'al-halq',
    subPointArabic: 'أَدْنَى الحَلْقِ',
    subPoint: {
      en: 'Upper Throat (Adnal Halq)',
      id: 'Ujung Atas Tenggorokan (Adnal Halq)',
    },
    anatomicalLocation: {
      en: 'Topmost part of the throat closest to the mouth, where the base of the tongue nears the soft palate.',
      id: 'Bagian atas tenggorokan yang paling dekat ke mulut, dekat pangkal lidah dan langit-langit lunak.',
    },
    articulationMechanism: {
      en: 'Heavy (Tafkhim), voiced friction similar to gentle gargling while keeping sound continuous.',
      id: 'Gesekan bersuara tebal (Tafkhim) yang mengalir lembut di bagian atas tenggorokan.',
    },
    movementType: 'throat_upper',
    modelHighlightId: 'halq_upper',
    sifatTags: ['Jahr', 'Rakhawah', 'Isti’la', 'Infitah'],
    commonMistakes: {
      en: 'Turning Ghain into a hard "G" stop, bouncing it with Qalqalah, or merging it with Kha (خ).',
      id: 'Mengucapkan Ghain seperti huruf "G" keras, memantulkannya, atau tertukar dengan Kha (خ).',
    },
    correctionTips: {
      en: 'Raise the back of the tongue lightly for thickness and let the voiced sound flow without stopping.',
      id: 'Angkat pangkal lidah agar tebal dan biarkan suara mengalir halus tanpa terputus.',
    },
    confusedWith: ['kha', 'ain', 'qaf'],
    exampleArabic: 'غَيْرِ الْمَغْضُوبِ',
    exampleLatin: 'Ghairil maghdhuubi',
    exampleMeaning: { en: 'Not of those who earned anger', id: 'Bukan jalan mereka yang dimurkai' },
    spokenArabicSlow: 'غَ غِ غُ أَغْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'kha',
    arabic: 'خ',
    testForm: 'أَخْ',
    vowelForms: 'خَ   خِ   خُ',
    latinName: 'Kha',
    transliteration: 'kh',
    category: 'al-halq',
    subPointArabic: 'أَدْنَى الحَلْقِ',
    subPoint: {
      en: 'Upper Throat (Adnal Halq)',
      id: 'Ujung Atas Tenggorokan (Adnal Halq)',
    },
    anatomicalLocation: {
      en: 'Top of the throat nearest the oral cavity, adjacent to the soft palate and uvula.',
      id: 'Bagian teratas tenggorokan paling dekat dengan rongga mulut dan langit-langit lunak.',
    },
    articulationMechanism: {
      en: 'Unvoiced breath brushes firmly against the raised back tongue/soft palate to produce a thick, dry friction.',
      id: 'Napas tak bersuara menggesek langit-langit lunak dengan pangkal lidah terangkat sehingga terdengar tebal dan tegas.',
    },
    movementType: 'throat_upper',
    modelHighlightId: 'halq_upper',
    sifatTags: ['Hams', 'Rakhawah', 'Isti’la', 'Infitah'],
    commonMistakes: {
      en: 'Softening Kha into Ha (ح), making it overly thin, or exaggerating loud harsh scraping.',
      id: 'Melemahkan Kha menjadi Ha kecil (ح), mengucapkannya tipis, atau menggesek tenggorokan terlalu kasar.',
    },
    correctionTips: {
      en: 'Keep breath flowing smoothly and lift the tongue root gently—stronger than Ha, never strained.',
      id: 'Jaga aliran napas tetap halus sambil sedikit mengangkat pangkal lidah agar tebal namun tidak kasar.',
    },
    confusedWith: ['ha_small', 'ha_big', 'ghain'],
    exampleArabic: 'خَالِدِينَ',
    exampleLatin: 'Khaalidiina',
    exampleMeaning: { en: 'Abiding eternally', id: 'Kekal di dalamnya' },
    spokenArabicSlow: 'خَ خِ خُ أَخْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },

  // ===== 8.4 AL-LISAN (10 Sub-points, 18 Letters) =====
  {
    id: 'qaf',
    arabic: 'ق',
    testForm: 'أَقْ',
    vowelForms: 'قَ   قِ   قُ',
    latinName: 'Qaf',
    transliteration: 'q',
    category: 'al-lisan',
    subPointArabic: 'أَقْصَى اللِّسَانِ مَعَ الحَنَكِ اللَّحْمِيِّ',
    subPoint: {
      en: 'Deepest Tongue Root + Soft Palate',
      id: 'Pangkal Lidah Terdalam + Langit-Langit Lunak',
    },
    anatomicalLocation: {
      en: 'Backmost root of the tongue meeting the fleshy soft palate (velum) above the upper throat.',
      id: 'Pangkal lidah paling belakang bertemu langit-langit lunak dekat anak lidah.',
    },
    articulationMechanism: {
      en: 'Firmly closes and releases with heavy resonance (Isti’la). When sukun, it produces a clear, thick Qalqalah bounce.',
      id: 'Menutup dan melepaskan dengan tebal (Isti’la). Saat sukun menghasilkan pantulan Qalqalah yang jelas.',
    },
    movementType: 'tongue_root_qaf',
    modelHighlightId: 'lisan_root_qaf',
    sifatTags: ['Jahr', 'Syiddah', 'Isti’la', 'Infitah', 'Qalqalah'],
    commonMistakes: {
      en: 'Pronouncing Qaf forward like Kaf (ك) or letting excessive puff of air escape.',
      id: 'Mengucapkan Qaf terlalu ke depan mirip Kaf (ك) atau mengeluarkan hembusan napas berlebihan.',
    },
    correctionTips: {
      en: 'Pull the contact point further back onto the soft palate and bounce sharply when sukun without adding a vowel.',
      id: 'Geser titik sentuh lebih ke belakang pada langit-langit lunak dan pantulkan tegas saat sukun.',
    },
    confusedWith: ['kaf', 'ghain'],
    exampleArabic: 'قُلْ أَعُوذُ',
    exampleLatin: 'Qul a‘uudzu',
    exampleMeaning: { en: 'Say: I seek refuge', id: 'Katakanlah: Aku berlindung' },
    spokenArabicSlow: 'قَ قِ قُ أَقْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'kaf',
    arabic: 'ك',
    testForm: 'أَكْ',
    vowelForms: 'كَ   كِ   كُ',
    latinName: 'Kaf',
    transliteration: 'k',
    category: 'al-lisan',
    subPointArabic: 'أَقْصَى اللِّسَانِ (أَمَامَ القَافِ)',
    subPoint: {
      en: 'Back Tongue + Hard/Soft Palate Junction',
      id: 'Pangkal Lidah Sedikit di Depan Qaf',
    },
    anatomicalLocation: {
      en: 'Slightly forward of Qaf, where the back tongue meets the junction between soft and hard palate.',
      id: 'Sedikit di depan makhraj Qaf, pertemuan pangkal lidah dengan perbatasan langit-langit lunak dan keras.',
    },
    articulationMechanism: {
      en: 'Stops cleanly (Syiddah) then releases a light puff of breath (Hams), keeping the sound thin (Istifal).',
      id: 'Tertahan sebentar (Syiddah) lalu dilepas dengan sedikit hembusan udara (Hams) secara tipis (Istifal).',
    },
    movementType: 'tongue_root_kaf',
    modelHighlightId: 'lisan_root_kaf',
    sifatTags: ['Hams', 'Syiddah', 'Istifal', 'Infitah'],
    commonMistakes: {
      en: 'Swapping Kaf with heavy Qaf (ق) or over-exhaling Hams until it sounds like "K-ha".',
      id: 'Menukar Kaf dengan Qaf (ق) yang tebal atau menghembuskan Hams terlalu keras hingga mirip "K-ha".',
    },
    correctionTips: {
      en: 'Keep the tongue tip low and release only a gentle crisp air puff right after closure.',
      id: 'Biarkan ujung lidah rendah dan lepaskan hembusan udara tipis secukupnya setelah penutupan.',
    },
    confusedWith: ['qaf'],
    exampleArabic: 'إِيَّاكَ نَعْبُدُ',
    exampleLatin: 'Iyyaaka na‘budu',
    exampleMeaning: { en: 'You alone we worship', id: 'Hanya kepada-Mu kami menyembah' },
    spokenArabicSlow: 'كَ كِ كُ أَكْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'jim',
    arabic: 'ج',
    testForm: 'أَجْ',
    vowelForms: 'جَ   جِ   جُ',
    latinName: 'Jim',
    transliteration: 'j',
    category: 'al-lisan',
    subPointArabic: 'وَسَطُ اللِّسَانِ',
    subPoint: {
      en: 'Middle Tongue + Middle Hard Palate',
      id: 'Tengah Lidah + Langit-Langit Tengah',
    },
    anatomicalLocation: {
      en: 'Center body of the tongue lifted firmly against the central dome of the hard palate.',
      id: 'Bagian tengah lidah terangkat mantap menyentuh tengah langit-langit keras.',
    },
    articulationMechanism: {
      en: 'Creates full voiced closure (Jahr & Syiddah) with clean Qalqalah release when sukun—no hissing air escape.',
      id: 'Menghasilkan penutupan bersuara yang padat (Jahr & Syiddah) dan memantul bersih (Qalqalah) saat sukun.',
    },
    movementType: 'tongue_mid',
    modelHighlightId: 'lisan_mid',
    sifatTags: ['Jahr', 'Syiddah', 'Istifal', 'Infitah', 'Qalqalah'],
    commonMistakes: {
      en: 'Leaking breath so Jim sounds like English "ch", or letting it turn into soft "zh/dz".',
      id: 'Membocorkan udara sehingga terdengar seperti "ch" atau melemahkannya menjadi "j" mendesis.',
    },
    correctionTips: {
      en: 'Press the middle of the tongue completely upward before releasing decisively with voice.',
      id: 'Tempelkan tengah lidah sepenuhnya ke langit-langit sebelum dilepas mantap dengan suara.',
    },
    confusedWith: ['syin', 'zai'],
    exampleArabic: 'يَجْعَلُ',
    exampleLatin: 'Yaj‘alu',
    exampleMeaning: { en: 'He makes / places', id: 'Dia menjadikan' },
    spokenArabicSlow: 'جَ جِ جُ أَجْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'syin',
    arabic: 'ش',
    testForm: 'أَشْ',
    vowelForms: 'شَ   شِ   شُ',
    latinName: 'Syin',
    transliteration: 'sy / sh',
    category: 'al-lisan',
    subPointArabic: 'وَسَطُ اللِّسَانِ',
    subPoint: {
      en: 'Middle Tongue + Hard Palate (Air Spread)',
      id: 'Tengah Lidah + Langit-Langit (Tafasysyi)',
    },
    anatomicalLocation: {
      en: 'Middle tongue approaches the middle hard palate leaving a narrow air channel.',
      id: 'Tengah lidah mendekati langit-langit tengah tanpa menutup rapat.',
    },
    articulationMechanism: {
      en: 'Unvoiced breath spreads widely across the mouth cavity (Tafasysyi) before exiting past the teeth.',
      id: 'Napas tak bersuara menyebar merata di rongga mulut (Tafasysyi) sebelum keluar melewati celah gigi.',
    },
    movementType: 'tongue_mid',
    modelHighlightId: 'lisan_mid',
    sifatTags: ['Hams', 'Rakhawah', 'Istifal', 'Infitah', 'Tafasysyi'],
    commonMistakes: {
      en: 'Rounding the lips too tightly or narrowing airflow until it sounds like Sin (س).',
      id: 'Memonyongkan bibir berlebihan atau menyempitkan udara hingga menyerupai Sin (س).',
    },
    correctionTips: {
      en: 'Keep lips neutral and let the diffused airflow fill the mouth evenly.',
      id: 'Jaga bibir tetap netral dan biarkan sebaran udara memenuhi rongga mulut secara merata.',
    },
    confusedWith: ['sin', 'shad', 'jim'],
    exampleArabic: 'الشَّمْسِ',
    exampleLatin: 'Asy-syamsi',
    exampleMeaning: { en: 'The sun', id: 'Matahari' },
    spokenArabicSlow: 'شَ شِ شُ أَشْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'ya',
    arabic: 'ي',
    testForm: 'أَيْ',
    vowelForms: 'يَ   يِ   يُ',
    latinName: 'Ya (Non-Mad)',
    transliteration: 'y',
    category: 'al-lisan',
    subPointArabic: 'وَسَطُ اللِّسَانِ',
    subPoint: {
      en: 'Middle Tongue Raised Near Palate',
      id: 'Tengah Lidah Mendekati Langit-Langit',
    },
    anatomicalLocation: {
      en: 'Middle tongue lifts smoothly toward the hard palate without fully sealing it.',
      id: 'Tengah lidah terangkat halus mendekati langit-langit keras tanpa menutup penuh.',
    },
    articulationMechanism: {
      en: 'Voiced, flowing glide (Lin when sukun after Fathah). Keep the tongue sides relaxed.',
      id: 'Suara mengalir lembut (bersifat Lin saat sukun setelah Fathah) dengan sisi lidah rileks.',
    },
    movementType: 'tongue_mid',
    modelHighlightId: 'lisan_mid',
    sifatTags: ['Jahr', 'Rakhawah', 'Istifal', 'Infitah', 'Lin'],
    commonMistakes: {
      en: 'Over-tightening into Jim (ج) or nasalizing Ya through the nose.',
      id: 'Menekan terlalu keras hingga menyerupai Jim (ج) atau memasukkannya ke rongga hidung.',
    },
    correctionTips: {
      en: 'Maintain a small gap between mid-tongue and palate so voicing glides smoothly.',
      id: 'Sisakan celah tipis antara tengah lidah dan langit-langit agar suara mengalir mulus.',
    },
    confusedWith: ['jim', 'mad_alif'],
    exampleArabic: 'بَيْتٍ',
    exampleLatin: 'Baitin',
    exampleMeaning: { en: 'A house', id: 'Sebuah rumah' },
    spokenArabicSlow: 'يَ يِ يُ أَيْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'dhad',
    arabic: 'ض',
    testForm: 'أَضْ',
    vowelForms: 'ضَ   ضِ   ضُ',
    latinName: 'Dhad',
    transliteration: 'ḍ',
    category: 'al-lisan',
    subPointArabic: 'حَافَةُ اللِّسَانِ مَعَ الأَضْرَاسِ العُلْيَا',
    subPoint: {
      en: 'Side Edge(s) of Tongue + Inner Upper Molars',
      id: 'Tepi Sisi Lidah + Geraham Atas Bagian Dalam',
    },
    anatomicalLocation: {
      en: 'Left, right, or both lateral edges of the tongue pressing against the inner surface of the upper molars.',
      id: 'Tepi kiri, kanan, atau kedua sisi lidah menekan bagian dalam gigi geraham atas.',
    },
    articulationMechanism: {
      en: 'Heavy (Isti’la & Ithbaq) voiced sound with Istithalah—pressure elongates slightly forward along the tongue side without bouncing like Qalqalah.',
      id: 'Suara tebal dan penuh (Isti’la & Ithbaq) disertai Istithalah—tekanan memanjang halus dari belakang ke depan tanpa memantul.',
    },
    movementType: 'tongue_edge',
    modelHighlightId: 'lisan_edge_dad',
    sifatTags: ['Jahr', 'Rakhawah', 'Isti’la', 'Ithbaq', 'Istithalah'],
    commonMistakes: {
      en: 'Confusing Dhad with Dal (د), Zha (ظ), or bouncing it with Qalqalah when sukun.',
      id: 'Menukar Dhad dengan Dal (د), Zha (ظ), atau memantulkannya seperti Qalqalah saat sukun.',
    },
    correctionTips: {
      en: 'Do NOT poke the tongue tip outside the teeth; anchor the lateral edge firmly to the upper molars and sustain the heavy pressure.',
      id: 'Jangan keluarkan ujung lidah ke luar gigi; tempelkan tepi samping lidah ke geraham atas dan tahan tekanan penuh.',
    },
    confusedWith: ['dal', 'zha', 'tha'],
    exampleArabic: 'وَلَا الضَّالِّينَ',
    exampleLatin: 'Wa ladh-dhaalliin',
    exampleMeaning: { en: 'Nor of those who go astray', id: 'Dan bukan pula mereka yang sesat' },
    spokenArabicSlow: 'ضَ ضِ ضُ أَضْ',
    defaultAngle: 'front',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'lam',
    arabic: 'ل',
    testForm: 'أَلْ',
    vowelForms: 'لَ   لِ   لُ',
    latinName: 'Lam',
    transliteration: 'l',
    category: 'al-lisan',
    subPointArabic: 'أَدْنَى حَافَتَيِ اللِّسَانِ',
    subPoint: {
      en: 'Front Tongue Edges + Upper Gum Ridge',
      id: 'Tepi Depan Lidah + Gusi Gigi Seri Atas',
    },
    anatomicalLocation: {
      en: 'Rounded front edge of the tongue curving along the upper gums from canine to front incisors.',
      id: 'Tepi depan lidah melengkung menempel gusi atas dari area taring hingga gigi seri.',
    },
    articulationMechanism: {
      en: 'Inhiraf deflects sound cleanly around the sides of the tongue tip while maintaining gentle Tawassuth flow.',
      id: 'Suara berbelok halus melalui sisi kanan-kiri ujung lidah (Inhiraf) dengan aliran sedang (Tawassuth).',
    },
    movementType: 'tongue_tip_gum',
    modelHighlightId: 'lisan_lam',
    sifatTags: ['Jahr', 'Tawassuth', 'Istifal', 'Infitah', 'Inhiraf'],
    commonMistakes: {
      en: 'Thickening normal Lam unintentionally or merging Lam sukun into Nun.',
      id: 'Menebalkan Lam tipis secara tidak sengaja atau meleburkan Lam sukun ke huruf Nun.',
    },
    correctionTips: {
      en: 'Keep the back of the tongue down (except in heavy Lafzhul Jalalah اللّٰه) and release cleanly.',
      id: 'Turunkan pangkal lidah (kecuali pada lafaz Allah yang tebal) dan lepaskan secara jernih.',
    },
    confusedWith: ['nun', 'ra'],
    exampleArabic: 'الْحَمْدُ',
    exampleLatin: 'Al-hamdu',
    exampleMeaning: { en: 'All praise', id: 'Segala puji' },
    spokenArabicSlow: 'لَ لِ لُ أَلْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'nun',
    arabic: 'ن',
    testForm: 'أَنْ',
    vowelForms: 'نَ   نِ   نُ',
    latinName: 'Nun',
    transliteration: 'n',
    category: 'al-lisan',
    subPointArabic: 'طَرَفُ اللِّسَانِ + الخَيْشُومُ',
    subPoint: {
      en: 'Tongue Tip + Upper Gum Ridge (with Nasal Component)',
      id: 'Ujung Lidah + Gusi Atas (Disertai Ghunnah)',
    },
    anatomicalLocation: {
      en: 'Tip of the tongue touches the upper gum ridge slightly below Lam, paired with nasal cavity resonance (Al-Khaisyum).',
      id: 'Ujung lidah menyentuh gusi atas sedikit di bawah makhraj Lam, berpasangan dengan resonansi hidung (Al-Khaisyum).',
    },
    articulationMechanism: {
      en: 'Tongue contact forms the oral half while sound continues resonating through the nasal passage.',
      id: 'Sentuhan lidah membentuk komponen lisan sementara getaran suara terus keluar lewat rongga hidung.',
    },
    movementType: 'tongue_tip_gum',
    modelHighlightId: 'lisan_nun',
    sifatTags: ['Jahr', 'Tawassuth', 'Istifal', 'Infitah', 'Ghunnah'],
    commonMistakes: {
      en: 'Bouncing Nun sukun with Qalqalah or cutting off nasal resonance too quickly.',
      id: 'Memantulkan Nun sukun seperti Qalqalah atau memutus dengung hidung terlalu cepat.',
    },
    correctionTips: {
      en: 'Keep the tongue tip steadily anchored for a beat on sukun—no extra vowel bounce.',
      id: 'Tahan ujung lidah sejenak dengan mantap saat sukun agar tidak memantul.',
    },
    confusedWith: ['mim', 'lam'],
    exampleArabic: 'مِنْ خَوْفٍ',
    exampleLatin: 'Min khaufin',
    exampleMeaning: { en: 'From fear', id: 'Dari rasa takut' },
    spokenArabicSlow: 'نَ نِ نُ أَنْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'ra',
    arabic: 'ر',
    testForm: 'أَرْ',
    vowelForms: 'رَ   رِ   رُ',
    latinName: 'Ra',
    transliteration: 'r',
    category: 'al-lisan',
    subPointArabic: 'طَرَفُ اللِّسَانِ مَعَ ظَهْرِهِ',
    subPoint: {
      en: 'Upper Tip of Tongue + Upper Gum Ridge',
      id: 'Punggung Ujung Lidah + Gusi Atas',
    },
    anatomicalLocation: {
      en: 'Just behind and slightly inward from Nun on the upper alveolar ridge.',
      id: 'Sedikit lebih ke dalam dari makhraj Nun pada gusi atas bagian depan.',
    },
    articulationMechanism: {
      en: 'A single subtle vibration (controlled Takrir) without heavy machine-gun rolling.',
      id: 'Satu getaran halus yang terkendali (Takrir terjaga), bukan getaran beruntun yang berlebihan.',
    },
    movementType: 'tongue_tip_gum',
    modelHighlightId: 'lisan_ra',
    sifatTags: ['Jahr', 'Tawassuth', 'Inhiraf', 'Takrir'],
    commonMistakes: {
      en: 'Over-trilling Ra repeatedly or pronouncing it flat like English retroflex "r".',
      id: 'Menggetarkan Ra berkali-kali secara berlebihan atau mengucapkannya datar seperti "r" bahasa Inggris.',
    },
    correctionTips: {
      en: 'Allow a small air passage right at the center tip so the sound flows smoothly with just one gentle tap.',
      id: 'Sisakan celah kecil di tengah ujung lidah agar bunyi mengalir dengan satu ketukan halus.',
    },
    confusedWith: ['lam', 'ghain'],
    exampleArabic: 'رَبِّ الْعَالَمِينَ',
    exampleLatin: 'Rabbil ‘aalamiin',
    exampleMeaning: { en: 'Lord of the worlds', id: 'Tuhan semesta alam' },
    spokenArabicSlow: 'رَ رِ رُ أَرْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'tha',
    arabic: 'ط',
    testForm: 'أَطْ',
    vowelForms: 'طَ   طِ   طُ',
    latinName: 'Tha (Tebal)',
    transliteration: 'ṭ',
    category: 'al-lisan',
    subPointArabic: 'طَرَفُ اللِّسَانِ وَأُصُولُ الثَّنَايَا العُلْيَا',
    subPoint: {
      en: 'Tongue Tip + Base of Upper Front Incisors',
      id: 'Ujung Lidah + Pangkal Gigi Seri Atas',
    },
    anatomicalLocation: {
      en: 'Tongue tip pressed firmly at the root of the upper central incisors while the back tongue arches upward.',
      id: 'Ujung lidah menekan kuat pangkal gigi seri atas bagian dalam sambil pangkal lidah terangkat tinggi.',
    },
    articulationMechanism: {
      en: 'Strongest Arabic consonant: full Isti’la, Ithbaq, Jahr, Syiddah, and bold Qalqalah when sukun.',
      id: 'Huruf paling kuat: Isti’la, Ithbaq, Jahr, Syiddah penuh, serta pantulan Qalqalah yang tebal saat sukun.',
    },
    movementType: 'tongue_tip_alveolar',
    modelHighlightId: 'lisan_tip_alveolar',
    sifatTags: ['Jahr', 'Syiddah', 'Isti’la', 'Ithbaq', 'Qalqalah'],
    commonMistakes: {
      en: 'Thinning Tha into Ta (ت) or releasing a breathy Hams puff.',
      id: 'Menipiskan Tha sehingga terdengar seperti Ta (ت) atau mengeluarkan hembusan napas.',
    },
    correctionTips: {
      en: 'Keep the throat open and elevate the tongue body toward the palate so the tone stays deep and heavy.',
      id: 'Angkat bagian belakang lidah mendekati langit-langit agar suara tetap bulat dan tebal.',
    },
    confusedWith: ['ta', 'dal', 'dhad'],
    exampleArabic: 'الصِّرَاطَ',
    exampleLatin: 'Ash-shiraatha',
    exampleMeaning: { en: 'The straight path', id: 'Jalan yang lurus' },
    spokenArabicSlow: 'طَ طِ طُ أَطْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'dal',
    arabic: 'د',
    testForm: 'أَدْ',
    vowelForms: 'دَ   دِ   دُ',
    latinName: 'Dal',
    transliteration: 'd',
    category: 'al-lisan',
    subPointArabic: 'طَرَفُ اللِّسَانِ وَأُصُولُ الثَّنَايَا العُلْيَا',
    subPoint: {
      en: 'Tongue Tip + Base of Upper Front Incisors',
      id: 'Ujung Lidah + Pangkal Gigi Seri Atas',
    },
    anatomicalLocation: {
      en: 'Same alveolar root point as Tha (ط) and Ta (ت), with the back tongue relaxed and low.',
      id: 'Satu titik dengan Tha (ط) dan Ta (ت), tetapi pangkal lidah rileks dan rendah.',
    },
    articulationMechanism: {
      en: 'Firm voiced closure (Jahr & Syiddah) with crisp, light Qalqalah bounce when sukun.',
      id: 'Penutupan bersuara yang tegas (Jahr & Syiddah) dengan pantulan Qalqalah ringan saat sukun.',
    },
    movementType: 'tongue_tip_alveolar',
    modelHighlightId: 'lisan_tip_alveolar',
    sifatTags: ['Jahr', 'Syiddah', 'Istifal', 'Infitah', 'Qalqalah'],
    commonMistakes: {
      en: 'Thickening Dal into Tha (ط), confusing it with Dhad (ض), or leaking breath like Ta (ت).',
      id: 'Menebalkan Dal menjadi Tha (ط), menukarnya dengan Dhad (ض), atau menghembuskan napas seperti Ta (ت).',
    },
    correctionTips: {
      en: 'Keep the tongue body flat and smile slightly to preserve a clean, thin voiced tone.',
      id: 'Jaga badan lidah tetap datar agar suara tetap tipis dan bersih.',
    },
    confusedWith: ['dhad', 'tha', 'ta'],
    exampleArabic: 'أَحَدٌ',
    exampleLatin: 'Ahad',
    exampleMeaning: { en: 'One / Unique', id: 'Maha Esa' },
    spokenArabicSlow: 'دَ دِ دُ أَدْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'ta',
    arabic: 'ت',
    testForm: 'أَتْ',
    vowelForms: 'تَ   تِ   تُ',
    latinName: 'Ta',
    transliteration: 't',
    category: 'al-lisan',
    subPointArabic: 'طَرَفُ اللِّسَانِ وَأُصُولُ الثَّنَايَا العُلْيَا',
    subPoint: {
      en: 'Tongue Tip + Base of Upper Front Incisors',
      id: 'Ujung Lidah + Pangkal Gigi Seri Atas',
    },
    anatomicalLocation: {
      en: 'Same upper incisor root point as Tha and Dal, but unvoiced and thin.',
      id: 'Sama dengan Tha dan Dal di pangkal gigi seri atas, tetapi tipis dan berhembus ringan.',
    },
    articulationMechanism: {
      en: 'Closure stops air (Syiddah) then releases a subtle, light Hams puff (not exaggerated "ts").',
      id: 'Penutupan menghentikan napas (Syiddah) lalu dilepas dengan hembusan Hams halus (bukan bunyi "ts" berlebihan).',
    },
    movementType: 'tongue_tip_alveolar',
    modelHighlightId: 'lisan_tip_alveolar',
    sifatTags: ['Hams', 'Syiddah', 'Istifal', 'Infitah'],
    commonMistakes: {
      en: 'Turning Ta into thick Tha (ط) or adding a loud hissing "s/ts" tail.',
      id: 'Menebalkan Ta menjadi Tha (ط) atau menambahkan desis "s/ts" yang terlalu keras.',
    },
    correctionTips: {
      en: 'Drop the tongue tip sharply downward right after contact so the puff stays brief and neat.',
      id: 'Lepaskan ujung lidah turun secara cepat agar hembusan Hams terdengar singkat dan rapi.',
    },
    confusedWith: ['tha', 'dal', 'tsa'],
    exampleArabic: 'تَبَّتْ',
    exampleLatin: 'Tabbat',
    exampleMeaning: { en: 'May they perish', id: 'Binasalah' },
    spokenArabicSlow: 'تَ تِ تُ أَتْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'shad',
    arabic: 'ص',
    testForm: 'أَصْ',
    vowelForms: 'صَ   صِ   صُ',
    latinName: 'Shad',
    transliteration: 'ṣ',
    category: 'al-lisan',
    subPointArabic: 'طَرَفُ اللِّسَانِ وَأَسْفَلُ الصَّفْحَةِ الدَّاخِلِيَّةِ',
    subPoint: {
      en: 'Tongue Tip + Inner Lower Front Incisors (Thick Whistle)',
      id: 'Ujung Lidah + Gigi Seri Bawah (Desis Tebal)',
    },
    anatomicalLocation: {
      en: 'Tongue tip poised just above/behind the lower incisors while the back tongue arches high.',
      id: 'Ujung lidah berada dekat gigi seri bawah sementara pangkal lidah terangkat tebal.',
    },
    articulationMechanism: {
      en: 'Unvoiced air whistles sharply (Shafir) through a thick, enclosed oral cavity (Isti’la & Ithbaq).',
      id: 'Udara tak bersuara mendesis tajam (Shafir) di dalam rongga mulut yang tebal dan melingkup (Isti’la & Ithbaq).',
    },
    movementType: 'tongue_tip_sibilant',
    modelHighlightId: 'lisan_tip_sibilant',
    sifatTags: ['Hams', 'Rakhawah', 'Isti’la', 'Ithbaq', 'Shafir'],
    commonMistakes: {
      en: 'Flattening Shad into thin Sin (س) or rounding lips unnecessarily during Fathah.',
      id: 'Menipiskan Shad menjadi Sin (س) atau memonyongkan bibir saat Fathah.',
    },
    correctionTips: {
      en: 'Do NOT rely on lip rounding for thickness—raise the back of the tongue instead while keeping lips natural.',
      id: 'Jangan mengandalkan monyong bibir untuk menebalkan; angkat pangkal lidah dengan bibir tetap wajar.',
    },
    confusedWith: ['sin', 'tsa', 'syin'],
    exampleArabic: 'الصَّمَدُ',
    exampleLatin: 'Ash-shamad',
    exampleMeaning: { en: 'The Eternal Refuge', id: 'Tempat bergantung segala sesuatu' },
    spokenArabicSlow: 'صَ صِ صُ أَصْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'zai',
    arabic: 'ز',
    testForm: 'أَزْ',
    vowelForms: 'زَ   زِ   زُ',
    latinName: 'Zai',
    transliteration: 'z',
    category: 'al-lisan',
    subPointArabic: 'طَرَفُ اللِّسَانِ وَأَسْفَلُ الصَّفْحَةِ الدَّاخِلِيَّةِ',
    subPoint: {
      en: 'Tongue Tip + Inner Lower Front Incisors (Voiced Buzz)',
      id: 'Ujung Lidah + Gigi Seri Bawah (Desis Bersuara)',
    },
    anatomicalLocation: {
      en: 'Same lower-incisor tip position as Shad and Sin, with voiced vocal cord vibration.',
      id: 'Satu makhraj dengan Shad dan Sin di dekat gigi seri bawah, disertai getaran pita suara.',
    },
    articulationMechanism: {
      en: 'Produces a sharp, thin, voiced bee-like whistle (Jahr + Shafir).',
      id: 'Menghasilkan desis tajam bersuara tipis menyerupai dengung lebah (Jahr + Shafir).',
    },
    movementType: 'tongue_tip_sibilant',
    modelHighlightId: 'lisan_tip_sibilant',
    sifatTags: ['Jahr', 'Rakhawah', 'Istifal', 'Infitah', 'Shafir'],
    commonMistakes: {
      en: 'Confusing Zai with interdental Dzal (ذ) or heavy Zha (ظ).',
      id: 'Menukar Zai dengan Dzal (ذ) yang di ujung gigi atas atau Zha (ظ) yang tebal.',
    },
    correctionTips: {
      en: 'Keep the tongue tip safely behind the lower teeth—never protrude between upper and lower teeth.',
      id: 'Tahan ujung lidah di belakang gigi seri bawah—jangan keluarkan ke antara gigi.',
    },
    confusedWith: ['dzal', 'zha', 'sin'],
    exampleArabic: 'زُلْزِلَتِ',
    exampleLatin: 'Zulzilatil',
    exampleMeaning: { en: 'Is shaken with its earthquake', id: 'Diguncangkan dengan guncangan dahsyat' },
    spokenArabicSlow: 'زَ زِ زُ أَزْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'sin',
    arabic: 'س',
    testForm: 'أَسْ',
    vowelForms: 'سَ   سِ   سُ',
    latinName: 'Sin',
    transliteration: 's',
    category: 'al-lisan',
    subPointArabic: 'طَرَفُ اللِّسَانِ وَأَسْفَلُ الصَّفْحَةِ الدَّاخِلِيَّةِ',
    subPoint: {
      en: 'Tongue Tip + Inner Lower Front Incisors (Thin Whistle)',
      id: 'Ujung Lidah + Gigi Seri Bawah (Desis Tipis)',
    },
    anatomicalLocation: {
      en: 'Tongue tip rests near the inner plate of the lower incisors, tongue back flat.',
      id: 'Ujung lidah berada dekat pelat dalam gigi seri bawah dengan pangkal lidah datar.',
    },
    articulationMechanism: {
      en: 'Thin, crisp, unvoiced whistle (Hams + Istifal + Shafir) with smooth airflow.',
      id: 'Desis tipis, jernih, dan tak bersuara (Hams + Istifal + Shafir).',
    },
    movementType: 'tongue_tip_sibilant',
    modelHighlightId: 'lisan_tip_sibilant',
    sifatTags: ['Hams', 'Rakhawah', 'Istifal', 'Infitah', 'Shafir'],
    commonMistakes: {
      en: 'Swapping Sin with Shad (ص), Syin (ش), or interdental Tsa (ث).',
      id: 'Menukar Sin dengan Shad (ص), Syin (ش), atau Tsa (ث).',
    },
    correctionTips: {
      en: 'Keep the tongue tip behind the lower teeth and avoid raising the back tongue.',
      id: 'Jaga ujung lidah di belakang gigi bawah dan hindari mengangkat pangkal lidah.',
    },
    confusedWith: ['shad', 'tsa', 'syin'],
    exampleArabic: 'الْمُسْتَقِيمَ',
    exampleLatin: 'Al-mustaqiim',
    exampleMeaning: { en: 'The straight (path)', id: 'Yang lurus' },
    spokenArabicSlow: 'سَ سِ سُ أَسْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'zha',
    arabic: 'ظ',
    testForm: 'أَظْ',
    vowelForms: 'ظَ   ظِ   ظُ',
    latinName: 'Zha (Tebal)',
    transliteration: 'ẓ',
    category: 'al-lisan',
    subPointArabic: 'طَرَفُ اللِّسَانِ وَأَطْرَافُ الثَّنَايَا العُلْيَا',
    subPoint: {
      en: 'Tongue Tip + Bottom Edge of Upper Incisors (Thick)',
      id: 'Ujung Lidah + Ujung Gigi Seri Atas (Tebal)',
    },
    anatomicalLocation: {
      en: 'Tongue tip gently touches the bottom edge of the upper front incisors while the back tongue rises high.',
      id: 'Ujung lidah menyentuh lembut tepi bawah gigi seri atas sementara pangkal lidah terangkat.',
    },
    articulationMechanism: {
      en: 'Heavy, voiced, continuous sound (Isti’la, Ithbaq, Jahr, Rakhawah)—never hissing like Zai.',
      id: 'Suara tebal, bersuara, dan mengalir (Isti’la, Ithbaq, Jahr, Rakhawah)—tidak mendesis seperti Zai.',
    },
    movementType: 'tongue_tip_dental',
    modelHighlightId: 'lisan_tip_dental',
    sifatTags: ['Jahr', 'Rakhawah', 'Isti’la', 'Ithbaq'],
    commonMistakes: {
      en: 'Confusing Zha with Zai (ز), thin Dzal (ذ), or side-tongue Dhad (ض).',
      id: 'Tertukar dengan Zai (ز), Dzal tipis (ذ), atau Dhad (ض) yang di tepi lidah.',
    },
    correctionTips: {
      en: 'Touch upper incisor edges lightly with the tongue tip and lift the back tongue for fullness without whistling.',
      id: 'Sentuhkan ujung lidah ke tepi gigi seri atas lalu angkat pangkal lidah agar penuh tanpa desis.',
    },
    confusedWith: ['dzal', 'zai', 'dhad'],
    exampleArabic: 'ظَلَمُوا',
    exampleLatin: 'Zhalamuu',
    exampleMeaning: { en: 'They wronged', id: 'Mereka berbuat zalim' },
    spokenArabicSlow: 'ظَ ظِ ظُ أَظْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'dzal',
    arabic: 'ذ',
    testForm: 'أَذْ',
    vowelForms: 'ذَ   ذِ   ذُ',
    latinName: 'Dzal',
    transliteration: 'dh / dz',
    category: 'al-lisan',
    subPointArabic: 'طَرَفُ اللِّسَانِ وَأَطْرَافُ الثَّنَايَا العُلْيَا',
    subPoint: {
      en: 'Tongue Tip + Bottom Edge of Upper Incisors (Thin Voiced)',
      id: 'Ujung Lidah + Ujung Gigi Seri Atas (Tipis Bersuara)',
    },
    anatomicalLocation: {
      en: 'Tip of the tongue resting lightly against the bottom edge of the upper front incisors.',
      id: 'Ujung lidah bertumpu ringan pada tepi bawah gigi seri atas.',
    },
    articulationMechanism: {
      en: 'Voiced, soft, flowing friction like English "th" in "this"—no sibilant whistle.',
      id: 'Gesekan lembut bersuara seperti "th" pada kata "this"—tanpa desis tajam seperti Zai.',
    },
    movementType: 'tongue_tip_dental',
    modelHighlightId: 'lisan_tip_dental',
    sifatTags: ['Jahr', 'Rakhawah', 'Istifal', 'Infitah'],
    commonMistakes: {
      en: 'Pronouncing Dzal like Zai (ز), Dal (د), or thickening it into Zha (ظ).',
      id: 'Melafalkan Dzal seperti Zai (ز), Dal (د), atau menebalkannya menjadi Zha (ظ).',
    },
    correctionTips: {
      en: 'Keep the tongue tip softly at the upper incisor edge and relax the back tongue.',
      id: 'Pertahankan ujung lidah lembut di tepi gigi seri atas dengan pangkal lidah rileks.',
    },
    confusedWith: ['zai', 'zha', 'dal'],
    exampleArabic: 'الَّذِينَ',
    exampleLatin: 'Alladziina',
    exampleMeaning: { en: 'Those who', id: 'Orang-orang yang' },
    spokenArabicSlow: 'ذَ ذِ ذُ أَذْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'tsa',
    arabic: 'ث',
    testForm: 'أَثْ',
    vowelForms: 'ثَ   ثِ   ثُ',
    latinName: 'Tsa',
    transliteration: 'ts / th',
    category: 'al-lisan',
    subPointArabic: 'طَرَفُ اللِّسَانِ وَأَطْرَافُ الثَّنَايَا العُلْيَا',
    subPoint: {
      en: 'Tongue Tip + Bottom Edge of Upper Incisors (Thin Unvoiced)',
      id: 'Ujung Lidah + Ujung Gigi Seri Atas (Tipis Tak Bersuara)',
    },
    anatomicalLocation: {
      en: 'Same interdental contact as Zha and Dzal, with gentle unvoiced breath.',
      id: 'Satu makhraj dengan Zha dan Dzal di tepi gigi seri atas, dengan napas lembut tak bersuara.',
    },
    articulationMechanism: {
      en: 'Soft unvoiced breath flows past the tip like English "th" in "think"—zero whistling.',
      id: 'Napas lembut tak bersuara mengalir melewati ujung lidah seperti "th" pada kata "think"—tanpa desis.',
    },
    movementType: 'tongue_tip_dental',
    modelHighlightId: 'lisan_tip_dental',
    sifatTags: ['Hams', 'Rakhawah', 'Istifal', 'Infitah'],
    commonMistakes: {
      en: 'Substituting Sin (س), Shad (ص), or adding a sharp "s" whistle.',
      id: 'Menggantinya dengan Sin (س), Shad (ص), atau menambahkan desis "s" tajam.',
    },
    correctionTips: {
      en: 'Ensure the very tip of the tongue touches the upper front teeth gently and air stays soft.',
      id: 'Pastikan ujung lidah menyentuh lembut tepi gigi seri atas dan napas tetap halus.',
    },
    confusedWith: ['sin', 'shad', 'ta'],
    exampleArabic: 'الْكَوْثَرَ',
    exampleLatin: 'Al-kautsara',
    exampleMeaning: { en: 'Al-Kautsar (abundance)', id: 'Nikmat yang berlimpah' },
    spokenArabicSlow: 'ثَ ثِ ثُ أَثْ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },

  // ===== 8.5 ASY-SYAFATAN =====
  {
    id: 'fa',
    arabic: 'ف',
    testForm: 'أَفْ',
    vowelForms: 'فَ   فِ   فُ',
    latinName: 'Fa',
    transliteration: 'f',
    category: 'asy-syafatan',
    subPointArabic: 'أَطْرَافُ الثَّنَايَا العُلْيَا مَعَ بَاطِنِ الشَّفَةِ السُّفْلَى',
    subPoint: {
      en: 'Upper Front Incisors + Inner Wet Lower Lip',
      id: 'Gigi Seri Atas + Bagian Dalam Bibir Bawah',
    },
    anatomicalLocation: {
      en: 'Edges of the upper central incisors resting lightly against the inner curved belly of the lower lip.',
      id: 'Ujung gigi seri atas bertumpu lembut pada perut bagian dalam bibir bawah.',
    },
    articulationMechanism: {
      en: 'Continuous unvoiced airflow (Hams + Rakhawah) passes softly between upper teeth and inner lower lip.',
      id: 'Aliran napas tak bersuara (Hams + Rakhawah) mengalir halus di celah gigi atas dan bibir bawah.',
    },
    movementType: 'lip_tooth',
    modelHighlightId: 'syafatan_fa',
    sifatTags: ['Hams', 'Rakhawah', 'Istifal', 'Infitah'],
    commonMistakes: {
      en: 'Pronouncing Fa like "P" by closing both lips completely, or biting the outer lip too hard.',
      id: 'Mengucapkan Fa mirip "P" dengan menutup kedua bibir, atau menggigit bibir luar terlalu keras.',
    },
    correctionTips: {
      en: 'Rest teeth gently on the inner moist edge of the lower lip and keep airflow steady.',
      id: 'Sentuhkan gigi secara ringan pada bagian dalam bibir bawah agar napas tetap lancar.',
    },
    confusedWith: ['ba'],
    exampleArabic: 'فَسَبِّحْ',
    exampleLatin: 'Fasabbih',
    exampleMeaning: { en: 'So glorify', id: 'Maka bertasbihlah' },
    spokenArabicSlow: 'فَ فِ فُ أَفْ',
    defaultAngle: 'front',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'ba',
    arabic: 'ب',
    testForm: 'أَبْ',
    vowelForms: 'بَ   بِ   بُ',
    latinName: 'Ba',
    transliteration: 'b',
    category: 'asy-syafatan',
    subPointArabic: 'انْطِبَاقُ الشَّفَتَيْنِ',
    subPoint: {
      en: 'Firm Closure of Both Lips',
      id: 'Rapatnya Kedua Bibir (Kuat)',
    },
    anatomicalLocation: {
      en: 'Inner wet border of the upper and lower lips pressed together cleanly.',
      id: 'Pertemuan bagian dalam bibir atas dan bibir bawah secara mantap.',
    },
    articulationMechanism: {
      en: 'Complete voiced stop (Jahr + Syiddah) with crisp Qalqalah bounce when sukun.',
      id: 'Penutupan bersuara penuh (Jahr + Syiddah) dengan pantulan Qalqalah jelas saat sukun.',
    },
    movementType: 'lips_close',
    modelHighlightId: 'syafatan_bm_w',
    sifatTags: ['Jahr', 'Syiddah', 'Istifal', 'Infitah', 'Qalqalah'],
    commonMistakes: {
      en: 'Softening Ba into "P" with breath leakage or dropping the Qalqalah bounce when sukun.',
      id: 'Melemahkan Ba menjadi "P" berhembus atau menghilangkan pantulan Qalqalah saat sukun.',
    },
    correctionTips: {
      en: 'Close lips firmly with voice engaged inside, then release cleanly without a breathy puff.',
      id: 'Rapatkan bibir dengan suara aktif lalu lepaskan bersih tanpa hembusan udara seperti "P".',
    },
    confusedWith: ['fa', 'mim'],
    exampleArabic: 'وَتَبَّ',
    exampleLatin: 'Wa tabba',
    exampleMeaning: { en: 'And may he perish', id: 'Dan benar-benar binasa' },
    spokenArabicSlow: 'بَ بِ بُ أَبْ',
    defaultAngle: 'front',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'mim',
    arabic: 'م',
    testForm: 'أَمْ',
    vowelForms: 'مَ   مِ   مُ',
    latinName: 'Mim',
    transliteration: 'm',
    category: 'asy-syafatan',
    subPointArabic: 'الشَّفَتَانِ + الخَيْشُومُ',
    subPoint: {
      en: 'Gentle Closure of Both Lips (with Nasal Component)',
      id: 'Rapatnya Kedua Bibir (Disertai Ghunnah)',
    },
    anatomicalLocation: {
      en: 'Outer dry portion of both lips touching softly, accompanied by resonance in Al-Khaisyum.',
      id: 'Pertemuan lembut bibir atas dan bawah disertai resonansi pada rongga hidung (Al-Khaisyum).',
    },
    articulationMechanism: {
      en: 'Oral path seals gently while nasal resonance continues steadily (Tawassuth + Ghunnah).',
      id: 'Jalur mulut menutup lembut sementara suara resonansi mengalir lewat hidung.',
    },
    movementType: 'lips_close',
    modelHighlightId: 'syafatan_bm_w',
    sifatTags: ['Jahr', 'Tawassuth', 'Istifal', 'Infitah', 'Ghunnah'],
    commonMistakes: {
      en: 'Pressing lips tightly without nasal flow or shifting Mim sukun toward Nun.',
      id: 'Menekan bibir terlalu kaku atau mengubah bunyi Mim sukun menyerupai Nun.',
    },
    correctionTips: {
      en: 'Keep lips soft and closed without pinching; feel gentle hum at the bridge of the nose.',
      id: 'Rapatkan bibir dengan santai dan rasakan getaran halus di pangkal hidung.',
    },
    confusedWith: ['nun', 'ba'],
    exampleArabic: 'مَالِكِ يَوْمِ الدِّينِ',
    exampleLatin: 'Maaliki yaumid-diin',
    exampleMeaning: { en: 'Sovereign of the Day of Recompense', id: 'Pemilik Hari Pembalasan' },
    spokenArabicSlow: 'مَ مِ مُ أَمْ',
    defaultAngle: 'front',
    verificationStatus: 'curriculum_reviewed',
  },
  {
    id: 'waw',
    arabic: 'و',
    testForm: 'أَوْ',
    vowelForms: 'وَ   وِ   وُ',
    latinName: 'Waw (Non-Mad)',
    transliteration: 'w',
    category: 'asy-syafatan',
    subPointArabic: 'اسْتِدَارَةُ الشَّفَتَيْنِ',
    subPoint: {
      en: 'Rounding Both Lips Forward (Unsealed)',
      id: 'Memonyongkan Kedua Bibir (Terbuka)',
    },
    anatomicalLocation: {
      en: 'Both lips rounded forward into a neat "O" aperture without sealing tightly.',
      id: 'Kedua bibir membulat ke depan membentuk celah kecil tanpa menutup rapat.',
    },
    articulationMechanism: {
      en: 'Voiced airflow glides smoothly through the rounded lip opening (Lin when sukun after Fathah).',
      id: 'Suara mengalir halus melalui bukaan bibir bulat (bersifat Lin saat sukun setelah Fathah).',
    },
    movementType: 'lips_round',
    modelHighlightId: 'syafatan_bm_w',
    sifatTags: ['Jahr', 'Rakhawah', 'Istifal', 'Infitah', 'Lin'],
    commonMistakes: {
      en: 'Pronouncing Waw with teeth on lower lip like "V" or failing to round lips completely.',
      id: 'Mengucapkan Waw seperti huruf "V" atau kurang membulatkan kedua bibir.',
    },
    correctionTips: {
      en: 'Keep upper teeth away from the lower lip and shape both lips into a clear rounded circle.',
      id: 'Jauhkan gigi dari bibir bawah dan bulatkan kedua bibir dengan jelas.',
    },
    confusedWith: ['fa', 'mad_alif'],
    exampleArabic: 'يَوْمَئِذٍ',
    exampleLatin: 'Yauma-idzin',
    exampleMeaning: { en: 'On that Day', id: 'Pada hari itu' },
    spokenArabicSlow: 'وَ وِ وُ أَوْ',
    defaultAngle: 'front',
    verificationStatus: 'curriculum_reviewed',
  },

  // ===== 8.6 AL-KHAISYUM =====
  {
    id: 'ghunnah',
    arabic: 'غُنَّة (نّ / مّ)',
    testForm: 'إِنَّ · عَمَّ',
    vowelForms: 'أَنَّ   أَمَّ   مِنْهُ',
    latinName: 'Ghunnah (Nasal Resonance)',
    transliteration: 'ghunnah',
    category: 'al-khaisyum',
    subPointArabic: 'الخَيْشُومُ',
    subPoint: {
      en: 'Upper Nasal Cavity (2 Counts in Tasydid/Idgham/Iqlab/Ikhfa)',
      id: 'Rongga Hidung Atas (Dengung 2 Harakat)',
    },
    anatomicalLocation: {
      en: 'Posterior nasal passage opening behind the soft palate, directing acoustic resonance upward through the nose.',
      id: 'Rongga belakang hidung di atas langit-langit lunak tempat mengalirnya resonansi dengung.',
    },
    articulationMechanism: {
      en: 'The soft palate lowers slightly so voiced vibration enters the nasal chamber steadily during Nun/Mim Tasydid, Idgham Bi Ghunnah, Iqlab, and Ikhfa.',
      id: 'Langit-langit lunak sedikit turun sehingga getaran suara masuk ke rongga hidung saat Nun/Mim bertasydid, Idgham Bi Ghunnah, Iqlab, dan Ikhfa.',
    },
    movementType: 'nasal_flow',
    modelHighlightId: 'khaisyum_nasal',
    sifatTags: ['Ghunnah', 'Jahr', 'Tawassuth'],
    commonMistakes: {
      en: 'Skipping Ghunnah duration (reading too fast) OR leaking nasal sound onto non-nasal vowels like Alif/Waw/Ya.',
      id: 'Memotong durasi dengung terlalu cepat ATAU menyeret dengung sengau ke huruf Mad/vokal biasa.',
    },
    correctionTips: {
      en: 'Feel gentle vibration on the nose bridge for a full measured 2 counts on نّ and مّ, then stop nasalizing immediately on the next vowel.',
      id: 'Rasakan getaran lembut di pangkal hidung selama 2 ketukan pada نّ dan مّ, lalu segera hentikan sengau pada vokal berikutnya.',
    },
    confusedWith: ['mad_alif', 'nun', 'mim'],
    exampleArabic: 'إِنَّا أَعْطَيْنَاكَ',
    exampleLatin: 'Innaa a‘thainaaka',
    exampleMeaning: { en: 'Indeed, We have granted you', id: 'Sungguh, Kami telah memberimu' },
    spokenArabicSlow: 'إِنَّ ... عَمَّ',
    defaultAngle: 'left',
    verificationStatus: 'curriculum_reviewed',
  },
];

export const CONFUSED_LETTER_GROUPS: ConfusedLetterGroup[] = [
  {
    id: 'pair_s_sh_th',
    arabicPair: 'ص  ·  س  ·  ث',
    latinPair: 'Shad · Sin · Tsa',
    letterIds: ['shad', 'sin', 'tsa'],
    coreDifference: {
      en: 'Tsa touches the upper teeth edge (soft, no whistle). Sin sits behind lower teeth (thin whistle). Shad sits behind lower teeth with raised back tongue (thick whistle).',
      id: 'Tsa menyentuh ujung gigi seri atas (lembut, tanpa desis). Sin di belakang gigi bawah (desis tipis). Shad di belakang gigi bawah dengan pangkal lidah terangkat (desis tebal).',
    },
    commonError: {
      en: 'Reading all three as a plain "s", changing words like صِيَام (fasting) into سِيَام.',
      id: 'Membaca ketiganya sebagai "s" biasa sehingga mengubah bunyi dan makna kata Al-Qur’an.',
    },
    howToFix: {
      en: 'Drill them back-to-back slowly: أَثْ — أَسْ — أَصْ. Notice tongue tip position first, then back-tongue elevation on Shad.',
      id: 'Latih bergantian perlahan: أَثْ — أَسْ — أَصْ. Rasakan perpindahan ujung lidah lalu pengangkatan pangkal lidah pada Shad.',
    },
    contrastExampleArabic: 'ثَبَات · سَمَاء · صَلَاة',
    contrastExampleLatin: 'Tsabaat · Samaa’ · Shalaah',
  },
  {
    id: 'pair_dz_z_zh',
    arabicPair: 'ذ  ·  ز  ·  ظ',
    latinPair: 'Dzal · Zai · Zha',
    letterIds: ['dzal', 'zai', 'zha'],
    coreDifference: {
      en: 'Dzal is thin interdental (no buzz). Zai is thin sibilant behind lower teeth (voiced buzz). Zha is thick interdental (heavy, no buzz).',
      id: 'Dzal tipis di tepi gigi atas (tanpa desis). Zai tipis di belakang gigi bawah (desis bersuara). Zha tebal di tepi gigi atas (tanpa desis).',
    },
    commonError: {
      en: 'Using a sharp buzzing "z" for Dzal or Zha, or substituting Dal (د) for Dzal.',
      id: 'Menggunakan desis "z" tajam untuk Dzal atau Zha, atau mengganti Dzal dengan Dal.',
    },
    howToFix: {
      en: 'Contrast أَذْ — أَزْ — أَظْ in front of a mirror to verify the tongue tip touches upper teeth only on Dzal and Zha.',
      id: 'Latih أَذْ — أَزْ — أَظْ di depan cermin agar ujung lidah hanya menyentuh gigi seri atas pada Dzal dan Zha.',
    },
    contrastExampleArabic: 'ذِكْر · زَكَاة · ظِلّ',
    contrastExampleLatin: 'Dzikr · Zakaah · Zhill',
  },
  {
    id: 'pair_dad_dal',
    arabicPair: 'ض  ·  د',
    latinPair: 'Dhad · Dal',
    letterIds: ['dhad', 'dal'],
    coreDifference: {
      en: 'Dal uses the tongue tip at the upper incisor base (thin, Qalqalah when sukun). Dhad uses the side edge(s) of the tongue against upper molars (thick, Istithalah, NO Qalqalah).',
      id: 'Dal memakai ujung lidah di pangkal gigi seri atas (tipis, Qalqalah). Dhad memakai tepi samping lidah ke geraham atas (tebal, Istithalah, TANPA Qalqalah).',
    },
    commonError: {
      en: 'Flattening Dhad into a heavy "D" or bouncing it like Qalqalah on words like يَضْرِبُ.',
      id: 'Menyamakan Dhad dengan "D" tebal atau memantulkannya seperti Qalqalah.',
    },
    howToFix: {
      en: 'Hold the lateral tongue edge against the molars during أَضْ for a brief flowing beat without popping.',
      id: 'Tahan tepi lidah di geraham atas saat أَضْ selama satu ketukan mengalir tanpa pantulan.',
    },
    contrastExampleArabic: 'دِين · ضَالِّين',
    contrastExampleLatin: 'Diin · Dhaalliin',
  },
  {
    id: 'pair_tha_ta',
    arabicPair: 'ط  ·  ت',
    latinPair: 'Tha · Ta',
    letterIds: ['tha', 'ta'],
    coreDifference: {
      en: 'Both share the upper incisor root, yet Ta is thin with Hams (light puff) while Tha is heavy, voiced, and Qalqalah when sukun.',
      id: 'Keduanya di pangkal gigi seri atas, tetapi Ta tipis berhembus ringan (Hams), sedangkan Tha tebal, bersuara, dan memantul (Qalqalah).',
    },
    commonError: {
      en: 'Replacing Tha with Ta (e.g., reading الطَّيِّبَات as التَّيِّبَات) or dropping Qalqalah on Tha sukun.',
      id: 'Mengganti Tha menjadi Ta atau menghilangkan pantulan Qalqalah pada Tha sukun.',
    },
    howToFix: {
      en: 'Practice أَتْ (thin air puff) vs أَطْ (heavy voiced bounce) consecutively.',
      id: 'Latih أَتْ (tipis berhembus) dibandingkan أَطْ (tebal memantul) secara bergantian.',
    },
    contrastExampleArabic: 'تُوبُوا · طُوبَى',
    contrastExampleLatin: 'Tuubuu · Thuubaa',
  },
  {
    id: 'pair_qaf_kaf',
    arabicPair: 'ق  ·  ك',
    latinPair: 'Qaf · Kaf',
    letterIds: ['qaf', 'kaf'],
    coreDifference: {
      en: 'Qaf strikes deeper on the soft palate (heavy, voiced, Qalqalah). Kaf strikes slightly forward (thin, unvoiced puff Hams).',
      id: 'Qaf lebih ke dalam pada langit-langit lunak (tebal, bersuara, Qalqalah). Kaf sedikit ke depan (tipis, berhembus Hams).',
    },
    commonError: {
      en: 'Merging both into a regular "k", confusing words like قَلْب (heart) vs كَلْب (dog).',
      id: 'Menyamakan keduanya menjadi "k" biasa, mengubah makna seperti قَلْب (hati) dan كَلْب (anjing).',
    },
    howToFix: {
      en: 'Slowly alternate أَكْ (forward thin puff) and أَقْ (deep thick bounce).',
      id: 'Ucapkan bergantian أَكْ (depan tipis berhembus) dan أَقْ (dalam tebal memantul).',
    },
    contrastExampleArabic: 'قَلْب · كَلْب',
    contrastExampleLatin: 'Qalb · Kalb',
  },
  {
    id: 'pair_ha_haa_kha',
    arabicPair: 'ه  ·  ح  ·  خ',
    latinPair: 'Ha · Haa · Kha',
    letterIds: ['ha_big', 'ha_small', 'kha'],
    coreDifference: {
      en: 'Three levels of the throat: ه from deep vocal cords, ح from clean middle throat, خ from heavy upper throat.',
      id: 'Tiga tingkat tenggorokan: ه dari dasar pita suara, ح dari tengah tenggorokan bersih, خ dari ujung atas tenggorokan tebal.',
    },
    commonError: {
      en: 'Pronouncing all three with the same flat Latin "h" sound.',
      id: 'Mengucapkan ketiganya dengan satu bunyi "h" Latin yang datar.',
    },
    howToFix: {
      en: 'Descend and ascend slowly: أَهْ (chest) → أَحْ (mid clean) → أَخْ (upper thick).',
      id: 'Naik-turunkan titik keluar napas: أَهْ (bawah) → أَحْ (tengah bersih) → أَخْ (atas tebal).',
    },
    contrastExampleArabic: 'هُدًى · حَمْد · خَيْر',
    contrastExampleLatin: 'Hudan · Hamd · Khair',
  },
  {
    id: 'pair_ain_hamzah',
    arabicPair: 'ع  ·  ء',
    latinPair: '‘Ain · Hamzah',
    letterIds: ['ain', 'hamzah'],
    coreDifference: {
      en: 'Hamzah closes abruptly at the deep vocal cords (Syiddah). ‘Ain resonates smoothly in the middle throat (Tawassuth).',
      id: 'Hamzah menutup tegas di pita suara (Syiddah). ‘Ain bergema mengalir halus di tengah tenggorokan (Tawassuth).',
    },
    commonError: {
      en: 'Reading ع as a plain vowel/Hamzah, altering meanings like عَالِم (scholar) vs أَلِيم (painful).',
      id: 'Membaca ع seperti Hamzah datar sehingga dapat menggeser makna ayat.',
    },
    howToFix: {
      en: 'Hold ‘Ain slightly on sukun (أَعْ) to hear the smooth mid-throat resonance vs abrupt Hamzah (أَءْ).',
      id: 'Tahan ‘Ain sedikit saat sukun (أَعْ) untuk membedakan gemanya dari Hamzah yang terputus (أَءْ).',
    },
    contrastExampleArabic: 'أَمَرَ · عَمَرَ',
    contrastExampleLatin: 'Amara · ‘Amara',
  },
  {
    id: 'pair_ghain_kha',
    arabicPair: 'غ  ·  خ',
    latinPair: 'Ghain · Kha',
    letterIds: ['ghain', 'kha'],
    coreDifference: {
      en: 'Both come from the upper throat (thick/Isti’la), yet Ghain is voiced (Jahr) while Kha is unvoiced breath (Hams).',
      id: 'Keduanya di ujung atas tenggorokan dan tebal, namun Ghain bersuara (Jahr) sedangkan Kha tak bersuara (Hams).',
    },
    commonError: {
      en: 'Turning Ghain into a hard "G" stop or breathing out without voice.',
      id: 'Mengucapkan Ghain seperti "G" tertutup atau tanpa getaran pita suara.',
    },
    howToFix: {
      en: 'Touch your neck lightly: vocal cords vibrate gently during أَغْ and stay quiet during أَخْ.',
      id: 'Sentuh leher perlahan: pita suara bergetar saat أَغْ dan tidak bergetar saat أَخْ.',
    },
    contrastExampleArabic: 'غَفَرَ · خَبَرَ',
    contrastExampleLatin: 'Ghafara · Khabara',
  },
];

export const SIFAT_HURUF_OVERVIEW: SifatHurufItem[] = [
  {
    id: 'hams_jahr',
    arabicName: 'الهَمْسُ وَالجَهْرُ',
    latinName: 'Hams vs Jahr (Breath Flow)',
    group: 'paired',
    description: {
      en: 'Hams lets breath flow lightly (فَحَثَّهُ شَخْصٌ سَكَتَ); Jahr holds breath with vocal cord vibration for the remaining letters.',
      id: 'Hams mengalirkan napas lembut (فَحَثَّهُ شَخْصٌ سَكَتَ); Jahr menahan napas dengan getaran pita suara pada huruf lainnya.',
    },
    lettersArabic: 'ف ح ث ه ش خ ص س ك ت',
  },
  {
    id: 'syiddah_tawassuth_rakhawah',
    arabicName: 'الشِّدَّةُ وَالتَّوَسُّطُ وَالرَّخَاوَةُ',
    latinName: 'Syiddah / Tawassuth / Rakhawah (Sound Flow)',
    group: 'paired',
    description: {
      en: 'Measures whether sound stops completely (أَجِدْ قَطٍ بَكَتْ), flows moderately (لِنْ عُمَرْ), or flows continuously.',
      id: 'Mengukur apakah suara tertahan penuh (أَجِدْ قَطٍ بَكَتْ), mengalir sedang (لِنْ عُمَرْ), atau mengalir penuh.',
    },
    lettersArabic: 'أ ج د ق ط ب ك ت  ·  ل ن ع م ر',
  },
  {
    id: 'istila_istifal',
    arabicName: 'الِاسْتِعْلَاءُ وَالِاسْتِفَالُ',
    latinName: 'Isti’la vs Istifal (Heavy vs Thin)',
    group: 'paired',
    description: {
      en: 'Isti’la elevates the back tongue producing Tafkhim/heavy tone (خُصَّ ضَغْطٍ قِظْ). Istifal keeps the tongue low for thin tone.',
      id: 'Isti’la mengangkat pangkal lidah menghasilkan suara tebal (خُصَّ ضَغْطٍ قِظْ). Istifal merendahkan pangkal lidah untuk suara tipis.',
    },
    lettersArabic: 'خ ص ض غ ط ق ظ',
  },
  {
    id: 'ithbaq_infitah',
    arabicName: 'الإِطْبَاقُ وَالِانْفِتَاحُ',
    latinName: 'Ithbaq vs Infitah (Enclosure)',
    group: 'paired',
    description: {
      en: 'Ithbaq traps sound strongly between tongue and palate on four letters (ص ض ط ظ); Infitah leaves the space open.',
      id: 'Ithbaq melingkup suara kuat antara lidah dan langit-langit pada 4 huruf (ص ض ط ظ); Infitah membiarkannya terbuka.',
    },
    lettersArabic: 'ص ض ط ظ',
  },
  {
    id: 'qalqalah',
    arabicName: 'القَلْقَلَةُ',
    latinName: 'Qalqalah (Clean Bounce on Sukun)',
    group: 'unpaired',
    description: {
      en: 'A crisp rebound released immediately on sukun without adding a full Fathah vowel (قُطْبُ جَدٍّ).',
      id: 'Pantulan jernih saat sukun tanpa menambah harakat Fathah penuh pada huruf (قُطْبُ جَدٍّ).',
    },
    lettersArabic: 'ق ط ب ج د',
  },
  {
    id: 'shafir',
    arabicName: 'الصَّفِيرُ',
    latinName: 'Shafir (Whistling Sibilance)',
    group: 'unpaired',
    description: {
      en: 'Sharp whistling resonance exiting between tongue tip and lower teeth.',
      id: 'Suara desis tajam yang keluar dari celah ujung lidah dan gigi seri bawah.',
    },
    lettersArabic: 'ص ز س',
  },
  {
    id: 'tafasysyi_istithalah',
    arabicName: 'التَّفَشِّي وَالِاسْتِطَالَةُ',
    latinName: 'Tafasysyi (ش) & Istithalah (ض)',
    group: 'unpaired',
    description: {
      en: 'Tafasysyi spreads air broadly across the mouth for Syin; Istithalah elongates tongue-side pressure forward for Dhad.',
      id: 'Tafasysyi menyebarkan udara luas di mulut pada Syin; Istithalah memanjangkan tekanan sisi lidah pada Dhad.',
    },
    lettersArabic: 'ش  ·  ض',
  },
  {
    id: 'ghunnah_sifat',
    arabicName: 'الغُنَّةُ',
    latinName: 'Ghunnah (Nasal Resonance)',
    group: 'unpaired',
    description: {
      en: 'Inherent resonance from Al-Khaisyum accompanying Nun and Mim, longest (2 counts) when doubled or in Idgham/Iqlab/Ikhfa.',
      id: 'Resonansi alami dari rongga hidung pada Nun dan Mim, paling jelas (2 harakat) saat tasydid, Idgham, Iqlab, atau Ikhfa.',
    },
    lettersArabic: 'نّ  مّ',
  },
];

export const HARAKAT_GUIDE_ITEMS: HarakatGuideItem[] = [
  {
    id: 'fathah',
    arabicSymbol: 'ـَ',
    arabicName: 'الفَتْحَةُ',
    name: { en: 'Fathah (a)', id: 'Fathah (a)' },
    howToArticulate: {
      en: 'Open the mouth vertically with relaxed lips—sound exits cleanly through Al-Jauf.',
      id: 'Buka mulut secara vertikal dengan bibir rileks agar bunyi "a" keluar jernih.',
    },
    commonError: {
      en: 'Tilting "a" toward "o" on thin letters or opening sideways like "e".',
      id: 'Memiringkan bunyi "a" menjadi "o" pada huruf tipis atau melebar seperti "e".',
    },
    exampleArabic: 'كَتَبَ',
    exampleLatin: 'Ka-ta-ba',
  },
  {
    id: 'kasrah',
    arabicSymbol: 'ـِ',
    arabicName: 'الكَسْرَةُ',
    name: { en: 'Kasrah (i)', id: 'Kasrah (i)' },
    howToArticulate: {
      en: 'Lower the jaw gently while lifting the middle tongue—crisp "i", never flat "e".',
      id: 'Turunkan rahang bawah sedikit dan angkat tengah lidah agar bunyi "i" murni, bukan "e".',
    },
    commonError: {
      en: 'Muddling Kasrah into a lazy "e" or allowing nasal leakage.',
      id: 'Mengaburkan Kasrah menjadi "e" atau mengalirkannya ke hidung.',
    },
    exampleArabic: 'بِسْمِ',
    exampleLatin: 'Bis-mi',
  },
  {
    id: 'dhammah',
    arabicSymbol: 'ـُ',
    arabicName: 'الضَّمَّةُ',
    name: { en: 'Dhammah (u)', id: 'Dhammah (u)' },
    howToArticulate: {
      en: 'Round both lips cleanly forward into a neat circle—pure "u", never "o".',
      id: 'Bulatkan kedua bibir ke depan dengan rapi agar bunyi "u" murni, bukan "o".',
    },
    commonError: {
      en: 'Leaving lips half-flat so "u" drifts toward "o", especially on heavy letters.',
      id: 'Kurang membulatkan bibir sehingga bunyi "u" bergeser menjadi "o".',
    },
    exampleArabic: 'قُلْ هُوَ',
    exampleLatin: 'Qul hu-wa',
  },
  {
    id: 'sukun',
    arabicSymbol: 'ـْ',
    arabicName: 'السُّكُونُ',
    name: { en: 'Sukun (Unvoweled Stop)', id: 'Sukun (Huruf Mati)' },
    howToArticulate: {
      en: 'Hold the consonant precisely at its makhraj with its exact sifat—bounce ONLY on the 5 Qalqalah letters.',
      id: 'Tahan huruf tepat di makhrajnya sesuai sifatnya—pantulkan HANYA pada 5 huruf Qalqalah.',
    },
    commonError: {
      en: 'Adding an unintended bounce on non-Qalqalah letters like نْ, لْ, رْ, or مْ.',
      id: 'Memantulkan huruf selain Qalqalah seperti نْ, لْ, رْ, atau مْ.',
    },
    exampleArabic: 'أَنْعَمْتَ',
    exampleLatin: 'An-‘am-ta',
  },
];

export interface MakhrajQuizQuestion {
  id: string;
  promptType:
    | 'identify_group'
    | 'confused_pair'
    | 'test_makhraj'
    | 'identify_organ'
    | 'guess_from_point';
  arabicDisplay: string;
  targetLetterId: string;
  question: LocalizedText;
  options: Array<{
    id: string;
    label: LocalizedText;
    isCorrect: boolean;
  }>;
  explanation: LocalizedText;
}

export const MAKHRAJ_QUIZ_QUESTIONS: MakhrajQuizQuestion[] = [
  {
    id: 'q1',
    promptType: 'identify_group',
    arabicDisplay: 'عَ  حَ',
    targetLetterId: 'ain',
    question: {
      en: 'Which major makhraj group produces ‘Ain (ع) and Haa (ح)?',
      id: 'Kelompok makhraj utama mana yang menghasilkan huruf ‘Ain (ع) dan Ha kecil (ح)?',
    },
    options: [
      { id: 'a', label: { en: 'Al-Halq (Middle Throat)', id: 'Al-Halq (Tengah Tenggorokan)' }, isCorrect: true },
      { id: 'b', label: { en: 'Al-Lisan (Tongue)', id: 'Al-Lisan (Lidah)' }, isCorrect: false },
      { id: 'c', label: { en: 'Asy-Syafatan (Lips)', id: 'Asy-Syafatan (Dua Bibir)' }, isCorrect: false },
      { id: 'd', label: { en: 'Al-Khaisyum (Nasal)', id: 'Al-Khaisyum (Rongga Hidung)' }, isCorrect: false },
    ],
    explanation: {
      en: '‘Ain (ع) and sharp Haa (ح) emerge from Wasathul Halq—the middle level of the throat.',
      id: 'Huruf ‘Ain (ع) dan Ha kecil (ح) keluar dari Wasathul Halq, yakni bagian tengah tenggorokan.',
    },
  },
  {
    id: 'q2',
    promptType: 'confused_pair',
    arabicDisplay: 'ض  vs  د',
    targetLetterId: 'dhad',
    question: {
      en: 'What is the defining anatomical difference when pronouncing Dhad (ض) instead of Dal (د)?',
      id: 'Apa perbedaan anatomi utama saat mengucapkan Dhad (ض) dibandingkan Dal (د)?',
    },
    options: [
      { id: 'a', label: { en: 'Side edge of tongue presses upper molars (no bounce)', id: 'Tepi lidah menekan geraham atas (tanpa pantulan)' }, isCorrect: true },
      { id: 'b', label: { en: 'Tongue tip pokes outside upper teeth', id: 'Ujung lidah dijulurkan ke luar gigi atas' }, isCorrect: false },
      { id: 'c', label: { en: 'Both lips close tightly', id: 'Kedua bibir dirapatkan kuat' }, isCorrect: false },
      { id: 'd', label: { en: 'Sound exits only through the nose', id: 'Suara hanya keluar dari rongga hidung' }, isCorrect: false },
    ],
    explanation: {
      en: 'Dhad (ض) uses the lateral edge(s) of the tongue against the upper molars with Istithalah—never bouncing like Dal Qalqalah.',
      id: 'Dhad (ض) memakai tepi samping lidah ke geraham atas disertai Istithalah—tidak memantul seperti Dal Qalqalah.',
    },
  },
  {
    id: 'q3',
    promptType: 'identify_group',
    arabicDisplay: 'فَ',
    targetLetterId: 'fa',
    question: {
      en: 'Where do the articulators meet for the letter Fa (ف)?',
      id: 'Di mana bertemunya artikulator untuk melafalkan huruf Fa (ف)?',
    },
    options: [
      { id: 'a', label: { en: 'Upper front teeth on inner lower lip', id: 'Gigi seri atas pada bagian dalam bibir bawah' }, isCorrect: true },
      { id: 'b', label: { en: 'Middle tongue against hard palate', id: 'Tengah lidah ke langit-langit keras' }, isCorrect: false },
      { id: 'c', label: { en: 'Upper throat near uvula', id: 'Ujung atas tenggorokan' }, isCorrect: false },
      { id: 'd', label: { en: 'Deepest tongue root against soft palate', id: 'Pangkal lidah terdalam ke langit-langit lunak' }, isCorrect: false },
    ],
    explanation: {
      en: 'Fa belongs to Asy-Syafatan: upper central incisors gently touch the moist inner edge of the lower lip.',
      id: 'Fa termasuk Asy-Syafatan: ujung gigi seri atas menyentuh lembut bagian dalam bibir bawah.',
    },
  },
  {
    id: 'q4',
    promptType: 'confused_pair',
    arabicDisplay: 'ث  ·  س  ·  ص',
    targetLetterId: 'shad',
    question: {
      en: 'Which letter of this trio should be pronounced WITHOUT a whistling sound?',
      id: 'Huruf manakah dari ketiga huruf ini yang TIDAK boleh berbunyi mendesis tajam?',
    },
    options: [
      { id: 'a', label: { en: 'Tsa (ث) — interdental soft breath', id: 'Tsa (ث) — ujung lidah di tepi gigi atas' }, isCorrect: true },
      { id: 'b', label: { en: 'Sin (س) — thin whistle', id: 'Sin (س) — desis tipis' }, isCorrect: false },
      { id: 'c', label: { en: 'Shad (ص) — thick whistle', id: 'Shad (ص) — desis tebal' }, isCorrect: false },
      { id: 'd', label: { en: 'All three must whistle loudly', id: 'Ketiganya wajib mendesis keras' }, isCorrect: false },
    ],
    explanation: {
      en: 'Only Sin, Shad, and Zai have Shafir (whistle). Tsa (ث) is a soft interdental sound at the edge of the upper teeth.',
      id: 'Hanya Sin, Shad, dan Zai yang memiliki sifat Shafir (desis). Tsa (ث) lembut di tepi gigi seri atas.',
    },
  },
  {
    id: 'q5',
    promptType: 'test_makhraj',
    arabicDisplay: 'أَقْ  vs  أَكْ',
    targetLetterId: 'qaf',
    question: {
      en: 'Which testing rule finds the exact makhraj of Qaf (ق) vs Kaf (ك)?',
      id: 'Bagaimana cara menguji titik makhraj pasti antara Qaf (ق) dan Kaf (ك)?',
    },
    options: [
      { id: 'a', label: { en: 'Add Hamzah before the letter with Sukun or Tasydid', id: 'Tambahkan Hamzah di depan huruf bersukun atau bertasydid' }, isCorrect: true },
      { id: 'b', label: { en: 'Close both lips and hum through the nose', id: 'Tutup bibir dan dengungkan lewat hidung' }, isCorrect: false },
      { id: 'c', label: { en: 'Say it silently without moving the tongue', id: 'Ucapkan dalam hati tanpa menggerakkan lidah' }, isCorrect: false },
      { id: 'd', label: { en: 'Hold the vowel for 6 counts', id: 'Panjangkan vokal hingga 6 harakat' }, isCorrect: false },
    ],
    explanation: {
      en: 'Classical Tajwid teaches adding a voweled Hamzah before a sukun/tasydid letter (أَقْ / أَكْ)—where the sound stops is its exact makhraj.',
      id: 'Kaidah tajwid mengajarkan menambah Hamzah berharakat sebelum huruf sukun/tasydid (أَقْ / أَكْ)—di mana suara berhenti, di situlah makhrajnya.',
    },
  },
  {
    id: 'q6',
    promptType: 'identify_group',
    arabicDisplay: 'إِنَّ  ·  عَمَّ',
    targetLetterId: 'ghunnah',
    question: {
      en: 'From which chamber does the 2-count Ghunnah resonance exit?',
      id: 'Dari rongga manakah dengung Ghunnah 2 harakat keluar?',
    },
    options: [
      { id: 'a', label: { en: 'Al-Khaisyum (Nasal Cavity)', id: 'Al-Khaisyum (Rongga Hidung)' }, isCorrect: true },
      { id: 'b', label: { en: 'Al-Jauf (Oral Cavity)', id: 'Al-Jauf (Rongga Mulut)' }, isCorrect: false },
      { id: 'c', label: { en: 'Aqshal Halq (Deep Throat)', id: 'Aqshal Halq (Pangkal Tenggorokan)' }, isCorrect: false },
      { id: 'd', label: { en: 'Middle Tongue Palate', id: 'Tengah Lidah & Langit-Langit' }, isCorrect: false },
    ],
    explanation: {
      en: 'Ghunnah vibration originates in Al-Khaisyum (upper nasal cavity) for doubled Nun/Mim, Idgham Bi Ghunnah, Iqlab, and Ikhfa.',
      id: 'Getaran Ghunnah berasal dari Al-Khaisyum (rongga pangkal hidung) pada Nun/Mim bertasydid, Idgham Bi Ghunnah, Iqlab, dan Ikhfa.',
    },
  },
  {
    id: 'q7',
    promptType: 'guess_from_point',
    arabicDisplay: '؟',
    targetLetterId: 'qaf',
    question: {
      en: 'Look at the highlighted point on the 3D model (deepest tongue root + soft palate). Which letter matches?',
      id: 'Lihat titik yang disorot pada model 3D (pangkal lidah terdalam + langit-langit lunak). Huruf manakah itu?',
    },
    options: [
      { id: 'a', label: { en: 'Qaf (ق) — heavy soft-palate stop', id: 'Qaf (ق) — tebal di langit-langit lunak' }, isCorrect: true },
      { id: 'b', label: { en: 'Ba (ب) — bilabial closure', id: 'Ba (ب) — kedua bibir rapat' }, isCorrect: false },
      { id: 'c', label: { en: 'Sin (س) — lower-incisor whistle', id: 'Sin (س) — gigi seri bawah' }, isCorrect: false },
      { id: 'd', label: { en: 'Ha (ه) — deep vocal cords', id: 'Ha besar (ه) — pita suara' }, isCorrect: false },
    ],
    explanation: {
      en: 'Qaf (ق) articulates at the deepest part of the tongue root pressing the soft palate (velum), slightly further back than Kaf (ك).',
      id: 'Qaf (ق) keluar dari pangkal lidah paling belakang yang menekan langit-langit lunak, lebih ke dalam dibanding Kaf (ك).',
    },
  },
  {
    id: 'q8',
    promptType: 'identify_organ',
    arabicDisplay: 'ج  ·  ش  ·  ي',
    targetLetterId: 'jim',
    question: {
      en: 'Which pair of speech organs work together for Jim (ج), Syin (ش), and Ya (ي)?',
      id: 'Sepasang organ bicara manakah yang bekerja bersama untuk huruf Jim (ج), Syin (ش), dan Ya (ي)?',
    },
    options: [
      { id: 'a', label: { en: 'Middle tongue & middle hard palate', id: 'Tengah lidah & tengah langit-langit keras' }, isCorrect: true },
      { id: 'b', label: { en: 'Tongue tip & upper incisors edge', id: 'Ujung lidah & tepi gigi seri atas' }, isCorrect: false },
      { id: 'c', label: { en: 'Upper front teeth & inner lower lip', id: 'Gigi seri atas & bagian dalam bibir bawah' }, isCorrect: false },
      { id: 'd', label: { en: 'Deep throat & epiglottis', id: 'Pangkal tenggorokan & epiglotis' }, isCorrect: false },
    ],
    explanation: {
      en: 'Wasathul Lisan lifts the middle body of the tongue toward the hard palate for Jim (closed), Syin (diffused air), and Ya (smooth glide).',
      id: 'Wasathul Lisan mengangkat tengah lidah ke arah langit-langit keras untuk Jim (tertutup), Syin (udara menyebar), dan Ya (mengalir lembut).',
    },
  },
  {
    id: 'q9',
    promptType: 'guess_from_point',
    arabicDisplay: '؟',
    targetLetterId: 'hamzah',
    question: {
      en: 'The marker highlights the deepest throat at the vocal folds. Which pair exits here?',
      id: 'Penanda menyorot dasar tenggorokan di area pita suara. Pasangan huruf mana yang keluar di sini?',
    },
    options: [
      { id: 'a', label: { en: 'Hamzah (ء) and Ha (ه)', id: 'Hamzah (ء) dan Ha besar (ه)' }, isCorrect: true },
      { id: 'b', label: { en: 'Ghain (غ) and Kha (خ)', id: 'Ghain (غ) dan Kha (خ)' }, isCorrect: false },
      { id: 'c', label: { en: 'Lam (ل) and Ra (ر)', id: 'Lam (ل) dan Ra (ر)' }, isCorrect: false },
      { id: 'd', label: { en: 'Mim (م) and Waw (و)', id: 'Mim (م) dan Waw (و)' }, isCorrect: false },
    ],
    explanation: {
      en: 'Aqshal Halq is the deepest point of the throat near the vocal folds, producing Hamzah (ء) and deep Ha (ه).',
      id: 'Aqshal Halq adalah bagian terdalam tenggorokan di sekitar pita suara, tempat keluarnya Hamzah (ء) dan Ha besar (ه).',
    },
  },
  {
    id: 'q10',
    promptType: 'identify_organ',
    arabicDisplay: 'ن  ·  م',
    targetLetterId: 'nun',
    question: {
      en: 'Besides the tongue tip (for Nun) or lips (for Mim), which additional chamber completes their sound?',
      id: 'Selain ujung lidah (Nun) atau dua bibir (Mim), rongga tambahan mana yang menyempurnakan bunyinya?',
    },
    options: [
      { id: 'a', label: { en: 'Nasal Cavity (Al-Khaisyum) via lowered soft palate', id: 'Rongga Hidung (Al-Khaisyum) lewat langit-langit lunak yang turun' }, isCorrect: true },
      { id: 'b', label: { en: 'Upper molar ridge (Dhad zone)', id: 'Gigi geraham atas (zona Dhad)' }, isCorrect: false },
      { id: 'c', label: { en: 'Outer edge of upper incisors', id: 'Tepi luar gigi seri atas' }, isCorrect: false },
      { id: 'd', label: { en: 'Frontal sinus bone', id: 'Tulang sinus dahi' }, isCorrect: false },
    ],
    explanation: {
      en: 'Both Nun and Mim carry inherent Ghunnah resonance passing behind the lowered soft palate into the nasal cavity (Al-Khaisyum).',
      id: 'Huruf Nun dan Mim memiliki resonansi Ghunnah alami yang mengalir melalui langit-langit lunak yang turun menuju rongga hidung (Al-Khaisyum).',
    },
  },
];

export function getOrgansForPoint(pt: ArticulationPoint): AnatomyOrganId[] {
  return pt.organIds && pt.organIds.length > 0
    ? pt.organIds
    : HIGHLIGHT_ORGANS_MAP[pt.modelHighlightId] || [];
}

export function getArticulationPointById(id: string): ArticulationPoint {
  const found = ARTICULATION_POINTS.find((p) => p.id === id) || ARTICULATION_POINTS[0];
  return found.organIds ? found : { ...found, organIds: HIGHLIGHT_ORGANS_MAP[found.modelHighlightId] };
}

export function getCategoryById(id: MakhrajCategoryId): MakhrajCategory {
  return MAKHRAJ_CATEGORIES.find((c) => c.id === id) || MAKHRAJ_CATEGORIES[0];
}

export function getPointsByCategory(categoryId: MakhrajCategoryId): ArticulationPoint[] {
  return ARTICULATION_POINTS.filter((p) => p.category === categoryId).map((p) =>
    p.organIds ? p : { ...p, organIds: HIGHLIGHT_ORGANS_MAP[p.modelHighlightId] }
  );
}

export function getAllArticulationPoints(): ArticulationPoint[] {
  return ARTICULATION_POINTS.map((p) =>
    p.organIds ? p : { ...p, organIds: HIGHLIGHT_ORGANS_MAP[p.modelHighlightId] }
  );
}
