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
}) => {
  const tr = (text: { en: string; id: string }, key: string) =>
    translateLabel ? translateLabel(text, key) : text[lang];
  const activeId = selectedPoint.modelHighlightId;
  const activeCoord = HIGHLIGHT_COORDINATES[activeId];
  const activeLabel = tr(activeCoord.label, `hl_${activeId}`);
  const ptX = activeCoord.left.x;
  const ptY = activeCoord.left.y;

  const isNasal =
    selectedPoint.movementType === 'nasal_flow' ||
    selectedPoint.id === 'nun' ||
    selectedPoint.id === 'mim';
  const isOral = selectedPoint.movementType !== 'nasal_flow';

  // Position leader line label cleanly away from the active point inside viewBox 0..100
  const labelOnRight = ptX < 52;
  const labelX = labelOnRight ? 66 : 6;
  const labelY = Math.max(10, Math.min(82, ptY - 7));
  const anchorX = labelOnRight ? labelX : labelX + 26;

  // Dynamic tongue curve shift reflecting articulation phase
  const tongueLift =
    animationPhase === 'initial'
      ? 0
      : selectedPoint.movementType.startsWith('tongue_root') ||
        selectedPoint.movementType === 'tongue_mid'
      ? -3.2
      : selectedPoint.movementType.startsWith('tongue_tip')
      ? -2.2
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
    organKeys.some((k) => activeOrganSet.has(k as never)) ? 1 : 0.62;

  return (
    <div className="relative w-full h-full bg-gradient-to-b from-[#090f16] via-[#0d1622] to-[#0a1018] flex items-center justify-center overflow-hidden select-none">
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full max-h-full"
        role="img"
        aria-label={`${selectedPoint.latinName} — ${activeLabel}`}
      >
        <defs>
          <radialGradient id="iqroHeadBgGlow" cx="44%" cy="50%" r="48%">
            <stop offset="0%" stopColor="#1e3a4c" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#090f16" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="iqroSkinShell" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d9b29a" stopOpacity="0.72" />
            <stop offset="55%" stopColor="#a97862" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#6f4e43" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id="iqroBoneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5e9d3" />
            <stop offset="100%" stopColor="#ccb38c" />
          </linearGradient>
          <linearGradient id="iqroTongueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ea7b70" />
            <stop offset="55%" stopColor="#c9564f" />
            <stop offset="100%" stopColor="#913734" />
          </linearGradient>
          <linearGradient id="iqroMucosaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#b25350" />
            <stop offset="100%" stopColor="#7a3234" />
          </linearGradient>
          <linearGradient id="iqroNasalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.24" />
          </linearGradient>
          <filter id="iqroMarkerGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ambient depth glow */}
        <circle cx="44" cy="50" r="46" fill="url(#iqroHeadBgGlow)" />

        {/* Subtle anatomical grid lines */}
        <g stroke="#1e293b" strokeWidth="0.2" opacity="0.5">
          <line x1="8" y1="50" x2="92" y2="50" strokeDasharray="1.5 2" />
          <line x1="50" y1="8" x2="50" y2="92" strokeDasharray="1.5 2" />
        </g>

        {/* OUTER HEAD SILHOUETTE (STRICTLY EYELESS PROFILE FACING LEFT) */}
        {layerVis.outerShell && (
          <g>
            <path
              d="M32,94 C31,82 32,76 34,72 C29,70 25,68 23,65 C22,63 23,61 21,60 C20,58.5 21,56.5 22.5,55.5 C20.5,54.2 19.5,52.2 21.5,50.8 C20.2,49.5 16.5,47.5 17.5,44.8 C19.5,40.5 23,37 22.5,33.5 C21.8,29.5 22.8,22.5 29.5,16.5 C38,9.5 54,9.5 64,17.5 C74,25.5 76,40 72,54 C69.5,62 65.5,72 67,94 Z"
              fill="url(#iqroSkinShell)"
              stroke="#e2b8a0"
              strokeWidth="0.65"
            />
            {/* Smooth eyeless brow plane cue (no eyes, no lids, no sockets) */}
            <path
              d="M24,33 C28,31.5 34,32 39,34"
              fill="none"
              stroke="#e6cbb8"
              strokeWidth="0.35"
              opacity="0.35"
            />
          </g>
        )}

        {/* SKULL VAULT, SINUSES, VERTEBRAE & HARD PALATE */}
        {layerVis.skullTeeth && (
          <g opacity={dimFactor(['hard_palate', 'upper_incisors', 'lower_incisors', 'upper_molars', 'upper_gums'])}>
            {/* Cranial bone arch */}
            <path
              d="M26,27 C28.5,16 40,12 52,14 C64,16 70,28 69,43 C68.2,52 64.5,60 61,66"
              fill="none"
              stroke="url(#iqroBoneGrad)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Frontal sinus pocket */}
            <path
              d="M24.5,32 C26,28 29,27 29.5,30 C29.5,32.5 26.5,34 24.5,32 Z"
              fill="#111827"
              stroke="#cbb48c"
              strokeWidth="0.4"
            />
            {/* Sphenoid sinus pocket */}
            <path
              d="M44,38 C46.5,36 51,37 51.5,40.5 C51,43 45.5,43 44,38 Z"
              fill="#111827"
              stroke="#cbb48c"
              strokeWidth="0.4"
            />
            {/* Cervical Vertebrae C1-C6 */}
            {[54, 60.5, 67, 73.5, 80, 86.5].map((vy, idx) => (
              <g key={vy} opacity="0.9">
                <rect
                  x={57 + (idx > 2 ? 0.5 : 0)}
                  y={vy}
                  width="5.2"
                  height="4.6"
                  rx="1.2"
                  fill="url(#iqroBoneGrad)"
                  stroke="#9c8261"
                  strokeWidth="0.3"
                />
                <rect
                  x={57.3 + (idx > 2 ? 0.5 : 0)}
                  y={vy + 4.8}
                  width="4.6"
                  height="1.2"
                  rx="0.5"
                  fill="#94a3b8"
                  opacity="0.7"
                />
              </g>
            ))}
            {/* Hard palate bony arch */}
            <path
              d="M25,52.5 Q35,47.5 45,49.5 L44.5,51.8 Q35,50 25.6,54.8 Z"
              fill="url(#iqroBoneGrad)"
              stroke="#9c8261"
              strokeWidth="0.35"
            />
            {/* Mandible chin bone */}
            <path
              d="M24.5,67 C25.5,63.5 29,63 31,66 C31.5,69.5 27.5,72 25,70 Z"
              fill="url(#iqroBoneGrad)"
              stroke="#9c8261"
              strokeWidth="0.35"
            />
            {/* Upper & Lower Incisors */}
            <path
              d="M24.8,54.5 L26.5,54.5 L26.1,58.8 L24.6,58.5 Z"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="0.3"
            />
            <path
              d="M25.2,62.3 L26.8,62.1 L27,65.5 L25.4,65.4 Z"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="0.3"
            />
            {/* Upper Molar Silhouette */}
            <g fill="#f1f5f9" stroke="#94a3b8" strokeWidth="0.3">
              <rect x="30.5" y="53.6" width="3" height="2.7" rx="0.6" />
              <rect x="33.8" y="53.2" width="3.1" height="2.8" rx="0.6" />
              <rect x="37.2" y="52.8" width="3" height="2.7" rx="0.6" />
            </g>
          </g>
        )}

        {/* THROAT, PHARYNX, EPIGLOTTIS, TRACHEA */}
        {layerVis.throatTrachea && (
          <g opacity={dimFactor(['deep_throat', 'mid_throat', 'upper_throat', 'vocal_folds', 'epiglottis'])}>
            {/* Posterior pharynx wall & airway */}
            <path
              d="M44.5,45 C49.5,46 53.5,51 54,60 C54.5,71 54,82 54.5,93 L47,93 C46.5,82 46.8,70 46.5,61 C46,54 44,50 42,48 Z"
              fill="url(#iqroMucosaGrad)"
              stroke="#df7f77"
              strokeWidth="0.45"
            />
            {/* Trachea air lumen */}
            <path
              d="M48,72 L52.5,72 L52.5,93 L48,93 Z"
              fill="#0b1117"
              opacity="0.72"
            />
            {/* Cartilage tracheal rings */}
            {[74, 77, 80, 83, 86, 89].map((ry) => (
              <line
                key={ry}
                x1="47.2"
                y1={ry}
                x2="53.3"
                y2={ry}
                stroke="#cbd5e1"
                strokeWidth="0.8"
                strokeLinecap="round"
                opacity="0.8"
              />
            ))}
            {/* Epiglottis flap */}
            <path
              d="M44,64 C46.5,66.5 47.5,70.5 46,73.5"
              fill="none"
              stroke="#e5877f"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Vocal folds marker lines */}
            <path
              d="M47.8,79.5 L52.6,79.5"
              stroke="#fca5a5"
              strokeWidth="0.85"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* NASAL CAVITY (AL-KHAISYUM) & SOFT PALATE / VELUM */}
        {layerVis.nasalCavity && (
          <g opacity={dimFactor(['nasal_cavity', 'soft_palate'])}>
            {/* Main nasal chamber */}
            <path
              d="M21,46.8 C25,40.5 34,37.8 43,40.2 C48,41.6 51.5,45.5 52,50.5 C46.5,48.5 39,46.5 31.5,47.5 C26.5,48.2 22.8,48.2 21,46.8 Z"
              fill="url(#iqroNasalGrad)"
              stroke="#38bdf8"
              strokeWidth="0.55"
            />
            {/* Three sculpted turbinates (conchae) */}
            <path
              d="M27,42.5 Q35,40.6 42,42.3"
              fill="none"
              stroke="#d98982"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M25.5,45.2 Q34,43.5 42.5,45"
              fill="none"
              stroke="#d98982"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.78"
            />
            {/* Soft palate (Velum) & Uvula */}
            <path
              d={
                isNasal && animationPhase !== 'initial'
                  ? 'M44.5,50.5 Q47,54 45.8,59.5'
                  : 'M44.5,50.5 Q48.2,52.5 48.8,57'
              }
              fill="none"
              stroke="#de7a72"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* ARTICULATED TONGUE & LIPS */}
        {layerVis.tongueOral && (
          <g>
            {/* Tongue muscle cutaway */}
            <path
              d={`M ${28 + tipForward},${60 + tongueLift * 0.5}
                  C ${28.5 + tipForward * 0.6},${55 + tongueLift} ${36},${52 + backLift * 0.5 + tongueLift * 0.5} ${42.5},${55 + backLift}
                  C 45.5,57 46.5,63 45.2,69
                  C 42,72 34.5,71 30.5,66.5
                  C 28.5,64 27.6,62 ${28 + tipForward},${60 + tongueLift * 0.5} Z`}
              fill="url(#iqroTongueGrad)"
              stroke="#f1a79e"
              strokeWidth="0.45"
              opacity={dimFactor(['tongue_root', 'tongue_mid', 'tongue_edge', 'tongue_tip'])}
              style={{ transition: 'all 420ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
            {/* Subtle muscle fiber striations */}
            <g stroke="#fca5a5" strokeWidth="0.28" opacity="0.38">
              <path d="M35,68 Q34,61 32,57" fill="none" />
              <path d="M38,68.5 Q37.5,61.5 36.8,56" fill="none" />
              <path d="M41.5,68 Q41.8,61.5 42.2,57" fill="none" />
            </g>

            {/* Upper & Lower Lips */}
            <path
              d={`M 21.8,55.5 Q 24,54.8 25,56.8 Q 24.5,59 22,58.5 Z`}
              fill="#d96b70"
              stroke="#f3a6a9"
              strokeWidth="0.35"
              opacity={dimFactor(['upper_lip', 'lower_lip'])}
              transform={`translate(0 ${lipShift * -0.45})`}
              style={{ transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
            <path
              d={`M 21.8,61.8 Q 24.4,61 25.2,63.2 Q 24.4,65.2 21.8,64.4 Z`}
              fill="#d96b70"
              stroke="#f3a6a9"
              strokeWidth="0.35"
              opacity={dimFactor(['upper_lip', 'lower_lip'])}
              transform={`translate(0 ${lipShift})`}
              style={{ transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </g>
        )}

        {/* ORAL & NASAL AIRFLOW PATHWAYS */}
        {showOralFlow && (
          <path
            d="M49.5,82 C49.5,70 49,59 44.5,54 C39,50 31,52 24,57 L14,58.5"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeDasharray="2.5 2.5"
            opacity="0.92"
          >
            <animate attributeName="stroke-dashoffset" from="10" to="0" dur="1.1s" repeatCount="indefinite" />
          </path>
        )}
        {showNasalFlow && (
          <path
            d="M49.5,82 C49.5,67 48.5,55 46,49 C42,42 32,42 23,46.5 L14,47"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeDasharray="2.5 2.5"
            opacity="0.95"
          >
            <animate attributeName="stroke-dashoffset" from="10" to="0" dur="1.1s" repeatCount="indefinite" />
          </path>
        )}

        {/* ALL 17 INTERACTIVE ARTICULATION POINT MARKERS */}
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
                    r={4.2}
                    fill={info.hex}
                    opacity="0.24"
                    filter="url(#iqroMarkerGlow)"
                  />
                )}
                <circle
                  cx={info.left.x}
                  cy={info.left.y}
                  r={isActive ? 2.55 : 1.15}
                  fill={info.hex}
                  stroke="#ffffff"
                  strokeWidth={isActive ? 0.65 : 0.25}
                  opacity={isActive ? 1 : 0.58}
                />
              </g>
            );
          })}

        {/* LEADER LINE + CALLOUT LABEL FOR ACTIVE MARKER */}
        {layerVis.airflowHighlights && (
          <g pointerEvents="none">
            <polyline
              points={`${ptX},${ptY} ${anchorX + (labelOnRight ? -2 : 2)},${labelY + 3.2} ${anchorX},${labelY + 3.2}`}
              fill="none"
              stroke={activeCoord.hex}
              strokeWidth="0.48"
              strokeLinecap="round"
            />
            <rect
              x={labelX}
              y={labelY}
              width="28"
              height="6.4"
              rx="1.6"
              fill="#0b1117"
              fillOpacity="0.92"
              stroke={activeCoord.hex}
              strokeWidth="0.45"
            />
            <text
              x={labelX + 14}
              y={labelY + 4.15}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="2.35"
              fontWeight="700"
            >
              {activeLabel.slice(0, 26)}
            </text>
          </g>
        )}

        {/* Quiet Anatomical Region Callouts */}
        <g fill="#94a3b8" fontSize="2.1" opacity="0.72" pointerEvents="none">
          <text x="27" y="39">
            {tr({ en: 'Nasal Cavity', id: 'Rongga Hidung' }, 'reg_nasal')}
          </text>
          <text x="58.5" y="76">
            {tr({ en: 'Pharynx', id: 'Tenggorokan' }, 'reg_pharynx')}
          </text>
          <text x="33" y="74">
            {tr({ en: 'Tongue', id: 'Lidah' }, 'reg_tongue')}
          </text>
        </g>
      </svg>

      {captionText && (
        <div className="pointer-events-none absolute bottom-2 start-2.5 px-2 py-0.5 rounded-md bg-slate-950/80 border border-slate-700/70 text-[10px] font-medium text-slate-300">
          {captionText}
        </div>
      )}
    </div>
  );
};

export default Makhraj2DCutaway;
