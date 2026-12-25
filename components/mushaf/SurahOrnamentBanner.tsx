import React from 'react';

interface SurahOrnamentBannerProps {
  arabicTitle: string;
  accentColor?: string;
  className?: string;
}

/**
 * Ornate green Islamic geometric/floral Surah banner inspired by classic
 * printed Madinah Mushaf layouts (Screenshots 2 & 4). Keeps a clean white
 * center cartouche so the calligraphic Arabic Surah title is always sharp
 * and never obscured by decorative borders.
 */
export const SurahOrnamentBanner: React.FC<SurahOrnamentBannerProps> = ({
  arabicTitle,
  accentColor = '#0f6e44',
  className = '',
}) => {
  const cleanTitle = arabicTitle.trim();

  return (
    <div
      className={`relative w-full max-w-[600px] mx-auto select-none ${className}`}
      aria-label={cleanTitle}
    >
      <div
        className="relative flex items-center justify-center rounded-lg border-[1.5px] overflow-hidden bg-white dark:bg-[#0d2219]"
        style={{
          borderColor: accentColor,
          minHeight: '46px',
        }}
      >
        {/* Left ornate floral/geometric panel */}
        <div
          className="hidden sm:block w-[24%] h-full absolute left-0 inset-y-0 pointer-events-none"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 160 54"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <rect width="160" height="54" fill={accentColor} />
            {/* Inner scalloped frame border */}
            <rect
              x="4"
              y="4"
              width="152"
              height="46"
              fill="none"
              stroke="#d7f3e4"
              strokeWidth="1.2"
              opacity="0.85"
            />
            {/* Three floral medallions */}
            {[28, 80, 132].map((cx) => (
              <g key={cx} transform={`translate(${cx}, 27)`}>
                <polygon
                  points="0,-16 6,-6 16,0 6,6 0,16 -6,6 -16,0 -6,-6"
                  fill="#b7e9ce"
                  opacity="0.92"
                />
                <polygon
                  points="0,-11 4,-4 11,0 4,4 0,11 -4,4 -11,0 -4,-4"
                  fill={accentColor}
                />
                <circle r="4.2" fill="#e8faf0" />
                <circle r="1.8" fill={accentColor} />
              </g>
            ))}
            {/* Connecting vines */}
            <path
              d="M12,27 Q40,8 54,27 T106,27 T148,27"
              fill="none"
              stroke="#dff7ea"
              strokeWidth="1.2"
              opacity="0.7"
            />
            <path
              d="M12,27 Q40,46 54,27 T106,27 T148,27"
              fill="none"
              stroke="#dff7ea"
              strokeWidth="1.2"
              opacity="0.7"
            />
          </svg>
        </div>

        {/* Compact mobile left ornament */}
        <div
          className="sm:hidden w-[18%] h-full absolute left-0 inset-y-0 pointer-events-none"
          aria-hidden="true"
        >
          <svg viewBox="0 0 80 54" preserveAspectRatio="none" className="w-full h-full">
            <rect width="80" height="54" fill={accentColor} />
            <rect x="3" y="4" width="74" height="46" fill="none" stroke="#d7f3e4" strokeWidth="1.2" opacity="0.85" />
            <g transform="translate(40, 27)">
              <polygon
                points="0,-15 5,-5 15,0 5,5 0,15 -5,5 -15,0 -5,-5"
                fill="#b7e9ce"
                opacity="0.95"
              />
              <circle r="4" fill={accentColor} />
              <circle r="1.6" fill="#e8faf0" />
            </g>
          </svg>
        </div>

        {/* Center white cartouche framing Arabic calligraphy */}
        <div
          className="relative z-10 flex items-center justify-center px-5 sm:px-8 py-1.5 bg-white dark:bg-[#0d2219] border-x-[1.5px] rounded-full shadow-[inset_0_0_0_1px_rgba(15,110,68,0.18)] max-w-[66%] sm:max-w-[56%]"
          style={{ borderColor: accentColor }}
        >
          <span
            dir="rtl"
            lang="ar"
            className="font-mushaf-amiri text-[22px] sm:text-[26px] leading-[1.35] text-slate-900 dark:text-emerald-100 whitespace-nowrap"
          >
            {cleanTitle}
          </span>
        </div>

        {/* Compact mobile right ornament */}
        <div
          className="sm:hidden w-[18%] h-full absolute right-0 inset-y-0 pointer-events-none"
          aria-hidden="true"
        >
          <svg viewBox="0 0 80 54" preserveAspectRatio="none" className="w-full h-full">
            <rect width="80" height="54" fill={accentColor} />
            <rect x="3" y="4" width="74" height="46" fill="none" stroke="#d7f3e4" strokeWidth="1.2" opacity="0.85" />
            <g transform="translate(40, 27)">
              <polygon
                points="0,-15 5,-5 15,0 5,5 0,15 -5,5 -15,0 -5,-5"
                fill="#b7e9ce"
                opacity="0.95"
              />
              <circle r="4" fill={accentColor} />
              <circle r="1.6" fill="#e8faf0" />
            </g>
          </svg>
        </div>

        {/* Right ornate floral/geometric panel */}
        <div
          className="hidden sm:block w-[24%] h-full absolute right-0 inset-y-0 pointer-events-none"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 160 54"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <rect width="160" height="54" fill={accentColor} />
            <rect
              x="4"
              y="4"
              width="152"
              height="46"
              fill="none"
              stroke="#d7f3e4"
              strokeWidth="1.2"
              opacity="0.85"
            />
            {[28, 80, 132].map((cx) => (
              <g key={cx} transform={`translate(${cx}, 27)`}>
                <polygon
                  points="0,-16 6,-6 16,0 6,6 0,16 -6,6 -16,0 -6,-6"
                  fill="#b7e9ce"
                  opacity="0.92"
                />
                <polygon
                  points="0,-11 4,-4 11,0 4,4 0,11 -4,4 -11,0 -4,-4"
                  fill={accentColor}
                />
                <circle r="4.2" fill="#e8faf0" />
                <circle r="1.8" fill={accentColor} />
              </g>
            ))}
            <path
              d="M12,27 Q40,8 54,27 T106,27 T148,27"
              fill="none"
              stroke="#dff7ea"
              strokeWidth="1.2"
              opacity="0.7"
            />
            <path
              d="M12,27 Q40,46 54,27 T106,27 T148,27"
              fill="none"
              stroke="#dff7ea"
              strokeWidth="1.2"
              opacity="0.7"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
