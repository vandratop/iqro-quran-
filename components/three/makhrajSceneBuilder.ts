import * as THREE from 'three';
import type { TranslationKeys } from '../../contexts/LanguageContext';

export interface MakhrajHotspotInfo {
  id: string;
  titleKey: TranslationKeys;
  subtitleKey: TranslationKeys;
  lettersKey?: TranslationKeys;
  guideKey: TranslationKeys;
  title: string;
  arabicTitle: string;
  subtitle: string;
  letters: string;
  spokenSample: string;
  articulationGuide: string;
  exampleArabic: string;
  exampleLatin: string;
  position: THREE.Vector3;
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  accentColor: number;
}

export const MAKHRAJ_HOTSPOTS: MakhrajHotspotInfo[] = [
  {
    id: 'al_jauf',
    titleKey: 'makhraj3dSpotAlJaufTitle',
    subtitleKey: 'makhraj3dSpotAlJaufSub',
    lettersKey: 'makhraj3dSpotAlJaufLetters',
    guideKey: 'makhraj3dSpotAlJaufGuide',
    title: 'Al-Jauf (Oral & Throat Cavity)',
    arabicTitle: 'ٱلْجَوْف',
    subtitle: 'Source of Mad Letters (Elongation)',
    letters: 'ا  و  ي (Mad Ashli / Alif, Wawu, Ya)',
    spokenSample: 'آ  أُو  إِي',
    articulationGuide:
      'Sound flows freely through the throat cavity into the mouth cavity without direct obstruction by tongue or lips to produce elongated A, I, U sounds.',
    exampleArabic: 'نُوحِيهَا',
    exampleLatin: 'Nuu-hii-haa',
    position: new THREE.Vector3(-1.88, 1.56, 0.25),
    cameraPos: new THREE.Vector3(-0.3, 2.1, 4.3),
    cameraTarget: new THREE.Vector3(-1.95, 1.55, 0),
    accentColor: 0xf59e0b,
  },
  {
    id: 'al_halq',
    titleKey: 'makhraj3dSpotAlHalqTitle',
    subtitleKey: 'makhraj3dSpotAlHalqSub',
    guideKey: 'makhraj3dSpotAlHalqGuide',
    title: 'Al-Halq (Throat)',
    arabicTitle: 'ٱلْحَلْق',
    subtitle: 'Deep, Middle & Upper Throat',
    letters: 'ء  هـ  •  ع  ح  •  غ  خ',
    spokenSample: 'أَ هـَ عَ حَ غَ خَ',
    articulationGuide:
      'Divided into 3 levels: deep throat (Hamzah, Ha), middle throat (Ain, sharp Ha with clear resonance), and upper throat (Ghain, Kho).',
    exampleArabic: 'ٱلْحَمْدُ لِلَّٰهِ',
    exampleLatin: 'Al-hamdu lillah',
    position: new THREE.Vector3(-2.34, 1.15, 0.22),
    cameraPos: new THREE.Vector3(-0.7, 1.45, 4.1),
    cameraTarget: new THREE.Vector3(-2.15, 1.25, 0),
    accentColor: 0x10b981,
  },
  {
    id: 'al_lisan',
    titleKey: 'makhraj3dSpotAlLisanTitle',
    subtitleKey: 'makhraj3dSpotAlLisanSub',
    guideKey: 'makhraj3dSpotAlLisanGuide',
    title: 'Al-Lisan (Tongue)',
    arabicTitle: 'ٱللِّسَان',
    subtitle: '18 Letters from Tongue Root to Tip',
    letters: 'ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث',
    spokenSample: 'قَ كَ جَ شَ ضَ لَ نَ رَ طَ',
    articulationGuide:
      'Richest articulation region: tongue root against soft palate (Qaf, Kaf), mid-tongue (Jim, Syin, Ya), tongue side (Dhad), and tongue tip at gums or front teeth.',
    exampleArabic: 'قُلْ هُوَ اللَّهُ',
    exampleLatin: 'Qul huwallah',
    position: new THREE.Vector3(-1.62, 1.43, 0.34),
    cameraPos: new THREE.Vector3(-0.15, 1.9, 3.85),
    cameraTarget: new THREE.Vector3(-1.65, 1.45, 0),
    accentColor: 0xf97316,
  },
  {
    id: 'ash_shafatan',
    titleKey: 'makhraj3dSpotAshShafatanTitle',
    subtitleKey: 'makhraj3dSpotAshShafatanSub',
    guideKey: 'makhraj3dSpotAshShafatanGuide',
    title: 'Ash-Shafatan (Two Lips)',
    arabicTitle: 'ٱلشَّفَتَان',
    subtitle: 'Meeting of Upper & Lower Lips',
    letters: 'ف  ب  م  و',
    spokenSample: 'فَ بَ مَ وَ',
    articulationGuide:
      'Fa originates from upper front incisors touching the inner lower lip. Ba and Mim articulate by closing both lips, while Wawu rounds both lips forward.',
    exampleArabic: 'فَبِأَيِّ آلَاءِ',
    exampleLatin: 'Fa bi-ayyi aalaa-i',
    position: new THREE.Vector3(-1.05, 1.45, 0.28),
    cameraPos: new THREE.Vector3(0.4, 1.75, 3.65),
    cameraTarget: new THREE.Vector3(-1.25, 1.45, 0),
    accentColor: 0xec4899,
  },
  {
    id: 'al_khayshum',
    titleKey: 'makhraj3dSpotAlKhayshumTitle',
    subtitleKey: 'makhraj3dSpotAlKhayshumSub',
    lettersKey: 'makhraj3dSpotAlKhayshumLetters',
    guideKey: 'makhraj3dSpotAlKhayshumGuide',
    title: 'Al-Khayshum (Nasal Passage)',
    arabicTitle: 'ٱلْخَيْشُوم',
    subtitle: 'Source of Ghunnah Resonance (2 Counts)',
    letters: 'نّ  مّ  •  Idgham Bi Ghunnah, Iqlab, Ikhfa',
    spokenSample: 'إِنَّ  عَمَّ',
    articulationGuide:
      'Nasal resonance vibrates in the upper nasal passage for doubled Nun and Mim (Shaddah), Idgham Bi Ghunnah, Iqlab, and Ikhfa for a full 2 counts.',
    exampleArabic: 'إِنَّا أَعْطَيْنَاكَ',
    exampleLatin: 'Innaa a’thainaaka',
    position: new THREE.Vector3(-1.55, 2.02, 0.26),
    cameraPos: new THREE.Vector3(0.05, 2.35, 3.95),
    cameraTarget: new THREE.Vector3(-1.65, 1.9, 0),
    accentColor: 0x38bdf8,
  },
  {
    id: 'rehal_mushaf',
    titleKey: 'makhraj3dSpotRehalTitle',
    subtitleKey: 'makhraj3dSpotRehalSub',
    guideKey: 'makhraj3dSpotRehalGuide',
    title: 'Rehal & Al-Qur’an Mushaf',
    arabicTitle: 'ٱلْمُصْحَفُ ٱلشَّرِيف',
    subtitle: 'Tartil Etiquette & Wooden Rehal Stand',
    letters: 'بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    spokenSample: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    articulationGuide:
      'Placing the Mushaf upon a wooden Rehal preserves reverence and ergonomic posture so breath from Al-Jauf and Al-Halq flows smoothly during tartil recitation.',
    exampleArabic: 'وَرَتِّلِ ٱلْقُرْآنَ تَرْتِيلًا',
    exampleLatin: 'Wa rattilil-Qur’aana tartiilaa',
    position: new THREE.Vector3(2.0, 1.38, 0.35),
    cameraPos: new THREE.Vector3(2.35, 2.75, 4.15),
    cameraTarget: new THREE.Vector3(2.0, 1.05, 0),
    accentColor: 0xd4af37,
  },
];

