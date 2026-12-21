import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  RotateCcw,
  Layers,
  Waves,
  SlidersHorizontal,
  ChevronDown,
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  Zap,
  Image as ImageIcon,
  Box,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import {
  ANATOMICAL_REFERENCE_ASSETS,
  ANATOMY_ORGAN_LABELS,
  HIGHLIGHT_COORDINATES,
  getOrgansForPoint,
  type ArticulationPoint,
  type MakhrajHighlightId,
  type ReferenceAngleId,
} from '../../data/makhrajData';
import {
  buildMakhrajAnatomyScene,
  getMotionTarget,
  type AnatomyLayerVisibility,
  type ArticulationAnimPhase,
  type BuiltAnatomyScene,
} from '../three/makhrajAnatomyBuilder';
import Makhraj2DCutaway from './Makhraj2DCutaway';

export type ViewerPrimaryMode = 'sagittal' | 'front' | 'transparent' | 'focus';

interface MakhrajHeadViewerProps {
  selectedPoint: ArticulationPoint;
  onSelectHighlight: (highlightId: MakhrajHighlightId) => void;
  lang: 'en' | 'id';
  hideMarkerIdentity?: boolean;
  externalAnimReplayKey?: number;
  translateLabel?: (text: { en: string; id: string }, cacheKey: string) => string;
  isCompactFloating?: boolean;
  isFloating?: boolean;
  onToggleCompact?: () => void;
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
    modeSagittal: string;
    modeFront: string;
    modeTransparent: string;
    modeFocus: string;
    render3dBtn: string;
    render2dBtn: string;
    lowPowerBtn: string;
    zoomInLabel: string;
    zoomOutLabel: string;
    playAnimLabel: string;
    pauseAnimLabel: string;
    replayAnimLabel: string;
    stepInitial: string;
    stepContact: string;
    stepAirflow: string;
    organsLabel: string;
    dragHint: string;
    mysteryLabel: string;
  };
}

const VIEW_DIRECTIONS: Record<
  ReferenceAngleId,
  { dir: THREE.Vector3; target: THREE.Vector3; distMultiplier: number }
> = {
  left: { dir: new THREE.Vector3(0.03, 0.02, 1).normalize(), target: new THREE.Vector3(0.1, 0.0, 0), distMultiplier: 0.98 },
  right: { dir: new THREE.Vector3(0.03, 0.02, -1).normalize(), target: new THREE.Vector3(0.1, 0.0, 0), distMultiplier: 0.98 },
  front: { dir: new THREE.Vector3(1, 0.03, 0.04).normalize(), target: new THREE.Vector3(0.1, 0.0, 0), distMultiplier: 1.0 },
  back: { dir: new THREE.Vector3(-1, 0.04, 0.02).normalize(), target: new THREE.Vector3(0.1, 0.0, 0), distMultiplier: 1.0 },
  top: { dir: new THREE.Vector3(0.04, 1, 0.14).normalize(), target: new THREE.Vector3(0.1, 0.05, 0), distMultiplier: 1.04 },
};

const LAYER_SWATCHES: Array<{
  key: keyof AnatomyLayerVisibility;
  color: string;
}> = [
  { key: 'outerShell', color: '#c29e89' },
  { key: 'skullTeeth', color: '#f1e2c5' },
  { key: 'tongueOral', color: '#e07065' },
  { key: 'throatTrachea', color: '#10b981' },
  { key: 'nasalCavity', color: '#38bdf8' },
  { key: 'airflowHighlights', color: '#f59e0b' },
];

const _scratchV3 = new THREE.Vector3();
const _scratchTangent = new THREE.Vector3();
const _scratchUp = new THREE.Vector3(0, 0, 1);
const _scratchQuat = new THREE.Quaternion();
const _scratchProj = new THREE.Vector3();

