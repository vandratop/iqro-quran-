import React from 'react';
import {
  ChevronDown,
  List,
  BookOpen,
  Play,
  Pause,
  Settings,
  Info,
} from 'lucide-react';
import type { MushafReadingMode } from '../../utils/mushafSettings';
import { getMushafUI } from '../../utils/mushafI18n';

interface MushafHeaderBarProps {
  titleLabel: string;
  readingMode: MushafReadingMode;
  onChangeMode: (mode: MushafReadingMode) => void;
  onOpenSurahDropdown: () => void;
  onTogglePlaySurah: () => void;
  isPlayingSurah: boolean;
  onOpenInfo: () => void;
  onOpenSettings: () => void;
  languageCode?: string;
  surfaceStyle?: React.CSSProperties;
  // Optional legacy props kept harmlessly optional for backward compatibility
  pageLabel?: string;
  juzLabel?: string;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  isTajwidActive?: boolean;
  onOpenTajwidInfo?: () => void;
}

export const MushafHeaderBar: React.FC<MushafHeaderBarProps> = ({
  titleLabel,
  readingMode,
  onChangeMode,
  onOpenSurahDropdown,
  onTogglePlaySurah,
  isPlayingSurah,
  onOpenInfo,
  onOpenSettings,
  languageCode,
  surfaceStyle,
}) => {
  const ui = getMushafUI(languageCode);

  return (
    <div
      style={surfaceStyle}
      className="sticky top-[59px] sm:top-[73px] z-30 bg-[#fbfcf9]/96 dark:bg-dark-blue-card/96 backdrop-blur-md border-b border-[#dfe8e2] dark:border-slate-700/80 px-2.5 sm:px-4 py-2 shadow-sm rounded-b-2xl mb-3 transition-colors"
    >
      {/* Single Clean Row: [Surah Dropdown] [Info (i)] [Play] ... [4 Mode Pills] [Settings] */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-2 min-w-0">
        {/* Left group: Surah dropdown + Info + Play */}
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenSurahDropdown}
            aria-label={titleLabel}
            className="inline-flex items-center gap-1 py-1.5 px-2 rounded-xl hover:bg-[#edf2ef] dark:hover:bg-slate-800 transition-colors min-w-0 max-w-full"
          >
            <span className="font-bold text-[13.5px] sm:text-base text-slate-900 dark:text-white tracking-tight truncate">
              {titleLabel}
            </span>
            <ChevronDown size={16} className="text-slate-600 dark:text-slate-300 shrink-0" />
          </button>

          {/* Info / About Surah immediately to the right of Surah dropdown */}
          <button
            type="button"
            onClick={onOpenInfo}
            title={ui.aboutSurah}
            aria-label={ui.aboutSurah}
            className="w-7 h-7 rounded-full bg-[#146c43] text-white flex items-center justify-center hover:bg-[#105736] active:scale-95 transition-all shadow-sm shrink-0"
          >
            <Info size={14} strokeWidth={2.4} />
          </button>

          {/* Play Full Surah immediately to the right of Info icon */}
          <button
            type="button"
            onClick={onTogglePlaySurah}
            title={isPlayingSurah ? ui.pauseFullSurah : ui.playFullSurah}
            aria-label={isPlayingSurah ? ui.pauseFullSurah : ui.playFullSurah}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${
              isPlayingSurah
                ? 'bg-[#146c43] text-white shadow-sm ring-2 ring-[#146c43]/30'
                : 'text-[#146c43] dark:text-emerald-400 hover:bg-[#e8f3ec] dark:hover:bg-emerald-900/40'
            }`}
          >
            {isPlayingSurah ? (
              <Pause size={15} fill="currentColor" />
            ) : (
              <Play size={16} fill="currentColor" className="ml-0.5" />
            )}
          </button>
        </div>

        {/* Right group: 4 Mode Toggle Pills + Settings Gear */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <div
            role="tablist"
            aria-label={ui.readModeLabel}
            className="inline-flex items-center bg-[#edf2ef] dark:bg-slate-800 p-0.5 sm:p-1 rounded-full border border-[#dce6df] dark:border-slate-700"
          >
            <button
              type="button"
              role="tab"
              aria-selected={readingMode === 'list'}
              onClick={() => onChangeMode('list')}
              title={ui.modeListTooltip}
              aria-label={ui.modeListTooltip}
              className={`w-7 h-7 sm:w-9 sm:h-8 rounded-full flex items-center justify-center transition-all ${
                readingMode === 'list'
                  ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List size={15} strokeWidth={2.2} />
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={readingMode === 'flipbook'}
              onClick={() => onChangeMode('flipbook')}
              title={ui.modeFlipTooltip}
              aria-label={ui.modeFlipTooltip}
              className={`w-7 h-7 sm:w-9 sm:h-8 rounded-full flex items-center justify-center transition-all ${
                readingMode === 'flipbook'
                  ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen size={15} strokeWidth={2.1} />
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={readingMode === 'arabic-pages'}
              onClick={() => onChangeMode('arabic-pages')}
              title={ui.modeArabicPagesTooltip}
              aria-label={ui.modeArabicPagesTooltip}
              className={`w-7 h-7 sm:w-9 sm:h-8 rounded-full flex items-center justify-center transition-all ${
                readingMode === 'arabic-pages'
                  ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-[18px] h-[18px] rounded border text-[12px] font-bold leading-none ${
                  readingMode === 'arabic-pages'
                    ? 'border-[#146c43] dark:border-emerald-400'
                    : 'border-current'
                }`}
                style={{ fontFamily: "'Noto Naskh Arabic', serif" }}
              >
                ع
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={readingMode === 'translation-pages'}
              onClick={() => onChangeMode('translation-pages')}
              title={ui.modeTranslatePagesTooltip}
              aria-label={ui.modeTranslatePagesTooltip}
              className={`w-7 h-7 sm:w-9 sm:h-8 rounded-full flex items-center justify-center transition-all ${
                readingMode === 'translation-pages'
                  ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-[18px] h-[18px] rounded border text-[10px] font-extrabold leading-none ${
                  readingMode === 'translation-pages'
                    ? 'border-[#146c43] dark:border-emerald-400'
                    : 'border-current'
                }`}
              >
                T
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            title={ui.mushafSettings}
            aria-label={ui.mushafSettings}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#146c43] dark:text-emerald-400 hover:bg-[#e8f3ec] dark:hover:bg-emerald-900/40 active:scale-95 transition-all shrink-0"
          >
            <Settings size={19} strokeWidth={2.1} />
          </button>
        </div>
      </div>
    </div>
  );
};
