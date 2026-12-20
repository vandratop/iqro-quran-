import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowRight, Box } from 'lucide-react';
import { useTranslation, type TranslationKeys } from '../../contexts/LanguageContext';
import {
  buildMakhrajAnatomyScene,
  getMotionTarget,
  type BuiltAnatomyScene,
} from '../three/makhrajAnatomyBuilder';
import type { ArticulatorMotionType, MakhrajHighlightId } from '../../data/makhrajData';
import { triggerHaptic } from '../../utils/haptics';

interface PreviewCycleStep {
  motion: ArticulatorMotionType;
  highlight: MakhrajHighlightId;
  arabic: string;
  labelEn: string;
  labelId: string;
}

const PREVIEW_STEPS: PreviewCycleStep[] = [
  {
    motion: 'open_cavity',
    highlight: 'jauf_cavity',
    arabic: 'ا و ي',
    labelEn: 'Al-Jauf · Oral & Throat Cavity',
    labelId: 'Al-Jauf · Rongga Mulut & Tenggorokan',
  },
  {
    motion: 'throat_mid',
    highlight: 'halq_mid',
    arabic: 'ع ح',
    labelEn: 'Al-Halq · Middle Throat',
    labelId: 'Al-Halq · Tengah Tenggorokan',
  },
  {
    motion: 'tongue_root_qaf',
    highlight: 'lisan_root_qaf',
    arabic: 'ق',
    labelEn: 'Al-Lisan · Deep Tongue',
    labelId: 'Al-Lisan · Pangkal Lidah',
  },
  {
    motion: 'lips_round',
    highlight: 'syafatan_bm_w',
    arabic: 'و',
    labelEn: 'Asy-Syafatan · Two Lips',
    labelId: 'Asy-Syafatan · Dua Bibir',
  },
  {
    motion: 'nasal_flow',
    highlight: 'khaisyum_nasal',
    arabic: 'نّ مّ',
    labelEn: 'Al-Khaisyum · Nasal Resonance',
    labelId: 'Al-Khaisyum · Rongga Hidung',
  },
];

