import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowRight, Box, Waves } from 'lucide-react';
import { languages, useTranslation, type TranslationKeys } from '../../contexts/LanguageContext';
import { isTranslationApiAvailable, translateTexts } from '../../services/geminiService';
import {
  buildMakhrajAnatomyScene,
  getMotionTarget,
  type ArticulationAnimPhase,
  type BuiltAnatomyScene,
} from '../three/makhrajAnatomyBuilder';
import {
  ANATOMY_ORGAN_LABELS,
  HIGHLIGHT_COORDINATES,
  getArticulationPointById,
  getOrgansForPoint,
} from '../../data/makhrajData';
import { triggerHaptic } from '../../utils/haptics';

const PREVIEW_LETTER_IDS = ['mad_alif', 'ain', 'qaf', 'waw', 'ghunnah'] as const;

const _scratchV3 = new THREE.Vector3();
const _scratchTangent = new THREE.Vector3();
const _scratchUp = new THREE.Vector3(0, 0, 1);
const _scratchQuat = new THREE.Quaternion();
const _scratchProj = new THREE.Vector3();

function probeWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const Makhraj3DPreviewCard: React.FC = () => {
  const { t, currentLanguage, isRTL } = useTranslation();
  const baseLang: 'en' | 'id' = currentLanguage === 'id' ? 'id' : 'en';

  const targetLanguageName = useMemo(() => {
    const match = languages.find((l) => l.code === currentLanguage);
    return match?.name || 'English';
  }, [currentLanguage]);

  const previewPoints = useMemo(
    () => PREVIEW_LETTER_IDS.map((id) => getArticulationPointById(id)),
    []
  );

  const [webglReady, setWebglReady] = useState<boolean>(() => probeWebGL());
  const [stepIdx, setStepIdx] = useState(0);
  const [animPhase, setAnimPhase] = useState<ArticulationAnimPhase>('airflow');
  const [translatedMap, setTranslatedMap] = useState<Record<string, string>>({});
  const [leaderScreenPos, setLeaderScreenPos] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
    visible: boolean;
  }>({ x: 0, y: 0, w: 480, h: 270, visible: false });

  const mountRef = useRef<HTMLDivElement | null>(null);
  const stepIdxRef = useRef(0);
  const animPhaseRef = useRef<ArticulationAnimPhase>('airflow');
  const animClockRef = useRef(0);
  const lastLeaderPushRef = useRef(0);
  const inFlightLangRef = useRef<string | null>(null);

  const activePoint = previewPoints[stepIdx] || previewPoints[0];
  const activeCoord = HIGHLIGHT_COORDINATES[activePoint.modelHighlightId];
  const activeOrgans = useMemo(() => getOrgansForPoint(activePoint), [activePoint]);

  const localized = (textObj: { en: string; id: string }, cacheKey: string): string => {
    if (currentLanguage === 'id') return textObj.id;
    if (currentLanguage === 'en') return textObj.en;
    return translatedMap[`${currentLanguage}::${cacheKey}`] || textObj.en;
  };

  // Auto-translate preview labels, callouts, organs & phase pills for non-EN/ID locales
  useEffect(() => {
    if (currentLanguage === 'en' || currentLanguage === 'id' || !isTranslationApiAvailable()) {
      return;
    }
    if (inFlightLangRef.current === currentLanguage) return;

    const batch: Record<string, string> = {};
    const add = (key: string, enVal: string) => {
      if (!translatedMap[`${currentLanguage}::${key}`]) {
        batch[key] = enVal;
      }
    };

    previewPoints.forEach((pt) => {
      add(`pt_${pt.id}_sub`, pt.subPoint.en);
      add(`hl_${pt.modelHighlightId}`, HIGHLIGHT_COORDINATES[pt.modelHighlightId].label.en);
      getOrgansForPoint(pt).forEach((oid) => {
        add(`org_${oid}`, ANATOMY_ORGAN_LABELS[oid].en);
      });
    });

    if (Object.keys(batch).length === 0) return;
    inFlightLangRef.current = currentLanguage;

    let cancelled = false;
    void translateTexts(batch, targetLanguageName)
      .then((res) => {
        if (cancelled || !res) return;
        setTranslatedMap((prev) => {
          const next = { ...prev };
          for (const [k, v] of Object.entries(res)) {
            if (typeof v === 'string' && v.trim()) {
              next[`${currentLanguage}::${k}`] = v.trim();
            }
          }
          return next;
        });
      })
      .catch(() => {
        // Fallback cleanly to bundled English/Indonesian labels
      })
      .finally(() => {
        if (inFlightLangRef.current === currentLanguage) {
          inFlightLangRef.current = null;
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLanguage, targetLanguageName]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        const next = (prev + 1) % previewPoints.length;
        stepIdxRef.current = next;
        animClockRef.current = 0;
        return next;
      });
    }, 4200);
    return () => window.clearInterval(timer);
  }, [previewPoints.length]);

  useEffect(() => {
    if (!webglReady) return;
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 180);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software/i.test(gpuName);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x162d35);
    scene.fog = new THREE.FogExp2(0x162d35, 0.02);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 45);
    const fitCamera = (aspect: number) => {
      const fovRad = THREE.MathUtils.degToRad(35);
      const distForHeight = 1.48 / Math.tan(fovRad / 2);
      const distForWidth = 1.32 / (Math.tan(fovRad / 2) * Math.max(aspect, 0.9));
      return Math.max(distForHeight, distForWidth) * 0.94;
    };
    let baseDistance = fitCamera(width / height);
    camera.position.set(0.22, 0.06, baseDistance);
    camera.lookAt(0.1, 0.0, 0);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x3b6978, 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffbeb, 1.95);
    key.position.set(3.2, 4.5, 4.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xbae6fd, 0.95);
    rim.position.set(-3.8, 2.4, -3.2);
    scene.add(rim);

    const sideFill = new THREE.DirectionalLight(0xfde68a, 0.72);
    sideFill.position.set(4.5, 0.5, -1.2);
    scene.add(sideFill);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const built: BuiltAnatomyScene = buildMakhrajAnatomyScene(isSoftwareGl, maxAniso);
    scene.add(built.rootGroup);

    const resizeObserver = new ResizeObserver(() => {
      const nw = Math.max(container.clientWidth, 280);
      const nh = Math.max(container.clientHeight, 158);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      baseDistance = fitCamera(nw / nh);
      renderer.setSize(nw, nh);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let disposed = false;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;
      animClockRef.current = (animClockRef.current + dt) % 4.2;

      const nextPhase: ArticulationAnimPhase =
        animClockRef.current < 1.05
          ? 'initial'
          : animClockRef.current < 2.2
          ? 'contact'
          : 'airflow';
      if (nextPhase !== animPhaseRef.current) {
        animPhaseRef.current = nextPhase;
        setAnimPhase(nextPhase);
      }

      const yaw = Math.sin(elapsed * 0.38) * 0.28;
      const pitch = 0.04 + Math.sin(elapsed * 0.24) * 0.06;
      camera.position.set(
        0.1 + Math.sin(yaw) * baseDistance,
        pitch * baseDistance * 0.45,
        Math.cos(yaw) * baseDistance
      );
      camera.lookAt(0.1, 0.0, 0);

      const pt = previewPoints[stepIdxRef.current] || previewPoints[0];
      const activeOrgansSet = new Set(getOrgansForPoint(pt));
      const highlightHex = HIGHLIGHT_COORDINATES[pt.modelHighlightId].color;

      built.organMaterialMap.forEach((mats, organId) => {
        const hit = activeOrgansSet.has(organId);
        mats.forEach((mat) => {
          mat.emissive.setHex(hit ? highlightHex : 0x000000);
          mat.emissiveIntensity = hit ? 0.22 : 0;
        });
      });

      const target = getMotionTarget(pt.movementType, animPhaseRef.current, pt.id);
      const osc = Math.sin(elapsed * 2.5) * 0.01;

      built.tongueGroup.position.x = THREE.MathUtils.damp(built.tongueGroup.position.x, target.tongueX, 6, dt);
      built.tongueGroup.position.y = THREE.MathUtils.damp(built.tongueGroup.position.y, target.tongueY + osc, 6, dt);
      built.tongueGroup.rotation.z = THREE.MathUtils.damp(built.tongueGroup.rotation.z, target.tongueRotZ, 6, dt);

      built.tongueBackBone.position.y = THREE.MathUtils.damp(built.tongueBackBone.position.y, 1.38 + target.tongueBackLift, 6.5, dt);
      built.tongueMidBone.position.y = THREE.MathUtils.damp(built.tongueMidBone.position.y, 1.38 + target.tongueMidLift, 6.5, dt);
      built.tongueTipBone.position.y = THREE.MathUtils.damp(built.tongueTipBone.position.y, 1.31 + target.tongueTipLift, 6.5, dt);

      built.upperLip.position.y = THREE.MathUtils.damp(built.upperLip.position.y, target.upperLipY, 7, dt);
      built.lowerLip.position.y = THREE.MathUtils.damp(built.lowerLip.position.y, target.lowerLipY, 7, dt);
      built.upperLip.position.x = THREE.MathUtils.damp(built.upperLip.position.x, target.upperLipX, 7, dt);
      built.lowerLip.position.x = THREE.MathUtils.damp(built.lowerLip.position.x, target.lowerLipX, 7, dt);
      built.velumMesh.rotation.z = THREE.MathUtils.damp(built.velumMesh.rotation.z, target.velumRotZ, 6, dt);
      built.epiglottisMesh.rotation.z = THREE.MathUtils.damp(built.epiglottisMesh.rotation.z, target.epiglottisRotZ, 6, dt);

      const vfScale = 1 + target.vocalFoldPulse * Math.sin(elapsed * 14) * 0.09;
      built.vocalFoldMesh.scale.set(vfScale, vfScale, 1);

      built.oralAirflowRings.forEach((ring) => {
        if (!target.routeOral) {
          ring.visible = false;
          return;
        }
        ring.visible = true;
        const rawT = (elapsed * 0.48 + Number(ring.userData?.phaseOffset || 0)) % 1;
        const tVal = Math.min(0.999, Math.max(0, rawT));
        built.oralCurve.getPointAt(tVal, _scratchV3);
        built.oralCurve.getTangentAt(tVal, _scratchTangent);
        ring.position.copy(_scratchV3);
        _scratchQuat.setFromUnitVectors(_scratchUp, _scratchTangent);
        ring.quaternion.copy(_scratchQuat);
        ring.scale.setScalar(0.75 + Math.sin(tVal * Math.PI) * 0.42);
      });

      built.nasalAirflowRings.forEach((ring) => {
        if (!target.routeNasal) {
          ring.visible = false;
          return;
        }
        ring.visible = true;
        const rawT = (elapsed * 0.48 + Number(ring.userData?.phaseOffset || 0)) % 1;
        const tVal = Math.min(0.999, Math.max(0, rawT));
        built.nasalCurve.getPointAt(tVal, _scratchV3);
        built.nasalCurve.getTangentAt(tVal, _scratchTangent);
        ring.position.copy(_scratchV3);
        _scratchQuat.setFromUnitVectors(_scratchUp, _scratchTangent);
        ring.quaternion.copy(_scratchQuat);
        ring.scale.setScalar(0.72 + Math.sin(tVal * Math.PI) * 0.38);
      });

      built.highlightMeshes.forEach((orb, hid) => {
        const isActive = hid === pt.modelHighlightId;
        const sTarget = isActive ? 1.55 + Math.sin(elapsed * 4.2) * 0.14 : 0.65;
        orb.scale.setScalar(THREE.MathUtils.damp(orb.scale.x, sTarget, 9, dt));
        const mat = orb.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = isActive ? 1.4 : 0.28;
        mat.transparent = !isActive;
        mat.opacity = isActive ? 1 : 0.45;
        const halo = orb.children[0] as THREE.Mesh | undefined;
        if (halo) {
          halo.visible = isActive;
          halo.rotation.z = elapsed * 1.4;
          halo.rotation.y = elapsed * 0.9;
        }
      });

      renderer.render(scene, camera);

      if (now - lastLeaderPushRef.current > 65) {
        lastLeaderPushRef.current = now;
        const activeOrb = built.highlightMeshes.get(pt.modelHighlightId);
        if (activeOrb) {
          activeOrb.getWorldPosition(_scratchProj);
          _scratchProj.project(camera);
          const cw = container.clientWidth || 1;
          const ch = container.clientHeight || 1;
          const sx = (_scratchProj.x * 0.5 + 0.5) * cw;
          const sy = (-_scratchProj.y * 0.5 + 0.5) * ch;
          const inside = _scratchProj.z < 1 && sx > 6 && sx < cw - 6 && sy > 6 && sy < ch - 6;
          setLeaderScreenPos((prev) =>
            Math.abs(prev.x - sx) > 1.5 ||
            Math.abs(prev.y - sy) > 1.5 ||
            prev.visible !== inside ||
            Math.abs(prev.w - cw) > 2
              ? { x: sx, y: sy, w: cw, h: ch, visible: inside }
              : prev
          );
        }
      }

      if (isSoftwareGl) {
        const glCtx = renderer.getContext() as WebGL2RenderingContext;
        const sync = glCtx.fenceSync?.(glCtx.SYNC_GPU_COMMANDS_COMPLETE, 0);
        glCtx.flush();
        const poll = () => {
          if (disposed) return;
          const st = sync && glCtx.getSyncParameter?.(sync, glCtx.SYNC_STATUS);
          if (sync && st === glCtx.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) glCtx.deleteSync?.(sync);
            frameId = window.setTimeout(() => tick(performance.now()), 90);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      tick(performance.now());
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      built.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglReady, previewPoints]);

  const leaderToRight = leaderScreenPos.x < leaderScreenPos.w * 0.56;
  const calloutX = leaderToRight
    ? Math.min(leaderScreenPos.w - 156, leaderScreenPos.x + 42)
    : Math.max(10, leaderScreenPos.x - 196);
  const calloutY = Math.max(40, Math.min(leaderScreenPos.h - 46, leaderScreenPos.y - 30));
  const lineEndX = leaderToRight ? calloutX : calloutX + 146;

  const phaseLabel =
    animPhase === 'initial'
      ? t('makhrajModStepInitial' as TranslationKeys)
      : animPhase === 'contact'
      ? t('makhrajModStepContact' as TranslationKeys)
      : t('makhrajModStepAirflow' as TranslationKeys);

  const activeCalloutText = localized(activeCoord.label, `hl_${activePoint.modelHighlightId}`);
  const activeOrgansText = activeOrgans
    .map((oid) => localized(ANATOMY_ORGAN_LABELS[oid], `org_${oid}`))
    .join(', ');

  return (
    <Link
      to="/iqro/makhraj-3d"
      onClick={() => triggerHaptic('tap')}
      className="group block w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700/80 hover:border-emerald-500 dark:hover:border-emerald-400 bg-[#0b1117] shadow-md hover:shadow-lg transition-all min-w-0"
      aria-label={t('makhrajModTitle' as TranslationKeys)}
    >
      {/* Strict AR 16:9 Live Animated 3D Viewport matching Visual 3D Belajar Iqro Quran */}
      <div className="relative w-full aspect-video bg-[#0b1117] overflow-hidden select-none">
        {webglReady ? (
          <>
            <div ref={mountRef} className="w-full h-full pointer-events-none" />

            {/* Projected SVG Leader Line & Active Marker Callout */}
            {leaderScreenPos.visible && (
              <svg
                className="pointer-events-none absolute inset-0 w-full h-full"
                viewBox={`0 0 ${leaderScreenPos.w} ${leaderScreenPos.h}`}
                aria-hidden="true"
              >
                <line
                  x1={leaderScreenPos.x}
                  y1={leaderScreenPos.y}
                  x2={lineEndX}
                  y2={calloutY + 13}
                  stroke={activeCoord.hex}
                  strokeWidth={1.6}
                  strokeDasharray="3 2"
                />
                <circle
                  cx={leaderScreenPos.x}
                  cy={leaderScreenPos.y}
                  r={4.2}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={1.3}
                />
              </svg>
            )}
            {leaderScreenPos.visible && (
              <div
                className="pointer-events-none absolute px-2.5 py-1 rounded-md bg-slate-950/95 border-2 text-[10px] sm:text-[11px] font-bold text-white max-w-[190px] truncate shadow-lg"
                style={{
                  left: `${calloutX}px`,
                  top: `${calloutY}px`,
                  borderColor: activeCoord.hex,
                }}
              >
                {activeCalloutText}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6">
            <svg viewBox="0 0 100 100" className="w-28 h-28 sm:w-36 sm:h-36 opacity-90">
              <path
                d="M32,94 C31,82 32,76 34,72 C29,70 25,68 23,65 C22,63 23,61 21,60 C20,58.5 21,56.5 22.5,55.5 C20.5,54.2 19.5,52.2 21.5,50.8 C20.2,49.5 16.5,47.5 17.5,44.8 C19.5,40.5 23,37 22.5,33.5 C21.8,29.5 22.8,22.5 29.5,16.5 C38,9.5 54,9.5 64,17.5 C74,25.5 76,40 72,54 C69.5,62 65.5,72 67,94 Z"
                fill="#1e293b"
                stroke="#34d399"
                strokeWidth="1.5"
              />
              <circle cx="52" cy="52" r="4" fill="#34d399" />
              <circle cx="44" cy="64" r="3" fill="#f59e0b" />
              <circle cx="66" cy="50" r="3" fill="#38bdf8" />
            </svg>
          </div>
        )}

        {/* Top subtle status overlay matching MakhrajHeadViewer toolbar */}
        <div className="pointer-events-none absolute top-2 inset-x-2.5 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-slate-700/80 text-[10px] sm:text-[11px] font-semibold text-emerald-300 backdrop-blur-sm">
            <Box size={12} />
            <span>{t('makhrajModRender3d' as TranslationKeys)}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-sky-500/45 text-[10px] sm:text-[11px] font-semibold text-sky-200 backdrop-blur-sm">
            <Waves size={12} />
            <span>{phaseLabel}</span>
          </div>
        </div>

        {/* Bottom quiet caption overlay showing active Arabic letter + organ + cycle dots */}
        <div className="pointer-events-none absolute bottom-0 inset-x-0 px-3 py-2 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-bold text-emerald-300 truncate">
              {activeCalloutText}
            </p>
            <p className="text-[10px] text-slate-300/90 truncate">
              {t('makhrajModOrgansLabel' as TranslationKeys)}: {activeOrgansText}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1">
              {previewPoints.map((pt, idx) => (
                <span
                  key={pt.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === stepIdx ? 'w-4 bg-emerald-400' : 'w-1.5 bg-slate-500/70'
                  }`}
                />
              ))}
            </div>
            <span
              className="font-arabic text-xl sm:text-2xl text-emerald-300 leading-none whitespace-nowrap"
              dir="rtl"
              lang="ar"
            >
              {activePoint.arabic}
            </span>
          </div>
        </div>
      </div>

      {/* Info & CTA Bar */}
      <div className="px-4 py-3.5 sm:px-5 sm:py-4 bg-white dark:bg-[#1a2232] flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-700/80">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Box className="w-5 h-5" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
              {t('makhrajModTitle' as TranslationKeys)}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug truncate">
              {localized(activePoint.subPoint, `pt_${activePoint.id}_sub`) ||
                activePoint.subPoint[baseLang]}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 group-hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shrink-0 min-h-[40px] transition-colors">
          <span>{t('dashboardMenuMakhraj3dLabel' as TranslationKeys)}</span>
          <ArrowRight className={`w-4 h-4 shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
        </div>
      </div>
    </Link>
  );
};

export default Makhraj3DPreviewCard;
