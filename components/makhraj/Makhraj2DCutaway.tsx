import React from 'react';
import {
  HIGHLIGHT_COORDINATES,
  type ArticulationPoint,
  type MakhrajHighlightId,
} from '../../data/makhrajData';
import type { AnatomyLayerVisibility } from '../three/makhrajAnatomyBuilder';

interface Makhraj2DCutawayProps {
  selectedPoint: ArticulationPoint;
  onSelectHighlight: (highlightId: MakhrajHighlightId) => void;
  layerVis: AnatomyLayerVisibility;
  showAirflow: boolean;
  animationPhase: 'initial' | 'contact' | 'airflow';
  lang: 'en' | 'id';
  captionText?: string;
  translateLabel?: (text: { en: string; id: string }, cacheKey: string) => string;
  zoomScale?: number;
  compact?: boolean;
  readingSize?: 'normal' | 'large' | 'extra-large';
  hideMarkerIdentity?: boolean;
  mysteryLabel?: string;
}

const Makhraj2DCutaway: React.FC<Makhraj2DCutawayProps> = ({
  selectedPoint,
  onSelectHighlight,
  layerVis,
  showAirflow,
  animationPhase,
  lang,
  captionText,
  translateLabel,
  zoomScale = 1,
  compact = false,
  readingSize = 'normal',
  hideMarkerIdentity = false,
  mysteryLabel = '?',
}) => {
  const tr = (text: { en: string; id: string }, key: string) =>
    translateLabel ? translateLabel(text, key) : text[lang];

  const activeId = selectedPoint.modelHighlightId;
  const activeCoord = HIGHLIGHT_COORDINATES[activeId];
  const activeLabel = hideMarkerIdentity
    ? mysteryLabel
    : tr(activeCoord.label, `hl_${activeId}`);
  const activePointName = hideMarkerIdentity
    ? mysteryLabel
    : tr(selectedPoint.subPoint, `pt_${selectedPoint.id}_sub`);
  const ptX = activeCoord.left.x;
  const ptY = activeCoord.left.y;

  const isNasal =
    selectedPoint.movementType === 'nasal_flow' ||
    selectedPoint.id === 'nun' ||
    selectedPoint.id === 'mim';
  const isOral = selectedPoint.movementType !== 'nasal_flow';

  // Position leader callout pill cleanly inside viewBox 0..100
  const labelOnRight = ptX < 50;
  const pillW = 39;
  const pillH = 9.4;
  const labelX = labelOnRight ? 58 : 3;
  const labelY = Math.max(4, Math.min(84, ptY - 6));
  const anchorX = labelOnRight ? labelX : labelX + pillW;

  // Dynamic tongue/lip motion synced to articulation phase
  const tongueLift =
    animationPhase === 'initial'
      ? 0
      : selectedPoint.movementType.startsWith('tongue_root') ||
        selectedPoint.movementType === 'tongue_mid'
      ? -3.4
      : selectedPoint.movementType.startsWith('tongue_tip')
      ? -2.3
      : 0;
  const tipForward =
    animationPhase === 'initial'
      ? 0
      : selectedPoint.movementType === 'tongue_tip_dental'
      ? -4.0
      : selectedPoint.movementType === 'tongue_tip_sibilant'
      ? -2.8
      : selectedPoint.movementType === 'tongue_tip_alveolar' ||
        selectedPoint.movementType === 'tongue_tip_gum'
      ? -2.2
      : 0;
  const backLift =
    animationPhase === 'initial'
      ? 0
      : selectedPoint.movementType === 'tongue_root_qaf' ||
        selectedPoint.movementType === 'tongue_root_kaf' ||
        selectedPoint.movementType === 'throat_upper'
      ? -3.8
      : 0;

  const lipShift =
    animationPhase === 'initial'
      ? 0
      : selectedPoint.movementType === 'lips_close'
      ? -2.2
      : selectedPoint.movementType === 'lips_round'
      ? -1.4
      : 0;

  const showOralFlow = showAirflow && layerVis.airflowHighlights && isOral && animationPhase === 'airflow';
  const showNasalFlow = showAirflow && layerVis.airflowHighlights && isNasal && animationPhase === 'airflow';

  const activeOrganSet = new Set(selectedPoint.organIds || []);
  const dimFactor = (organKeys: string[]) =>
    organKeys.some((k) => activeOrganSet.has(k as never)) ? 1 : 0.84;

  const shortCallout = activeLabel.length > 22 ? `${activeLabel.slice(0, 21)}…` : activeLabel;

  // Scale caption text smoothly with readingSize AND zoom level (bounded for comfortable readability)
  const clampedZoomFont = Math.min(1.22, Math.max(0.92, zoomScale * 0.98));
  const titleFontSizeClass =
    readingSize === 'extra-large'
      ? 'text-lg sm:text-xl md:text-2xl'
      : readingSize === 'large'
      ? 'text-base sm:text-lg md:text-xl'
      : 'text-sm sm:text-base md:text-lg';
  const descFontSizeClass =
    readingSize === 'extra-large'
      ? 'text-base sm:text-lg'
      : readingSize === 'large'
      ? 'text-sm sm:text-base'
      : 'text-xs sm:text-sm md:text-base';

  return (
    <div className="relative w-full h-full bg-gradient-to-b from-[#1c3a44] via-[#162f38] to-[#11242b] flex flex-col justify-between overflow-hidden select-none">
      {/* Main Friendly Illustrated 2D Cutaway SVG (calm low-glare teal studio backdrop) */}
      <div className="relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden p-1">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full max-h-full transition-transform duration-200 ease-out"
          style={{
            transform: `scale(${zoomScale})`,
            transformOrigin: '48% 52%',
          }}
          role="img"
          aria-label={`${selectedPoint.latinName} — ${activeLabel}`}
        >
          <defs>
            <radialGradient id="iqroFriendlyBg" cx="46%" cy="48%" r="48%">
              <stop offset="0%" stopColor="#2c5c69" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#162f38" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="iqroFriendlySkin" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde6d2" />
              <stop offset="60%" stopColor="#f2c9ab" />
              <stop offset="100%" stopColor="#e2aa87" />
            </linearGradient>
            <linearGradient id="iqroFriendlyBone" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffdf7" />
              <stop offset="100%" stopColor="#e6d6b5" />
            </linearGradient>
            <linearGradient id="iqroFriendlyTongue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="60%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#be123c" />
            </linearGradient>
            <linearGradient id="iqroFriendlyThroat" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="iqroFriendlyNasal" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
            <filter id="iqroFriendlyGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="1.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Soft circular halo behind head for gentle visual focus */}
          <circle cx="46" cy="50" r="45" fill="url(#iqroFriendlyBg)" />

          {/* OUTER HEAD SILHOUETTE (FRIENDLY, EYELESS PROFILE FACING LEFT) */}
          {layerVis.outerShell && (
            <g>
              <path
                d="M32,94 C31,82 32,76 34,72 C29,70 25,68 23,65 C22,63 23,61 21,60 C20,58.5 21,56.5 22.5,55.5 C20.5,54.2 19.5,52.2 21.5,50.8 C20.2,49.5 16.5,47.5 17.5,44.8 C19.5,40.5 23,37 22.5,33.5 C21.8,29.5 22.8,22.5 29.5,16.5 C38,9.5 54,9.5 64,17.5 C74,25.5 76,40 72,54 C69.5,62 65.5,72 67,94 Z"
                fill="url(#iqroFriendlySkin)"
                stroke="#7c4f35"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
              {/* Soft calm brow curve (no eyes, no lids, no sockets) */}
              <path
                d="M24,33 C28,31.5 34,32 39,34"
                fill="none"
                stroke="#9a684a"
                strokeWidth="0.65"
                opacity="0.55"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* SKULL, PALATE, SPINE & TEETH */}
          {layerVis.skullTeeth && (
            <g opacity={dimFactor(['hard_palate', 'upper_incisors', 'lower_incisors', 'upper_molars', 'upper_gums'])}>
              <path
                d="M26,27 C28.5,16 40,12 52,14 C64,16 70,28 69,43 C68.2,52 64.5,60 61,66"
                fill="none"
                stroke="url(#iqroFriendlyBone)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M26,27 C28.5,16 40,12 52,14 C64,16 70,28 69,43 C68.2,52 64.5,60 61,66"
                fill="none"
                stroke="#856f4d"
                strokeWidth="0.55"
                strokeLinecap="round"
              />
              {[54, 61, 68, 75, 82].map((vy, idx) => (
                <rect
                  key={vy}
                  x={57 + (idx > 2 ? 0.4 : 0)}
                  y={vy}
                  width="5.2"
                  height="5"
                  rx="1.6"
                  fill="url(#iqroFriendlyBone)"
                  stroke="#856f4d"
                  strokeWidth="0.5"
                />
              ))}
              <path
                d="M25,52.5 Q35,47.5 45,49.5 L44.5,52.2 Q35,50.3 25.6,55 Z"
                fill="url(#iqroFriendlyBone)"
                stroke="#715d3e"
                strokeWidth="0.55"
              />
              <path
                d="M24.5,67 C25.5,63.5 29,63 31,66 C31.5,69.5 27.5,72 25,70 Z"
                fill="url(#iqroFriendlyBone)"
                stroke="#715d3e"
                strokeWidth="0.55"
              />
              <path
                d="M24.8,54.5 L26.9,54.5 L26.4,59.2 L24.6,58.8 Z"
                fill="#ffffff"
                stroke="#475569"
                strokeWidth="0.5"
              />
              <path
                d="M25.1,62.1 L27,61.9 L27.2,65.7 L25.3,65.5 Z"
                fill="#ffffff"
                stroke="#475569"
                strokeWidth="0.5"
              />
              <g fill="#ffffff" stroke="#475569" strokeWidth="0.5">
                <rect x="30.5" y="53.4" width="3.1" height="2.9" rx="0.8" />
                <rect x="33.9" y="53" width="3.2" height="3" rx="0.8" />
                <rect x="37.4" y="52.6" width="3.1" height="2.9" rx="0.8" />
              </g>
            </g>
          )}

          {/* THROAT (AL-HALQ) */}
          {layerVis.throatTrachea && (
            <g opacity={dimFactor(['deep_throat', 'mid_throat', 'upper_throat', 'vocal_folds', 'epiglottis'])}>
              <path
                d="M44.5,45 C49.5,46 53.5,51 54,60 C54.5,71 54,82 54.5,93 L46.8,93 C46.3,82 46.6,70 46.3,61 C45.8,54 44,50 42,48 Z"
                fill="url(#iqroFriendlyThroat)"
                stroke="#064e3b"
                strokeWidth="0.7"
              />
              <path d="M48,72 L52.5,72 L52.5,93 L48,93 Z" fill="#064e3b" opacity="0.5" />
              {[74.5, 78, 81.5, 85, 88.5].map((ry) => (
                <line
                  key={ry}
                  x1="47.2"
                  y1={ry}
                  x2="53.3"
                  y2={ry}
                  stroke="#ecfdf5"
                  strokeWidth="0.95"
                  strokeLinecap="round"
                />
              ))}
              <path
                d="M44,64 C46.5,66.5 47.5,70.5 46,73.5"
                fill="none"
                stroke="#fef08a"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M47.8,79.5 L52.6,79.5"
                stroke="#ffffff"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* NASAL CAVITY (AL-KHAISYUM) & VELUM */}
          {layerVis.nasalCavity && (
            <g opacity={dimFactor(['nasal_cavity', 'soft_palate'])}>
              <path
                d="M21,46.8 C25,40 34,37.2 43,39.8 C48.2,41.3 51.6,45.4 52.1,50.8 C46.5,48.6 39,46.4 31.5,47.5 C26.5,48.2 22.8,48.2 21,46.8 Z"
                fill="url(#iqroFriendlyNasal)"
                stroke="#0369a1"
                strokeWidth="0.8"
              />
              <path
                d="M26.5,43.2 Q34.5,41.1 42.5,43"
                fill="none"
                stroke="#075985"
                strokeWidth="0.9"
                strokeLinecap="round"
                opacity="0.6"
              />
              <path
                d={
                  isNasal && animationPhase !== 'initial'
                    ? 'M44.5,50.5 Q47,54 45.8,59.5'
                    : 'M44.5,50.5 Q48.2,52.5 48.8,57'
                }
                fill="none"
                stroke="#fb7185"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* TONGUE (AL-LISAN) & LIPS (ASY-SYAFATAN) */}
          {layerVis.tongueOral && (
            <g>
              <path
                d={`M ${28 + tipForward},${60 + tongueLift * 0.5}
                    C ${28.5 + tipForward * 0.6},${55 + tongueLift} ${36},${52 + backLift * 0.5 + tongueLift * 0.5} ${42.5},${55 + backLift}
                    C 45.5,57 46.5,63 45.2,69
                    C 42,72 34.5,71 30.5,66.5
                    C 28.5,64 27.6,62 ${28 + tipForward},${60 + tongueLift * 0.5} Z`}
                fill="url(#iqroFriendlyTongue)"
                stroke="#881337"
                strokeWidth="0.75"
                opacity={dimFactor(['tongue_root', 'tongue_mid', 'tongue_edge', 'tongue_tip'])}
                style={{ transition: 'all 420ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
              <path
                d="M 21.5,55.2 Q 24,54.5 25.1,56.8 Q 24.5,59.2 21.8,58.6 Z"
                fill="#e11d48"
                stroke="#881337"
                strokeWidth="0.55"
                opacity={dimFactor(['upper_lip', 'lower_lip'])}
                transform={`translate(0 ${lipShift * -0.45})`}
                style={{ transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
              <path
                d="M 21.5,61.6 Q 24.4,60.8 25.3,63.2 Q 24.4,65.5 21.6,64.6 Z"
                fill="#e11d48"
                stroke="#881337"
                strokeWidth="0.55"
                opacity={dimFactor(['upper_lip', 'lower_lip'])}
                transform={`translate(0 ${lipShift})`}
                style={{ transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
            </g>
          )}

          {/* AIRFLOW LINES */}
          {showOralFlow && (
            <path
              d="M49.5,82 C49.5,70 49,59 44.5,54 C39,50 31,52 24,57 L12,58.5"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeDasharray="3 2.5"
            >
              <animate attributeName="stroke-dashoffset" from="11" to="0" dur="1.15s" repeatCount="indefinite" />
            </path>
          )}
          {showNasalFlow && (
            <path
              d="M49.5,82 C49.5,67 48.5,55 46,49 C42,42 32,42 23,46.5 L12,47"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeDasharray="3 2.5"
            >
              <animate attributeName="stroke-dashoffset" from="11" to="0" dur="1.15s" repeatCount="indefinite" />
            </path>
          )}

          {/* LARGE FRIENDLY ARTICULATION POINT MARKERS */}
          {layerVis.airflowHighlights &&
            (Object.keys(HIGHLIGHT_COORDINATES) as MakhrajHighlightId[]).map((hid) => {
              const info = HIGHLIGHT_COORDINATES[hid];
              const isActive = hid === activeId;
              return (
                <g
                  key={hid}
                  className="cursor-pointer"
                  onClick={() => onSelectHighlight(hid)}
                >
                  {isActive && (
                    <circle
                      cx={info.left.x}
                      cy={info.left.y}
                      r={5.4}
                      fill={info.hex}
                      opacity="0.38"
                      filter="url(#iqroFriendlyGlow)"
                    />
                  )}
                  <circle
                    cx={info.left.x}
                    cy={info.left.y}
                    r={isActive ? 3.35 : 1.55}
                    fill={info.hex}
                    stroke="#0f172a"
                    strokeWidth={isActive ? 0.85 : 0.35}
                    opacity={isActive ? 1 : 0.78}
                  />
                  {isActive && (
                    <circle cx={info.left.x} cy={info.left.y} r={1.15} fill="#ffffff" />
                  )}
                </g>
              );
            })}

          {/* HIGH-CONTRAST REGION LABELS (crisp light text with dark halo against teal studio backdrop) */}
          <g
            fill="#f8fafc"
            fontSize="3.45"
            fontWeight="800"
            paintOrder="stroke"
            stroke="#0f172a"
            strokeWidth="1.2"
            strokeLinejoin="round"
            pointerEvents="none"
          >
            <text x="24" y="36.2">
              {tr({ en: 'Nasal Cavity', id: 'Rongga Hidung' }, 'reg_nasal')}
            </text>
            <text x="58.5" y="76">
              {tr({ en: 'Throat', id: 'Tenggorokan' }, 'reg_pharynx')}
            </text>
            <text x="29" y="76.5">
              {tr({ en: 'Tongue', id: 'Lidah' }, 'reg_tongue')}
            </text>
          </g>

          {/* LEADER LINE + HIGH-CONTRAST READABLE CALLOUT PILL */}
          {layerVis.airflowHighlights && (
            <g pointerEvents="none">
              <polyline
                points={`${ptX},${ptY} ${anchorX + (labelOnRight ? -2 : 2)},${labelY + pillH / 2} ${anchorX},${labelY + pillH / 2}`}
                fill="none"
                stroke="#f8fafc"
                strokeWidth="0.95"
                strokeLinecap="round"
              />
              <rect
                x={labelX}
                y={labelY}
                width={pillW}
                height={pillH}
                rx="2.6"
                fill="#0b181f"
                stroke={activeCoord.hex}
                strokeWidth="1.05"
              />
              <text
                x={labelX + pillW / 2}
                y={labelY + pillH * 0.64}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="3.2"
                fontWeight="800"
              >
                {shortCallout}
              </text>
            </g>
          )}
        </svg>

        {/* Compact floating badge overlay so the 2D head stays large while scrolled */}
        {compact && !hideMarkerIdentity && (
          <div className="pointer-events-none absolute bottom-1.5 inset-x-2 flex items-center justify-between gap-2 px-2.5 py-1 rounded-xl bg-slate-950/90 border border-emerald-400/50 text-white shadow">
            <span className="text-xs font-extrabold truncate">
              {selectedPoint.latinName} · <span className="text-emerald-300">{activeLabel}</span>
            </span>
            <span className="font-arabic text-xl text-emerald-300 leading-none shrink-0" dir="rtl" lang="ar">
              {selectedPoint.arabic}
            </span>
          </div>
        )}
      </div>

      {/* LARGE, CALM-CONTRAST 2D INFORMATION STRIP (hidden in compact floating mode so image stays full-size) */}
      {!compact && (
        <div
          className="shrink-0 px-3.5 py-2.5 sm:px-4 sm:py-3 bg-[#10252c] border-t border-teal-500/35 flex items-center gap-3"
          style={{ fontSize: `${Math.round(clampedZoomFont * 100)}%` }}
        >
          <div
            className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-[#1a3943] border-2 flex items-center justify-center shrink-0 shadow-sm"
            style={{ borderColor: activeCoord.hex }}
          >
            <span
              dir="rtl"
              lang="ar"
              className="font-arabic text-2xl sm:text-4xl text-emerald-200 leading-none"
            >
              {hideMarkerIdentity ? '؟' : selectedPoint.arabic}
            </span>
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className={`${titleFontSizeClass} font-black text-white leading-snug`}>
                {hideMarkerIdentity ? mysteryLabel : selectedPoint.latinName}
              </span>
              <span
                className={`${descFontSizeClass} font-extrabold leading-snug`}
                style={{ color: activeCoord.hex === '#0f172a' ? '#34d399' : activeCoord.hex }}
              >
                • {activeLabel}
              </span>
            </div>
            <p className={`${descFontSizeClass} font-semibold text-slate-100 leading-snug line-clamp-2`}>
              {captionText || activePointName}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Makhraj2DCutaway;