export interface BuiltMakhrajScene {
  rootGroup: THREE.Group;
  airflowRings: THREE.Mesh[];
  hotspotMeshes: THREE.Mesh[];
  starMotes: THREE.InstancedMesh;
  starBaseData: Array<{
    baseX: number;
    baseY: number;
    baseZ: number;
    speed: number;
    phase: number;
    scale: number;
  }>;
  dispose: () => void;
}

function createWalnutTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#4a2e1b';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * size;
    const tone = i % 3 === 0 ? '#3a2213' : i % 2 === 0 ? '#5c3a23' : '#694329';
    ctx.strokeStyle = tone;
    ctx.globalAlpha = 0.28 + (i % 5) * 0.06;
    ctx.lineWidth = 1.5 + (i % 4);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= size; x += 32) {
      const wave = Math.sin(x * 0.015 + i * 0.35) * 4.5;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();

    bCtx.strokeStyle = i % 2 === 0 ? '#9c9c9c' : '#646464';
    bCtx.globalAlpha = 0.25;
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    for (let x = 0; x <= size; x += 32) {
      const wave = Math.sin(x * 0.015 + i * 0.35) * 4.5;
      bCtx.lineTo(x, y + wave);
    }
    bCtx.stroke();
  }

  ctx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createMushafPageTexture(pageSide: 'left' | 'right'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Warm parchment background
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  if (pageSide === 'right') {
    grad.addColorStop(0, '#e8dcc0');
    grad.addColorStop(0.12, '#f8f0dc');
    grad.addColorStop(1, '#f3e8ce');
  } else {
    grad.addColorStop(0, '#f3e8ce');
    grad.addColorStop(0.88, '#f8f0dc');
    grad.addColorStop(1, '#e8dcc0');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer illuminated emerald + gold frame
  ctx.strokeStyle = '#064e3b';
  ctx.lineWidth = 12;
  ctx.strokeRect(42, 46, canvas.width - 84, canvas.height - 92);

  ctx.strokeStyle = '#c89b3c';
  ctx.lineWidth = 6;
  ctx.strokeRect(58, 62, canvas.width - 116, canvas.height - 124);

  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 76, canvas.width - 144, canvas.height - 152);

  // Ornamental header cartouche
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(102, 102, canvas.width - 204, 86);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(108, 108, canvas.width - 216, 74);

  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px serif';
  ctx.fillText(
    pageSide === 'right' ? 'سُورَةُ الْفَاتِحَةِ' : 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    canvas.width / 2,
    146
  );

  // Calligraphic verse lines + golden rosette verse end markers
  const lineStartY = 250;
  const lineSpacing = 74;
  const versesRight = [
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    'الرَّحْمَٰنِ الرَّحِيمِ',
    'مَالِكِ يَوْمِ الدِّينِ',
    'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
    'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
    'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ',
    'غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
  ];
  const versesLeft = [
    'الم ۝ ذَٰلِكَ الْكِتَابُ لَا رَيْبَ فِيهِ',
    'هُدًى لِلْمُتَّقِينَ ۝ الَّذِينَ يُؤْمِنُونَ بِالْغَيْبِ',
    'وَيُقِيمُونَ الصَّلَاةَ وَمِمَّا رَزَقْنَاهُمْ يُنْفِقُونَ',
    'وَالَّذِينَ يُؤْمِنُونَ بِمَا أُنْزِلَ إِلَيْكَ',
    'وَمَا أُنْزِلَ مِنْ قَبْلِكَ وَبِالْآخِرَةِ هُمْ يُوقِنُونَ',
    'أُولَٰئِكَ عَلَىٰ هُدًى مِنْ رَبِّهِمْ',
    'وَأُولَٰئِكَ هُمُ الْمُفْلِحُونَ',
    'صَدَقَ اللَّهُ الْعَظِيمُ',
  ];

  const lines = pageSide === 'right' ? versesRight : versesLeft;

  lines.forEach((line, idx) => {
    const y = lineStartY + idx * lineSpacing;
    ctx.strokeStyle = 'rgba(200, 155, 60, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(110, y + 28);
    ctx.lineTo(canvas.width - 110, y + 28);
    ctx.stroke();

    ctx.fillStyle = '#1b2b28';
    ctx.font = 'bold 28px serif';
    ctx.textAlign = 'center';
    ctx.fillText(line, canvas.width / 2, y);

    // Small golden ayah medallion
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(118, y, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(3, 10, 14, 0.72)');
  grad.addColorStop(0.55, 'rgba(3, 10, 14, 0.28)');
  grad.addColorStop(1, 'rgba(3, 10, 14, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

function buildDaisFloor(): THREE.Group {
  const group = new THREE.Group();
  const baseGeo = new THREE.CylinderGeometry(5.3, 5.65, 0.24, 64);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x0f2027,
    roughness: 0.72,
    metalness: 0.18,
  });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = -0.12;
  base.receiveShadow = true;
  group.add(base);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.28,
    metalness: 0.85,
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(5.15, 0.03, 12, 96), brassMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.01;
  group.add(outerRing);

  // Dual inlaid octagram / podium rings
  [-2.05, 2.05].forEach((cx) => {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.52, 1.62, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: 0x132b34, roughness: 0.55, metalness: 0.25 })
    );
    pad.position.set(cx, 0.07, 0);
    pad.receiveShadow = true;
    pad.castShadow = true;
    group.add(pad);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.024, 12, 64), brassMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.set(cx, 0.145, 0);
    group.add(trim);
  });

  return group;
}

