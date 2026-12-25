import React from 'react';
import { toArabicNumerals } from '../../utils/arabicNumbers';
import { renderTajwidArabic } from '../../utils/mushafSettings';

const FONT_SIZE_CLASS_MAP: Record<number, string> = {
  20: 'text-[20px]',
  22: 'text-[22px]',
  24: 'text-[24px]',
  26: 'text-[26px]',
  28: 'text-[28px]',
  30: 'text-[30px]',
  32: 'text-[32px]',
  34: 'text-[34px]',
  36: 'text-[36px]',
  38: 'text-[38px]',
  40: 'text-[40px]',
  42: 'text-[42px]',
  44: 'text-[44px]',
  46: 'text-[46px]',
  48: 'text-[48px]',
  50: 'text-[50px]',
  52: 'text-[52px]',
  56: 'text-[56px]',
  60: 'text-[60px]',
  64: 'text-[64px]',
  68: 'text-[68px]',
  72: 'text-[72px]',
  76: 'text-[76px]',
  80: 'text-[80px]',
  84: 'text-[84px]',
  88: 'text-[88px]',
  92: 'text-[92px]',
  96: 'text-[96px]',
  100: 'text-[100px]',
};

interface RtlHighlightedAyahProps {
  verseText: string;
  isPlaying: boolean;
  progress: number;
  activeWordIndex?: number;
  ayahNumberInSurah: number;
  ayahCircleAriaLabel: string;
  fontSize: number;
  fontFamilyClass?: string;
  scriptMode?: 'usmani' | 'tajwid';
  onAyahClick?: () => void;
}

export const RtlHighlightedAyah: React.FC<RtlHighlightedAyahProps> = ({
  verseText,
  isPlaying,
  progress,
  activeWordIndex,
  ayahNumberInSurah,
  ayahCircleAriaLabel,
  fontSize,
  fontFamilyClass = 'font-arabic',
  scriptMode = 'usmani',
  onAyahClick,
}) => {
  const fontSizeClass = FONT_SIZE_CLASS_MAP[fontSize] || '';
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const useInlineSize = !fontSizeClass;

  if (!isPlaying) {
    return (
      <div className="text-right">
        <p
          role={onAyahClick ? 'button' : undefined}
          tabIndex={onAyahClick ? 0 : undefined}
          onClick={onAyahClick}
          onKeyDown={(e) => {
            if (onAyahClick && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onAyahClick();
            }
          }}
          className={`${fontFamilyClass} leading-[2.6] sm:leading-[2.8] text-slate-900 dark:text-slate-100 break-words ${fontSizeClass} ${
            onAyahClick ? 'cursor-pointer rounded-xl hover:bg-[#e8f3ec]/50 dark:hover:bg-emerald-900/20 px-1 transition-colors' : ''
          }`}
          style={useInlineSize ? { fontSize: `${fontSize}px` } : undefined}
          dir="rtl"
          lang="ar"
        >
          {scriptMode === 'tajwid' ? renderTajwidArabic(verseText) : verseText}
          <span className="ayah-circle" aria-label={ayahCircleAriaLabel}>
            {toArabicNumerals(ayahNumberInSurah)}
          </span>
        </p>
      </div>
    );
  }

  const tokens = verseText.trim().split(/(\s+)/);
  const words = tokens.filter((tok) => tok.trim().length > 0);
  const totalWords = Math.max(1, words.length);
  const activeWordIdx =
    typeof activeWordIndex === 'number' && Number.isFinite(activeWordIndex)
      ? Math.max(0, Math.min(totalWords - 1, Math.floor(activeWordIndex)))
      : Math.min(totalWords - 1, Math.floor(clampedProgress * totalWords));

  let currentWordCounter = -1;
  const fillWidth = Math.max(4, Math.round(clampedProgress * 100));

  return (
    <div className="text-right space-y-2">
      <p
        role={onAyahClick ? 'button' : undefined}
        tabIndex={onAyahClick ? 0 : undefined}
        onClick={onAyahClick}
        onKeyDown={(e) => {
          if (onAyahClick && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onAyahClick();
          }
        }}
        className={`${fontFamilyClass} leading-[2.6] sm:leading-[2.8] text-slate-900 dark:text-slate-100 break-words ${fontSizeClass} ${
          onAyahClick ? 'cursor-pointer rounded-xl hover:bg-[#e8f3ec]/50 dark:hover:bg-emerald-900/20 px-1 transition-colors' : ''
        }`}
        style={useInlineSize ? { fontSize: `${fontSize}px` } : undefined}
        dir="rtl"
        lang="ar"
      >
        {tokens.map((tok, i) => {
          if (tok.trim().length === 0) {
            return <React.Fragment key={`ws-${i}`}>{tok}</React.Fragment>;
          }
          currentWordCounter += 1;
          const idx = currentWordCounter;
          const isCurrent = idx === activeWordIdx;
          const isRecited = idx < activeWordIdx;

          return (
            <span
              key={`w-${i}`}
              className={
                isCurrent
                  ? 'bg-amber-300/85 dark:bg-amber-500/45 text-emerald-950 dark:text-white rounded-md px-1 ring-2 ring-amber-400/70 dark:ring-amber-400/50 transition-all duration-150'
                  : isRecited
                  ? 'bg-emerald-200/70 dark:bg-emerald-700/40 text-emerald-950 dark:text-emerald-100 rounded-md px-0.5 transition-colors duration-200'
                  : 'transition-colors duration-200'
              }
            >
              {scriptMode === 'tajwid' ? renderTajwidArabic(tok) : tok}
            </span>
          );
        })}
        <span className="ayah-circle" aria-label={ayahCircleAriaLabel}>
          {toArabicNumerals(ayahNumberInSurah)}
        </span>
      </p>

      {/* Right-to-Left progress sweep indicator for active playing ayah */}
      <div className="w-full h-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 100 2" preserveAspectRatio="none" className="w-full h-full block">
          <rect
            x={100 - fillWidth}
            y="0"
            width={fillWidth}
            height="2"
            rx="1"
            className="fill-emerald-600 dark:fill-amber-400"
          />
        </svg>
      </div>
    </div>
  );
};
