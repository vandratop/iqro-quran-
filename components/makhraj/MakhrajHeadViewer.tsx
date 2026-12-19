import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  RotateCcw,
  Layers,
  Tag,
  Waves,
  ZoomIn,
  ZoomOut,
  Box,
  Image as ImageIcon,
  SlidersHorizontal,
} from 'lucide-react';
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
    mode3d: string;
    modeRef: string;
    resetView: string;
    layersBtn: string;
    labelsBtn: string;
    airflowBtn: string;
    transparencyLabel: string;
    layerShell: string;
    layerSkull: string;
    layerTongue: string;
    layerThroat: string;
    layerNasal: string;
    layerAirflow: string;
    fallbackNotice: string;
    modelNotice: string;
  };
}

const VIEW_CAMERAS: Record<
  ReferenceAngleId,
  { pos: THREE.Vector3; target: THREE.Vector3 }
> = {
  left: { pos: new THREE.Vector3(0.15, 0.05, 4.15), target: new THREE.Vector3(0.12, 0.0, 0) },
  right: { pos: new THREE.Vector3(0.15, 0.05, -4.15), target: new THREE.Vector3(0.12, 0.0, 0) },
  front: { pos: new THREE.Vector3(4.15, 0.05, 0.15), target: new THREE.Vector3(0.12, 0.0, 0) },
  back: { pos: new THREE.Vector3(-4.15, 0.1, 0.05), target: new THREE.Vector3(0.12, 0.0, 0) },
  top: { pos: new THREE.Vector3(0.15, 4.35, 0.55), target: new THREE.Vector3(0.12, 0.05, 0) },
};

