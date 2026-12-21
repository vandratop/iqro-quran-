/**
 * High-Detail Procedural 3D Sagittal Anatomical Head Cutaway Builder (NO VISIBLE EYES).
 *
 * Future GLB Drop-in Slot:
 * When a medically reviewed, eyeless sagittal anatomical head `.glb` model becomes
 * available, place it at `/public/models/makhraj-head.glb` with named node anchors
 * matching every `MakhrajHighlightId` in `/data/makhrajData.ts`, then load it via
 * `GLTFLoader` in `MakhrajHeadViewer.tsx`.
 */
import * as THREE from 'three';
import {
  HIGHLIGHT_COORDINATES,
  type AnatomyOrganId,
  type ArticulatorMotionType,
  type MakhrajHighlightId,
} from '../../data/makhrajData';

export interface AnatomyLayerVisibility {
  outerShell: boolean;
  skullTeeth: boolean;
  tongueOral: boolean;
  throatTrachea: boolean;
  nasalCavity: boolean;
  airflowHighlights: boolean;
}

export type ArticulationAnimPhase = 'initial' | 'contact' | 'airflow';

export interface BuiltAnatomyScene {
  rootGroup: THREE.Group;
  layers: {
    outerShell: THREE.Group;
    skullTeeth: THREE.Group;
    tongueOral: THREE.Group;
    throatTrachea: THREE.Group;
    nasalCavity: THREE.Group;
    airflowHighlights: THREE.Group;
  };
  shellMaterials: THREE.MeshPhysicalMaterial[];
  organMaterialMap: Map<AnatomyOrganId, THREE.MeshStandardMaterial[]>;
  tongueGroup: THREE.Group;
  tongueBackBone: THREE.Mesh;
  tongueMidBone: THREE.Mesh;
  tongueTipBone: THREE.Mesh;
  upperLip: THREE.Mesh;
  lowerLip: THREE.Mesh;
  velumMesh: THREE.Mesh;
  epiglottisMesh: THREE.Mesh;
  vocalFoldMesh: THREE.Mesh;
  highlightMeshes: Map<MakhrajHighlightId, THREE.Mesh>;
  clickableMeshes: THREE.Mesh[];
  oralAirflowRings: THREE.Mesh[];
  nasalAirflowRings: THREE.Mesh[];
  oralCurve: THREE.CatmullRomCurve3;
  nasalCurve: THREE.CatmullRomCurve3;
  dispose: () => void;
}

export interface MotionTargetSpec {
  tongueX: number;
  tongueY: number;
  tongueRotZ: number;
  tongueBackLift: number;
  tongueMidLift: number;
  tongueTipLift: number;
  upperLipY: number;
  lowerLipY: number;
  upperLipX: number;
  lowerLipX: number;
  velumRotZ: number;
  epiglottisRotZ: number;
  vocalFoldPulse: number;
  routeNasal: boolean;
  routeOral: boolean;
}

const NEUTRAL_REST: MotionTargetSpec = {
  tongueX: -0.02,
  tongueY: -0.03,
  tongueRotZ: -0.02,
  tongueBackLift: 0,
  tongueMidLift: 0,
  tongueTipLift: 0,
  upperLipY: 1.445,
  lowerLipY: 1.215,
  upperLipX: 1.0,
  lowerLipX: 0.99,
  velumRotZ: 0.08,
  epiglottisRotZ: -0.34,
  vocalFoldPulse: 0,
  routeNasal: false,
  routeOral: false,
};

