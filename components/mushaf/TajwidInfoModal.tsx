import React from 'react';
import { X, Check } from 'lucide-react';
import { getMushafUI } from '../../utils/mushafI18n';

interface TajwidInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  isTajwidActive: boolean;
  onToggleTajwid: () => void;
  languageCode?: string;
}

interface TajwidRuleItem {
  id: string;
  swatchHex: string;
  textColorClass: string;
  bgTintClass: string;
  exampleArabic: string;
  symbolLabel: string;
  titleKey: 'tajwidGhunnahTitle' | 'tajwidMaddTitle' | 'tajwidQalqalahTitle' | 'tajwidIkhfaTitle' | 'tajwidNormalTitle';
  descKey: 'tajwidGhunnahDesc' | 'tajwidMaddDesc' | 'tajwidQalqalahDesc' | 'tajwidIkhfaDesc' | 'tajwidNormalDesc';
}

const TAJWID_RULES: TajwidRuleItem[] = [
  {
    id: 'ghunnah',
    swatchHex: '#15803d',
    textColorClass: 'text-[#15803d] dark:text-emerald-400',
    bgTintClass: 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-900',
    exampleArabic: 'إِنَّ · ثُمَّ',
    symbolLabel: 'نّ / مّ',
    titleKey: 'tajwidGhunnahTitle',
    descKey: 'tajwidGhunnahDesc',
  },
  {
    id: 'madd',
    swatchHex: '#be123c',
    textColorClass: 'text-[#be123c] dark:text-rose-400',
    bgTintClass: 'bg-rose-50/80 dark:bg-rose-950/35 border-rose-200/80 dark:border-rose-900',
    exampleArabic: 'وَلَا الضَّالِّينَ',
    symbolLabel: 'ٓ / ٰ / ۤ',
    titleKey: 'tajwidMaddTitle',
    descKey: 'tajwidMaddDesc',
  },
  {
    id: 'qalqalah',
    swatchHex: '#0369a1',
    textColorClass: 'text-[#0369a1] dark:text-sky-400',
    bgTintClass: 'bg-sky-50/80 dark:bg-sky-950/35 border-sky-200/80 dark:border-sky-900',
    exampleArabic: 'أَحَدْ · يَقْطَعُونَ',
    symbolLabel: 'ق ط ب ج د (ْ)',
    titleKey: 'tajwidQalqalahTitle',
    descKey: 'tajwidQalqalahDesc',
  },
  {
    id: 'ikhfa',
    swatchHex: '#a16207',
    textColorClass: 'text-[#a16207] dark:text-amber-300',
    bgTintClass: 'bg-amber-50/80 dark:bg-amber-950/35 border-amber-200/80 dark:border-amber-900',
    exampleArabic: 'مِنْ قَبْلِ',
    symbolLabel: 'نْ / ـً ـٍ ـٌ',
    titleKey: 'tajwidIkhfaTitle',
    descKey: 'tajwidIkhfaDesc',
  },
  {
    id: 'normal',
    swatchHex: '#1e293b',
    textColorClass: 'text-slate-900 dark:text-slate-100',
    bgTintClass: 'bg-slate-50/90 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700',
    exampleArabic: 'بِسْمِ اللّٰهِ',
    symbolLabel: 'أ ب ت ...',
    titleKey: 'tajwidNormalTitle',
    descKey: 'tajwidNormalDesc',
  },
];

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
        className="w-full max-w-lg max-h-[88dvh] bg-white dark:bg-dark-blue-card rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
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
          {/* Quick Tajwid Highlight Toggle */}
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

          {/* Color Rules List */}
          <div className="space-y-2.5">
            {TAJWID_RULES.map((rule) => (
              <div
                key={rule.id}
                className={`p-3.5 rounded-2xl border flex items-start gap-3 ${rule.bgTintClass}`}
              >
                <span
                  className="w-5 h-5 rounded-full shrink-0 mt-0.5 ring-2 ring-white dark:ring-slate-900 shadow-sm"
                  style={{ backgroundColor: rule.swatchHex }}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className={`text-sm font-bold ${rule.textColorClass}`}>
                      {ui[rule.titleKey]}
                    </h3>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200">
                      {rule.symbolLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {ui[rule.descKey]}
                  </p>
                  <p
                    dir="rtl"
                    lang="ar"
                    className={`font-mushaf-amiri text-2xl leading-[1.85] text-right pt-0.5 ${rule.textColorClass}`}
                  >
                    {rule.exampleArabic}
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
