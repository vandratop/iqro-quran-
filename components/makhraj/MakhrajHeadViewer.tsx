import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw, Layers, Waves, SlidersHorizontal, ChevronDown } from 'lucide-react';
import {
  ANATOMICAL_REFERENCE_ASSETS,
  HIGHLIGHT_COORDINATES,
  type ArticulationPoint,
  type MakhrajHighlightId,
  type ReferenceAngleId,
} from '../../data/makhrajData';
import {
  buildMakhrajAnatomyScene,
  getMotionTarget,
  type AnatomyLayerVisibility,
  type BuiltAnatomyScene,
} from '../three/makhrajAnatomyBuilder';

interface MakhrajHeadViewerProps {
  selectedPoint: ArticulationPoint;
  onSelectHighlight: (highlightId: MakhrajHighlightId) => void;
  lang: 'en' | 'id';
  labels: {
    resetView: string;
    layersBtn: string;
    airflowBtn: string;
    transparencyLabel: string;
    layerShell: string;
    layerSkull: string;
    layerTongue: string;
    layerThroat: string;
    layerNasal: string;
    layerAirflow: string;
    fallbackNotice: string;
    angleLabel: string;
  };
}

const VIEW_DIRECTIONS: Record<
  ReferenceAngleId,
  { dir: THREE.Vector3; target: THREE.Vector3; distMultiplier: number }
> = {
  left: { dir: new THREE.Vector3(0.03, 0.02, 1).normalize(), target: new THREE.Vector3(0.1, 0.0, 0), distMultiplier: 1.0 },
  right: { dir: new THREE.Vector3(0.03, 0.02, -1).normalize(), target: new THREE.Vector3(0.1, 0.0, 0), distMultiplier: 1.0 },
  front: { dir: new THREE.Vector3(1, 0.03, 0.04).normalize(), target: new THREE.Vector3(0.1, 0.0, 0), distMultiplier: 1.02 },
  back: { dir: new THREE.Vector3(-1, 0.04, 0.02).normalize(), target: new THREE.Vector3(0.1, 0.0, 0), distMultiplier: 1.02 },
  top: { dir: new THREE.Vector3(0.04, 1, 0.14).normalize(), target: new THREE.Vector3(0.1, 0.05, 0), distMultiplier: 1.06 },
};

const _scratchV3 = new THREE.Vector3();
const _scratchTangent = new THREE.Vector3();
const _scratchUp = new THREE.Vector3(0, 0, 1);
const _scratchQuat = new THREE.Quaternion();

function computeFittedDistance(aspect: number, baseMultiplier = 1.0): number {
  const fovRad = THREE.MathUtils.degToRad(36);
  const halfHeight = 1.48;
  const distForHeight = halfHeight / Math.tan(fovRad / 2);
  const halfWidth = 1.32;
  const distForWidth = halfWidth / (Math.tan(fovRad / 2) * Math.max(aspect, 0.65));
  return Math.max(distForHeight, distForWidth) * 0.96 * baseMultiplier;
}

function getCameraPoseForAngle(
  angle: ReferenceAngleId,
  aspect: number
): { pos: THREE.Vector3; target: THREE.Vector3 } {
  const spec = VIEW_DIRECTIONS[angle];
  const dist = computeFittedDistance(aspect, spec.distMultiplier);
  return {
    pos: spec.target.clone().addScaledVector(spec.dir, dist),
    target: spec.target.clone(),
  };
}