const _scratchV3 = new THREE.Vector3();
const _scratchTangent = new THREE.Vector3();
const _scratchUp = new THREE.Vector3(0, 0, 1);
const _scratchQuat = new THREE.Quaternion();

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
  const [webglAvailable] = useState<boolean>(() => probeWebGLSupport());
  const [viewerMode, setViewerMode] = useState<'3d' | 'ref'>(() =>
    probeWebGLSupport() ? '3d' : 'ref'
  );
  const [angle, setAngle] = useState<ReferenceAngleId>(selectedPoint.defaultAngle || 'left');
  const [showLabels, setShowLabels] = useState(true);
  const [showAirflow, setShowAirflow] = useState(true);
  const [showControlsPanel, setShowControlsPanel] = useState(false);
  const [shellOpacity, setShellOpacity] = useState(0.34);
  const [refZoom, setRefZoom] = useState(1);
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

  // Smooth camera transition when angle preset changes
  const flyToAngle = (targetAngle: ReferenceAngleId) => {
    setAngle(targetAngle);
    const preset = VIEW_CAMERAS[targetAngle];
    desiredCamPosRef.current = preset.pos.clone();
    desiredTargetRef.current = preset.target.clone();
  };

  useEffect(() => {
    if (viewerMode !== '3d' || !webglAvailable) return;
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 340);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setViewerMode('ref');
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
    scene.fog = new THREE.FogExp2(0x0b1117, 0.045);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    camera.position.copy(VIEW_CAMERAS[angle].pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(VIEW_CAMERAS[angle].target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.minDistance = 1.8;
    controls.maxDistance = 8.2;
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      desiredCamPosRef.current = null;
      desiredTargetRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    // Three-point warm/cool studio rig
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff7ed, 2.0);
    key.position.set(3.2, 4.5, 4.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x7dd3fc, 1.15);
    rim.position.set(-3.8, 2.4, -3.2);
    scene.add(rim);

    const sideFill = new THREE.DirectionalLight(0xfde68a, 0.75);
    sideFill.position.set(4.5, 0.5, -1.2);
    scene.add(sideFill);

    const built = buildMakhrajAnatomyScene(isSoftwareGl);
    builtRef.current = built;
    scene.add(built.rootGroup);

    // Sync initial layer visibility & shell transparency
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
      const nw = Math.max(container.clientWidth, 300);
      const nh = Math.max(container.clientHeight, 340);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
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

      // Damped camera preset transitions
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

      // Animate tongue, lips & velum smoothly toward the selected letter's articulation posture
      const target = getMotionTarget(movementTypeRef.current);
      const motionOsc = Math.sin(elapsed * 2.2) * 0.015;
      built.tongueGroup.position.x = THREE.MathUtils.damp(
        built.tongueGroup.position.x,
        target.tongueX,
        6,
        dt
      );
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

      // Animate acoustic airflow rings along active path (oral vs nasal Ghunnah)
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

      // Highlight selected articulation node distinctly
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewerMode, webglAvailable]);

  const activeAsset =
    ANATOMICAL_REFERENCE_ASSETS.find((a) => a.id === angle) || ANATOMICAL_REFERENCE_ASSETS[0];
  const activeCoord = HIGHLIGHT_COORDINATES[selectedPoint.modelHighlightId];

  const computePinPosition = (hid: MakhrajHighlightId, view: ReferenceAngleId) => {
    const c = HIGHLIGHT_COORDINATES[hid];
    if (view === 'right') {
      // Mirror horizontally from the left sagittal coordinates
      return { x: 100 - c.left.x, y: c.left.y };
    }
    return c[view];
  };

  const toggleLayer = (key: keyof AnatomyLayerVisibility) => {
    setLayerVis((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleReset = () => {
    if (viewerMode === '3d') {
      flyToAngle('left');
    } else {
      setAngle('left');
      setRefZoom(1);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#0b1117] text-slate-100 overflow-hidden shadow-lg flex flex-col">
      {/* Compact Top Viewer Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-b border-slate-800 bg-slate-950/90">
        {/* Mode Switcher: Interactive 3D vs Multi-Angle Anatomical Reference */}
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
          <button
            type="button"
            disabled={!webglAvailable}
            onClick={() => setViewerMode('3d')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition min-h-[34px] ${
              viewerMode === '3d'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-300 hover:text-white disabled:opacity-40'
            }`}
          >
            <Box size={14} />
            <span>{labels.mode3d}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewerMode('ref')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition min-h-[34px] ${
              viewerMode === 'ref'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <ImageIcon size={14} />
            <span>{labels.modeRef}</span>
          </button>
        </div>

        {/* Angle Presets */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
          {ANATOMICAL_REFERENCE_ASSETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => flyToAngle(preset.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition min-h-[34px] ${
                angle === preset.id
                  ? 'bg-slate-700 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-transparent'
              }`}
            >
              {preset.label[lang]}
            </button>
          ))}
        </div>

        {/* Action Toggles */}
        <div className="flex items-center gap-1">
          {viewerMode === '3d' ? (
            <>
              <button
                type="button"
                onClick={() => setShowAirflow((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition min-h-[34px] ${
                  showAirflow
                    ? 'bg-amber-600/90 text-white'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
                title={labels.airflowBtn}
              >
                <Waves size={13} />
                <span className="hidden sm:inline">{labels.airflowBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowControlsPanel((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition min-h-[34px] ${
                  showControlsPanel
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
                title={labels.layersBtn}
              >
                <Layers size={13} />
                <span className="hidden sm:inline">{labels.layersBtn}</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setShowLabels((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition min-h-[34px] ${
                  showLabels
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Tag size={13} />
                <span className="hidden sm:inline">{labels.labelsBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setRefZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                className="p-1.5 rounded-lg bg-slate-900 text-slate-300 hover:bg-slate-800 min-h-[34px] min-w-[34px] flex items-center justify-center"
                aria-label="Zoom out"
              >
                <ZoomOut size={14} />
              </button>
              <button
                type="button"
                onClick={() => setRefZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
                className="p-1.5 rounded-lg bg-slate-900 text-slate-300 hover:bg-slate-800 min-h-[34px] min-w-[34px] flex items-center justify-center"
                aria-label="Zoom in"
              >
                <ZoomIn size={14} />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-slate-900 text-slate-300 hover:bg-slate-800 min-h-[34px] min-w-[34px] flex items-center justify-center"
            title={labels.resetView}
            aria-label={labels.resetView}
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Main Unobstructed Stage */}
      <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[520px] bg-[#0b1117] overflow-hidden select-none">
        {viewerMode === '3d' && webglAvailable ? (
          <div ref={mountRef} className="w-full h-full" />
        ) : (
          <div className="w-full h-full flex items-center justify-center overflow-auto bg-[#05070a]">
            <div
              className="relative h-full max-w-full aspect-[4/5] transition-transform duration-200 origin-center"
              style={{ transform: `scale(${refZoom})` }}
            >
              <img
                src={activeAsset.src}
                alt={activeAsset.label[lang]}
                className="w-full h-full object-contain pointer-events-none"
                referrerPolicy="no-referrer"
              />

              {/* Interactive Anatomical Articulation Overlay Pins */}
              <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 w-full h-full"
                aria-label={activeAsset.label[lang]}
              >
                {(Object.keys(HIGHLIGHT_COORDINATES) as MakhrajHighlightId[]).map((hid) => {
                  const pos = computePinPosition(hid, angle);
                  const info = HIGHLIGHT_COORDINATES[hid];
                  const isActive = hid === selectedPoint.modelHighlightId;
                  return (
                    <g
                      key={hid}
                      role="button"
                      tabIndex={0}
                      className="cursor-pointer outline-none"
                      onClick={() => onSelectHighlight(hid)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectHighlight(hid);
                        }
                      }}
                    >
                      {isActive && (
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={4.2}
                          fill={info.hex}
                          fillOpacity={0.25}
                          stroke={info.hex}
                          strokeWidth={0.7}
                        />
                      )}
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={isActive ? 2.1 : 1.3}
                        fill={info.hex}
                        fillOpacity={isActive ? 0.98 : 0.65}
                        stroke="#ffffff"
                        strokeWidth={isActive ? 0.45 : 0.25}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Single Clean Active Label Callout (never overlaps whole anatomy) */}
              {showLabels && activeCoord && (
                <div
                  className="absolute pointer-events-none px-2.5 py-1 rounded-lg bg-slate-950/90 border border-emerald-400/50 text-[11px] font-semibold text-white shadow-md whitespace-nowrap"
                  style={{
                    left: `${Math.min(72, Math.max(28, computePinPosition(selectedPoint.modelHighlightId, angle).x))}%`,
                    top: `${Math.max(8, computePinPosition(selectedPoint.modelHighlightId, angle).y - 9)}%`,
                    transform: 'translate(-50%, -100%)',
                  }}
                >
                  <span className="font-arabic text-emerald-300 me-1.5" dir="rtl" lang="ar">
                    {selectedPoint.arabic}
                  </span>
                  <span>{activeCoord.label[lang]}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quiet Corner Caption (no blocking cards over center anatomy) */}
        <div className="pointer-events-none absolute bottom-2.5 start-3 end-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
          <div className="px-2.5 py-1 rounded-md bg-slate-950/85 border border-slate-800/80 max-w-md">
            <span className="font-semibold text-emerald-300 me-1.5">
              {activeCoord.label[lang]}
            </span>
            <span className="text-slate-400">· {selectedPoint.subPoint[lang]}</span>
          </div>
          {!webglAvailable && (
            <div className="px-2.5 py-1 rounded-md bg-amber-950/90 border border-amber-700/60 text-amber-200">
              {labels.fallbackNotice}
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Layer & Transparency Controls Bar (3D mode) */}
      {viewerMode === '3d' && showControlsPanel && (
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

      {/* Honest Model Status Caption */}
      <div className="px-3.5 py-2 border-t border-slate-800 bg-slate-950 text-[11px] text-slate-400 leading-relaxed">
        {labels.modelNotice}
      </div>
    </div>
  );
};

export default MakhrajHeadViewer;
