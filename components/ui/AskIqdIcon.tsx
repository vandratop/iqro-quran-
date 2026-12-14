import React from 'react';

/**
 * Custom crisp SVG emblem for "Ask IQD" (IQRO Quran Digital AI Assistant).
 * Designed cleanly without external image assets so it scales crisply in Footer & Dashboard.
 */
export const AskIqdSvgIcon: React.FC<{ className?: string; size?: number }> = ({
  className = 'w-6 h-6',
  size,
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    fill="none"
    width={size}
    height={size}
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="askIqdBgGrad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#036666" />
        <stop offset="55%" stopColor="#0D9488" />
        <stop offset="100%" stopColor="#14B8A6" />
      </linearGradient>
      <linearGradient id="askIqdGoldGrad" x1="28" y1="6" x2="42" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="100%" stopColor="#D4AF37" />
      </linearGradient>
    </defs>

    {/* Chat bubble body */}
    <path
      d="M10 10C10 7.79 11.79 6 14 6H34C36.21 6 38 7.79 38 10V28C38 30.21 36.21 32 34 32H21.5L13.2 38.8C12.24 39.59 10.8 38.91 10.8 37.66V32H14C11.79 32 10 30.21 10 28V10Z"
      fill="url(#askIqdBgGrad)"
      stroke="#CCFBF1"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />

    {/* Stylized Open Quran pages inside bubble */}
    <path
      d="M15.5 16.2C18.5 16.2 21.5 17.3 24 19.2C26.5 17.3 29.5 16.2 32.5 16.2V25.5C29.5 25.5 26.5 26.6 24 28.3C21.5 26.6 18.5 25.5 15.5 25.5V16.2Z"
      fill="#FFFFFF"
      fillOpacity="0.95"
    />
    <path d="M24 19.2V28.3" stroke="#036666" strokeWidth="1.6" strokeLinecap="round" />

    {/* IQD AI 4-point Sparkle badge */}
    <path
      d="M36 5L37.4 9.6L42 11L37.4 12.4L36 17L34.6 12.4L30 11L34.6 9.6L36 5Z"
      fill="url(#askIqdGoldGrad)"
      stroke="#036666"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
  </svg>
);

export default AskIqdSvgIcon;