function probeWebGLSupport(): boolean {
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

const MakhrajHeadViewer: React.FC<MakhrajHeadViewerProps> = ({
  selectedPoint,
  onSelectHighlight,
  lang,
  labels,
}) => {
  const [webglAvailable, setWebglAvailable] = useState<boolean>(() => probeWebGLSupport());
  const [angle, setAngle] = useState<ReferenceAngleId>(selectedPoint.defaultAngle || 'left');
  const [showAirflow, setShowAirflow] = useState(true);
  const [showControlsPanel, setShowControlsPanel] = useState(false);
  const [shellOpacity, setShellOpacity] = useState(0.34);
  const [layerVis, setLayerVis] = useState<AnatomyLayerVisibility>({
    outerShell: true,
    skullTeeth: true,
    tongueOral: true,
    throatTrachea: true,
    nasalCavity: true,
    airflowHighlights: true,
  });

  const mountRef = useRef<HTMLDivElement | null>(null);
  const builtRef = useRef<BuiltAnatomyScene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const desiredCamPosRef = useRef<THREE.Vector3 | null>(null);
  const desiredTargetRef = useRef<THREE.Vector3 | null>(null);
  const currentAngleRef = useRef<ReferenceAngleId>(angle);

  const selectedHighlightRef = useRef<MakhrajHighlightId>(selectedPoint.modelHighlightId);
  const movementTypeRef = useRef(selectedPoint.movementType);
  const showAirflowRef = useRef(showAirflow);
  const onSelectHighlightRef = useRef(onSelectHighlight);
  const layerVisRef = useRef(layerVis);
  const shellOpacityRef = useRef(shellOpacity);

  useEffect(() => {
    selectedHighlightRef.current = selectedPoint.modelHighlightId;
    movementTypeRef.current = selectedPoint.movementType;
  }, [selectedPoint]);

  useEffect(() => {
    showAirflowRef.current = showAirflow;
  }, [showAirflow]);

  useEffect(() => {
    onSelectHighlightRef.current = onSelectHighlight;
  }, [onSelectHighlight]);

  useEffect(() => {
    currentAngleRef.current = angle;
  }, [angle]);

  useEffect(() => {
    layerVisRef.current = layerVis;
    const built = builtRef.current;
    if (!built) return;
    built.layers.outerShell.visible = layerVis.outerShell;
    built.layers.skullTeeth.visible = layerVis.skullTeeth;
    built.layers.tongueOral.visible = layerVis.tongueOral;
    built.layers.throatTrachea.visible = layerVis.throatTrachea;
    built.layers.nasalCavity.visible = layerVis.nasalCavity;
    built.layers.airflowHighlights.visible = layerVis.airflowHighlights;
  }, [layerVis]);

  useEffect(() => {
    shellOpacityRef.current = shellOpacity;
    const built = builtRef.current;
    if (!built) return;
    if (built.shellMaterials[0]) built.shellMaterials[0].opacity = shellOpacity;
    if (built.shellMaterials[1]) built.shellMaterials[1].opacity = shellOpacity * 0.35;
  }, [shellOpacity]);

  const flyToAngle = (targetAngle: ReferenceAngleId) => {
    setAngle(targetAngle);
    currentAngleRef.current = targetAngle;
    const container = mountRef.current;
    const aspect = container
      ? Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1)
      : 16 / 9;
    const pose = getCameraPoseForAngle(targetAngle, aspect);
    desiredCamPosRef.current = pose.pos;
    desiredTargetRef.current = pose.target;
  };

  useEffect(() => {
    if (!webglAvailable) return;
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 260);
    const height = Math.max(container.clientHeight, 190);
    const aspect = width / height;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglAvailable(false);
      return;
    }

    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software/i.test(gpuName);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1117);
    scene.fog = new THREE.FogExp2(0x0b1117, 0.036);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.75;
    roomEnv.dispose();

    const initPose = getCameraPoseForAngle(currentAngleRef.current, aspect);
    const camera = new THREE.PerspectiveCamera(36, aspect, 0.1, 45);
    camera.position.copy(initPose.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(initPose.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.minDistance = 1.8;
    controls.maxDistance = 9.2;
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      desiredCamPosRef.current = null;
      desiredTargetRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.9);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff7ed, 2.05);
    key.position.set(3.2, 4.5, 4.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x7dd3fc, 1.2);
    rim.position.set(-3.8, 2.4, -3.2);
    scene.add(rim);

    const sideFill = new THREE.DirectionalLight(0xfde68a, 0.75);
    sideFill.position.set(4.5, 0.5, -1.2);
    scene.add(sideFill);

    const built = buildMakhrajAnatomyScene(isSoftwareGl);
    builtRef.current = built;
    scene.add(built.rootGroup);

    built.layers.outerShell.visible = layerVisRef.current.outerShell;
    built.layers.skullTeeth.visible = layerVisRef.current.skullTeeth;
    built.layers.tongueOral.visible = layerVisRef.current.tongueOral;
    built.layers.throatTrachea.visible = layerVisRef.current.throatTrachea;
    built.layers.nasalCavity.visible = layerVisRef.current.nasalCavity;
    built.layers.airflowHighlights.visible = layerVisRef.current.airflowHighlights;
    if (built.shellMaterials[0]) built.shellMaterials[0].opacity = shellOpacityRef.current;
    if (built.shellMaterials[1]) built.shellMaterials[1].opacity = shellOpacityRef.current * 0.35;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastMoveCheck = 0;

    const toNdc = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveCheck < 50) return;
      lastMoveCheck = now;
      toNdc(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.clickableMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const onUp = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 7) return;
      toNdc(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.clickableMeshes, false);
      if (hits.length > 0) {
        const hid = hits[0].object.userData?.highlightId as MakhrajHighlightId | undefined;
        if (hid) {
          onSelectHighlightRef.current(hid);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerup', onUp);

    const resizeObserver = new ResizeObserver(() => {
      const nw = Math.max(container.clientWidth, 260);
      const nh = Math.max(container.clientHeight, 190);
      const nextAspect = nw / nh;
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      if (!desiredCamPosRef.current) {
        const currentDist = camera.position.distanceTo(controls.target);
        const targetDist = computeFittedDistance(
          nextAspect,
          VIEW_DIRECTIONS[currentAngleRef.current].distMultiplier
        );
        if (Math.abs(currentDist - targetDist) > 0.35) {
          const dir = camera.position.clone().sub(controls.target).normalize();
          camera.position.copy(controls.target).addScaledVector(dir, targetDist);
        }
      }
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

      if (desiredCamPosRef.current && desiredTargetRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPosRef.current.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPosRef.current.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPosRef.current.z, 5.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTargetRef.current.x, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTargetRef.current.y, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTargetRef.current.z, 6, dt);
        if (
          camera.position.distanceTo(desiredCamPosRef.current) < 0.025 &&
          controls.target.distanceTo(desiredTargetRef.current) < 0.025
        ) {
          desiredCamPosRef.current = null;
          desiredTargetRef.current = null;
        }
      }

      const target = getMotionTarget(movementTypeRef.current);
      const motionOsc = Math.sin(elapsed * 2.2) * 0.015;
      built.tongueGroup.position.x = THREE.MathUtils.damp(built.tongueGroup.position.x, target.tongueX, 6, dt);
      built.tongueGroup.position.y = THREE.MathUtils.damp(
        built.tongueGroup.position.y,
        target.tongueY + motionOsc,
        6,
        dt
      );
      built.tongueGroup.rotation.z = THREE.MathUtils.damp(
        built.tongueGroup.rotation.z,
        target.tongueRotZ,
        6,
        dt
      );
      built.upperLip.position.y = THREE.MathUtils.damp(built.upperLip.position.y, target.upperLipY, 7, dt);
      built.lowerLip.position.y = THREE.MathUtils.damp(built.lowerLip.position.y, target.lowerLipY, 7, dt);
      built.upperLip.position.x = THREE.MathUtils.damp(built.upperLip.position.x, target.upperLipX, 7, dt);
      built.lowerLip.position.x = THREE.MathUtils.damp(built.lowerLip.position.x, target.lowerLipX, 7, dt);
      built.velumMesh.rotation.z = THREE.MathUtils.damp(built.velumMesh.rotation.z, target.velumRotZ, 6, dt);

      const flowActive = showAirflowRef.current && layerVisRef.current.airflowHighlights;
      built.oralAirflowRings.forEach((ring) => {
        if (!flowActive || !target.routeOral) {
          ring.visible = false;
          return;
        }
        ring.visible = true;
        const rawT = (elapsed * 0.42 + Number(ring.userData?.phaseOffset || 0)) % 1;
        const tVal = Math.min(0.999, Math.max(0, rawT));
        built.oralCurve.getPointAt(tVal, _scratchV3);
        built.oralCurve.getTangentAt(tVal, _scratchTangent);
        ring.position.copy(_scratchV3);
        _scratchQuat.setFromUnitVectors(_scratchUp, _scratchTangent);
        ring.quaternion.copy(_scratchQuat);
        ring.scale.setScalar(0.75 + Math.sin(tVal * Math.PI) * 0.45);
      });

      built.nasalAirflowRings.forEach((ring) => {
        if (!flowActive || !target.routeNasal) {
          ring.visible = false;
          return;
        }
        ring.visible = true;
        const rawT = (elapsed * 0.42 + Number(ring.userData?.phaseOffset || 0)) % 1;
        const tVal = Math.min(0.999, Math.max(0, rawT));
        built.nasalCurve.getPointAt(tVal, _scratchV3);
        built.nasalCurve.getTangentAt(tVal, _scratchTangent);
        ring.position.copy(_scratchV3);
        _scratchQuat.setFromUnitVectors(_scratchUp, _scratchTangent);
        ring.quaternion.copy(_scratchQuat);
        ring.scale.setScalar(0.72 + Math.sin(tVal * Math.PI) * 0.4);
      });

      const activeId = selectedHighlightRef.current;
      built.highlightMeshes.forEach((orb, hid) => {
        const isActive = hid === activeId;
        const sTarget = isActive ? 1.55 + Math.sin(elapsed * 4.2) * 0.14 : 0.72;
        const nextScale = THREE.MathUtils.damp(orb.scale.x, sTarget, 9, dt);
        orb.scale.setScalar(nextScale);
        const mat = orb.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = isActive ? 1.35 : 0.35;
        mat.transparent = !isActive;
        mat.opacity = isActive ? 1 : 0.55;
        const halo = orb.children[0] as THREE.Mesh | undefined;
        if (halo) {
          halo.visible = isActive;
          halo.rotation.z = elapsed * 1.4;
          halo.rotation.y = elapsed * 0.9;
        }
      });

      controls.update();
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
            frameId = window.setTimeout(() => tick(performance.now()), 85);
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
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerup', onUp);
      controls.dispose();
      built.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      builtRef.current = null;
    };
  }, [webglAvailable]);

  const activeCoord = HIGHLIGHT_COORDINATES[selectedPoint.modelHighlightId];

  const toggleLayer = (key: keyof AnatomyLayerVisibility) => {
    setLayerVis((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#0b1117] text-slate-100 overflow-hidden shadow-lg flex flex-col w-full min-w-0">
      {/* Compact Smooth Toolbar: Angle Dropdown + Action Buttons (zero clipping on all devices) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-b border-slate-800 bg-slate-950/90">
        <div className="relative flex-1 min-w-[165px] max-w-[260px]">
          <select
            value={angle}
            onChange={(e) => flyToAngle(e.target.value as ReferenceAngleId)}
            aria-label={labels.angleLabel}
            className="w-full appearance-none rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 focus:border-emerald-400 focus:outline-none text-slate-100 text-xs sm:text-sm font-semibold ps-3 pe-9 py-2 min-h-[38px] transition cursor-pointer"
          >
            {ANATOMICAL_REFERENCE_ASSETS.map((preset) => (
              <option key={preset.id} value={preset.id} className="bg-slate-900 text-slate-100">
                {preset.label[lang]}
              </option>
            ))}
          </select>
          <ChevronDown
            size={15}
            className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-emerald-400"
            aria-hidden="true"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowAirflow((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition min-h-[38px] ${
              showAirflow
                ? 'bg-amber-600/90 text-white'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-700'
            }`}
            title={labels.airflowBtn}
            aria-label={labels.airflowBtn}
          >
            <Waves size={14} />
            <span className="hidden sm:inline">{labels.airflowBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowControlsPanel((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition min-h-[38px] ${
              showControlsPanel
                ? 'bg-emerald-700 text-white'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-700'
            }`}
            title={labels.layersBtn}
            aria-label={labels.layersBtn}
          >
            <Layers size={14} />
            <span className="hidden sm:inline">{labels.layersBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => flyToAngle('left')}
            className="p-2 rounded-xl bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-700 min-h-[38px] min-w-[38px] flex items-center justify-center"
            title={labels.resetView}
            aria-label={labels.resetView}
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Smooth Responsive 3D Stage — compact on phones so Makhraj text stays visible right underneath */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/10] max-h-[36vh] sm:max-h-[44vh] lg:max-h-[56vh] 2xl:max-h-[600px] min-h-[200px] sm:min-h-[280px] bg-[#0b1117] overflow-hidden select-none">
        {webglAvailable ? (
          <div ref={mountRef} className="w-full h-full" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-4 text-center bg-slate-950">
            <svg
              viewBox="0 0 100 100"
              className="w-32 h-32 sm:w-44 sm:h-44"
              aria-label={activeCoord.label[lang]}
            >
              <path
                d="M28,92 C28,74 30,66 26,56 C20,42 22,22 42,14 C58,8 74,18 76,34 L82,46 L76,50 L78,56 C78,61 73,63 69,63 L64,63 L64,74 L60,92 Z"
                fill="#1e293b"
                stroke="#64748b"
                strokeWidth="1.5"
              />
              {(Object.keys(HIGHLIGHT_COORDINATES) as MakhrajHighlightId[]).map((hid) => {
                const pos = HIGHLIGHT_COORDINATES[hid].left;
                const info = HIGHLIGHT_COORDINATES[hid];
                const isActive = hid === selectedPoint.modelHighlightId;
                return (
                  <circle
                    key={hid}
                    cx={pos.x}
                    cy={pos.y}
                    r={isActive ? 3.2 : 1.7}
                    fill={info.hex}
                    stroke="#ffffff"
                    strokeWidth={isActive ? 0.8 : 0.3}
                    className="cursor-pointer"
                    onClick={() => onSelectHighlight(hid)}
                  />
                );
              })}
            </svg>
            <p className="text-[11px] sm:text-xs text-amber-200 max-w-sm leading-relaxed">
              {labels.fallbackNotice}
            </p>
          </div>
        )}
      </div>

      {/* Quiet Caption Strip Below Canvas */}
      <div className="px-3 py-2 border-t border-slate-800/90 bg-slate-950/90 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
        <div className="min-w-0 truncate">
          <span className="font-semibold text-emerald-300 me-1.5">
            {activeCoord.label[lang]}
          </span>
          <span className="text-slate-400">· {selectedPoint.subPoint[lang]}</span>
        </div>
        <span className="font-arabic text-base text-emerald-300 shrink-0" dir="rtl" lang="ar">
          {selectedPoint.arabic}
        </span>
      </div>

      {/* Collapsible Layer & Transparency Controls Bar */}
      {webglAvailable && showControlsPanel && (
        <div className="px-3.5 py-3 border-t border-slate-800 bg-slate-950/95 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['outerShell', labels.layerShell],
                ['skullTeeth', labels.layerSkull],
                ['tongueOral', labels.layerTongue],
                ['throatTrachea', labels.layerThroat],
                ['nasalCavity', labels.layerNasal],
                ['airflowHighlights', labels.layerAirflow],
              ] as Array<[keyof AnatomyLayerVisibility, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => toggleLayer(key)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition min-h-[34px] ${
                  layerVis[key]
                    ? 'bg-emerald-900/50 border-emerald-500/60 text-emerald-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-3 text-xs text-slate-300 max-w-sm">
            <SlidersHorizontal size={14} className="text-emerald-400 shrink-0" />
            <span className="whitespace-nowrap">{labels.transparencyLabel}</span>
            <input
              type="range"
              min={0.12}
              max={0.72}
              step={0.02}
              value={shellOpacity}
              onChange={(e) => setShellOpacity(Number(e.target.value))}
              className="flex-1 accent-emerald-500"
            />
            <span className="tabular-nums text-[11px] w-9 text-end">
              {Math.round(shellOpacity * 100)}%
            </span>
          </label>
        </div>
      )}
    </div>
  );
};

export default MakhrajHeadViewer;