function buildMakhrajAcousticModel(
  airflowRings: THREE.Mesh[],
  hotspotMeshes: THREE.Mesh[]
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(-2.05, 0.14, 0);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.26,
    metalness: 0.88,
  });

  // Support stand column
  const standStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.2, 0.52, 24),
    brassMat
  );
  standStem.position.set(-0.22, 0.26, 0);
  standStem.castShadow = true;
  group.add(standStem);

  // Cranial / neck sagittal silhouette plate (translucent teal glass)
  const headShape = new THREE.Shape();
  headShape.moveTo(-0.72, 0.42);
  headShape.lineTo(-0.72, 1.35);
  headShape.quadraticCurveTo(-0.98, 2.25, -0.3, 2.66);
  headShape.quadraticCurveTo(0.45, 2.86, 0.94, 2.34);
  headShape.lineTo(1.06, 1.94); // nasal bridge
  headShape.lineTo(1.22, 1.78); // nose tip
  headShape.lineTo(1.02, 1.66);
  headShape.lineTo(1.08, 1.48); // upper lip profile
  headShape.lineTo(0.95, 1.38); // mouth opening
  headShape.lineTo(1.06, 1.24); // lower lip profile
  headShape.quadraticCurveTo(0.94, 0.92, 0.35, 0.88); // chin/jaw
  headShape.lineTo(0.18, 0.42);
  headShape.closePath();

  const headGeo = new THREE.ExtrudeGeometry(headShape, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 4,
  });
  headGeo.translate(0, 0, -0.22);

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x1f6f78,
    roughness: 0.18,
    metalness: 0.05,
    transparent: true,
    opacity: 0.34,
    transmission: 0.35,
    clearcoat: 0.8,
  });
  const headShell = new THREE.Mesh(headGeo, shellMat);
  headShell.castShadow = true;
  group.add(headShell);

  // Al-Halq (Pharynx / Throat) curved tube
  const throatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.48, 0),
    new THREE.Vector3(-0.32, 0.96, 0),
    new THREE.Vector3(-0.24, 1.36, 0),
    new THREE.Vector3(-0.08, 1.58, 0),
  ]);
  const throatTube = new THREE.Mesh(
    new THREE.TubeGeometry(throatCurve, 32, 0.16, 20, false),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.35,
      metalness: 0.12,
      emissive: 0x064e3b,
      emissiveIntensity: 0.35,
    })
  );
  group.add(throatTube);

  // Al-Jauf (Oral-pharyngeal resonance airway core + animated wave rings)
  const jaufCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.28, 0.82, 0),
    new THREE.Vector3(-0.18, 1.36, 0),
    new THREE.Vector3(0.32, 1.48, 0),
    new THREE.Vector3(0.95, 1.36, 0),
  ]);
  const jaufCore = new THREE.Mesh(
    new THREE.TubeGeometry(jaufCurve, 36, 0.085, 16, false),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.72,
      roughness: 0.25,
    })
  );
  group.add(jaufCore);

  // Animated acoustic pulse rings along airway
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.018, 10, 28),
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.85,
      })
    );
    ring.userData = { curve: jaufCurve, phaseOffset: i / 4 };
    airflowRings.push(ring);
    group.add(ring);
  }

  // Hard Palate roof arch (ivory)
  const palateShape = new THREE.Shape();
  palateShape.moveTo(-0.08, 1.66);
  palateShape.quadraticCurveTo(0.38, 1.84, 0.86, 1.56);
  palateShape.lineTo(0.84, 1.48);
  palateShape.quadraticCurveTo(0.36, 1.72, -0.05, 1.56);
  palateShape.closePath();

  const palateGeo = new THREE.ExtrudeGeometry(palateShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  palateGeo.translate(0, 0, -0.13);
  const palate = new THREE.Mesh(
    palateGeo,
    new THREE.MeshStandardMaterial({ color: 0xefe7d6, roughness: 0.48, metalness: 0.04 })
  );
  group.add(palate);

  // Al-Lisan (Sculpted Tongue)
  const tongueShape = new THREE.Shape();
  tongueShape.moveTo(-0.1, 1.05);
  tongueShape.quadraticCurveTo(0.18, 1.48, 0.58, 1.4);
  tongueShape.quadraticCurveTo(0.85, 1.35, 0.88, 1.24);
  tongueShape.quadraticCurveTo(0.54, 1.12, -0.04, 0.98);
  tongueShape.closePath();

  const tongueGeo = new THREE.ExtrudeGeometry(tongueShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  tongueGeo.translate(0, 0, -0.13);
  const tongue = new THREE.Mesh(
    tongueGeo,
    new THREE.MeshStandardMaterial({
      color: 0xd96b5b,
      roughness: 0.42,
      metalness: 0.06,
    })
  );
  tongue.castShadow = true;
  group.add(tongue);

  // Al-Khayshum (Nasal cavity / Ghunnah resonance chamber)
  const nasalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, 1.66, 0),
    new THREE.Vector3(0.26, 1.94, 0),
    new THREE.Vector3(0.68, 1.92, 0),
    new THREE.Vector3(1.06, 1.72, 0),
  ]);
  const nasalChamber = new THREE.Mesh(
    new THREE.TubeGeometry(nasalCurve, 28, 0.115, 16, false),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.78,
      roughness: 0.28,
    })
  );
  group.add(nasalChamber);

  // Ash-Shafatan (Upper & Lower Lips)
  const lipMat = new THREE.MeshStandardMaterial({
    color: 0xe11d74,
    roughness: 0.36,
    metalness: 0.08,
  });
  const upperLip = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), lipMat);
  upperLip.scale.set(1.15, 0.78, 1.65);
  upperLip.position.set(1.01, 1.46, 0);
  group.add(upperLip);

  const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), lipMat);
  lowerLip.scale.set(1.1, 0.75, 1.65);
  lowerLip.position.set(1.0, 1.24, 0);
  group.add(lowerLip);

  // Add Layer-1 interactive hotspot orbs for the 5 vocal regions
  MAKHRAJ_HOTSPOTS.slice(0, 5).forEach((spot) => {
    const localPos = spot.position.clone().sub(group.position);
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 24, 24),
      new THREE.MeshStandardMaterial({
        color: spot.accentColor,
        emissive: spot.accentColor,
        emissiveIntensity: 0.8,
        roughness: 0.2,
        metalness: 0.25,
      })
    );
    orb.position.copy(localPos);
    orb.userData = { hotspotId: spot.id, baseScale: 1 };

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.015, 10, 32),
      brassMat
    );
    orb.add(halo);

    hotspotMeshes.push(orb);
    group.add(orb);
  });

  return group;
}