function computeFittedDistance(aspect: number, baseMultiplier = 1.0): number {
  const fovRad = THREE.MathUtils.degToRad(36);
  const halfHeight = 1.48;
  const distForHeight = halfHeight / Math.tan(fovRad / 2);
  const halfWidth = 1.32;
  const distForWidth = halfWidth / (Math.tan(fovRad / 2) * Math.max(aspect, 0.65));
  return Math.max(distForHeight, distForWidth) * 0.94 * baseMultiplier;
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

const ANIM_PHASE_ORDER: ArticulationAnimPhase[] = ['initial', 'contact', 'airflow'];
const SPEED_OPTIONS: Array<0.5 | 1 | 1.5> = [0.5, 1, 1.5];

const MakhrajHeadViewer: React.FC<MakhrajHeadViewerProps> = ({
  selectedPoint,
  onSelectHighlight,
  lang,
  hideMarkerIdentity = false,
  externalAnimReplayKey = 0,
  translateLabel,
  isCompactFloating = false,
  isFloating = false,
  onToggleCompact,
  labels,
}) => {
  const tr = (text: { en: string; id: string }, key: string) =>
    translateLabel ? translateLabel(text, key) : text[lang];
  const [webglAvailable, setWebglAvailable] = useState<boolean>(() => probeWebGLSupport());
  const [renderMode, setRenderMode] = useState<'3d' | '2d'>('3d');
  const [lowPowerMode, setLowPowerMode] = useState<boolean>(false);
  const [primaryMode, setPrimaryMode] = useState<ViewerPrimaryMode>('sagittal');
  const [angle, setAngle] = useState<ReferenceAngleId>(selectedPoint.defaultAngle || 'left');
  const [showAirflow, setShowAirflow] = useState(true);
  const [showControlsPanel, setShowControlsPanel] = useState(false);
  const [shellOpacity, setShellOpacity] = useState(0.42);
  const [layerVis, setLayerVis] = useState<AnatomyLayerVisibility>({
    outerShell: true,
    skullTeeth: true,
    tongueOral: true,
    throatTrachea: true,
    nasalCavity: true,
    airflowHighlights: true,
  });

  // Articulation animation state
  const [isPlayingAnim, setIsPlayingAnim] = useState(true);
  const [animSpeed, setAnimSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [animPhase, setAnimPhase] = useState<ArticulationAnimPhase>('airflow');

  // Projected 2D screen coordinate of the active 3D marker for crisp leader line + label
  const [leaderScreenPos, setLeaderScreenPos] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
    visible: boolean;
  }>({ x: 0, y: 0, w: 400, h: 260, visible: false });

  const mountRef = useRef<HTMLDivElement | null>(null);
  const builtRef = useRef<BuiltAnatomyScene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const desiredCamPosRef = useRef<THREE.Vector3 | null>(null);
  const desiredTargetRef = useRef<THREE.Vector3 | null>(null);
  const currentAngleRef = useRef<ReferenceAngleId>(angle);

  const selectedPointRef = useRef<ArticulationPoint>(selectedPoint);
  const selectedHighlightRef = useRef<MakhrajHighlightId>(selectedPoint.modelHighlightId);
  const movementTypeRef = useRef(selectedPoint.movementType);
  const showAirflowRef = useRef(showAirflow);
  const onSelectHighlightRef = useRef(onSelectHighlight);
  const layerVisRef = useRef(layerVis);
  const shellOpacityRef = useRef(shellOpacity);
  const animPlayingRef = useRef(isPlayingAnim);
  const animSpeedRef = useRef(animSpeed);
  const animPhaseRef = useRef<ArticulationAnimPhase>(animPhase);
  const animCycleClockRef = useRef(0);
  const lastLeaderPushRef = useRef(0);

  useEffect(() => {
    selectedPointRef.current = selectedPoint;
    selectedHighlightRef.current = selectedPoint.modelHighlightId;
    movementTypeRef.current = selectedPoint.movementType;
    // Reset short articulation cycle whenever user picks a new letter
    animCycleClockRef.current = 0;
    if (primaryMode === 'focus') {
      const pos = HIGHLIGHT_COORDINATES[selectedPoint.modelHighlightId].pos3d;
      const target = new THREE.Vector3(pos[0], pos[1] - 1.34, pos[2]);
      desiredTargetRef.current = target;
      desiredCamPosRef.current = target.clone().add(new THREE.Vector3(0.18, 0.14, 1.95));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPoint.id]);

  useEffect(() => {
    if (externalAnimReplayKey > 0) {
      animCycleClockRef.current = 0;
      setAnimPhase('initial');
      setIsPlayingAnim(true);
    }
  }, [externalAnimReplayKey]);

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
    animPlayingRef.current = isPlayingAnim;
  }, [isPlayingAnim]);

  useEffect(() => {
    animSpeedRef.current = animSpeed;
  }, [animSpeed]);

  useEffect(() => {
    animPhaseRef.current = animPhase;
  }, [animPhase]);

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
    if (built.shellMaterials[1]) built.shellMaterials[1].opacity = shellOpacity * 0.22;
  }, [shellOpacity]);

  // Apply active-organ emissive highlight & dim inactive anatomical organs
  useEffect(() => {
    const built = builtRef.current;
    if (!built) return;
    const activeOrgans = new Set(getOrgansForPoint(selectedPoint));
    built.organMaterialMap.forEach((mats, organId) => {
      const isInvolved = activeOrgans.has(organId);
      mats.forEach((mat) => {
        if (isInvolved) {
          mat.emissive.setHex(HIGHLIGHT_COORDINATES[selectedPoint.modelHighlightId].color);
          mat.emissiveIntensity = 0.22;
        } else {
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
        }
      });
    });
  }, [selectedPoint, renderMode, lowPowerMode]);

  // Advance 2D mode animation cycle when playing
  useEffect(() => {
    if (renderMode === '3d' && webglAvailable) return;
    if (!isPlayingAnim) return;
    const ms = Math.round(1400 / animSpeed);
    const id = window.setInterval(() => {
      setAnimPhase((prev) => {
        const idx = ANIM_PHASE_ORDER.indexOf(prev);
        return ANIM_PHASE_ORDER[(idx + 1) % ANIM_PHASE_ORDER.length];
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [renderMode, webglAvailable, isPlayingAnim, animSpeed]);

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

  const applyPrimaryMode = (mode: ViewerPrimaryMode) => {
    setPrimaryMode(mode);
    if (mode === 'sagittal') {
      setShellOpacity(0.42);
      flyToAngle('left');
    } else if (mode === 'front') {
      setShellOpacity(0.42);
      flyToAngle('front');
    } else if (mode === 'transparent') {
      setShellOpacity(0.14);
      setLayerVis((prev) => ({ ...prev, outerShell: true }));
      flyToAngle('left');
    } else if (mode === 'focus') {
      setShellOpacity(0.24);
      const pos = HIGHLIGHT_COORDINATES[selectedPointRef.current.modelHighlightId].pos3d;
      const target = new THREE.Vector3(pos[0], pos[1] - 1.34, pos[2]);
      desiredTargetRef.current = target;
      desiredCamPosRef.current = target.clone().add(new THREE.Vector3(0.18, 0.14, 1.95));
    }
  };

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target);
    const nextDist = THREE.MathUtils.clamp(offset.length() * factor, 1.45, 9.0);
    offset.setLength(nextDist);
    desiredTargetRef.current = ctrl.target.clone();
    desiredCamPosRef.current = ctrl.target.clone().add(offset);
  };

  const handleReplayAnim = () => {
    animCycleClockRef.current = 0;
    setAnimPhase('initial');
    setIsPlayingAnim(true);
  };

  const handleSelectPhase = (p: ArticulationAnimPhase) => {
    setIsPlayingAnim(false);
    setAnimPhase(p);
    animPhaseRef.current = p;
  };

  // Three.js WebGL initialization & animation loop
  useEffect(() => {
    if (!webglAvailable || renderMode !== '3d') return;
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 260);
    const height = Math.max(container.clientHeight, 190);
    const aspect = width / height;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !lowPowerMode,
        powerPreference: lowPowerMode ? 'low-power' : 'high-performance',
      });
    } catch {
      setWebglAvailable(false);
      return;
    }
    rendererRef.current = renderer;

    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software/i.test(gpuName);
    const effectiveLowPower = isSoftwareGl || lowPowerMode;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.setPixelRatio(
      effectiveLowPower ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1117);
    scene.fog = new THREE.FogExp2(0x0b1117, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.8;
    roomEnv.dispose();

    const initPose = getCameraPoseForAngle(currentAngleRef.current, aspect);
    const camera = new THREE.PerspectiveCamera(36, aspect, 0.1, 45);
    camera.position.copy(initPose.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(initPose.target);
    controls.enableDamping = !effectiveLowPower;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.minDistance = 1.45;
    controls.maxDistance = 9.0;
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      desiredCamPosRef.current = null;
      desiredTargetRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.95);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff7ed, 2.1);
    key.position.set(3.2, 4.5, 4.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x7dd3fc, 1.2);
    rim.position.set(-3.8, 2.4, -3.2);
    scene.add(rim);

    const sideFill = new THREE.DirectionalLight(0xfde68a, 0.8);
    sideFill.position.set(4.5, 0.5, -1.2);
    scene.add(sideFill);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const built = buildMakhrajAnatomyScene(effectiveLowPower, maxAniso);
    builtRef.current = built;
    scene.add(built.rootGroup);

    built.layers.outerShell.visible = layerVisRef.current.outerShell;
    built.layers.skullTeeth.visible = layerVisRef.current.skullTeeth;
    built.layers.tongueOral.visible = layerVisRef.current.tongueOral;
    built.layers.throatTrachea.visible = layerVisRef.current.throatTrachea;
    built.layers.nasalCavity.visible = layerVisRef.current.nasalCavity;
    built.layers.airflowHighlights.visible = layerVisRef.current.airflowHighlights;
    if (built.shellMaterials[0]) built.shellMaterials[0].opacity = shellOpacityRef.current;
    if (built.shellMaterials[1]) built.shellMaterials[1].opacity = shellOpacityRef.current * 0.22;

    // Initial active organ tint
    const initOrgans = new Set(getOrgansForPoint(selectedPointRef.current));
    built.organMaterialMap.forEach((mats, organId) => {
      const hit = initOrgans.has(organId);
      mats.forEach((mat) => {
        mat.emissive.setHex(
          hit ? HIGHLIGHT_COORDINATES[selectedPointRef.current.modelHighlightId].color : 0x000000
        );
        mat.emissiveIntensity = hit ? 0.22 : 0;
      });
    });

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
      elapsed += dt * animSpeedRef.current;

      // Short guided articulation cycle: Initial (0..1.1s) -> Contact (1.1..2.3s) -> Airflow (2.3..4.4s)
      if (animPlayingRef.current) {
        animCycleClockRef.current = (animCycleClockRef.current + dt * animSpeedRef.current) % 4.4;
        const nextPhase: ArticulationAnimPhase =
          animCycleClockRef.current < 1.1
            ? 'initial'
            : animCycleClockRef.current < 2.3
            ? 'contact'
            : 'airflow';
        if (nextPhase !== animPhaseRef.current) {
          animPhaseRef.current = nextPhase;
          setAnimPhase(nextPhase);
        }
      }

      if (desiredCamPosRef.current && desiredTargetRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPosRef.current.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPosRef.current.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPosRef.current.z, 5.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTargetRef.current.x, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTargetRef.current.y, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTargetRef.current.z, 6, dt);
        if (
          camera.position.distanceTo(desiredCamPosRef.current) < 0.02 &&
          controls.target.distanceTo(desiredTargetRef.current) < 0.02
        ) {
          desiredCamPosRef.current = null;
          desiredTargetRef.current = null;
        }
      }

      const target = getMotionTarget(
        movementTypeRef.current,
        animPhaseRef.current,
        selectedPointRef.current.id
      );
      const motionOsc = animPlayingRef.current ? Math.sin(elapsed * 2.5) * 0.01 : 0;

      built.tongueGroup.position.x = THREE.MathUtils.damp(built.tongueGroup.position.x, target.tongueX, 6, dt);
      built.tongueGroup.position.y = THREE.MathUtils.damp(
        built.tongueGroup.position.y,
        target.tongueY + motionOsc,
        6,
        dt
      );
      built.tongueGroup.rotation.z = THREE.MathUtils.damp(built.tongueGroup.rotation.z, target.tongueRotZ, 6, dt);

      // Multi-segment tongue articulation domes
      built.tongueBackBone.position.y = THREE.MathUtils.damp(
        built.tongueBackBone.position.y,
        1.38 + target.tongueBackLift,
        6.5,
        dt
      );
      built.tongueMidBone.position.y = THREE.MathUtils.damp(
        built.tongueMidBone.position.y,
        1.38 + target.tongueMidLift,
        6.5,
        dt
      );
      built.tongueTipBone.position.y = THREE.MathUtils.damp(
        built.tongueTipBone.position.y,
        1.31 + target.tongueTipLift,
        6.5,
        dt
      );

      built.upperLip.position.y = THREE.MathUtils.damp(built.upperLip.position.y, target.upperLipY, 7, dt);
      built.lowerLip.position.y = THREE.MathUtils.damp(built.lowerLip.position.y, target.lowerLipY, 7, dt);
      built.upperLip.position.x = THREE.MathUtils.damp(built.upperLip.position.x, target.upperLipX, 7, dt);
      built.lowerLip.position.x = THREE.MathUtils.damp(built.lowerLip.position.x, target.lowerLipX, 7, dt);
      built.velumMesh.rotation.z = THREE.MathUtils.damp(built.velumMesh.rotation.z, target.velumRotZ, 6, dt);
      built.epiglottisMesh.rotation.z = THREE.MathUtils.damp(
        built.epiglottisMesh.rotation.z,
        target.epiglottisRotZ,
        6,
        dt
      );
      const vfScale = 1 + target.vocalFoldPulse * Math.sin(elapsed * 14) * 0.09;
      built.vocalFoldMesh.scale.set(vfScale, vfScale, 1);

      const flowActive = showAirflowRef.current && layerVisRef.current.airflowHighlights;
      built.oralAirflowRings.forEach((ring) => {
        if (!flowActive || !target.routeOral) {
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
        if (!flowActive || !target.routeNasal) {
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

      const activeId = selectedHighlightRef.current;
      built.highlightMeshes.forEach((orb, hid) => {
        const isActive = hid === activeId;
        const sTarget = isActive ? 1.55 + Math.sin(elapsed * 4.2) * 0.14 : 0.66;
        const nextScale = THREE.MathUtils.damp(orb.scale.x, sTarget, 9, dt);
        orb.scale.setScalar(nextScale);
        const mat = orb.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = isActive ? 1.4 : 0.25;
        mat.transparent = !isActive;
        mat.opacity = isActive ? 1 : 0.45;
        const halo = orb.children[0] as THREE.Mesh | undefined;
        if (halo) {
          halo.visible = isActive;
          halo.rotation.z = elapsed * 1.4;
          halo.rotation.y = elapsed * 0.9;
        }
      });

      controls.update();
      renderer.render(scene, camera);

      // Update projected 2D leader line overlay (~18 fps throttled to save React renders)
      if (now - lastLeaderPushRef.current > 55) {
        lastLeaderPushRef.current = now;
        const activeOrb = built.highlightMeshes.get(activeId);
        if (activeOrb && layerVisRef.current.airflowHighlights) {
          activeOrb.getWorldPosition(_scratchProj);
          _scratchProj.project(camera);
          const cw = container.clientWidth || 1;
          const ch = container.clientHeight || 1;
          const sx = (_scratchProj.x * 0.5 + 0.5) * cw;
          const sy = (-_scratchProj.y * 0.5 + 0.5) * ch;
          const inside = _scratchProj.z < 1 && sx > 6 && sx < cw - 6 && sy > 6 && sy < ch - 6;
          setLeaderScreenPos((prev) =>
            Math.abs(prev.x - sx) > 1.2 ||
            Math.abs(prev.y - sy) > 1.2 ||
            prev.visible !== inside ||
            Math.abs(prev.w - cw) > 2
              ? { x: sx, y: sy, w: cw, h: ch, visible: inside }
              : prev
          );
        }
      }

      if (effectiveLowPower) {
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

    if (effectiveLowPower) {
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
      rendererRef.current = null;
    };
  }, [webglAvailable, renderMode, lowPowerMode]);

  const activeCoord = HIGHLIGHT_COORDINATES[selectedPoint.modelHighlightId];
  const activeOrgans = getOrgansForPoint(selectedPoint);
  const toggleLayer = (key: keyof AnatomyLayerVisibility) => {
    setLayerVis((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const layerLabels: Record<keyof AnatomyLayerVisibility, string> = {
    outerShell: labels.layerShell,
    skullTeeth: labels.layerSkull,
    tongueOral: labels.layerTongue,
    throatTrachea: labels.layerThroat,
    nasalCavity: labels.layerNasal,
    airflowHighlights: labels.layerAirflow,
  };

  const leaderToRight = leaderScreenPos.x < leaderScreenPos.w * 0.56;
  const calloutX = leaderToRight
    ? Math.min(leaderScreenPos.w - 150, leaderScreenPos.x + 48)
    : Math.max(10, leaderScreenPos.x - 190);
  const calloutY = Math.max(10, Math.min(leaderScreenPos.h - 42, leaderScreenPos.y - 36));
  const lineEndX = leaderToRight ? calloutX : calloutX + 140;

  const activeHighlightLabel = tr(activeCoord.label, `hl_${selectedPoint.modelHighlightId}`);

  return (
    <div
      className={`rounded-2xl border bg-[#0b1117] text-slate-100 overflow-hidden flex flex-col w-full min-w-0 transition-all duration-200 ${
        isFloating
          ? 'border-emerald-500/50 shadow-2xl ring-1 ring-emerald-500/20'
          : 'border-slate-200 dark:border-slate-800 shadow-lg'
      }`}
    >
      {/* Top Toolbar: 3D/2D HD Switcher + Angle Dropdown + Zoom/Power/Reset + Floating Expand/Collapse */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 border-b border-slate-800 bg-slate-950/95">
        <div className="flex items-center gap-1.5 min-w-0">
          {/* 3D Interactive / 2D HD Illustration Toggle */}
          <div className="inline-flex items-center rounded-lg bg-slate-900 border border-slate-800 p-0.5">
            <button
              type="button"
              onClick={() => setRenderMode('3d')}
              disabled={!webglAvailable}
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-semibold whitespace-nowrap transition min-h-[32px] ${
                renderMode === '3d' && webglAvailable
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 disabled:opacity-40'
              }`}
            >
              <Box size={13} />
              <span>{labels.render3dBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setRenderMode('2d')}
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-semibold whitespace-nowrap transition min-h-[32px] ${
                renderMode === '2d' || !webglAvailable
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ImageIcon size={13} />
              <span>{labels.render2dBtn}</span>
            </button>
          </div>

          {renderMode === '3d' && webglAvailable && (
            <div className="relative hidden sm:block min-w-[138px]">
              <select
                value={angle}
                onChange={(e) => flyToAngle(e.target.value as ReferenceAngleId)}
                aria-label={labels.angleLabel}
                className="w-full appearance-none rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 focus:border-emerald-400 focus:outline-none text-slate-100 text-[11px] font-semibold ps-2.5 pe-7 py-1.5 min-h-[34px] cursor-pointer"
              >
                {ANATOMICAL_REFERENCE_ASSETS.map((preset) => (
                  <option key={preset.id} value={preset.id} className="bg-slate-900 text-slate-100">
                    {tr(preset.label, `ang_${preset.id}`)}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 text-emerald-400"
                aria-hidden="true"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {renderMode === '3d' && webglAvailable && (
            <>
              <button
                type="button"
                onClick={() => handleZoom(0.82)}
                className="p-1.5 rounded-lg bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-700 min-h-[34px] min-w-[34px] flex items-center justify-center"
                title={labels.zoomInLabel}
                aria-label={labels.zoomInLabel}
              >
                <ZoomIn size={14} />
              </button>
              <button
                type="button"
                onClick={() => handleZoom(1.22)}
                className="p-1.5 rounded-lg bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-700 min-h-[34px] min-w-[34px] flex items-center justify-center"
                title={labels.zoomOutLabel}
                aria-label={labels.zoomOutLabel}
              >
                <ZoomOut size={14} />
              </button>
              <button
                type="button"
                onClick={() => setLowPowerMode((p) => !p)}
                className={`p-1.5 rounded-lg border min-h-[34px] min-w-[34px] flex items-center justify-center transition ${
                  lowPowerMode
                    ? 'bg-amber-600/80 border-amber-500 text-white'
                    : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border-slate-700'
                }`}
                title={labels.lowPowerBtn}
                aria-label={labels.lowPowerBtn}
              >
                <Zap size={14} />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setShowControlsPanel((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition min-h-[34px] border ${
              showControlsPanel
                ? 'bg-emerald-700 border-emerald-500 text-white'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border-slate-700'
            }`}
            title={labels.layersBtn}
            aria-label={labels.layersBtn}
          >
            <Layers size={13} />
            <span className="hidden md:inline">{labels.layersBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => applyPrimaryMode('sagittal')}
            className="p-1.5 rounded-lg bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-700 min-h-[34px] min-w-[34px] flex items-center justify-center"
            title={labels.resetView}
            aria-label={labels.resetView}
          >
            <RotateCcw size={14} />
          </button>
          {onToggleCompact && (
            <button
              type="button"
              onClick={onToggleCompact}
              className="lg:hidden p-1.5 rounded-lg bg-emerald-900/60 text-emerald-200 hover:bg-emerald-800 border border-emerald-500/40 min-h-[34px] min-w-[34px] flex items-center justify-center"
              aria-label={isCompactFloating ? 'Expand viewer' : 'Compact viewer'}
              title={isCompactFloating ? 'Expand viewer' : 'Compact viewer'}
            >
              {isCompactFloating ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
            </button>
          )}
        </div>
      </div>

      {/* Main Responsive Stage (Smoothly compacts on mobile/tablet when floating while scrolling) */}
      <div
        className={`relative w-full bg-[#0b1117] overflow-hidden select-none transition-all duration-200 ${
          isCompactFloating
            ? 'h-[150px] sm:h-[205px] lg:h-auto lg:aspect-[16/10] lg:max-h-[55vh] lg:min-h-[290px]'
            : 'aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/10] max-h-[36vh] sm:max-h-[45vh] lg:max-h-[55vh] 2xl:max-h-[600px] min-h-[215px] sm:min-h-[290px]'
        }`}
      >
        {renderMode === '3d' && webglAvailable ? (
          <>
            <div ref={mountRef} className="w-full h-full" />

            {/* Projected 2D SVG Leader Line & Active Articulation Callout */}
            {layerVis.airflowHighlights && leaderScreenPos.visible && (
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
            {layerVis.airflowHighlights && leaderScreenPos.visible && (
              <div
                className="pointer-events-none absolute px-2 py-1 rounded-md bg-slate-950/90 border text-[10px] sm:text-[11px] font-semibold text-white max-w-[144px] truncate shadow"
                style={{
                  left: `${calloutX}px`,
                  top: `${calloutY}px`,
                  borderColor: activeCoord.hex,
                }}
              >
                {hideMarkerIdentity ? labels.mysteryLabel : activeHighlightLabel}
              </div>
            )}
          </>
        ) : (
          <Makhraj2DCutaway
            selectedPoint={selectedPoint}
            onSelectHighlight={onSelectHighlight}
            layerVis={layerVis}
            showAirflow={showAirflow}
            animationPhase={animPhase}
            lang={lang}
            translateLabel={translateLabel}
            captionText={!webglAvailable ? labels.fallbackNotice : undefined}
          />
        )}
      </div>

      {/* 4 Primary Camera Mode Buttons (Auto-hidden on compact mobile/tablet floating mode) */}
      <div
        className={`px-3 py-2 border-t border-slate-800/90 bg-slate-950/95 space-y-2 ${
          isCompactFloating ? 'hidden lg:block' : 'block'
        }`}
      >
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(
            [
              { id: 'sagittal', label: labels.modeSagittal },
              { id: 'front', label: labels.modeFront },
              { id: 'transparent', label: labels.modeTransparent },
              { id: 'focus', label: labels.modeFocus },
            ] as Array<{ id: ViewerPrimaryMode; label: string }>
          ).map((mode) => {
            const active = primaryMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => applyPrimaryMode(mode.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 border transition min-h-[34px] ${
                  active
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-slate-900 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
          <span className="hidden xl:inline text-[11px] text-slate-400 ms-auto whitespace-nowrap">
            {labels.dragHint}
          </span>
        </div>

        {/* Articulation Mechanism Animation Controls (Play/Pause · Replay · Speed 0.5x/1x/1.5x · Steps · Airflow) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/70">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsPlayingAnim((p) => !p)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-600 text-white text-[11px] font-semibold min-h-[32px]"
              aria-label={isPlayingAnim ? labels.pauseAnimLabel : labels.playAnimLabel}
            >
              {isPlayingAnim ? <Pause size={12} /> : <Play size={12} />}
              <span>{isPlayingAnim ? labels.pauseAnimLabel : labels.playAnimLabel}</span>
            </button>
            <button
              type="button"
              onClick={handleReplayAnim}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800 min-h-[32px] min-w-[32px] flex items-center justify-center"
              title={labels.replayAnimLabel}
              aria-label={labels.replayAnimLabel}
            >
              <RotateCcw size={12} />
            </button>
            <div className="inline-flex items-center rounded-lg bg-slate-900 border border-slate-800 p-0.5 ms-0.5">
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setAnimSpeed(spd)}
                  className={`px-1.5 py-1 rounded text-[10px] font-semibold tabular-nums min-h-[26px] ${
                    animSpeed === spd ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {spd}×
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'initial', label: labels.stepInitial },
                { id: 'contact', label: labels.stepContact },
                { id: 'airflow', label: labels.stepAirflow },
              ] as Array<{ id: ArticulationAnimPhase; label: string }>
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => handleSelectPhase(st.id)}
                className={`px-2 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap border min-h-[28px] ${
                  animPhase === st.id
                    ? 'bg-sky-900/60 border-sky-500 text-sky-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {st.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowAirflow((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap border min-h-[28px] ${
                showAirflow
                  ? 'bg-amber-600/85 border-amber-500 text-white'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
              title={labels.airflowBtn}
              aria-label={labels.airflowBtn}
            >
              <Waves size={12} />
              <span>{labels.airflowBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Letter & Organs Quiet Caption Strip */}
      <div className="px-3 py-1.5 sm:py-2 border-t border-slate-800/80 bg-[#0d141d] flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="min-w-0 truncate">
          <span className="font-semibold text-emerald-300 me-1.5">
            {hideMarkerIdentity ? labels.mysteryLabel : activeHighlightLabel}
          </span>
          {!hideMarkerIdentity && (
            <span className="text-slate-400">
              · {labels.organsLabel}:{' '}
              {activeOrgans
                .map((id) => tr(ANATOMY_ORGAN_LABELS[id], `org_${id}`))
                .join(', ')}
            </span>
          )}
        </div>
        {!hideMarkerIdentity && (
          <span className="font-arabic text-lg text-emerald-300 leading-none shrink-0" dir="rtl" lang="ar">
            {selectedPoint.arabic}
          </span>
        )}
      </div>

      {/* Collapsible Anatomy Layer Legend & Transparency Controls */}
      {showControlsPanel && (
        <div className="px-3.5 py-3 border-t border-slate-800 bg-slate-950/98 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {LAYER_SWATCHES.map(({ key, color }) => (
              <button
                key={key}
                type="button"
                onClick={() => toggleLayer(key)}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition min-h-[34px] text-start ${
                  layerVis[key]
                    ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-100'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: color, opacity: layerVis[key] ? 1 : 0.35 }}
                  aria-hidden="true"
                />
                <span className="truncate">{layerLabels[key]}</span>
              </button>
            ))}
          </div>

          {renderMode === '3d' && webglAvailable && (
            <label className="flex items-center gap-3 text-xs text-slate-300 max-w-sm">
              <SlidersHorizontal size={14} className="text-emerald-400 shrink-0" />
              <span className="whitespace-nowrap">{labels.transparencyLabel}</span>
              <input
                type="range"
                min={0.1}
                max={0.76}
                step={0.02}
                value={shellOpacity}
                onChange={(e) => setShellOpacity(Number(e.target.value))}
                className="flex-1 accent-emerald-500"
              />
              <span className="tabular-nums text-[11px] w-9 text-end">
                {Math.round(shellOpacity * 100)}%
              </span>
            </label>
          )}
        </div>
      )}
    </div>
  );
};

export default MakhrajHeadViewer;