export function getMotionTarget(
  motion: ArticulatorMotionType,
  phase: ArticulationAnimPhase = 'airflow',
  pointId?: string
): MotionTargetSpec {
  if (phase === 'initial') return NEUTRAL_REST;

  const isDualNasal = motion === 'nasal_flow' || pointId === 'nun' || pointId === 'mim';
  const showAir = phase === 'airflow';

  const base = (overrides: Partial<MotionTargetSpec>): MotionTargetSpec => ({
    ...NEUTRAL_REST,
    ...overrides,
    routeOral: showAir && (overrides.routeOral ?? motion !== 'nasal_flow'),
    routeNasal: showAir && (overrides.routeNasal ?? isDualNasal),
  });

  switch (motion) {
    case 'open_cavity':
      return base({
        tongueX: -0.02,
        tongueY: -0.08,
        tongueRotZ: -0.07,
        upperLipY: 1.465,
        lowerLipY: 1.155,
        velumRotZ: 0.14,
        vocalFoldPulse: 0.7,
        routeOral: showAir,
        routeNasal: false,
      });
    case 'throat_deep':
      return base({
        tongueX: -0.06,
        tongueY: -0.01,
        tongueRotZ: 0.04,
        velumRotZ: 0.12,
        epiglottisRotZ: -0.38,
        vocalFoldPulse: 1.0,
      });
    case 'throat_mid':
      return base({
        tongueX: -0.09,
        tongueY: 0.02,
        tongueRotZ: 0.09,
        velumRotZ: 0.12,
        epiglottisRotZ: -0.56,
        vocalFoldPulse: 0.65,
      });
    case 'throat_upper':
      return base({
        tongueX: -0.1,
        tongueY: 0.07,
        tongueRotZ: 0.12,
        tongueBackLift: 0.09,
        velumRotZ: 0.06,
        epiglottisRotZ: -0.32,
        vocalFoldPulse: 0.45,
      });
    case 'tongue_root_qaf':
      return base({
        tongueX: -0.11,
        tongueY: 0.08,
        tongueRotZ: 0.14,
        tongueBackLift: 0.15,
        velumRotZ: 0.04,
        vocalFoldPulse: 0.55,
      });
    case 'tongue_root_kaf':
      return base({
        tongueX: -0.04,
        tongueY: 0.07,
        tongueRotZ: 0.09,
        tongueBackLift: 0.12,
        tongueMidLift: 0.05,
        velumRotZ: 0.08,
      });
    case 'tongue_mid':
      return base({
        tongueX: 0.01,
        tongueY: 0.07,
        tongueRotZ: 0.0,
        tongueMidLift: 0.14,
        velumRotZ: 0.1,
      });
    case 'tongue_edge':
      return base({
        tongueX: 0.01,
        tongueY: 0.06,
        tongueRotZ: 0.04,
        tongueBackLift: 0.06,
        tongueMidLift: 0.1,
        velumRotZ: 0.1,
      });
    case 'tongue_tip_gum':
      return base({
        tongueX: 0.06,
        tongueY: 0.07,
        tongueRotZ: -0.08,
        tongueTipLift: 0.14,
        velumRotZ: isDualNasal ? -0.3 : 0.08,
        routeNasal: showAir && isDualNasal,
        routeOral: showAir && !isDualNasal,
      });
    case 'tongue_tip_alveolar':
      return base({
        tongueX: 0.09,
        tongueY: 0.07,
        tongueRotZ: -0.12,
        tongueTipLift: 0.13,
        tongueBackLift: pointId === 'tha' ? 0.11 : 0,
        velumRotZ: 0.1,
      });
    case 'tongue_tip_sibilant':
      return base({
        tongueX: 0.11,
        tongueY: 0.0,
        tongueRotZ: -0.14,
        tongueTipLift: 0.04,
        tongueBackLift: pointId === 'shad' ? 0.1 : 0,
        upperLipY: 1.425,
        lowerLipY: 1.255,
        upperLipX: 1.01,
        lowerLipX: 1.0,
        velumRotZ: 0.1,
      });
    case 'tongue_tip_dental':
      return base({
        tongueX: 0.14,
        tongueY: 0.04,
        tongueRotZ: -0.1,
        tongueTipLift: 0.07,
        tongueBackLift: pointId === 'zha' ? 0.1 : 0,
        velumRotZ: 0.1,
      });
    case 'lip_tooth':
      return base({
        tongueX: -0.02,
        tongueY: -0.02,
        tongueRotZ: -0.02,
        upperLipY: 1.445,
        lowerLipY: 1.345,
        upperLipX: 0.99,
        lowerLipX: 0.96,
        velumRotZ: 0.1,
      });
    case 'lips_close':
      return base({
        tongueX: -0.02,
        tongueY: -0.01,
        tongueRotZ: 0.0,
        upperLipY: 1.385,
        lowerLipY: 1.315,
        upperLipX: 1.02,
        lowerLipX: 1.02,
        velumRotZ: isDualNasal ? -0.32 : 0.1,
        routeNasal: showAir && isDualNasal,
        routeOral: showAir && !isDualNasal,
      });
    case 'lips_round':
      return base({
        tongueX: -0.05,
        tongueY: 0.02,
        tongueRotZ: 0.05,
        upperLipY: 1.425,
        lowerLipY: 1.275,
        upperLipX: 1.115,
        lowerLipX: 1.115,
        velumRotZ: 0.1,
      });
    case 'nasal_flow':
      return base({
        tongueX: 0.05,
        tongueY: 0.05,
        tongueRotZ: -0.07,
        tongueTipLift: 0.09,
        upperLipY: 1.42,
        lowerLipY: 1.27,
        velumRotZ: -0.36,
        vocalFoldPulse: 0.75,
        routeNasal: showAir,
        routeOral: false,
      });
  }
}

