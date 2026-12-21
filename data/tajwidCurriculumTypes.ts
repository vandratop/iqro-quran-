import type { LocalizedText } from './makhrajData';

export type TajwidStageId = 'stage1' | 'stage2' | 'stage3' | 'stage4';

export interface TajwidStageMeta {
  id: TajwidStageId;
  order: number;
  label: LocalizedText;
  shortLabel: LocalizedText;
  subtitle: LocalizedText;
  chapterRange: [number, number];
  accentHex: string;
}

export interface TajwidExample {
  arabic: string;
  latin: string;
  meaning: LocalizedText;
  /** Optional ID from ARTICULATION_POINTS to highlight immediately in the 3D head viewer */
  focusLetterId?: string;
  /** Optional concise note (e.g., rule name, length in harakat, position) */
  note?: LocalizedText;
}

export interface TajwidTableRow {
  label: string;
  arabic?: string;
  col1: LocalizedText;
  col2: LocalizedText;
  focusLetterId?: string;
}

export interface TajwidSection {
  id: string;
  /** e.g. "1.1", "16.4", "29.8" */
  code: string;
  title: LocalizedText;
  summary: LocalizedText;
  keyPoints: LocalizedText[];
  examples: TajwidExample[];
  /** Optional letter IDs from ARTICULATION_POINTS displayed as quick 3D highlight buttons */
  linkedLetterIds?: string[];
  /** Optional structured comparison/reference rows */
  table?: {
    headers: [LocalizedText, LocalizedText, LocalizedText];
    rows: TajwidTableRow[];
  };
  /** Optional badge marking areas requiring teacher recitation verification */
  teacherVerificationNote?: LocalizedText;
}

export interface TajwidChapter {
  number: number;
  id: string;
  stageId: TajwidStageId;
  menuLabel: LocalizedText;
  title: LocalizedText;
  arabicTitle?: string;
  summary: LocalizedText;
  /** Optional direct tie into existing interactive Stage 2 tools */
  specialView?: 'makhraj_lab' | 'sifat_overview' | 'confused_letters' | 'harakat_guide';
  sections: TajwidSection[];
}

export const TAJWID_STAGES: TajwidStageMeta[] = [
  {
    id: 'stage1',
    order: 1,
    label: { en: 'Recognize Letters', id: 'Mengenal Huruf' },
    shortLabel: { en: 'Letters (1–7)', id: 'Huruf (1–7)' },
    subtitle: {
      en: 'Hijaiyah letters, spelling, vowels, sukūn, tanwīn, mad aṣlī, tashdīd, and silent letters',
      id: 'Mengenal huruf hijaiyah, mengeja, harakat, sukun, tanwin, mad asli, tasydid, dan huruf tidak dibaca',
    },
    chapterRange: [1, 7],
    accentHex: '#059669',
  },
  {
    id: 'stage2',
    order: 2,
    label: { en: 'Makhraj & Sifat', id: 'Makhraj dan Sifat' },
    shortLabel: { en: 'Makhraj (8–11)', id: 'Makhraj (8–11)' },
    subtitle: {
      en: 'Articulation points (5 groups, 17 points), letter traits, pronunciation accuracy, and vowel perfection',
      id: 'Tempat keluar huruf (5 kelompok, 17 titik), sifat huruf, ketepatan pengucapan, dan penyempurnaan harakat',
    },
    chapterRange: [8, 11],
    accentHex: '#0d9488',
  },
  {
    id: 'stage3',
    order: 3,
    label: { en: 'Tajwid Rules', id: 'Hukum Tajwid' },
    shortLabel: { en: 'Tajwid (12–27)', id: 'Tajwid (12–27)' },
    subtitle: {
      en: 'Core recitation laws from isti‘ādzah, nūn/mīm sākinah, and tafkhīm to mad, idghām, qalqalah, and nabr',
      id: 'Kaidah bacaan inti mulai dari isti’adzah, nun/mim sukun, tafkhim, mad, idgham, qalqalah, hingga nabr',
    },
    chapterRange: [12, 27],
    accentHex: '#0284c7',
  },
  {
    id: 'stage4',
    order: 4,
    label: { en: 'Mushaf, Waqaf & Ibtida’', id: 'Mushaf, Waqaf, dan Ibtida' },
    shortLabel: { en: 'Waqaf (28–29)', id: 'Waqaf (28–29)' },
    subtitle: {
      en: 'Mushaf script history, Medina markings, stopping rules (waqaf), and proper starting points (ibtidā’)',
      id: 'Sejarah penulisan, tanda baca mushaf Madinah, aturan berhenti (waqaf), dan memulai bacaan (ibtida’)',
    },
    chapterRange: [28, 29],
    accentHex: '#7c3aed',
  },
];
