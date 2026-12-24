import React from 'react';
import {
  ChevronDown,
  List,
  BookOpen,
  Play,
  Pause,
  Settings,
  Maximize2,
  Minimize2,
  Info,
  Bookmark,
} from 'lucide-react';
import type { MushafReadingMode } from '../../utils/mushafSettings';
import { getMushafUI } from '../../utils/mushafI18n';

interface MushafHeaderBarProps {
  titleLabel: string;
  pageLabel?: string;
  juzLabel?: string;
  readingMode: MushafReadingMode;
  onChangeMode: (mode: MushafReadingMode) => void;
  onOpenSurahDropdown: () => void;
  onTogglePlaySurah: () => void;
  isPlayingSurah: boolean;
  onOpenInfo: () => void;
  onOpenSettings: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  isTajwidActive: boolean;
  onOpenTajwidInfo: () => void;
  languageCode?: string;
  surfaceStyle?: React.CSSProperties;
}

export const MushafHeaderBar: React.FC<MushafHeaderBarProps> = ({
  titleLabel,
  pageLabel,
  juzLabel,
  readingMode,
  onChangeMode,
  onOpenSurahDropdown,
  onTogglePlaySurah,
  isPlayingSurah,
  onOpenInfo,
  onOpenSettings,
  isFullscreen,
  onToggleFullscreen,
  isTajwidActive,
  onOpenTajwidInfo,
  languageCode,
  surfaceStyle,
}) => {
  const ui = getMushafUI(languageCode);

  return (
    <div
      style={surfaceStyle}
      className="sticky top-0 md:top-16 z-30 bg-[#fbfcf9]/95 dark:bg-dark-blue-card/95 backdrop-blur-md border-b border-[#dfe8e2] dark:border-slate-700/80 px-3 sm:px-5 pt-2.5 pb-2.5 shadow-sm rounded-b-2xl mb-4 transition-colors"
    >
      {/* Top Row: page/juz indicator on left, utility controls on right */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 min-w-0 truncate">
          {pageLabel && (
            <span className="inline-flex items-center gap-1 truncate">
              <Bookmark size={12} className="text-[#146c43] dark:text-emerald-400 shrink-0" />
              {pageLabel}
            </span>
          )}
          {pageLabel && juzLabel && <span className="text-slate-300 dark:text-slate-600">·</span>}
          {juzLabel && <span className="text-slate-500 dark:text-slate-400">{juzLabel}</span>}
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Fullscreen toggle */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? ui.fullscreenExit : ui.fullscreenEnter}
            aria-label={isFullscreen ? ui.fullscreenExit : ui.fullscreenEnter}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-[#edf2ef] dark:hover:bg-slate-800 transition-colors"
          >
            {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>

          {/* Round active/inactive Tajwid Color Guide button */}
          <button
            type="button"
            onClick={onOpenTajwidInfo}
            title={ui.tajwidInfoTitle}
            aria-label={ui.tajwidInfoTitle}
            className={`relative w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all active:scale-95 ${
              isTajwidActive
                ? 'border-[#146c43] bg-[#e8f3ec] dark:bg-emerald-950/60 dark:border-emerald-400 shadow-sm'
                : 'border-slate-300 dark:border-slate-600 bg-white/80 dark:bg-slate-800 hover:border-[#146c43]'
            }`}
          >
            {/* 4-dot mini color wheel representing color-coded Tajwid rules */}
            <span className="grid grid-cols-2 gap-[2px]" aria-hidden="true">
              <span className={`w-1.5 h-1.5 rounded-full ${isTajwidActive ? 'bg-[#15803d]' : 'bg-slate-400'}`} />
              <span className={`w-1.5 h-1.5 rounded-full ${isTajwidActive ? 'bg-[#be123c]' : 'bg-slate-400'}`} />
              <span className={`w-1.5 h-1.5 rounded-full ${isTajwidActive ? 'bg-[#0369a1]' : 'bg-slate-400'}`} />
              <span className={`w-1.5 h-1.5 rounded-full ${isTajwidActive ? 'bg-[#a16207]' : 'bg-slate-400'}`} />
            </span>
          </button>

          {/* Play Full Surah Murottal Button */}
          <button
            type="button"
            onClick={onTogglePlaySurah}
            title={isPlayingSurah ? ui.pauseFullSurah : ui.playFullSurah}
            aria-label={isPlayingSurah ? ui.pauseFullSurah : ui.playFullSurah}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
              isPlayingSurah
                ? 'bg-[#146c43] text-white shadow-sm ring-2 ring-[#146c43]/30'
                : 'text-[#146c43] dark:text-emerald-400 hover:bg-[#e8f3ec] dark:hover:bg-emerald-900/40'
            }`}
          >
            {isPlayingSurah ? <Pause size={17} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
          </button>

          {/* Circular Info (i) Tooltip Button */}
          <button
            type="button"
            onClick={onOpenInfo}
            title={ui.aboutSurah}
            aria-label={ui.aboutSurah}
            className="w-7 h-7 rounded-full bg-[#146c43] text-white flex items-center justify-center hover:bg-[#105736] active:scale-95 transition-all shadow-sm"
          >
            <Info size={16} strokeWidth={2.4} />
          </button>
        </div>
      </div>

      {/* Bottom Row: Surah Dropdown left + 4 Mode Pill Bar + Settings gear right */}
      <div className="flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
        <button
          type="button"
          onClick={onOpenSurahDropdown}
          aria-label={titleLabel}
          className="inline-flex items-center gap-1.5 py-1.5 px-2 -ml-2 rounded-xl hover:bg-[#edf2ef] dark:hover:bg-slate-800 transition-colors min-w-0 max-w-[58%] sm:max-w-none"
        >
          <span className="font-bold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight truncate">
            {titleLabel}
          </span>
          <ChevronDown size={18} className="text-slate-600 dark:text-slate-300 shrink-0" />
        </button>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <div
            role="tablist"
            aria-label={ui.readModeLabel}
            className="inline-flex items-center bg-[#edf2ef] dark:bg-slate-800 p-1 rounded-full border border-[#dce6df] dark:border-slate-700"
          >
            <button
              type="button"
              role="tab"
              aria-selected={readingMode === 'list'}
              onClick={() => onChangeMode('list')}
              title={ui.modeListTooltip}
              aria-label={ui.modeListTooltip}
              className={`w-9 h-8 sm:w-10 rounded-full flex items-center justify-center transition-all ${
                readingMode === 'list'
                  ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List size={17} strokeWidth={2.2} />
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={readingMode === 'flipbook'}
              onClick={() => onChangeMode('flipbook')}
              title={ui.modeFlipTooltip}
              aria-label={ui.modeFlipTooltip}
              className={`w-9 h-8 sm:w-10 rounded-full flex items-center justify-center transition-all ${
                readingMode === 'flipbook'
                  ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen size={17} strokeWidth={2.1} />
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={readingMode === 'arabic-pages'}
              onClick={() => onChangeMode('arabic-pages')}
              title={ui.modeArabicPagesTooltip}
              aria-label={ui.modeArabicPagesTooltip}
              className={`w-9 h-8 sm:w-10 rounded-full flex items-center justify-center transition-all ${
                readingMode === 'arabic-pages'
                  ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-5 h-5 rounded border text-[13px] font-bold leading-none ${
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
              className={`w-9 h-8 sm:w-10 rounded-full flex items-center justify-center transition-all ${
                readingMode === 'translation-pages'
                  ? 'bg-white dark:bg-slate-700 text-[#146c43] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-5 h-5 rounded border text-[11px] font-extrabold leading-none ${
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
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#146c43] dark:text-emerald-400 hover:bg-[#e8f3ec] dark:hover:bg-emerald-900/40 active:scale-95 transition-all"
          >
            <Settings size={21} strokeWidth={2.1} />
          </button>
        </div>
      </div>
    </div>
  );
};
