import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Volume2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Eye,
  Waves,
  RefreshCw,
} from 'lucide-react';
import {
  BuiltMakhrajScene,
  MAKHRAJ_HOTSPOTS,
  MakhrajHotspotInfo,
  buildMakhrajAndRehalScene,
} from '../components/three/makhrajSceneBuilder';
import { useTranslation } from '../contexts/LanguageContext';
import { mapLanguageToBcp47, speakWithWebSpeech } from '../utils/webSpeech';

type ViewPreset = 'overview' | 'makhraj' | 'mushaf';

const OVERVIEW_CAM = {
  pos: new THREE.Vector3(0.15, 2.75, 7.65),
  target: new THREE.Vector3(0.0, 1.32, 0.0),
};

const MAKHRAJ_FOCUS_CAM = {
  pos: new THREE.Vector3(-0.35, 1.95, 4.45),
  target: new THREE.Vector3(-1.95, 1.48, 0.0),
};

const MUSHAF_FOCUS_CAM = {
  pos: new THREE.Vector3(2.35, 2.65, 4.25),
  target: new THREE.Vector3(2.05, 1.0, 0.0),
};

// Preallocated module-scope scratch objects for zero GC inside render loop
const _scratchV3 = new THREE.Vector3();
const _scratchTangent = new THREE.Vector3();
const _scratchUp = new THREE.Vector3(0, 0, 1);
const _scratchQuat = new THREE.Quaternion();
const _scratchObj = new THREE.Object3D();

