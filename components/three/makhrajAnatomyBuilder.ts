/**
 * Procedural 3D Sagittal Anatomical Head Cutaway Builder (NO VISIBLE EYES).
 *
 * Future GLB Drop-in Slot:
 * When a medically reviewed, eyeless sagittal anatomical head `.glb` model becomes
 * available, place it at `/public/models/makhraj-head.glb` with named node anchors
 * matching every `MakhrajHighlightId` in `/data/makhrajData.ts`, then swap the
 * builder call in `MakhrajHeadViewer.tsx` to `GLTFLoader`.
 */
import * as THREE from 'three';
import {
  HIGHLIGHT_COORDINATES,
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
  tongueGroup: THREE.Group;
  upperLip: THREE.Mesh;
  lowerLip: THREE.Mesh;
  velumMesh: THREE.Mesh;
  highlightMeshes: Map<MakhrajHighlightId, THREE.Mesh>;
  clickableMeshes: THREE.Mesh[];
  oralAirflowRings: THREE.Mesh[];
  nasalAirflowRings: THREE.Mesh[];
  oralCurve: THREE.CatmullRomCurve3;
  nasalCurve: THREE.CatmullRomCurve3;
  dispose: () => void;
}

export function getMotionTarget(motion: ArticulatorMotionType): {
  tongueX: number;
  tongueY: number;
  tongueRotZ: number;
  upperLipY: number;
  lowerLipY: number;
  upperLipX: number;
  lowerLipX: number;
  velumRotZ: number;
  routeNasal: boolean;
  routeOral: boolean;
} {
  switch (motion) {
    case 'open_cavity':
      return {
        tongueX: -0.02,
        tongueY: -0.06,
        tongueRotZ: -0.06,
        upperLipY: 1.46,
        lowerLipY: 1.18,
        upperLipX: 1.0,
        lowerLipX: 0.99,
        velumRotZ: 0.08,
        routeNasal: false,
        routeOral: true,
      };
    case 'throat_deep':
    case 'throat_mid':
    case 'throat_upper':
      return {
        tongueX: -0.07,
        tongueY: 0.02,
        tongueRotZ: 0.08,
        upperLipY: 1.45,
        lowerLipY: 1.21,
        upperLipX: 1.0,
        lowerLipX: 0.99,
        velumRotZ: 0.1,
        routeNasal: false,
        routeOral: true,
      };
    case 'tongue_root_qaf':
      return {
        tongueX: -0.1,
        tongueY: 0.14,
        tongueRotZ: 0.16,
        upperLipY: 1.45,
        lowerLipY: 1.21,
        upperLipX: 1.0,
        lowerLipX: 0.99,
        velumRotZ: 0.05,
        routeNasal: false,
        routeOral: true,
      };
    case 'tongue_root_kaf':
      return {
        tongueX: -0.03,
        tongueY: 0.12,
        tongueRotZ: 0.11,
        upperLipY: 1.45,
        lowerLipY: 1.21,
        upperLipX: 1.0,
        lowerLipX: 0.99,
        velumRotZ: 0.08,
        routeNasal: false,
        routeOral: true,
      };
    case 'tongue_mid':
      return {
        tongueX: 0.02,
        tongueY: 0.12,
        tongueRotZ: 0.0,
        upperLipY: 1.44,
        lowerLipY: 1.23,
        upperLipX: 1.0,
        lowerLipX: 0.99,
        velumRotZ: 0.1,
        routeNasal: false,
        routeOral: true,
      };
    case 'tongue_edge':
      return {
        tongueX: 0.01,
        tongueY: 0.09,
        tongueRotZ: 0.05,
        upperLipY: 1.44,
        lowerLipY: 1.22,
        upperLipX: 1.0,
        lowerLipX: 0.99,
        velumRotZ: 0.1,
        routeNasal: false,
        routeOral: true,
      };
    case 'tongue_tip_gum':
      return {
        tongueX: 0.06,
        tongueY: 0.11,
        tongueRotZ: -0.1,
        upperLipY: 1.44,
        lowerLipY: 1.23,
        upperLipX: 1.0,
        lowerLipX: 0.99,
        velumRotZ: 0.05,
        routeNasal: false,
        routeOral: true,
      };
    case 'tongue_tip_alveolar':
      return {
        tongueX: 0.09,
        tongueY: 0.11,
        tongueRotZ: -0.14,
        upperLipY: 1.44,
        lowerLipY: 1.23,
        upperLipX: 1.0,
        lowerLipX: 0.99,
        velumRotZ: 0.08,
        routeNasal: false,
        routeOral: true,
      };
    case 'tongue_tip_sibilant':
      return {
        tongueX: 0.11,
        tongueY: 0.02,
        tongueRotZ: -0.16,
        upperLipY: 1.42,
        lowerLipY: 1.26,
        upperLipX: 1.01,
        lowerLipX: 1.0,
        velumRotZ: 0.08,
        routeNasal: false,
        routeOral: true,
      };
    case 'tongue_tip_dental':
      return {
        tongueX: 0.14,
        tongueY: 0.06,
        tongueRotZ: -0.12,
        upperLipY: 1.44,
        lowerLipY: 1.22,
        upperLipX: 1.0,
        lowerLipX: 0.99,
        velumRotZ: 0.08,
        routeNasal: false,
        routeOral: true,
      };
    case 'lip_tooth':
      return {
        tongueX: -0.02,
        tongueY: -0.02,
        tongueRotZ: -0.02,
        upperLipY: 1.44,
        lowerLipY: 1.34,
        upperLipX: 0.99,
        lowerLipX: 0.97,
        velumRotZ: 0.08,
        routeNasal: false,
        routeOral: true,
      };
    case 'lips_close':
      return {
        tongueX: -0.02,
        tongueY: -0.01,
        tongueRotZ: 0.0,
        upperLipY: 1.39,
        lowerLipY: 1.32,
        upperLipX: 1.02,
        lowerLipX: 1.02,
        velumRotZ: 0.08,
        routeNasal: false,
        routeOral: true,
      };
    case 'lips_round':
      return {
        tongueX: -0.04,
        tongueY: 0.02,
        tongueRotZ: 0.05,
        upperLipY: 1.42,
        lowerLipY: 1.27,
        upperLipX: 1.11,
        lowerLipX: 1.11,
        velumRotZ: 0.08,
        routeNasal: false,
        routeOral: true,
      };
    case 'nasal_flow':
      return {
        tongueX: 0.05,
        tongueY: 0.09,
        tongueRotZ: -0.08,
        upperLipY: 1.42,
        lowerLipY: 1.27,
        upperLipX: 1.0,
        lowerLipX: 1.0,
        velumRotZ: -0.34,
        routeNasal: true,
        routeOral: false,
      };
  }
}