function buildRehalMushafModel(hotspotMeshes: THREE.Mesh[]): THREE.Group {
  const group = new THREE.Group();
  group.position.set(2.05, 0.14, 0);
  group.rotation.y = -0.26;

  const { map: walnutMap, bumpMap: walnutBump } = createWalnutTextures();
  const woodMat = new THREE.MeshStandardMaterial({
    map: walnutMap,
    bumpMap: walnutBump,
    bumpScale: 0.015,
    roughness: 0.56,
    metalness: 0.06,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.25,
    metalness: 0.88,
  });

  // Carved X-frame Rehal planks (2 interlocking boards)
  const plankGeo = new THREE.BoxGeometry(1.52, 0.075, 1.18);

  const plankLeft = new THREE.Mesh(plankGeo, woodMat);
  plankLeft.position.set(0, 0.45, 0);
  plankLeft.rotation.z = 0.58;
  plankLeft.castShadow = true;
  plankLeft.receiveShadow = true;
  group.add(plankLeft);

  const plankRight = new THREE.Mesh(plankGeo, woodMat);
  plankRight.position.set(0, 0.45, 0);
  plankRight.rotation.z = -0.58;
  plankRight.castShadow = true;
  plankRight.receiveShadow = true;
  group.add(plankRight);

  // Brass central hinge axle + finials
  const hingeRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 1.32, 18),
    brassMat
  );
  hingeRod.rotation.x = Math.PI / 2;
  hingeRod.position.set(0, 0.45, 0);
  group.add(hingeRod);

  [-0.68, 0.68].forEach((zOff) => {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), brassMat);
    finial.position.set(0, 0.45, zOff);
    group.add(finial);
  });

  // Open Illuminated Mushaf resting on the upper V-cradle
  const mushafAssembly = new THREE.Group();
  mushafAssembly.position.set(0, 0.72, 0);
  group.add(mushafAssembly);

  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x064e3b,
    roughness: 0.48,
    metalness: 0.14,
  });

  // Right cover + page stack (angled upward right)
  const rightWing = new THREE.Group();
  rightWing.rotation.z = 0.44;
  mushafAssembly.add(rightWing);

  const rightCover = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.03, 1.16), leatherMat);
  rightCover.position.set(0.47, 0.015, 0);
  rightCover.castShadow = true;
  rightWing.add(rightCover);

  const rightPagesBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.085, 1.08),
    new THREE.MeshStandardMaterial({ color: 0xe7d9ba, roughness: 0.78 })
  );
  rightPagesBlock.position.set(0.45, 0.072, 0);
  rightWing.add(rightPagesBlock);

  const rightFaceTex = createMushafPageTexture('right');
  const rightFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 1.06),
    new THREE.MeshStandardMaterial({
      map: rightFaceTex,
      roughness: 0.72,
      metalness: 0.02,
    })
  );
  rightFace.rotation.x = -Math.PI / 2;
  rightFace.position.set(0.45, 0.117, 0);
  rightWing.add(rightFace);

  // Left cover + page stack (angled upward left)
  const leftWing = new THREE.Group();
  leftWing.rotation.z = -0.44;
  mushafAssembly.add(leftWing);

  const leftCover = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.03, 1.16), leatherMat);
  leftCover.position.set(-0.47, 0.015, 0);
  leftCover.castShadow = true;
  leftWing.add(leftCover);

  const leftPagesBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.085, 1.08),
    new THREE.MeshStandardMaterial({ color: 0xe7d9ba, roughness: 0.78 })
  );
  leftPagesBlock.position.set(-0.45, 0.072, 0);
  leftWing.add(leftPagesBlock);

  const leftFaceTex = createMushafPageTexture('left');
  const leftFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 1.06),
    new THREE.MeshStandardMaterial({
      map: leftFaceTex,
      roughness: 0.72,
      metalness: 0.02,
    })
  );
  leftFace.rotation.x = -Math.PI / 2;
  leftFace.position.set(-0.45, 0.117, 0);
  leftWing.add(leftFace);

  // Center spine cylinder + gold bookmark ribbon
  const spine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.16, 16),
    brassMat
  );
  spine.rotation.x = Math.PI / 2;
  spine.position.set(0, 0.03, 0);
  mushafAssembly.add(spine);

  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.012, 0.75),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 })
  );
  ribbon.position.set(0, 0.06, 0.42);
  ribbon.rotation.x = 0.25;
  mushafAssembly.add(ribbon);

  // Layer-1 Hotspot orb for Rehal & Mushaf
  const mushafSpot = MAKHRAJ_HOTSPOTS[5];
  const localPos = mushafSpot.position.clone().sub(group.position);
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 24, 24),
    new THREE.MeshStandardMaterial({
      color: mushafSpot.accentColor,
      emissive: mushafSpot.accentColor,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.3,
    })
  );
  orb.position.copy(localPos);
  orb.userData = { hotspotId: mushafSpot.id, baseScale: 1 };
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.015, 10, 32), brassMat);
  orb.add(halo);
  hotspotMeshes.push(orb);
  group.add(orb);

  return group;
}