const Makhraj3D: React.FC = () => {
  const { t, currentLanguage, isRTL } = useTranslation();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const builtRef = useRef<BuiltMakhrajScene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const desiredCamPosRef = useRef<THREE.Vector3 | null>(null);
  const desiredTargetRef = useRef<THREE.Vector3 | null>(null);

  const [selectedHotspot, setSelectedHotspot] = useState<MakhrajHotspotInfo>(MAKHRAJ_HOTSPOTS[0]);
  const selectedIdRef = useRef<string>(MAKHRAJ_HOTSPOTS[0].id);

  const [animateAirflow, setAnimateAirflow] = useState(true);
  const animateAirflowRef = useRef(true);

  const [autoOrbit, setAutoOrbit] = useState(false);
  const autoOrbitRef = useRef(false);

  const [dockExpanded, setDockExpanded] = useState(true);
  const [activePreset, setActivePreset] = useState<ViewPreset>('overview');

  useEffect(() => {
    animateAirflowRef.current = animateAirflow;
  }, [animateAirflow]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoOrbit;
    }
  }, [autoOrbit]);

  useEffect(() => {
    selectedIdRef.current = selectedHotspot.id;
  }, [selectedHotspot]);

  const flyTo = (pos: THREE.Vector3, target: THREE.Vector3) => {
    desiredCamPosRef.current = pos.clone();
    desiredTargetRef.current = target.clone();
  };

  const handleSelectHotspot = (spot: MakhrajHotspotInfo) => {
    setSelectedHotspot(spot);
    setDockExpanded(true);
    flyTo(spot.cameraPos, spot.cameraTarget);
  };

  const handlePreset = (preset: ViewPreset) => {
    setActivePreset(preset);
    if (preset === 'overview') {
      flyTo(OVERVIEW_CAM.pos, OVERVIEW_CAM.target);
    } else if (preset === 'makhraj') {
      flyTo(MAKHRAJ_FOCUS_CAM.pos, MAKHRAJ_FOCUS_CAM.target);
    } else {
      flyTo(MUSHAF_FOCUS_CAM.pos, MUSHAF_FOCUS_CAM.target);
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });

    const gl = renderer.getContext();
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const glRendererName = debugExt
      ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|Software Rasterizer/i.test(glRendererName);

    renderer.setPixelRatio(
      isSoftwareGl ? Math.min(window.devicePixelRatio || 1, 1.25) : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c191e);
    scene.fog = new THREE.FogExp2(0x0c191e, 0.026);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.copy(OVERVIEW_CAM.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(OVERVIEW_CAM.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.1;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.autoRotateSpeed = 0.75;
    controls.autoRotate = autoOrbitRef.current;
    controls.update();
    controlsRef.current = controls;

    // Yield camera glide immediately whenever the user grabs/scrolls the view
    const onControlStart = () => {
      desiredCamPosRef.current = null;
      desiredTargetRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    // Three-point studio lighting + warm rim light
    const hemiLight = new THREE.HemisphereLight(0xd1fae5, 0x0f172a, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    keyLight.position.set(4.5, 7.2, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.05);
    rimLight.position.set(-5.0, 4.2, -4.5);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xf59e0b, 1.3, 10);
    warmFill.position.set(2.2, 2.4, 2.2);
    scene.add(warmFill);

    const built = buildMakhrajAndRehalScene();
    builtRef.current = built;
    scene.add(built.rootGroup);

    // Raycaster for picking Layer 1 hotspot orbs
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownX = 0;
    let pointerDownY = 0;

    const getPointerNdc = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownX = ev.clientX;
      pointerDownY = ev.clientY;
    };

    const onPointerMove = (ev: PointerEvent) => {
      getPointerNdc(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.hotspotMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const onPointerUp = (ev: PointerEvent) => {
      const moved = Math.hypot(ev.clientX - pointerDownX, ev.clientY - pointerDownY);
      if (moved > 7) return;
      getPointerNdc(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.hotspotMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData?.hotspotId;
        const found = MAKHRAJ_HOTSPOTS.find((h) => h.id === hitId);
        if (found) {
          setSelectedHotspot(found);
          setDockExpanded(true);
          flyTo(found.cameraPos, found.cameraTarget);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const nextW = Math.max(container.clientWidth, 320);
      const nextH = Math.max(container.clientHeight, 360);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime: number | null = null;
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.visibilityState !== 'visible') {
        lastTime = now;
        return;
      }

      const dt = lastTime === null ? 0 : Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
      lastTime = now;
      elapsed += dt;

      // Smooth damped camera preset transitions
      if (desiredCamPosRef.current && desiredTargetRef.current) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          desiredCamPosRef.current.x,
          5.5,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          desiredCamPosRef.current.y,
          5.5,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          desiredCamPosRef.current.z,
          5.5,
          dt
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          desiredTargetRef.current.x,
          6.0,
          dt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          desiredTargetRef.current.y,
          6.0,
          dt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          desiredTargetRef.current.z,
          6.0,
          dt
        );

        if (
          camera.position.distanceTo(desiredCamPosRef.current) < 0.02 &&
          controls.target.distanceTo(desiredTargetRef.current) < 0.02
        ) {
          desiredCamPosRef.current = null;
          desiredTargetRef.current = null;
        }
      }

      // Animate acoustic airflow rings along the Al-Jauf vocal airway
      if (animateAirflowRef.current) {
        built.airflowRings.forEach((ring) => {
          const curve = ring.userData?.curve as THREE.CatmullRomCurve3 | undefined;
          if (!curve || !Array.isArray(curve.points) || curve.points.length < 2) return;
          const offset = Number(ring.userData?.phaseOffset) || 0;
          const rawT = (elapsed * 0.35 + offset) % 1;
          const wrappedT = rawT < 0 ? rawT + 1 : rawT;
          const tVal = Math.min(0.9999, Math.max(0, Number.isFinite(wrappedT) ? wrappedT : 0));
          curve.getPointAt(tVal, _scratchV3);
          curve.getTangentAt(tVal, _scratchTangent);
          ring.position.copy(_scratchV3);
          _scratchQuat.setFromUnitVectors(_scratchUp, _scratchTangent);
          ring.quaternion.copy(_scratchQuat);
          const s = 0.8 + Math.sin(tVal * Math.PI) * 0.45;
          ring.scale.setScalar(s);
          ring.visible = true;
        });
      } else {
        built.airflowRings.forEach((ring) => {
          ring.visible = false;
        });
      }

      // Highlight currently selected Makhraj hotspot gently
      built.hotspotMeshes.forEach((orb) => {
        const isSelected = orb.userData?.hotspotId === selectedIdRef.current;
        const targetScale = isSelected ? 1.32 + Math.sin(elapsed * 3.5) * 0.08 : 0.92;
        const cur = orb.scale.x;
        const nextScale = THREE.MathUtils.damp(cur, targetScale, 8, dt);
        orb.scale.setScalar(nextScale);
        orb.rotation.y = elapsed * 0.8;
      });

      // Gentle starlight mote drift
      built.starBaseData.forEach((mote, i) => {
        const yCycle = ((elapsed * mote.speed + mote.phase) % 2.4) - 1.2;
        _scratchObj.position.set(
          mote.baseX + Math.sin(elapsed * 0.6 + mote.phase) * 0.14,
          mote.baseY + yCycle * 0.28,
          mote.baseZ
        );
        _scratchObj.rotation.set(elapsed * 0.5 + mote.phase, elapsed * 0.7, 0);
        _scratchObj.scale.setScalar(mote.scale);
        _scratchObj.updateMatrix();
        built.starMotes.setMatrixAt(i, _scratchObj.matrix);
      });
      built.starMotes.instanceMatrix.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      built.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const spotTitle = t(selectedHotspot.titleKey);
  const spotSubtitle = t(selectedHotspot.subtitleKey);
  const spotLetters = selectedHotspot.lettersKey
    ? t(selectedHotspot.lettersKey)
    : selectedHotspot.letters;
  const spotGuide = t(selectedHotspot.guideKey);

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-7xl mx-auto space-y-3 sm:space-y-4">
      {/* Top Header & Camera Control Bar (outside canvas so nothing overlaps the 3D scene) */}
      <div className="rounded-2xl border border-slate-700/80 bg-[#0b161b] text-white p-3.5 sm:p-4 shadow-md space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-emerald-300">
                {t('makhraj3dTopTitle')}
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-bold whitespace-nowrap shrink-0">
                {t('makhraj3dBetaNotice')}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t('makhraj3dTopHint')}
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5 shrink-0">
            {(
              [
                { id: 'overview', label: t('makhraj3dPresetOverview') },
                { id: 'makhraj', label: t('makhraj3dPresetMakhraj') },
                { id: 'mushaf', label: t('makhraj3dPresetMushaf') },
              ] as { id: ViewPreset; label: string }[]
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePreset(preset.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition min-h-[38px] ${
                  activePreset === preset.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <Eye size={14} className="shrink-0" />
                <span>{preset.label}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => setAnimateAirflow((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition min-h-[38px] ${
                animateAirflow
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Waves size={14} className="shrink-0" />
              <span>{t('makhraj3dBtnAirflow')}</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoOrbit((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition min-h-[38px] ${
                autoOrbit
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <RefreshCw size={14} className="shrink-0" />
              <span>{t('makhraj3dBtnAutoRotate')}</span>
            </button>

            <button
              type="button"
              onClick={() => handlePreset('overview')}
              className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 shrink-0 min-h-[38px] min-w-[38px]"
              title={t('makhraj3dBtnResetCam')}
              aria-label={t('makhraj3dBtnResetCam')}
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Responsive Split: 3D Viewport + Side/Bottom Makhraj Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px] gap-4 items-stretch">
        {/* Three.js Canvas Box (strictly clean unobstructed view across all screen sizes) */}
        <div className="relative w-full h-[340px] sm:h-[430px] md:h-[480px] lg:h-[calc(100vh-14.5rem)] lg:min-h-[480px] lg:max-h-[680px] rounded-2xl overflow-hidden border border-slate-700/80 shadow-xl bg-[#0c191e]">
          <div ref={mountRef} className="w-full h-full" aria-label={t('makhraj3dCanvasAria')} />
        </div>

        {/* Dedicated Inspector Card (never overlaps 3D scene on mobile/iPhone/tablet) */}
        <div className="rounded-2xl border border-slate-700/90 bg-[#0b161b] text-white p-4 shadow-lg flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                {t('makhraj3dPresetMakhraj')}
              </h2>
              <button
                type="button"
                onClick={() => setDockExpanded((prev) => !prev)}
                className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200 whitespace-nowrap shrink-0"
              >
                <span>{dockExpanded ? t('makhraj3dBtnCollapse') : t('makhraj3dBtnExpand')}</span>
                {dockExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            </div>

            {/* Horizontal-scrollable on mobile, clean wrap on desktop/tablet — never wraps char-by-char */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar lg:flex-wrap lg:overflow-visible pb-1">
              {MAKHRAJ_HOTSPOTS.map((spot) => {
                const selected = spot.id === selectedHotspot.id;
                const chipTitle = t(spot.titleKey).split(' (')[0];
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => handleSelectHotspot(spot)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition min-h-[36px] ${
                      selected
                        ? 'bg-emerald-500 text-slate-950 shadow-sm'
                        : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {chipTitle}
                  </button>
                );
              })}
            </div>

            {/* Hotspot Details (always expanded on lg+, toggleable on mobile) */}
            <div className={`${dockExpanded ? 'block' : 'hidden lg:block'} space-y-3 pt-1`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                  {spotTitle}
                </h3>
                <span className="font-arabic text-xl text-amber-300" dir="rtl" lang="ar">
                  {selectedHotspot.arabicTitle}
                </span>
              </div>

              <p className="text-xs font-bold text-emerald-300">
                {spotSubtitle}
              </p>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-slate-900/70 p-3 rounded-xl border border-slate-800">
                {spotGuide}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-amber-200/90 uppercase tracking-wider">
                    {t('makhraj3dLettersLabel')}
                  </p>
                  <p className="font-arabic text-lg text-white mt-0.5 leading-relaxed" dir="rtl" lang="ar">
                    {spotLetters}
                  </p>
                </div>
                <div className="text-end shrink-0">
                  <p className="font-arabic text-lg text-emerald-300" dir="rtl" lang="ar">
                    {selectedHotspot.exampleArabic}
                  </p>
                  <p className="text-[11px] text-slate-400">{selectedHotspot.exampleLatin}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Audio Buttons (whitespace-nowrap + full flex wrap so text never stacks vertically) */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() =>
                void speakWithWebSpeech({
                  text: `${spotTitle}. ${spotSubtitle}. ${spotGuide}`,
                  lang: mapLanguageToBcp47(currentLanguage),
                  isArabic: currentLanguage === 'ar',
                })
              }
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <Volume2 size={15} className="shrink-0" />
              <span>{t('makhraj3dBtnListenGuide')}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                void speakWithWebSpeech({
                  text: selectedHotspot.spokenSample,
                  lang: 'ar-SA',
                  isArabic: true,
                })
              }
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <Volume2 size={15} className="shrink-0" />
              <span>{t('makhraj3dBtnListenArabic')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Makhraj3D;
