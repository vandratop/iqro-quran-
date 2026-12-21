import React, { useEffect, useState } from 'react';
import { ChevronDown, Check, BookOpen, Layers, X } from 'lucide-react';
import {
  TAJWID_STAGES,
  getChaptersByStage,
  getStageById,
  type TajwidChapter,
  type TajwidStageId,
} from '../../data/tajwidCurriculum';

interface MakhrajCurriculumDropdownProps {
  selectedStageId: TajwidStageId;
  selectedChapter: TajwidChapter;
  contentLang: 'en' | 'id';
  isRTL?: boolean;
  onSelectStage: (stageId: TajwidStageId) => void;
  onSelectChapter: (chapterNumber: number) => void;
  translateText: (text: { en: string; id: string }, cacheKey: string) => string;
  labels: {
    stagePrefix: string;
    chapterLabel: string;
    selectStageTitle: string;
    selectChapterTitle: string;
    closeLabel: string;
    sectionsCountLabel: string;
  };
}

const MakhrajCurriculumDropdown: React.FC<MakhrajCurriculumDropdownProps> = ({
  selectedStageId,
  selectedChapter,
  contentLang,
  isRTL = false,
  onSelectStage,
  onSelectChapter,
  translateText,
  labels,
}) => {
  const [openMenu, setOpenMenu] = useState<'stage' | 'chapter' | null>(null);

  const activeStage = getStageById(selectedStageId);
  const stageChapters = getChaptersByStage(selectedStageId);

  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openMenu]);

  return (
    <div
      className={`relative ${openMenu ? 'z-30' : 'z-10'}`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Subtle backdrop-blur overlay behind the open dropdown so visual focus stays crisp */}
      {openMenu && (
        <button
          type="button"
          aria-label={labels.closeLabel}
          onClick={() => setOpenMenu(null)}
          className="fixed inset-0 z-20 bg-slate-950/35 backdrop-blur-sm transition-opacity duration-200 cursor-default"
        />
      )}

      {/* Compact side-by-side select triggers (low vertical footprint on mobile) */}
      <div className={`relative ${openMenu ? 'z-30' : 'z-10'} grid grid-cols-1 sm:grid-cols-2 gap-2`}>
        {/* Stage selector */}
        <button
          type="button"
          aria-expanded={openMenu === 'stage'}
          aria-haspopup="listbox"
          onClick={() => setOpenMenu((prev) => (prev === 'stage' ? null : 'stage'))}
          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-start transition-all duration-200 min-h-[42px] w-full ${
            openMenu === 'stage'
              ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-500 ring-2 ring-emerald-500/20'
              : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-6 h-6 rounded-lg text-white text-[11px] font-bold flex items-center justify-center shrink-0"
              style={{ backgroundColor: activeStage.accentHex }}
            >
              {activeStage.order}
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 leading-none">
                {labels.stagePrefix} {activeStage.order} · ({activeStage.chapterRange[0]}–{activeStage.chapterRange[1]})
              </p>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5 leading-tight">
                {translateText(activeStage.label, `stg_${activeStage.id}_lbl`)}
              </p>
            </div>
          </div>
          <ChevronDown
            size={16}
            className={`text-slate-500 shrink-0 transition-transform duration-200 ${
              openMenu === 'stage' ? 'rotate-180 text-emerald-600' : ''
            }`}
          />
        </button>

        {/* Chapter selector (1–29 grouped inside active stage, with quick switch) */}
        <button
          type="button"
          aria-expanded={openMenu === 'chapter'}
          aria-haspopup="listbox"
          onClick={() => setOpenMenu((prev) => (prev === 'chapter' ? null : 'chapter'))}
          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-start transition-all duration-200 min-h-[42px] w-full ${
            openMenu === 'chapter'
              ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-500 ring-2 ring-emerald-500/20'
              : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 leading-none">
                {labels.chapterLabel} {selectedChapter.number}/29 · {selectedChapter.sections.length} {labels.sectionsCountLabel}
              </p>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5 leading-tight">
                {translateText(selectedChapter.menuLabel, `ch_${selectedChapter.number}_menu`)}
              </p>
            </div>
          </div>
          <ChevronDown
            size={16}
            className={`text-slate-500 shrink-0 transition-transform duration-200 ${
              openMenu === 'chapter' ? 'rotate-180 text-emerald-600' : ''
            }`}
          />
        </button>

        {/* Floating Dropdown Panel: Stages */}
        {openMenu === 'stage' && (
          <div
            role="listbox"
            className="sm:col-span-2 absolute z-30 top-full left-0 right-0 mt-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl overflow-hidden max-h-[65vh] flex flex-col animate-fade-in"
          >
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                <Layers size={14} className="text-emerald-600" />
                <span>{labels.selectStageTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                aria-label={labels.closeLabel}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
              >
                <X size={15} />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain p-2 space-y-1">
              {TAJWID_STAGES.map((stage) => {
                const active = stage.id === selectedStageId;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onSelectStage(stage.id);
                      setOpenMenu(null);
                    }}
                    className={`w-full flex items-start justify-between gap-3 p-3 rounded-xl border text-start transition-all duration-150 ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-600'
                        : 'bg-transparent border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                        style={{ backgroundColor: stage.accentHex }}
                      >
                        {stage.order}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {translateText(stage.label, `stg_${stage.id}_lbl`)}
                          <span className="ms-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                            ({stage.chapterRange[0]}–{stage.chapterRange[1]})
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug mt-0.5">
                          {translateText(stage.subtitle, `stg_${stage.id}_sub`) || stage.subtitle[contentLang]}
                        </p>
                      </div>
                    </div>
                    {active && <Check size={16} className="text-emerald-600 shrink-0 mt-1" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Floating Dropdown Panel: Chapters inside selected stage */}
        {openMenu === 'chapter' && (
          <div
            role="listbox"
            className="sm:col-span-2 absolute z-30 top-full left-0 right-0 mt-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl overflow-hidden max-h-[65vh] flex flex-col animate-fade-in"
          >
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                <BookOpen size={14} className="text-emerald-600" />
                <span>
                  {labels.selectChapterTitle} · {translateText(activeStage.label, `stg_${activeStage.id}_lbl`)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                aria-label={labels.closeLabel}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
              >
                <X size={15} />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {stageChapters.map((ch) => {
                const active = ch.number === selectedChapter.number;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onSelectChapter(ch.number);
                      setOpenMenu(null);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-start transition-all duration-150 min-h-[44px] ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-600 text-emerald-900 dark:text-emerald-100'
                        : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200/70 dark:border-slate-700/70 text-slate-800 dark:text-slate-200 hover:border-emerald-400'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">
                        {translateText(ch.menuLabel, `ch_${ch.number}_menu`)}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                        {ch.sections.length} {labels.sectionsCountLabel}
                        {ch.arabicTitle ? ` · ${ch.arabicTitle}` : ''}
                      </p>
                    </div>
                    {active && <Check size={15} className="text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MakhrajCurriculumDropdown;