export function buildMakhrajAnatomyScene(isSoftwareGl: boolean): BuiltAnatomyScene {
  const rootGroup = new THREE.Group();
  rootGroup.position.set(0, -1.35, 0);

  const outerShell = new THREE.Group();
  const skullTeeth = new THREE.Group();
  const tongueOral = new THREE.Group();
  const throatTrachea = new THREE.Group();
  const nasalCavity = new THREE.Group();
  const airflowHighlights = new THREE.Group();

  rootGroup.add(outerShell, skullTeeth, tongueOral, throatTrachea, nasalCavity, airflowHighlights);

  const shellMaterials: THREE.MeshPhysicalMaterial[] = [];

  // =========================================================================
  // 1. OUTER SEMI-TRANSPARENT HEAD SHELL (SMOOTH EYE REGION, ZERO EYES)
  // =========================================================================
  const headProfile = new THREE.Shape();
  headProfile.moveTo(-0.78, 0.05); // upper chest/back neck base
  headProfile.quadraticCurveTo(-0.92, 0.72, -0.82, 1.42); // posterior neck curve
  headProfile.quadraticCurveTo(-1.12, 2.24, -0.32, 2.74); // occiput & crown
  headProfile.quadraticCurveTo(0.46, 2.94, 0.9, 2.46); // forehead
  headProfile.quadraticCurveTo(0.95, 2.2, 0.92, 2.02); // smooth eyeless brow/orbital plane
  headProfile.lineTo(1.16, 1.82); // nasal bridge & tip
  headProfile.quadraticCurveTo(1.18, 1.72, 1.01, 1.66); // nostril base
  headProfile.lineTo(1.03, 1.48); // philtrum
  headProfile.quadraticCurveTo(0.88, 1.38, 1.01, 1.24); // oral opening contour
  headProfile.quadraticCurveTo(0.98, 0.94, 0.56, 0.88); // chin
  headProfile.quadraticCurveTo(0.28, 0.84, 0.24, 0.05); // anterior neck into upper chest
  headProfile.closePath();

  const shellGeo = new THREE.ExtrudeGeometry(headProfile, {
    depth: 0.74,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.09,
    bevelSegments: 5,
  });
  // Shift backward half behind cutaway sagittal plane (z <= 0)
  shellGeo.translate(0, 0, -0.78);

  const backShellMat = new THREE.MeshPhysicalMaterial({
    color: 0x7aa3b8,
    roughness: 0.28,
    metalness: 0.04,
    transparent: true,
    opacity: 0.34,
    clearcoat: 0.65,
    depthWrite: false,
    transmission: isSoftwareGl ? 0 : 0.18,
  });
  shellMaterials.push(backShellMat);

  const backShellMesh = new THREE.Mesh(shellGeo, backShellMat);
  backShellMesh.renderOrder = 1;
  outerShell.add(backShellMesh);

  // Thin translucent right-side cutaway cap (fadeable via transparency slider)
  const frontShellGeo = new THREE.ExtrudeGeometry(headProfile, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  frontShellGeo.translate(0, 0, 0.34);
  const frontShellMat = new THREE.MeshPhysicalMaterial({
    color: 0x94b8cb,
    roughness: 0.3,
    metalness: 0.02,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  shellMaterials.push(frontShellMat);
  const frontShellMesh = new THREE.Mesh(frontShellGeo, frontShellMat);
  frontShellMesh.renderOrder = 2;
  outerShell.add(frontShellMesh);

  // Subtle rim contour outlining sagittal cutaway silhouette
  const rimCurvePts = headProfile.getPoints(72).map((p) => new THREE.Vector3(p.x, p.y, 0.02));
  const rimGeo = new THREE.BufferGeometry().setFromPoints(rimCurvePts);
  const rimLine = new THREE.Line(
    rimGeo,
    new THREE.LineBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.45 })
  );
  outerShell.add(rimLine);

  // Subtle upper chest/clavicle plinth for anatomical context (no harsh floating cutoff)
  const chestGeo = new THREE.CylinderGeometry(0.68, 1.05, 0.38, 36);
  chestGeo.scale(1.05, 1, 0.72);
  const chestMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.7,
    metalness: 0.15,
    transparent: true,
    opacity: 0.65,
  });
  const chestBase = new THREE.Mesh(chestGeo, chestMat);
  chestBase.position.set(-0.24, -0.08, -0.2);
  outerShell.add(chestBase);

  // =========================================================================
  // 2. SKULL VAULT, CERVICAL VERTEBRAE, HARD PALATE, JAW & TEETH
  // =========================================================================
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xe6d5b8,
    roughness: 0.62,
    metalness: 0.04,
  });
  const boneMutedMat = new THREE.MeshStandardMaterial({
    color: 0xcab89b,
    roughness: 0.68,
    metalness: 0.04,
    transparent: true,
    opacity: 0.85,
  });
  const toothMat = new THREE.MeshStandardMaterial({
    color: 0xfaf7f0,
    roughness: 0.25,
    metalness: 0.05,
  });

  // Cranial vault cross-section arc
  const cranialCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.74, 1.56, -0.05),
    new THREE.Vector3(-0.88, 2.18, -0.05),
    new THREE.Vector3(-0.34, 2.62, -0.05),
    new THREE.Vector3(0.45, 2.75, -0.05),
    new THREE.Vector3(0.83, 2.28, -0.05),
    new THREE.Vector3(0.84, 1.98, -0.05),
  ]);
  const cranialRim = new THREE.Mesh(
    new THREE.TubeGeometry(cranialCurve, 44, 0.048, 12, false),
    boneMat
  );
  skullTeeth.add(cranialRim);

  // Cervical spine vertebrae stack (C1–C7) behind pharynx
  for (let i = 0; i < 7; i++) {
    const vy = 0.26 + i * 0.21;
    const vx = -0.58 - Math.sin(i * 0.35) * 0.05;
    const vert = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.145, 0.24), boneMutedMat);
    vert.position.set(vx, vy, -0.08);
    vert.rotation.z = -0.08 + i * 0.025;
    skullTeeth.add(vert);

    const process = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.055, 0.08), boneMutedMat);
    process.position.set(vx - 0.15, vy - 0.03, -0.08);
    process.rotation.z = 0.42;
    skullTeeth.add(process);
  }

  // Hard palate bony arch (roof of mouth)
  const palateShape = new THREE.Shape();
  palateShape.moveTo(0.06, 1.66);
  palateShape.quadraticCurveTo(0.45, 1.82, 0.87, 1.56);
  palateShape.lineTo(0.86, 1.49);
  palateShape.quadraticCurveTo(0.44, 1.72, 0.08, 1.58);
  palateShape.closePath();
  const palateGeo = new THREE.ExtrudeGeometry(palateShape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  palateGeo.translate(0, 0, -0.16);
  skullTeeth.add(new THREE.Mesh(palateGeo, boneMat));

  // Mandible chin bone cross-section
  const mandibleShape = new THREE.Shape();
  mandibleShape.moveTo(0.7, 1.18);
  mandibleShape.quadraticCurveTo(0.84, 1.14, 0.84, 0.98);
  mandibleShape.quadraticCurveTo(0.76, 0.88, 0.62, 0.92);
  mandibleShape.quadraticCurveTo(0.56, 1.05, 0.66, 1.16);
  mandibleShape.closePath();
  const mandibleGeo = new THREE.ExtrudeGeometry(mandibleShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  mandibleGeo.translate(0, 0, -0.11);
  skullTeeth.add(new THREE.Mesh(mandibleGeo, boneMat));

  // Upper front incisors + upper molars (clear teeth landmarks for Al-Lisan & Asy-Syafatan)
  const incisorGeo = new THREE.BoxGeometry(0.065, 0.14, 0.11);
  const upperIncisorL = new THREE.Mesh(incisorGeo, toothMat);
  upperIncisorL.position.set(0.88, 1.43, 0.055);
  upperIncisorL.rotation.z = -0.14;
  skullTeeth.add(upperIncisorL);
  const upperIncisorR = upperIncisorL.clone();
  upperIncisorR.position.z = -0.055;
  skullTeeth.add(upperIncisorR);

  // Lower front incisors
  const lowerIncisorL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.1), toothMat);
  lowerIncisorL.position.set(0.82, 1.24, 0.05);
  lowerIncisorL.rotation.z = 0.08;
  skullTeeth.add(lowerIncisorL);
  const lowerIncisorR = lowerIncisorL.clone();
  lowerIncisorR.position.z = -0.05;
  skullTeeth.add(lowerIncisorR);

  // Upper molars (crucial landmark for Dhad lateral tongue edge!)
  const molarGeo = new THREE.BoxGeometry(0.11, 0.11, 0.1);
  [0.62, 0.49, 0.36].forEach((mx) => {
    const m1 = new THREE.Mesh(molarGeo, toothMat);
    m1.position.set(mx, 1.49, 0.21);
    skullTeeth.add(m1);
    const m2 = m1.clone();
    m2.position.z = -0.21;
    skullTeeth.add(m2);
  });

  // =========================================================================
  // 3. THROAT (AL-HALQ), LARYNX, VOCAL FOLDS & RINGED TRACHEA
  // =========================================================================
  const tissueMat = new THREE.MeshStandardMaterial({
    color: 0xc2615b,
    roughness: 0.48,
    metalness: 0.04,
  });
  const cartilageMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.42,
    metalness: 0.18,
  });

  const pharynxCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.37, 0.18, -0.02),
    new THREE.Vector3(-0.34, 0.72, -0.02),
    new THREE.Vector3(-0.27, 1.18, -0.02),
    new THREE.Vector3(-0.16, 1.54, -0.02),
  ]);
  const pharynxWall = new THREE.Mesh(
    new THREE.TubeGeometry(pharynxCurve, 32, 0.17, 18, false),
    new THREE.MeshStandardMaterial({
      color: 0xa44a48,
      roughness: 0.55,
      metalness: 0.02,
      transparent: true,
      opacity: 0.82,
    })
  );
  throatTrachea.add(pharynxWall);

  // Ringed trachea descending into upper chest
  for (let i = 0; i < 8; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.018, 10, 22),
      cartilageMat
    );
    ring.position.set(-0.26 - i * 0.015, 0.6 - i * 0.075, 0.01);
    ring.rotation.x = Math.PI / 2 - 0.16;
    throatTrachea.add(ring);
  }

  // Epiglottis / vocal fold hint
  const epiglottis = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.032, 0.22, 6, 12),
    tissueMat
  );
  epiglottis.position.set(-0.13, 1.02, 0.02);
  epiglottis.rotation.z = -0.34;
  throatTrachea.add(epiglottis);

  // =========================================================================
  // 4. NASAL CAVITY (AL-KHAISYUM) & ANIMATED SOFT PALATE (VELUM)
  // =========================================================================
  const nasalWallMat = new THREE.MeshStandardMaterial({
    color: 0xc9736b,
    roughness: 0.52,
    metalness: 0.04,
    transparent: true,
    opacity: 0.72,
  });

  const nasalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, 1.62, 0.0),
    new THREE.Vector3(0.04, 1.9, 0.0),
    new THREE.Vector3(0.42, 1.94, 0.0),
    new THREE.Vector3(0.78, 1.86, 0.0),
    new THREE.Vector3(1.06, 1.72, 0.0),
  ]);
  const nasalTube = new THREE.Mesh(
    new THREE.TubeGeometry(nasalCurve, 30, 0.14, 16, false),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.36,
      roughness: 0.35,
      depthWrite: false,
    })
  );
  nasalCavity.add(nasalTube);

  // Nasal turbinate ridges
  [0.18, 0.44, 0.68].forEach((tx, idx) => {
    const ridge = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.042, 0.28, 6, 10),
      nasalWallMat
    );
    ridge.rotation.z = Math.PI / 2 - 0.12;
    ridge.position.set(tx, 1.84 + (idx === 1 ? 0.05 : 0), -0.09);
    nasalCavity.add(ridge);
  });

  // Animated Soft Palate / Velum valve
  const velumGeo = new THREE.CapsuleGeometry(0.05, 0.24, 6, 12);
  velumGeo.translate(0, -0.1, 0);
  const velumMesh = new THREE.Mesh(velumGeo, tissueMat);
  velumMesh.position.set(0.07, 1.61, 0.0);
  velumMesh.rotation.z = 0.08;
  nasalCavity.add(velumMesh);

  // =========================================================================
  // 5. ARTICULATED TONGUE (AL-LISAN) & UPPER/LOWER LIPS (ASY-SYAFATAN)
  // =========================================================================
  const tongueGroup = new THREE.Group();
  tongueGroup.position.set(0, 0, 0);
  tongueOral.add(tongueGroup);

  const tongueShape = new THREE.Shape();
  tongueShape.moveTo(-0.08, 1.02);
  tongueShape.quadraticCurveTo(-0.14, 1.36, 0.12, 1.46); // tongue root curve
  tongueShape.quadraticCurveTo(0.42, 1.51, 0.66, 1.4); // mid tongue blade
  tongueShape.quadraticCurveTo(0.83, 1.34, 0.85, 1.28); // tongue tip
  tongueShape.quadraticCurveTo(0.54, 1.15, 0.16, 0.99); // sublingual floor
  tongueShape.closePath();

  const tongueGeo = new THREE.ExtrudeGeometry(tongueShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 4,
  });
  tongueGeo.translate(0, 0, -0.17);
  const tongueMesh = new THREE.Mesh(
    tongueGeo,
    new THREE.MeshStandardMaterial({
      color: 0xd96357,
      roughness: 0.44,
      metalness: 0.05,
    })
  );
  tongueGroup.add(tongueMesh);

  // Upper & Lower Lips
  const lipMat = new THREE.MeshStandardMaterial({
    color: 0xd46a6a,
    roughness: 0.38,
    metalness: 0.06,
  });
  const upperLip = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 16), lipMat);
  upperLip.scale.set(0.95, 0.68, 1.72);
  upperLip.position.set(1.0, 1.45, 0);
  tongueOral.add(upperLip);

  const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 16), lipMat);
  lowerLip.scale.set(0.98, 0.72, 1.72);
  lowerLip.position.set(0.99, 1.22, 0);
  tongueOral.add(lowerLip);

  // =========================================================================
  // 6. ORAL & NASAL AIRFLOW PATHWAYS + ALL 17 CLICKABLE HIGHLIGHT NODES
  // =========================================================================
  const oralCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.62, 0.08),
    new THREE.Vector3(-0.24, 1.24, 0.08),
    new THREE.Vector3(0.08, 1.5, 0.08),
    new THREE.Vector3(0.56, 1.48, 0.08),
    new THREE.Vector3(1.16, 1.36, 0.08),
  ]);

  const oralAirflowRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.115, 0.014, 10, 24),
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
      new THREE.TorusGeometry(0.095, 0.013, 10, 24),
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
  const ringHaloGeo = new THREE.TorusGeometry(0.092, 0.011, 10, 28);

  (Object.keys(HIGHLIGHT_COORDINATES) as MakhrajHighlightId[]).forEach((hid) => {
    const info = HIGHLIGHT_COORDINATES[hid];
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, 20, 20),
      new THREE.MeshStandardMaterial({
        color: info.color,
        emissive: info.color,
        emissiveIntensity: 0.72,
        roughness: 0.25,
        metalness: 0.2,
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
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.72,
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
    tongueGroup,
    upperLip,
    lowerLip,
    velumMesh,
    highlightMeshes,
    clickableMeshes,
    oralAirflowRings,
    nasalAirflowRings,
    oralCurve,
    nasalCurve,
    dispose,
  };
}
