export * from './tajwidCurriculumTypes';
import { TAJWID_CHAPTERS_STAGE_1 } from './tajwidCurriculumStage1';
import { TAJWID_CHAPTERS_STAGE_2 } from './tajwidCurriculumStage2';
import { TAJWID_CHAPTERS_STAGE_3A } from './tajwidCurriculumStage3a';
import { TAJWID_CHAPTERS_STAGE_3B } from './tajwidCurriculumStage3b';
import { TAJWID_CHAPTERS_STAGE_4 } from './tajwidCurriculumStage4';
import {
  TAJWID_STAGES,
  type TajwidChapter,
  type TajwidSection,
  type TajwidStageId,
  type TajwidStageMeta,
} from './tajwidCurriculumTypes';

export const TAJWID_CHAPTERS: TajwidChapter[] = [
  ...TAJWID_CHAPTERS_STAGE_1,
  ...TAJWID_CHAPTERS_STAGE_2,
  ...TAJWID_CHAPTERS_STAGE_3A,
  ...TAJWID_CHAPTERS_STAGE_3B,
  ...TAJWID_CHAPTERS_STAGE_4,
];

/**
 * Map numeric Hijaiyah index (1..28 from data/hijaiyahData.ts) to ARTICULATION_POINTS id
 * so tapping any letter in Tab "Huruf Hijaiyah" immediately highlights its 3D makhraj.
 */
export const HIJAIYAH_ID_TO_ARTICULATION_ID: Record<number, string> = {
  1: 'mad_alif',
  2: 'ba',
  3: 'ta',
  4: 'tsa',
  5: 'jim',
  6: 'ha_small',
  7: 'kha',
  8: 'dal',
  9: 'dzal',
  10: 'ra',
  11: 'zai',
  12: 'sin',
  13: 'syin',
  14: 'shad',
  15: 'dhad',
  16: 'tha',
  17: 'zha',
  18: 'ain',
  19: 'ghain',
  20: 'fa',
  21: 'qaf',
  22: 'kaf',
  23: 'lam',
  24: 'mim',
  25: 'nun',
  26: 'waw',
  27: 'ha_big',
  28: 'ya',
};

export function getStageById(stageId: TajwidStageId): TajwidStageMeta {
  return TAJWID_STAGES.find((s) => s.id === stageId) || TAJWID_STAGES[0];
}

export function getChaptersByStage(stageId: TajwidStageId): TajwidChapter[] {
  return TAJWID_CHAPTERS.filter((ch) => ch.stageId === stageId);
}

export function getChapterByNumber(num: number): TajwidChapter {
  return TAJWID_CHAPTERS.find((ch) => ch.number === num) || TAJWID_CHAPTERS[0];
}

export function getSectionInChapter(
  chapter: TajwidChapter,
  sectionCode?: string
): TajwidSection {
  if (sectionCode) {
    const found = chapter.sections.find((s) => s.code === sectionCode);
    if (found) return found;
  }
  return chapter.sections[0];
}

export function getPrevNextChapter(currentNumber: number): {
  prev: TajwidChapter | null;
  next: TajwidChapter | null;
} {
  const idx = TAJWID_CHAPTERS.findIndex((c) => c.number === currentNumber);
  return {
    prev: idx > 0 ? TAJWID_CHAPTERS[idx - 1] : null,
    next: idx >= 0 && idx < TAJWID_CHAPTERS.length - 1 ? TAJWID_CHAPTERS[idx + 1] : null,
  };
}