// =========================================================================
// Procedural Anatomical Canvas Textures (zero external downloads / zero 404)
// =========================================================================
function createBoneMarrowTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#e7d5b7';
    ctx.fillRect(0, 0, size, size);
    // Subtle trabecular marrow pores
    for (let i = 0; i < 620; i++) {
      const x = (i * 73) % size;
      const y = (i * 139) % size;
      const r = 1.2 + ((i * 17) % 5) * 0.45;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(176,120,90,0.22)' : 'rgba(255,248,236,0.28)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = Math.min(maxAniso, 8);
  return tex;
}

function createMuscleFiberTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#dc6d64');
    grad.addColorStop(0.55, '#c44d4a');
    grad.addColorStop(1, '#923332');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Fanning genioglossus-inspired striations
    for (let i = 0; i < 54; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,204,196,0.2)' : 'rgba(92,22,22,0.18)';
      ctx.lineWidth = i % 4 === 0 ? 2.2 : 1.1;
      ctx.beginPath();
      const baseX = (i / 54) * size;
      ctx.moveTo(baseX, size);
      ctx.quadraticCurveTo(baseX * 0.88 + 18, size * 0.48, baseX * 1.05 - 8, 0);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(maxAniso, 8);
  return tex;
}

function createMucosaTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#c0655e');
    grad.addColorStop(1, '#8c3d3c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(252,190,180,0.1)' : 'rgba(68,20,24,0.12)';
      ctx.beginPath();
      ctx.arc((i * 41) % size, (i * 89) % size, 2.5 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAniso, 4);
  return tex;
}

