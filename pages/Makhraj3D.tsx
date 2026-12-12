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

  const [dockExpanded, setDockExpanded] = useState(false);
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
    <div className="max-w-6xl mx-auto">
      <div className="relative w-full h-[calc(100vh-8.5rem)] min-h-[540px] rounded-2xl overflow-hidden border border-slate-700/80 shadow-xl bg-[#0c191e]">
        {/* Fullscreen Three.js Canvas Mount (strictly empty of React children) */}
        <div ref={mountRef} className="w-full h-full" aria-label={t('makhraj3dCanvasAria')} />

        {/* Compact Top-Left Scene Badge */}
        <div
          dir={isRTL ? 'rtl' : 'ltr'}
          className="absolute top-3 left-3 z-10 px-3 py-2 rounded-xl border border-emerald-500/30 text-white pointer-events-none"
          style={{ backgroundColor: 'rgba(12, 25, 30, 0.88)' }}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            {t('makhraj3dTopTitle')}
          </p>
          <p className="text-xs text-slate-300 hidden sm:block">
            {t('makhraj3dTopHint')}
          </p>
        </div>

        {/* Compact Collapsible Bottom Dock (solid/alpha tint, no backdrop-blur) */}
        <div
          dir={isRTL ? 'rtl' : 'ltr'}
          className="absolute bottom-3 left-3 right-3 z-10 rounded-2xl border border-slate-700/90 text-white shadow-lg"
          style={{ backgroundColor: 'rgba(11, 22, 27, 0.92)' }}
        >
          {/* Dock Header Bar */}
          <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/70">
            <div className="flex flex-wrap items-center gap-1.5">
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
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
                    activePreset === preset.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Eye size={12} />
                  <span>{preset.label}</span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setAnimateAirflow((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
                  animateAirflow
                    ? 'bg-amber-600/80 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Waves size={12} />
                <span>{t('makhraj3dBtnAirflow')}</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoOrbit((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
                  autoOrbit
                    ? 'bg-sky-600/80 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <RefreshCw size={12} />
                <span>{t('makhraj3dBtnAutoRotate')}</span>
              </button>

              <button
                type="button"
                onClick={() => handlePreset('overview')}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
                title={t('makhraj3dBtnResetCam')}
                aria-label={t('makhraj3dBtnResetCam')}
              >
                <RotateCcw size={13} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDockExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200"
            >
              <span>{dockExpanded ? t('makhraj3dBtnCollapse') : t('makhraj3dBtnExpand')}</span>
              {dockExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
            </button>
          </div>

          {/* Expandable Compact Makhraj Inspector */}
          {dockExpanded && (
            <div className="p-3.5 space-y-2.5">
              {/* Hotspot quick selector */}
              <div className="flex flex-wrap gap-1.5">
                {MAKHRAJ_HOTSPOTS.map((spot) => {
                  const selected = spot.id === selectedHotspot.id;
                  const chipTitle = t(spot.titleKey).split(' (')[0];
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => handleSelectHotspot(spot)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        selected
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {chipTitle}
                    </button>
                  );
                })}
              </div>

              {/* Selected Hotspot Details */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-white">{spotTitle}</h2>
                    <span className="font-arabic text-base text-amber-300" dir="rtl">
                      {selectedHotspot.arabicTitle}
                    </span>
                    <span className="text-[11px] text-emerald-300 font-semibold">
                      • {spotSubtitle}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {spotGuide}
                  </p>
                  <p className="text-[11px] text-amber-200/90 font-semibold">
                    {t('makhraj3dLettersLabel')}{' '}
                    <span className="font-arabic text-sm">{spotLetters}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="text-right hidden sm:block mr-1">
                    <p className="font-arabic text-base text-white" dir="rtl">
                      {selectedHotspot.exampleArabic}
                    </p>
                    <p className="text-[11px] text-slate-400">{selectedHotspot.exampleLatin}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void speakWithWebSpeech({
                        text: `${spotTitle}. ${spotSubtitle}. ${spotGuide}`,
                        lang: mapLanguageToBcp47(currentLanguage),
                        isArabic: currentLanguage === 'ar',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold min-h-[40px]"
                  >
                    <Volume2 size={14} />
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold min-h-[40px]"
                  >
                    <Volume2 size={15} />
                    <span>{t('makhraj3dBtnListenArabic')}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Makhraj3D;
