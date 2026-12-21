import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Volume2,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { getArticulationPointById } from '../../data/makhrajData';
import type { TajwidChapter, TajwidSection } from '../../data/tajwidCurriculum';

interface TajwidLessonPanelProps {
  chapter: TajwidChapter;
  sectionCode: string;
  onSelectSection: (code: string) => void;
  onPrevChapter?: () => void;
  onNextChapter?: () => void;
  prevChapterLabel?: string;
  nextChapterLabel?: string;
  onHighlightLetterId: (letterId: string) => void;
  onSpeakArabicSlow: (arabicText: string) => void;
  onSpeakGuideText: (text: string) => void;
  translateText: (text: { en: string; id: string }, cacheKey: string) => string;
  isRTL?: boolean;
  labels: {
    subSectionLabel: string;
    keyPointsLabel: string;
    examplesLabel: string;
    listenArabicLabel: string;
    listenGuideLabel: string;
    highlight3dHint: string;
    prevChapterLabel: string;
    nextChapterLabel: string;
    teacherBadge: string;
  };
}

const TajwidLessonPanel: React.FC<TajwidLessonPanelProps> = ({
  chapter,
  sectionCode,
  onSelectSection,
  onPrevChapter,
  onNextChapter,
  prevChapterLabel,
  nextChapterLabel,
  onHighlightLetterId,
  onSpeakArabicSlow,
  onSpeakGuideText,
  translateText,
  isRTL = false,
  labels,
}) => {
  const [sectionOpen, setSectionOpen] = useState(false);

  const activeSection: TajwidSection =
    chapter.sections.find((s) => s.code === sectionCode) || chapter.sections[0];
  const sectionIdx = chapter.sections.findIndex((s) => s.code === activeSection.code);

  useEffect(() => {
    setSectionOpen(false);
  }, [chapter.number, sectionCode]);

  const handlePrevSec = () => {
    if (sectionIdx > 0) {
      onSelectSection(chapter.sections[sectionIdx - 1].code);
    } else if (onPrevChapter) {
      onPrevChapter();
    }
  };

  const handleNextSec = () => {
    if (sectionIdx < chapter.sections.length - 1) {
      onSelectSection(chapter.sections[sectionIdx + 1].code);
    } else if (onNextChapter) {
      onNextChapter();
    }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-3.5">
      {/* Chapter Header */}
      <div className="space-y-1 pb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {chapter.number}. {translateText(chapter.title, `ch_${chapter.number}_title`)}
            </h2>
            {chapter.arabicTitle && (
              <p
                className="font-arabic text-base sm:text-lg text-emerald-700 dark:text-emerald-300 mt-0.5 leading-relaxed"
                dir="rtl"
                lang="ar"
              >
                {chapter.arabicTitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() =>
              onSpeakGuideText(
                `${translateText(activeSection.title, `sec_${activeSection.id}_title`)}. ${translateText(activeSection.summary, `sec_${activeSection.id}_sum`)}`
              )
            }
            aria-label={labels.listenGuideLabel}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold shrink-0 min-h-[38px]"
          >
            <Volume2 size={14} />
            <span className="hidden sm:inline">{labels.listenGuideLabel}</span>
          </button>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {translateText(chapter.summary, `ch_${chapter.number}_sum`)}
        </p>
      </div>

      {/* Compact Sub-section Select Dropdown with subtle backdrop-blur */}
      <div className={`relative ${sectionOpen ? 'z-30' : 'z-10'}`}>
        {sectionOpen && (
          <button
            type="button"
            aria-label="Close section selector"
            onClick={() => setSectionOpen(false)}
            className="fixed inset-0 z-20 bg-slate-950/25 backdrop-blur-[2px] cursor-default transition-opacity duration-200"
          />
        )}
        <button
          type="button"
          aria-expanded={sectionOpen}
          onClick={() => setSectionOpen((prev) => !prev)}
          className={`relative ${sectionOpen ? 'z-30' : 'z-10'} w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-start transition-all duration-200 min-h-[42px] ${
            sectionOpen
              ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-500'
              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
          }`}
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 block leading-none">
              {labels.subSectionLabel} {activeSection.code} ({sectionIdx + 1}/{chapter.sections.length})
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate block mt-0.5">
              {translateText(activeSection.title, `sec_${activeSection.id}_title`)}
            </span>
          </div>
          <ChevronDown
            size={16}
            className={`text-slate-500 shrink-0 transition-transform duration-200 ${sectionOpen ? 'rotate-180 text-emerald-600' : ''}`}
          />
        </button>

        {sectionOpen && (
          <div className="absolute z-30 top-full left-0 right-0 mt-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xl p-1.5 max-h-60 overflow-y-auto overscroll-contain space-y-1 animate-fade-in">
            {chapter.sections.map((sec) => {
              const active = sec.code === activeSection.code;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    onSelectSection(sec.code);
                    setSectionOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-start text-xs transition min-h-[38px] ${
                    active
                      ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">
                    <span className="tabular-nums font-bold me-1.5">{sec.code}</span>
                    {translateText(sec.title, `sec_${sec.id}_title`)}
                  </span>
                  {active && <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Section Content Card */}
      <div className="space-y-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 p-3.5 sm:p-4">
        <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
          {translateText(activeSection.summary, `sec_${activeSection.id}_sum`)}
        </p>

        {/* Key Points */}
        {activeSection.keyPoints.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {labels.keyPointsLabel}
            </p>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {activeSection.keyPoints.map((kp, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Sparkles size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{translateText(kp, `sec_${activeSection.id}_kp_${i}`)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Optional Reference Table */}
        {activeSection.table && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
                  {activeSection.table.headers.map((h, hi) => (
                    <th key={hi} className="px-3 py-2 font-bold text-start whitespace-nowrap">
                      {translateText(h, `sec_${activeSection.id}_th_${hi}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {activeSection.table.rows.map((row, ri) => (
                  <tr
                    key={ri}
                    onClick={() => {
                      if (row.focusLetterId) onHighlightLetterId(row.focusLetterId);
                      if (row.arabic) onSpeakArabicSlow(row.arabic);
                    }}
                    className={row.focusLetterId || row.arabic ? 'cursor-pointer hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30 transition' : ''}
                  >
                    <td className="px-3 py-2 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {row.arabic && (
                        <span className="font-arabic text-lg text-emerald-700 dark:text-emerald-300 me-1.5" dir="rtl" lang="ar">
                          {row.arabic}
                        </span>
                      )}
                      <span>{row.label}</span>
                    </td>
                    <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                      {translateText(row.col1, `sec_${activeSection.id}_tr_${ri}_c1`)}
                    </td>
                    <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                      {translateText(row.col2, `sec_${activeSection.id}_tr_${ri}_c2`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Interactive Arabic Examples (TTS slow + 3D highlight on click) */}
        {activeSection.examples.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {labels.examplesLabel}
            </p>
            <div className="space-y-2">
              {activeSection.examples.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    if (ex.focusLetterId) onHighlightLetterId(ex.focusLetterId);
                    onSpeakArabicSlow(ex.arabic);
                  }}
                  className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-start transition"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Volume2 size={13} className="text-emerald-600 shrink-0" />
                      <span className="truncate">{ex.latin}</span>
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                      {translateText(ex.meaning, `sec_${activeSection.id}_ex_${i}`)}
                    </p>
                  </div>
                  <span
                    className="font-arabic text-2xl sm:text-3xl text-emerald-700 dark:text-emerald-300 shrink-0 leading-relaxed"
                    dir="rtl"
                    lang="ar"
                  >
                    {ex.arabic}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quick Linked Letters -> Highlight directly on 3D head viewer */}
        {activeSection.linkedLetterIds && activeSection.linkedLetterIds.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {labels.highlight3dHint}
            </p>
            <div className="flex flex-wrap gap-1.5" dir="rtl">
              {activeSection.linkedLetterIds.map((lid) => {
                const pt = getArticulationPointById(lid);
                return (
                  <button
                    key={lid}
                    type="button"
                    onClick={() => {
                      onHighlightLetterId(pt.id);
                      onSpeakArabicSlow(pt.arabic);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-slate-800 dark:text-slate-100 transition min-h-[38px]"
                  >
                    <span className="font-arabic text-xl leading-none" lang="ar">
                      {pt.arabic}
                    </span>
                    <span dir="ltr" className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      {pt.latinName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Previous / Next Section or Chapter navigation */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={handlePrevSec}
          disabled={sectionIdx === 0 && !onPrevChapter}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 min-h-[40px]"
        >
          <ChevronLeft size={14} className={isRTL ? 'rotate-180' : ''} />
          <span className="truncate max-w-[120px] sm:max-w-[160px]">
            {sectionIdx > 0 ? chapter.sections[sectionIdx - 1].code : prevChapterLabel || labels.prevChapterLabel}
          </span>
        </button>

        <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
          {activeSection.code}
        </span>

        <button
          type="button"
          onClick={handleNextSec}
          disabled={sectionIdx === chapter.sections.length - 1 && !onNextChapter}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 min-h-[40px]"
        >
          <span className="truncate max-w-[120px] sm:max-w-[160px]">
            {sectionIdx < chapter.sections.length - 1
              ? chapter.sections[sectionIdx + 1].code
              : nextChapterLabel || labels.nextChapterLabel}
          </span>
          <ChevronRight size={14} className={isRTL ? 'rotate-180' : ''} />
        </button>
      </div>

      <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        <ShieldCheck size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>{labels.teacherBadge}</span>
      </p>
    </div>
  );
};

export default TajwidLessonPanel;
