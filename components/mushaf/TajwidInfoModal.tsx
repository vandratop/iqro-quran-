import React from 'react';
import { X, Check } from 'lucide-react';
import { getMushafUI, MushafUIStrings } from '../../utils/mushafI18n';

export interface Tajwid8Rule {
  id: string;
  hex: string;
  titleKey: keyof MushafUIStrings;
  descKey: keyof MushafUIStrings;
}

export const TAJWID_8_RULES: Tajwid8Rule[] = [
  {
    id: 'idgham',
    hex: '#9ca3af',
    titleKey: 'tajwid8IdghamTitle',
    descKey: 'tajwid8IdghamDesc',
  },
  {
    id: 'mad2',
    hex: '#ca8a04',
    titleKey: 'tajwid8Mad2Title',
    descKey: 'tajwid8Mad2Desc',
  },
  {
    id: 'mad246',
    hex: '#f97316',
    titleKey: 'tajwid8Mad246Title',
    descKey: 'tajwid8Mad246Desc',
  },
  {
    id: 'mad45',
    hex: '#ef4444',
    titleKey: 'tajwid8Mad45Title',
    descKey: 'tajwid8Mad45Desc',
  },
  {
    id: 'mad6',
    hex: '#991b1b',
    titleKey: 'tajwid8Mad6Title',
    descKey: 'tajwid8Mad6Desc',
  },
  {
    id: 'ikhfa',
    hex: '#16a34a',
    titleKey: 'tajwid8IkhfaTitle',
    descKey: 'tajwid8IkhfaDesc',
  },
  {
    id: 'qalqalah',
    hex: '#0ea5e9',
    titleKey: 'tajwid8QalqalahTitle',
    descKey: 'tajwid8QalqalahDesc',
  },
  {
    id: 'tafkhim',
    hex: '#4338ca',
    titleKey: 'tajwid8TafkhimTitle',
    descKey: 'tajwid8TafkhimDesc',
  },
];

interface TajwidInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  isTajwidActive: boolean;
  onToggleTajwid: () => void;
  languageCode?: string;
}

export const TajwidInfoModal: React.FC<TajwidInfoModalProps> = ({
  isOpen,
  onClose,
  isTajwidActive,
  onToggleTajwid,
  languageCode,
}) => {
  if (!isOpen) return null;
  const ui = getMushafUI(languageCode);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ui.tajwidModalTitle}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[88dvh] bg-white dark:bg-dark-blue-card rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {ui.tajwidModalTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              {ui.tajwidModalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeLabel}
            className="p-2 -mr-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#f1f6f3] dark:bg-slate-800/80 border border-[#dce6df] dark:border-slate-700">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              {ui.tajwidToggleLabel}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isTajwidActive}
              onClick={onToggleTajwid}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                isTajwidActive
                  ? 'bg-[#146c43] text-white shadow-sm'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {isTajwidActive && <Check size={13} strokeWidth={3} />}
              {isTajwidActive ? ui.tajwidOnLabel : ui.tajwidOffLabel}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 divide-y divide-slate-100 dark:divide-slate-800">
            {TAJWID_8_RULES.map((rule) => (
              <div key={rule.id} className="flex items-start gap-3 px-4 py-3">
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0 mt-1"
                  style={{ backgroundColor: rule.hex }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {ui[rule.titleKey]}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                    {ui[rule.descKey]}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400 pt-1">
            {ui.tajwidNote}
          </p>
        </div>
      </div>
    </div>
  );
};
