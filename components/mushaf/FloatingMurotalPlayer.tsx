import React, { useState } from 'react';
import {
  Play,
  Pause,
  X,
  MoreHorizontal,
  SkipBack,
  SkipForward,
  Repeat,
  Settings2,
} from 'lucide-react';

import { getMushafUI } from '../../utils/mushafI18n';

interface FloatingMurotalPlayerProps {
  visible: boolean;
  isPlaying: boolean;
  surahName: string;
  ayahLabel: string;
  qoriName: string;
  progress: number;
  playbackRate: number;
  repeatMode: boolean;
  languageCode?: string;
  onTogglePlay: () => void;
  onPrevAyah?: () => void;
  onNextAyah?: () => void;
  onToggleRepeat: () => void;
  onCycleSpeed: () => void;
  onOpenSettings?: () => void;
  onClose: () => void;
}

export const FloatingMurotalPlayer: React.FC<FloatingMurotalPlayerProps> = ({
  visible,
  isPlaying,
  surahName,
  ayahLabel,
  qoriName,
  progress,
  playbackRate,
  repeatMode,
  languageCode,
  onTogglePlay,
  onPrevAyah,
  onNextAyah,
  onToggleRepeat,
  onCycleSpeed,
  onOpenSettings,
  onClose,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  if (!visible) return null;

  const ui = getMushafUI(languageCode);
  const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));

  return (
    <div className="fixed bottom-[88px] md:bottom-6 left-3 sm:left-5 md:left-60 lg:left-[272px] z-[60] w-[calc(100%-24px)] max-w-[390px] animate-fade-in">
      {menuOpen && (
        <div className="mb-2 p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1">
            {onPrevAyah && (
              <button
                type="button"
                onClick={onPrevAyah}
                aria-label={ui.previousPage}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                <SkipBack size={16} />
              </button>
            )}
            {onNextAyah && (
              <button
                type="button"
                onClick={onNextAyah}
                aria-label={ui.nextPage}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                <SkipForward size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleRepeat}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-semibold transition-colors ${
                repeatMode
                  ? 'bg-[#e8f3ec] text-[#146c43] dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Repeat size={14} /> {ui.repeatLabel}
            </button>
            <button
              type="button"
              onClick={onCycleSpeed}
              className="px-2.5 py-1.5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 tabular-nums"
            >
              {playbackRate}×
            </button>
          </div>
          {onOpenSettings && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenSettings();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-semibold text-[#146c43] dark:text-emerald-400 hover:bg-[#e8f3ec] dark:hover:bg-emerald-900/30"
            >
              <Settings2 size={14} /> {ui.changeQori}
            </button>
          )}
        </div>
      )}

      <div className="relative bg-white/98 dark:bg-slate-900/98 backdrop-blur-md border border-[#e3eae5] dark:border-slate-700 rounded-full px-3 py-2 shadow-[0_10px_28px_rgba(15,23,42,0.16)] flex items-center gap-2.5 overflow-hidden">
        <div
          className="absolute bottom-0 left-4 right-4 h-[2.5px] bg-[#edf2ef] dark:bg-slate-800 overflow-hidden rounded-full"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#146c43] dark:bg-emerald-400 transition-all duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? ui.pauseFullSurah : ui.playFullSurah}
          className="w-10 h-10 rounded-full bg-[#edf2ef] dark:bg-slate-800 flex items-center justify-center shrink-0 hover:bg-[#e0ebe4] dark:hover:bg-slate-700 transition-colors"
        >
          <span className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center text-[#146c43] dark:text-emerald-400">
            {isPlaying ? (
              <Pause size={16} fill="currentColor" />
            ) : (
              <Play size={16} fill="currentColor" className="ml-0.5" />
            )}
          </span>
        </button>

        <div className="flex-1 min-w-0">
          <p className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate leading-tight">
            {surahName} · {ayahLabel}
          </p>
          <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {qoriName}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={ui.playerOptions}
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
        >
          <MoreHorizontal size={17} />
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label={ui.closePlayer}
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
        >
          <X size={17} />
        </button>
      </div>
    </div>
  );
};