const _scratchV3 = new THREE.Vector3();
const _scratchTangent = new THREE.Vector3();
const _scratchUp = new THREE.Vector3(0, 0, 1);
const _scratchQuat = new THREE.Quaternion();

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
  const lang: 'en' | 'id' = currentLanguage === 'id' ? 'id' : 'en';

  const [webglReady, setWebglReady] = useState<boolean>(() => probeWebGL());
  const [stepIdx, setStepIdx] = useState(0);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const stepIdxRef = useRef(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        const next = (prev + 1) % PREVIEW_STEPS.length;
        stepIdxRef.current = next;
        return next;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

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
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1117);
    scene.fog = new THREE.FogExp2(0x0b1117, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.78;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    const fitCamera = (aspect: number) => {
      const fovRad = THREE.MathUtils.degToRad(34);
      const distForHeight = 1.48 / Math.tan(fovRad / 2);
      const distForWidth = 1.35 / (Math.tan(fovRad / 2) * Math.max(aspect, 0.9));
      return Math.max(distForHeight, distForWidth) * 0.95;
    };
    let baseDistance = fitCamera(width / height);
    camera.position.set(0.25, 0.08, baseDistance);
    camera.lookAt(0.1, 0.02, 0);

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.9);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff7ed, 2.1);
    key.position.set(3.2, 4.5, 4.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x34d399, 1.15);
    rim.position.set(-3.8, 2.4, -3.2);
    scene.add(rim);

    const sideFill = new THREE.DirectionalLight(0xfde68a, 0.75);
    sideFill.position.set(4.5, 0.5, -1.2);
    scene.add(sideFill);

    const built: BuiltAnatomyScene = buildMakhrajAnatomyScene(isSoftwareGl);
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

      const yaw = Math.sin(elapsed * 0.42) * 0.34;
      const pitch = 0.06 + Math.sin(elapsed * 0.28) * 0.08;
      camera.position.set(
        0.1 + Math.sin(yaw) * baseDistance,
        pitch * baseDistance * 0.55,
        Math.cos(yaw) * baseDistance
      );
      camera.lookAt(0.1, 0.02, 0);

      const step = PREVIEW_STEPS[stepIdxRef.current] || PREVIEW_STEPS[0];
      const target = getMotionTarget(step.motion);
      const osc = Math.sin(elapsed * 2.4) * 0.014;

      built.tongueGroup.position.x = THREE.MathUtils.damp(built.tongueGroup.position.x, target.tongueX, 5.5, dt);
      built.tongueGroup.position.y = THREE.MathUtils.damp(built.tongueGroup.position.y, target.tongueY + osc, 5.5, dt);
      built.tongueGroup.rotation.z = THREE.MathUtils.damp(built.tongueGroup.rotation.z, target.tongueRotZ, 5.5, dt);
      built.upperLip.position.y = THREE.MathUtils.damp(built.upperLip.position.y, target.upperLipY, 6, dt);
      built.lowerLip.position.y = THREE.MathUtils.damp(built.lowerLip.position.y, target.lowerLipY, 6, dt);
      built.upperLip.position.x = THREE.MathUtils.damp(built.upperLip.position.x, target.upperLipX, 6, dt);
      built.lowerLip.position.x = THREE.MathUtils.damp(built.lowerLip.position.x, target.lowerLipX, 6, dt);
      built.velumMesh.rotation.z = THREE.MathUtils.damp(built.velumMesh.rotation.z, target.velumRotZ, 5.5, dt);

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
        ring.scale.setScalar(0.75 + Math.sin(tVal * Math.PI) * 0.45);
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
        ring.scale.setScalar(0.72 + Math.sin(tVal * Math.PI) * 0.4);
      });

      built.highlightMeshes.forEach((orb, hid) => {
        const isActive = hid === step.highlight;
        const sTarget = isActive ? 1.55 + Math.sin(elapsed * 4.2) * 0.14 : 0.65;
        orb.scale.setScalar(THREE.MathUtils.damp(orb.scale.x, sTarget, 8, dt));
        const mat = orb.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = isActive ? 1.35 : 0.3;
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
  }, [webglReady]);

  const activeStep = PREVIEW_STEPS[stepIdx] || PREVIEW_STEPS[0];

  return (
    <Link
      to="/iqro/makhraj-3d"
      onClick={() => triggerHaptic('tap')}
      className="group block w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700/80 hover:border-emerald-500 dark:hover:border-emerald-400 bg-[#0b1117] shadow-md hover:shadow-lg transition-all min-w-0"
      aria-label={t('makhrajModTitle' as TranslationKeys)}
    >
      {/* Strict AR 16:9 Live Animated 3D Viewport */}
      <div className="relative w-full aspect-video bg-[#0b1117] overflow-hidden">
        {webglReady ? (
          <div ref={mountRef} className="w-full h-full pointer-events-none" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6">
            <svg viewBox="0 0 100 100" className="w-28 h-28 sm:w-36 sm:h-36 opacity-90">
              <path
                d="M28,92 C28,74 30,66 26,56 C20,42 22,22 42,14 C58,8 74,18 76,34 L82,46 L76,50 L78,56 C78,61 73,63 69,63 L64,63 L64,74 L60,92 Z"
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
      </div>

      {/* Info & CTA Bar */}
      <div className="px-4 py-3.5 sm:px-5 sm:py-4 bg-white dark:bg-[#1a2232] flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-700/80">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Box className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                {t('makhrajModTitle' as TranslationKeys)}
              </h2>
              <span className="font-arabic text-base text-emerald-700 dark:text-emerald-400" dir="rtl" lang="ar">
                {activeStep.arabic}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug truncate">
              {lang === 'id' ? activeStep.labelId : activeStep.labelEn}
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