export function buildMakhrajAndRehalScene(): BuiltMakhrajScene {
  const rootGroup = new THREE.Group();
  const airflowRings: THREE.Mesh[] = [];
  const hotspotMeshes: THREE.Mesh[] = [];

  rootGroup.add(buildDaisFloor());

  // Soft contact shadow discs underneath both assemblies
  const contactTex = createContactShadowTexture();
  [-2.05, 2.05].forEach((x) => {
    const disc = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 3.0),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
      })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(x, 0.145, 0);
    rootGroup.add(disc);
  });

  rootGroup.add(buildMakhrajAcousticModel(airflowRings, hotspotMeshes));
  rootGroup.add(buildRehalMushafModel(hotspotMeshes));

  // Instanced geometric starlight motes
  const moteCount = 56;
  const moteGeo = new THREE.OctahedronGeometry(0.045, 0);
  const moteMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.75,
    roughness: 0.3,
    metalness: 0.4,
  });
  const starMotes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  const starBaseData: BuiltMakhrajScene['starBaseData'] = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < moteCount; i++) {
    const angle = (i / moteCount) * Math.PI * 2 * 3;
    const radius = 2.4 + (i % 7) * 0.48;
    const baseX = Math.cos(angle) * radius;
    const baseY = 0.5 + (i % 9) * 0.34;
    const baseZ = Math.sin(angle) * radius * 0.75 - 0.8;
    const scale = 0.55 + (i % 5) * 0.22;
    starBaseData.push({
      baseX,
      baseY,
      baseZ,
      speed: 0.35 + (i % 6) * 0.12,
      phase: i * 0.6,
      scale,
    });
    dummy.position.set(baseX, baseY, baseZ);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    starMotes.setMatrixAt(i, dummy.matrix);
  }
  starMotes.instanceMatrix.needsUpdate = true;
  starMotes.computeBoundingSphere();
  rootGroup.add(starMotes);

  const dispose = () => {
    const disposedTextures = new Set<THREE.Texture>();
    const disposedMaterials = new Set<THREE.Material>();
    const disposedGeos = new Set<THREE.BufferGeometry>();

    rootGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
          disposedGeos.add(mesh.geometry);
          mesh.geometry.dispose();
        }
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          if (!mat || disposedMaterials.has(mat)) return;
          disposedMaterials.add(mat);
          const m = mat as THREE.MeshStandardMaterial;
          [m.map, m.bumpMap, m.roughnessMap, m.alphaMap].forEach((tex) => {
            if (tex && !disposedTextures.has(tex)) {
              disposedTextures.add(tex);
              tex.dispose();
            }
          });
          mat.dispose();
        });
      }
    });
  };

  return {
    rootGroup,
    airflowRings,
    hotspotMeshes,
    starMotes,
    starBaseData,
    dispose,
  };
}