export function buildMakhrajAnatomyScene(
  isSoftwareGl: boolean,
  maxAnisotropy: number = 4
): BuiltAnatomyScene {
  const rootGroup = new THREE.Group();
  rootGroup.position.set(0, -1.34, 0);

  const outerShell = new THREE.Group();
  const skullTeeth = new THREE.Group();
  const tongueOral = new THREE.Group();
  const throatTrachea = new THREE.Group();
  const nasalCavity = new THREE.Group();
  const airflowHighlights = new THREE.Group();

  rootGroup.add(outerShell, skullTeeth, tongueOral, throatTrachea, nasalCavity, airflowHighlights);

  const shellMaterials: THREE.MeshPhysicalMaterial[] = [];
  const organMaterialMap = new Map<AnatomyOrganId, THREE.MeshStandardMaterial[]>();
  const registerOrganMat = (id: AnatomyOrganId, mat: THREE.MeshStandardMaterial) => {
    const list = organMaterialMap.get(id) || [];
    list.push(mat);
    organMaterialMap.set(id, list);
  };

  const boneTex = createBoneMarrowTexture(maxAnisotropy);
  const muscleTex = createMuscleFiberTexture(maxAnisotropy);
  const mucosaTex = createMucosaTexture(maxAnisotropy);
  const createdTextures = [boneTex, muscleTex, mucosaTex];

  // =========================================================================
  // 1. OUTER SEMI-TRANSPARENT HEAD SHELL (SMOOTH EYE REGION, ZERO EYES)
  // =========================================================================
  const headProfile = new THREE.Shape();
  headProfile.moveTo(-0.78, 0.05); // upper chest/back neck base
  headProfile.quadraticCurveTo(-0.92, 0.72, -0.82, 1.42); // posterior neck curve
  headProfile.quadraticCurveTo(-1.12, 2.24, -0.32, 2.76); // occiput & crown
  headProfile.quadraticCurveTo(0.48, 2.95, 0.91, 2.45); // forehead
  headProfile.quadraticCurveTo(0.96, 2.18, 0.92, 2.0); // smooth eyeless brow plane
  headProfile.lineTo(1.18, 1.81); // sculpted nasal bridge & tip
  headProfile.quadraticCurveTo(1.2, 1.7, 1.02, 1.65); // nostril base
  headProfile.lineTo(1.04, 1.49); // philtrum
  headProfile.quadraticCurveTo(0.88, 1.38, 1.01, 1.24); // oral opening contour
  headProfile.quadraticCurveTo(0.99, 0.94, 0.56, 0.87); // chin
  headProfile.quadraticCurveTo(0.28, 0.82, 0.24, 0.05); // anterior neck into upper chest
  headProfile.closePath();

  const shellGeo = new THREE.ExtrudeGeometry(headProfile, {
    depth: 0.78,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.1,
    bevelSegments: 6,
  });
  shellGeo.translate(0, 0, -0.82);

  const backShellMat = new THREE.MeshPhysicalMaterial({
    color: 0xc29e89,
    roughness: 0.36,
    metalness: 0.02,
    transparent: true,
    opacity: 0.42,
    clearcoat: 0.55,
    clearcoatRoughness: 0.35,
    depthWrite: false,
    transmission: isSoftwareGl ? 0 : 0.12,
  });
  shellMaterials.push(backShellMat);

  const backShellMesh = new THREE.Mesh(shellGeo, backShellMat);
  backShellMesh.renderOrder = 1;
  outerShell.add(backShellMesh);

  // Translucent cutaway cap (controlled by transparency slider)
  const frontShellGeo = new THREE.ExtrudeGeometry(headProfile, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  frontShellGeo.translate(0, 0, 0.34);
  const frontShellMat = new THREE.MeshPhysicalMaterial({
    color: 0x94b8cb,
    roughness: 0.32,
    metalness: 0.02,
    transparent: true,
    opacity: 0.09,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  shellMaterials.push(frontShellMat);
  const frontShellMesh = new THREE.Mesh(frontShellGeo, frontShellMat);
  frontShellMesh.renderOrder = 2;
  outerShell.add(frontShellMesh);

  // Cutaway bevel border rim highlighting sagittal cross-section
  const rimCurvePts = headProfile.getPoints(96).map((p) => new THREE.Vector3(p.x, p.y, 0.03));
  const rimGeo = new THREE.BufferGeometry().setFromPoints(rimCurvePts);
  const rimLine = new THREE.Line(
    rimGeo,
    new THREE.LineBasicMaterial({ color: 0xe2b8a0, transparent: true, opacity: 0.55 })
  );
  outerShell.add(rimLine);

  // Grounded clavicle / neck display plinth
  const chestGeo = new THREE.CylinderGeometry(0.68, 1.06, 0.34, 42);
  chestGeo.scale(1.06, 1, 0.72);
  const chestMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.72,
    metalness: 0.2,
    transparent: true,
    opacity: 0.75,
  });
  const chestBase = new THREE.Mesh(chestGeo, chestMat);
  chestBase.position.set(-0.24, -0.07, -0.2);
  outerShell.add(chestBase);

  // =========================================================================
  // 2. SKULL VAULT, SINUSES, SCULPTED CERVICAL SPINE, PALATE, MANDIBLE & TEETH
  // =========================================================================
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xf1e2c5,
    map: boneTex,
    roughness: 0.58,
    metalness: 0.03,
  });
  const boneMutedMat = new THREE.MeshStandardMaterial({
    color: 0xd9c5a4,
    map: boneTex,
    roughness: 0.65,
    metalness: 0.03,
  });
  const discMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.48,
    metalness: 0.08,
  });
  const toothMat = new THREE.MeshStandardMaterial({
    color: 0xfdfcf8,
    roughness: 0.2,
    metalness: 0.04,
  });
  const palateMat = boneMat.clone();
  const gumsMat = new THREE.MeshStandardMaterial({
    color: 0xd47775,
    map: mucosaTex,
    roughness: 0.42,
    metalness: 0.04,
  });
  const upperIncMat = toothMat.clone();
  const lowerIncMat = toothMat.clone();
  const molarMat = toothMat.clone();

  registerOrganMat('hard_palate', palateMat);
  registerOrganMat('upper_gums', gumsMat);
  registerOrganMat('upper_incisors', upperIncMat);
  registerOrganMat('lower_incisors', lowerIncMat);
  registerOrganMat('upper_molars', molarMat);

  // Cranial vault cross-section arc
  const cranialCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.74, 1.56, -0.06),
    new THREE.Vector3(-0.9, 2.2, -0.06),
    new THREE.Vector3(-0.34, 2.64, -0.06),
    new THREE.Vector3(0.46, 2.76, -0.06),
    new THREE.Vector3(0.84, 2.28, -0.06),
    new THREE.Vector3(0.85, 1.98, -0.06),
  ]);
  skullTeeth.add(
    new THREE.Mesh(new THREE.TubeGeometry(cranialCurve, 56, 0.055, 14, false), boneMat)
  );

  // Frontal & Sphenoid Sinus Cavities (medical atlas detail)
  const frontalSinus = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 })
  );
  frontalSinus.scale.set(0.65, 1.25, 0.7);
  frontalSinus.position.set(0.75, 2.22, -0.03);
  frontalSinus.rotation.z = -0.25;
  skullTeeth.add(frontalSinus);

  const sphenoidSinus = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 })
  );
  sphenoidSinus.scale.set(1.25, 0.72, 0.85);
  sphenoidSinus.position.set(-0.08, 2.02, -0.04);
  skullTeeth.add(sphenoidSinus);

  // Sculpted rounded cervical vertebrae (C1–C7) with cartilage intervertebral discs
  const vertShape = new THREE.Shape();
  vertShape.moveTo(-0.085, -0.055);
  vertShape.quadraticCurveTo(0, -0.065, 0.085, -0.055);
  vertShape.quadraticCurveTo(0.098, 0, 0.085, 0.055);
  vertShape.quadraticCurveTo(0, 0.065, -0.085, 0.055);
  vertShape.quadraticCurveTo(-0.098, 0, -0.085, -0.055);
  vertShape.closePath();
  const vertGeo = new THREE.ExtrudeGeometry(vertShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  vertGeo.translate(0, 0, -0.11);

  for (let i = 0; i < 7; i++) {
    const vy = 0.24 + i * 0.21;
    const vx = -0.57 - Math.sin(i * 0.34) * 0.055;
    const vert = new THREE.Mesh(vertGeo, boneMutedMat);
    vert.position.set(vx, vy, -0.08);
    vert.rotation.z = -0.06 + i * 0.025;
    skullTeeth.add(vert);

    if (i < 6) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.036, 16), discMat);
      disc.scale.set(1, 1, 1.05);
      disc.position.set(vx - 0.01, vy + 0.105, -0.08);
      disc.rotation.z = -0.05 + i * 0.02;
      skullTeeth.add(disc);
    }

    const spinous = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.028, 0.14, 5, 10),
      boneMutedMat
    );
    spinous.position.set(vx - 0.145, vy - 0.03, -0.08);
    spinous.rotation.z = Math.PI / 2 + 0.42;
    skullTeeth.add(spinous);
  }

  // Hard palate bony arch + alveolar gum ridge
  const palateShape = new THREE.Shape();
  palateShape.moveTo(0.06, 1.66);
  palateShape.quadraticCurveTo(0.45, 1.84, 0.87, 1.56);
  palateShape.lineTo(0.86, 1.48);
  palateShape.quadraticCurveTo(0.44, 1.72, 0.08, 1.58);
  palateShape.closePath();
  const palateGeo = new THREE.ExtrudeGeometry(palateShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
  });
  palateGeo.translate(0, 0, -0.17);
  skullTeeth.add(new THREE.Mesh(palateGeo, palateMat));

  // Upper alveolar gum ridge (vital landmark for Lam, Nun, Ra)
  const gumGeo = new THREE.CapsuleGeometry(0.048, 0.24, 8, 14);
  const gumMesh = new THREE.Mesh(gumGeo, gumsMat);
  gumMesh.rotation.x = Math.PI / 2;
  gumMesh.position.set(0.77, 1.53, 0);
  skullTeeth.add(gumMesh);

  // Mandible chin bone cross-section
  const mandibleShape = new THREE.Shape();
  mandibleShape.moveTo(0.7, 1.18);
  mandibleShape.quadraticCurveTo(0.85, 1.14, 0.84, 0.97);
  mandibleShape.quadraticCurveTo(0.76, 0.86, 0.61, 0.91);
  mandibleShape.quadraticCurveTo(0.55, 1.05, 0.66, 1.17);
  mandibleShape.closePath();
  const mandibleGeo = new THREE.ExtrudeGeometry(mandibleShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  mandibleGeo.translate(0, 0, -0.12);
  skullTeeth.add(new THREE.Mesh(mandibleGeo, boneMat));

  // Sculpted chamfered incisor crowns (replacing blocky boxes)
  const incisorProfile = new THREE.Shape();
  incisorProfile.moveTo(-0.026, -0.072);
  incisorProfile.quadraticCurveTo(0.015, -0.075, 0.024, -0.045);
  incisorProfile.lineTo(0.03, 0.068);
  incisorProfile.lineTo(-0.028, 0.068);
  incisorProfile.closePath();
  const incisorGeo = new THREE.ExtrudeGeometry(incisorProfile, {
    depth: 0.095,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  incisorGeo.translate(0, 0, -0.0475);

  const upperIncisorL = new THREE.Mesh(incisorGeo, upperIncMat);
  upperIncisorL.position.set(0.88, 1.43, 0.056);
  upperIncisorL.rotation.z = -0.14;
  skullTeeth.add(upperIncisorL);
  const upperIncisorR = upperIncisorL.clone();
  upperIncisorR.position.z = -0.056;
  skullTeeth.add(upperIncisorR);

  const lowerIncisorL = new THREE.Mesh(incisorGeo, lowerIncMat);
  lowerIncisorL.scale.set(0.88, 0.85, 0.88);
  lowerIncisorL.position.set(0.82, 1.24, 0.05);
  lowerIncisorL.rotation.z = Math.PI + 0.08;
  skullTeeth.add(lowerIncisorL);
  const lowerIncisorR = lowerIncisorL.clone();
  lowerIncisorR.position.z = -0.05;
  skullTeeth.add(lowerIncisorR);

  // Sculpted rounded upper molars (crucial landmark for Dhad lateral tongue edge!)
  const molarGeo = new THREE.CapsuleGeometry(0.048, 0.045, 6, 12);
  [0.62, 0.49, 0.36].forEach((mx) => {
    const m1 = new THREE.Mesh(molarGeo, molarMat);
    m1.position.set(mx, 1.49, 0.21);
    skullTeeth.add(m1);
    const m2 = m1.clone();
    m2.position.z = -0.21;
    skullTeeth.add(m2);
  });

  // =========================================================================
  // 3. THROAT (AL-HALQ), PHARYNX, EPIGLOTTIS, VOCAL FOLDS & TRACHEA
  // =========================================================================
  const tissueMat = new THREE.MeshStandardMaterial({
    color: 0xc2615b,
    map: mucosaTex,
    roughness: 0.46,
    metalness: 0.03,
  });
  const deepThroatMat = new THREE.MeshStandardMaterial({
    color: 0x9b3e3d,
    map: mucosaTex,
    roughness: 0.52,
    metalness: 0.02,
    transparent: true,
    opacity: 0.88,
  });
  const epiglottisMat = tissueMat.clone();
  const vocalFoldMat = new THREE.MeshStandardMaterial({
    color: 0xfca5a5,
    roughness: 0.35,
    metalness: 0.06,
  });
  const cartilageMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.4,
    metalness: 0.14,
  });

  registerOrganMat('deep_throat', deepThroatMat);
  registerOrganMat('mid_throat', deepThroatMat);
  registerOrganMat('upper_throat', deepThroatMat);
  registerOrganMat('epiglottis', epiglottisMat);
  registerOrganMat('vocal_folds', vocalFoldMat);

  const pharynxCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.37, 0.18, -0.02),
    new THREE.Vector3(-0.34, 0.72, -0.02),
    new THREE.Vector3(-0.27, 1.18, -0.02),
    new THREE.Vector3(-0.16, 1.54, -0.02),
  ]);
  const pharynxWall = new THREE.Mesh(
    new THREE.TubeGeometry(pharynxCurve, 40, 0.175, 22, false),
    deepThroatMat
  );
  throatTrachea.add(pharynxWall);

  // Thyroid cartilage shield anteriorly at larynx
  const thyroidShield = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.12, 0.24, 16, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
    cartilageMat
  );
  thyroidShield.position.set(-0.2, 0.76, 0.0);
  thyroidShield.rotation.z = -0.14;
  throatTrachea.add(thyroidShield);

  // Ringed trachea descending into upper chest
  for (let i = 0; i < 8; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.112, 0.019, 12, 26),
      cartilageMat
    );
    ring.position.set(-0.26 - i * 0.015, 0.6 - i * 0.075, 0.01);
    ring.rotation.x = Math.PI / 2 - 0.16;
    throatTrachea.add(ring);
  }

  // Animated Epiglottis
  const epGeo = new THREE.CapsuleGeometry(0.032, 0.24, 8, 14);
  epGeo.translate(0, 0.09, 0);
  const epiglottisMesh = new THREE.Mesh(epGeo, epiglottisMat);
  epiglottisMesh.position.set(-0.16, 0.92, 0.02);
  epiglottisMesh.rotation.z = -0.34;
  throatTrachea.add(epiglottisMesh);

  // Animated Vocal Folds band
  const vocalFoldMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.016, 10, 24),
    vocalFoldMat
  );
  vocalFoldMesh.position.set(-0.34, 0.68, 0.02);
  vocalFoldMesh.rotation.x = Math.PI / 2;
  throatTrachea.add(vocalFoldMesh);

  // =========================================================================
  // 4. NASAL CAVITY (AL-KHAISYUM) & ANIMATED SOFT PALATE (VELUM)
  // =========================================================================
  const nasalWallMat = new THREE.MeshStandardMaterial({
    color: 0xc9736b,
    map: mucosaTex,
    roughness: 0.48,
    metalness: 0.03,
    transparent: true,
    opacity: 0.78,
  });
  const nasalChamberMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.24,
    transparent: true,
    opacity: 0.34,
    roughness: 0.35,
    depthWrite: false,
  });
  const velumMat = tissueMat.clone();

  registerOrganMat('nasal_cavity', nasalChamberMat);
  registerOrganMat('soft_palate', velumMat);

  const nasalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, 1.62, 0.0),
    new THREE.Vector3(0.04, 1.9, 0.0),
    new THREE.Vector3(0.42, 1.95, 0.0),
    new THREE.Vector3(0.79, 1.87, 0.0),
    new THREE.Vector3(1.08, 1.72, 0.0),
  ]);
  nasalCavity.add(
    new THREE.Mesh(new THREE.TubeGeometry(nasalCurve, 36, 0.145, 20, false), nasalChamberMat)
  );

  // Three sculpted nasal turbinates (superior, middle, inferior conchae)
  [
    { x: 0.22, y: 1.92, len: 0.24 },
    { x: 0.46, y: 1.86, len: 0.3 },
    { x: 0.69, y: 1.79, len: 0.26 },
  ].forEach((tSpec) => {
    const ridge = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036, tSpec.len, 8, 12),
      nasalWallMat
    );
    ridge.rotation.z = Math.PI / 2 - 0.1;
    ridge.position.set(tSpec.x, tSpec.y, -0.09);
    nasalCavity.add(ridge);
  });

  // Animated Soft Palate / Velum + Uvula tip
  const velumGeo = new THREE.CapsuleGeometry(0.052, 0.25, 8, 14);
  velumGeo.translate(0, -0.11, 0);
  const velumMesh = new THREE.Mesh(velumGeo, velumMat);
  velumMesh.position.set(0.07, 1.62, 0.0);
  velumMesh.rotation.z = 0.08;
  nasalCavity.add(velumMesh);

  // =========================================================================
  // 5. MULTI-SEGMENT ARTICULATED TONGUE (AL-LISAN) & CONTOURED LIPS
  // =========================================================================
  const tongueGroup = new THREE.Group();
  tongueGroup.position.set(0, 0, 0);
  tongueOral.add(tongueGroup);

  const tongueBodyMat = new THREE.MeshStandardMaterial({
    color: 0xe07065,
    map: muscleTex,
    roughness: 0.42,
    metalness: 0.04,
  });
  const tongueBackMat = tongueBodyMat.clone();
  const tongueMidMat = tongueBodyMat.clone();
  const tongueTipMat = tongueBodyMat.clone();

  registerOrganMat('tongue_root', tongueBackMat);
  registerOrganMat('tongue_mid', tongueMidMat);
  registerOrganMat('tongue_edge', tongueMidMat);
  registerOrganMat('tongue_tip', tongueTipMat);

  // Base muscular tongue foundation
  const tongueShape = new THREE.Shape();
  tongueShape.moveTo(-0.08, 1.02);
  tongueShape.quadraticCurveTo(-0.15, 1.35, 0.12, 1.46);
  tongueShape.quadraticCurveTo(0.42, 1.51, 0.66, 1.4);
  tongueShape.quadraticCurveTo(0.83, 1.34, 0.85, 1.28);
  tongueShape.quadraticCurveTo(0.54, 1.15, 0.16, 0.99);
  tongueShape.closePath();

  const tongueGeo = new THREE.ExtrudeGeometry(tongueShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.045,
    bevelSegments: 5,
  });
  tongueGeo.translate(0, 0, -0.17);
  tongueGroup.add(new THREE.Mesh(tongueGeo, tongueBodyMat));

  // Articulated sub-domes (back root, mid blade, front tip) for genuinely distinct letter kinematics
  const tongueBackBone = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 22, 16),
    tongueBackMat
  );
  tongueBackBone.scale.set(1.05, 0.66, 1.05);
  tongueBackBone.position.set(0.06, 1.38, 0);
  tongueGroup.add(tongueBackBone);

  const tongueMidBone = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 22, 16),
    tongueMidMat
  );
  tongueMidBone.scale.set(1.22, 0.56, 1.08);
  tongueMidBone.position.set(0.38, 1.38, 0);
  tongueGroup.add(tongueMidBone);

  const tongueTipBone = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 22, 16),
    tongueTipMat
  );
  tongueTipBone.scale.set(1.18, 0.45, 0.98);
  tongueTipBone.position.set(0.7, 1.31, 0);
  tongueGroup.add(tongueTipBone);

  // Anatomically contoured sagittal lips (NOT plain spheres!)
  const upperLipMat = new THREE.MeshStandardMaterial({
    color: 0xd96e72,
    roughness: 0.36,
    metalness: 0.05,
  });
  const lowerLipMat = upperLipMat.clone();
  registerOrganMat('upper_lip', upperLipMat);
  registerOrganMat('lower_lip', lowerLipMat);

  const uLipShape = new THREE.Shape();
  uLipShape.moveTo(-0.08, -0.04);
  uLipShape.quadraticCurveTo(0.02, -0.06, 0.085, -0.015);
  uLipShape.quadraticCurveTo(0.075, 0.065, -0.02, 0.07);
  uLipShape.quadraticCurveTo(-0.085, 0.04, -0.08, -0.04);
  uLipShape.closePath();
  const uLipGeo = new THREE.ExtrudeGeometry(uLipShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.025,
    bevelSegments: 4,
  });
  uLipGeo.translate(0, 0, -0.17);
  const upperLip = new THREE.Mesh(uLipGeo, upperLipMat);
  upperLip.position.set(1.0, 1.445, 0);
  tongueOral.add(upperLip);

  const lLipShape = new THREE.Shape();
  lLipShape.moveTo(-0.08, 0.03);
  lLipShape.quadraticCurveTo(0.02, 0.058, 0.09, 0.015);
  lLipShape.quadraticCurveTo(0.075, -0.068, -0.025, -0.072);
  lLipShape.quadraticCurveTo(-0.088, -0.042, -0.08, 0.03);
  lLipShape.closePath();
  const lLipGeo = new THREE.ExtrudeGeometry(lLipShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.025,
    bevelSegments: 4,
  });
  lLipGeo.translate(0, 0, -0.17);
  const lowerLip = new THREE.Mesh(lLipGeo, lowerLipMat);
  lowerLip.position.set(0.99, 1.215, 0);
  tongueOral.add(lowerLip);

  // =========================================================================
  // 6. ORAL & NASAL AIRFLOW PATHWAYS + ALL 17 CLICKABLE HIGHLIGHT NODES
  // =========================================================================
  const oralCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.62, 0.08),
    new THREE.Vector3(-0.24, 1.24, 0.08),
    new THREE.Vector3(0.08, 1.5, 0.08),
    new THREE.Vector3(0.56, 1.48, 0.08),
    new THREE.Vector3(1.18, 1.36, 0.08),
  ]);

  const oralAirflowRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.014, 10, 26),
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: 0.85,
      })
    );
    ring.userData = { phaseOffset: i / 4 };
    oralAirflowRings.push(ring);
    airflowHighlights.add(ring);
  }

  const nasalAirflowRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.013, 10, 26),
      new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0x0284c7,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.85,
      })
    );
    ring.userData = { phaseOffset: i / 4 };
    nasalAirflowRings.push(ring);
    airflowHighlights.add(ring);
  }

  const highlightMeshes = new Map<MakhrajHighlightId, THREE.Mesh>();
  const clickableMeshes: THREE.Mesh[] = [];
  const ringHaloGeo = new THREE.TorusGeometry(0.095, 0.012, 10, 28);

  (Object.keys(HIGHLIGHT_COORDINATES) as MakhrajHighlightId[]).forEach((hid) => {
    const info = HIGHLIGHT_COORDINATES[hid];
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, 22, 22),
      new THREE.MeshStandardMaterial({
        color: info.color,
        emissive: info.color,
        emissiveIntensity: 0.72,
        roughness: 0.25,
        metalness: 0.15,
      })
    );
    orb.position.set(info.pos3d[0], info.pos3d[1], info.pos3d[2]);
    orb.userData = { highlightId: hid };
    orb.renderOrder = 10;

    const halo = new THREE.Mesh(
      ringHaloGeo,
      new THREE.MeshStandardMaterial({
        color: info.color,
        emissive: info.color,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.78,
      })
    );
    halo.userData = { isHalo: true };
    orb.add(halo);

    highlightMeshes.set(hid, orb);
    clickableMeshes.push(orb);
    airflowHighlights.add(orb);
  });

  const dispose = () => {
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();

    rootGroup.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry && !disposedGeos.has(m.geometry)) {
        disposedGeos.add(m.geometry);
        m.geometry.dispose();
      }
      if (m.material) {
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mat) => {
          if (mat && !disposedMats.has(mat)) {
            disposedMats.add(mat);
            mat.dispose();
          }
        });
      }
    });
    createdTextures.forEach((t) => t.dispose());
  };

  return {
    rootGroup,
    layers: {
      outerShell,
      skullTeeth,
      tongueOral,
      throatTrachea,
      nasalCavity,
      airflowHighlights,
    },
    shellMaterials,
    organMaterialMap,
    tongueGroup,
    tongueBackBone,
    tongueMidBone,
    tongueTipBone,
    upperLip,
    lowerLip,
    velumMesh,
    epiglottisMesh,
    vocalFoldMesh,
    highlightMeshes,
    clickableMeshes,
    oralAirflowRings,
    nasalAirflowRings,
    oralCurve,
    nasalCurve,
    dispose,
  };
}
