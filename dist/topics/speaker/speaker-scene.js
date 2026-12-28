import {createRenderer} from '../../scene-renderer.js';
import {attachViewportGestures} from '../../scene-gestures.js';
import * as THREE from "/vendor/three.module.js";

/* -------------------------------------------------------------------------- */
/*  Data & Stages                                                             */
/* -------------------------------------------------------------------------- */


const STAGES = [
  {
    id: 0,
    badge: "مرحله ۱",
    shortLabel: "نمای کلی",
    title: "نمای کلی و مسیر سیگنال تا صدا",
    body: "در یک اسپیکر دینامیکی، جریان الکتریکیِ متناوب از ترمینال‌های پشتی وارد سیم‌پیچ صوتی می‌شود. این جریان با میدان مغناطیسی ثابتِ آهنربا برهم‌کنش می‌کند، مخروط دیافراگم را می‌لرزاند و ذرات هوا را به صورت موج فشار (صدا) به جلو می‌راند.",
    callout: "",
    showLayers: false,
    showMotorControl: false,
    cam: { theta: 0.68, phi: 1.24, radius: 7.1, target: [0.0, 0.0, 0.55] },
    explode: 0.0,
    cutaway: 0.0,
    orbitSpeed: 0.12,
    lightPreset: { key: 2.35, rim: 1.2, fill: 0.85 },
  },
  {
    id: 1,
    badge: "مرحله ۲",
    shortLabel: "موتور مغناطیسی",
    title: "زوم روی موتور الکترومغناطیسی (شکاف هوایی)",
    body: "وقتی جریان از سیم‌پیچ مسیِ داخل شکاف هوایی می‌گذرد، نیروی لورنتس (F = B · I · L) به آن وارد می‌شود. با تغییر جهت جریان، جهت نیرو هم عوض می‌شود و سیم‌پیچ دقیقاً متناسب با شکل موج صدا به جلو و عقب حرکت می‌کند.",
    callout: "اسلایدر زیر را جابه‌جا کنید تا جهت جریان، نیروی لورنتس و جابه‌جایی سیم‌پیچ را به‌صورت لحظه‌ای ببینید.",
    showLayers: false,
    showMotorControl: true,
    cam: { theta: 1.14, phi: 1.30, radius: 4.75, target: [0.0, 0.0, -0.78] },
    explode: 0.08,
    cutaway: 0.78,
    orbitSpeed: 0.0,
    lightPreset: { key: 2.6, rim: 1.5, fill: 0.95 },
  },
  {
    id: 2,
    badge: "مرحله ۳",
    shortLabel: "نمای برش ۶ لایه",
    title: "نمای برش و جداسازی ۶ لایهٔ اصلی",
    body: "اسپیکر از شش بخش اصلی تشکیل شده که در یک محور دقیق سوار می‌شوند تا انرژی الکتریکی را با کمترین تلفات به موج صوتی تبدیل کنند. در این نما مسیر جریان الکتریکی، خطوط میدان مغناطیسی و امواج فشار هوای خروجی هم‌زمان دیده می‌شوند.",
    callout: "توجه علمی: برای دیدن واضح اجزا و مسیر نیرو، ضخامت لایه‌ها و فاصلهٔ بین آن‌ها بزرگ‌نمایی شده است.",
    showLayers: true,
    showMotorControl: false,
    cam: { theta: 0.96, phi: 1.22, radius: 9.6, target: [0.0, 0.0, 0.42] },
    explode: 1.0,
    cutaway: 0.0,
    orbitSpeed: 0.04,
    lightPreset: { key: 2.45, rim: 1.35, fill: 1.0 },
  },
  {
    id: 3,
    badge: "مرحله ۴",
    shortLabel: "آزمایشگاه صدا",
    title: "آزمایشگاه تعاملی امواج و خروجی صدا",
    body: "اکنون می‌توانید فرکانس، دامنه (بلندی)، شکل موج و میزان جداسازی لایه‌ها را به‌صورت مستقل تغییر دهید. با افزایش فرکانس، حرکت مخروط سریع‌تر و طول موج در هوا کوتاه‌تر می‌شود؛ با افزایش دامنه، جابه‌جایی مخروط و شدت تراکم هوا بیشتر می‌شود.",
    callout: "در صورت تمایل، دکمهٔ «صدا: خاموش» در بالای کارت آزمایشگاه را بزنید تا صدای واقعیِ موج انتخاب‌شده (با حجم ملایم) پخش شود.",
    showLayers: false,
    showMotorControl: false,
    cam: { theta: 0.72, phi: 1.22, radius: 7.4, target: [0.0, 0.0, 0.65] },
    explode: 0.15,
    cutaway: 0.0,
    orbitSpeed: 0.0,
    lightPreset: { key: 2.5, rim: 1.35, fill: 0.95 },
  },
];


const WAVE_NAMES = {
  sine: "سینوسی",
  square: "مربعی",
  triangle: "مثلثی",
};

const SPEED_OF_SOUND = 343; // m/s at ~20°C

/* -------------------------------------------------------------------------- */
/*  DOM References                                                            */
/* -------------------------------------------------------------------------- */

export function createScene({canvas,viewport:viewportWrap,pins:overlayLabels,scope:scopeCanvas,setValue,reducedMotion}){
  const scopeCtx = scopeCanvas.getContext("2d");

  const labState = {
    freq: 90,
    amp: 75,
    wave: "sine",
    explode: 0.0,
    userExplodeOverride: false,
    manualMotorCurrent: 0.45, // -1..1 used in Stage 2
    activePreset: "bass",
  };

  const animState = {
    stageIndex: 0,
    phase: 0,
    coneOffset: 0,
    explodeCurrent: 0,
    explodeTarget: 0,
    cutawayCurrent: 0,
    cutawayTarget: 0,
    keyLightCurrent: 2.35,
    rimLightCurrent: 1.2,
    fillLightCurrent: 0.85,
    autoOrbitAngle: 0,
    isUserDragging: false,
    lastInteractTime: -10,
  };

  // Camera spherical coordinates with damping + anti-clipping bounds
  const camRig = {
    theta: 0.68,
    phi: 1.24,
    radius: 7.1,
    target: new THREE.Vector3(0, 0, 0.55),
    desiredTheta: 0.68,
    desiredPhi: 1.24,
    desiredRadius: 7.1,
    desiredTarget: new THREE.Vector3(0, 0, 0.55),
    minRadius: 3.1,
    maxRadius: 15.5,
    minPhi: 0.35,
    maxPhi: 2.25,
  };

  /* -------------------------------------------------------------------------- */
  /*  Utility Helpers                                                           */
  /* -------------------------------------------------------------------------- */

  function toFaDigits(str) {
    const map = "۰۱۲۳۴۵۶۷۸۹";
    return String(str).replace(/\d/g, (d) => map[d]);
  }


  function sampleWave(type, phase) {
    const s = Math.sin(phase);
    if (type === "square") {
      return Math.tanh(s * 7.0); // smoothly band-limited square for natural visual motion
    }
    if (type === "triangle") {
      return (2 / Math.PI) * Math.asin(s);
    }
    return s;
  }

  function getAspectScale() {
    const w = viewportWrap.clientWidth || 800;
    const h = viewportWrap.clientHeight || 420;
    const aspect = w / Math.max(1, h);
    if (aspect >= 1.25) return 1.0;
    if (aspect >= 0.9) return 1.2;
    return Math.min(1.95, 1.28 / Math.max(0.55, aspect));
  }

  /* -------------------------------------------------------------------------- */
  /*  Populate static layer list                                                */
  /* -------------------------------------------------------------------------- */


  /* -------------------------------------------------------------------------- */
  /*  Optional Web Audio Synthesizer (off by default)                           */
  /* -------------------------------------------------------------------------- */

  let audioCtx = null;
  let audioOsc = null;
  let audioGain = null;
  let audioEnabled = false;

  function updateAudioParams() {
    if (!audioEnabled || !audioCtx || !audioOsc || !audioGain) return;
    const now = audioCtx.currentTime;
    audioOsc.type = labState.wave;
    audioOsc.frequency.setTargetAtTime(labState.freq, now, 0.04);
    const gainVal = (labState.amp / 100) * 0.1; // gentle safe listening level
    audioGain.gain.setTargetAtTime(gainVal, now, 0.05);
  }

  function toggleAudio() {
    if (!audioEnabled) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) {
          audioCtx = new AC();
          audioOsc = audioCtx.createOscillator();
          audioGain = audioCtx.createGain();
          audioGain.gain.value = 0;
          audioOsc.connect(audioGain);
          audioGain.connect(audioCtx.destination);
          audioOsc.start();
        }
        if (audioCtx.state === "suspended") audioCtx.resume();
        audioEnabled = true;
        updateAudioParams();
      } catch {
        audioEnabled = false;
      }
    } else {
      audioEnabled = false;
      if (audioCtx && audioGain) {
        audioGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.04);
      }
    }
  }



  /* -------------------------------------------------------------------------- */
  /*  Three.js Scene Setup                                                      */
  /* -------------------------------------------------------------------------- */

  let renderer;
  try {
    renderer = createRenderer(THREE,{
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    throw new Error("WebGL unavailable");
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);

  // Lights
  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
  keyLight.position.set(5.5, 6.5, 6.0);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
  rimLight.position.set(-6.0, 2.5, -5.0);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0xa78bfa, 0.9, 18);
  fillLight.position.set(-2.5, -2.5, 4.0);
  scene.add(fillLight);

  // Subtle studio pedestal grid beneath the speaker
  const gridHelper = new THREE.GridHelper(18, 24, 0x1e3a5f, 0x0f1d33);
  gridHelper.position.y = -2.35;
  scene.add(gridHelper);

  // Root group for the entire loudspeaker
  const speakerRoot = new THREE.Group();
  scene.add(speakerRoot);

  // 6 Layer groups separated along Z axis in exploded mode
  const layerGroups = Array.from({ length: 6 }, () => new THREE.Group());
  layerGroups.forEach((g) => speakerRoot.add(g));

  // Base Z offsets when assembled vs exploded (exaggerated for educational clarity)
  const LAYER_EXPLODE_Z = [-1.95, -0.95, -0.05, 0.9, 2.05, 3.05];

  // Shared procedural materials
  const matFerrite = new THREE.MeshStandardMaterial({
    color: 0x2a2f3a,
    metalness: 0.45,
    roughness: 0.62,
  });
  const matSteel = new THREE.MeshStandardMaterial({
    color: 0x8b98ab,
    metalness: 0.86,
    roughness: 0.28,
  });
  const matBasket = new THREE.MeshStandardMaterial({
    color: 0x1e2533,
    metalness: 0.72,
    roughness: 0.36,
    side: THREE.DoubleSide,
  });
  const matCopper = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    emissive: 0x78350f,
    emissiveIntensity: 0.4,
    metalness: 0.88,
    roughness: 0.26,
  });
  const matBobbin = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.25,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const matSpider = new THREE.MeshStandardMaterial({
    color: 0xcab01c,
    metalness: 0.1,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const matCone = new THREE.MeshStandardMaterial({
    color: 0x182235,
    metalness: 0.28,
    roughness: 0.58,
    side: THREE.DoubleSide,
  });
  const matSurround = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.18,
    roughness: 0.32,
    side: THREE.DoubleSide,
  });
  const matDustCap = new THREE.MeshStandardMaterial({
    color: 0x0c1322,
    metalness: 0.35,
    roughness: 0.26,
    side: THREE.DoubleSide,
  });
  const matAccentBlue = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    metalness: 0.35,
    roughness: 0.25,
  });
  const matAccentViolet = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0x7c3aed,
    emissiveIntensity: 0.65,
    metalness: 0.2,
    roughness: 0.3,
  });
  const matAccentGreen = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x15803d,
    emissiveIntensity: 0.5,
    transparent: true,
    opacity: 0.85,
  });

  // Store cutaway-sensitive meshes so Stage 2 opens a clear window into the magnet gap
  const cutawayMaterials = [matBasket, matCone, matSurround, matDustCap];
  cutawayMaterials.forEach((m) => {
    m.transparent = true;
    m.opacity = 1.0;
  });

  // Helper: rotate a Y-axis lathe geometry so its symmetry axis aligns with +Z
  function latheOnZ(points, segments = 48) {
    const geo = new THREE.LatheGeometry(points, segments);
    geo.rotateX(Math.PI / 2);
    return geo;
  }

  /* --- LAYER 0: Permanent Magnet & Pole Plates --- */
  {
    const g = layerGroups[0];

    // Back steel plate
    const backPlateGeo = new THREE.CylinderGeometry(1.16, 1.16, 0.16, 48);
    backPlateGeo.rotateX(Math.PI / 2);
    const backPlate = new THREE.Mesh(backPlateGeo, matSteel);
    backPlate.position.z = -1.42;
    g.add(backPlate);

    // Central pole piece extending forward into the coil core
    const poleGeo = new THREE.CylinderGeometry(0.42, 0.44, 0.82, 40);
    poleGeo.rotateX(Math.PI / 2);
    const pole = new THREE.Mesh(poleGeo, matSteel);
    pole.position.z = -0.96;
    g.add(pole);

    // Center vent hole ring (visual detail)
    const ventGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.86, 24);
    ventGeo.rotateX(Math.PI / 2);
    const ventMat = new THREE.MeshBasicMaterial({ color: 0x050810 });
    const vent = new THREE.Mesh(ventGeo, ventMat);
    vent.position.z = -0.99;
    g.add(vent);

    // Ferrite ring magnet (annulus via lathe)
    const magnetPts = [
      new THREE.Vector2(0.68, -1.34),
      new THREE.Vector2(1.12, -1.34),
      new THREE.Vector2(1.12, -0.78),
      new THREE.Vector2(0.68, -0.78),
      new THREE.Vector2(0.68, -1.34),
    ];
    const magnet = new THREE.Mesh(latheOnZ(magnetPts, 48), matFerrite);
    g.add(magnet);

    // Top front steel plate (creates narrow radial air gap around pole piece)
    const topPlatePts = [
      new THREE.Vector2(0.56, -0.78),
      new THREE.Vector2(1.16, -0.78),
      new THREE.Vector2(1.16, -0.62),
      new THREE.Vector2(0.56, -0.62),
      new THREE.Vector2(0.56, -0.78),
    ];
    const topPlate = new THREE.Mesh(latheOnZ(topPlatePts, 48), matSteel);
    g.add(topPlate);

    // Magnetic flux arcs bridging pole piece -> top plate across the gap
    const fluxGroup = new THREE.Group();
    const arcCount = 10;
    for (let i = 0; i < arcCount; i++) {
      const angle = (i / arcCount) * Math.PI * 2;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(Math.cos(angle) * 0.43, Math.sin(angle) * 0.43, -0.7),
        new THREE.Vector3(Math.cos(angle) * 0.5, Math.sin(angle) * 0.5, -0.53),
        new THREE.Vector3(Math.cos(angle) * 0.59, Math.sin(angle) * 0.59, -0.69)
      );
      const tubeGeo = new THREE.TubeGeometry(curve, 12, 0.014, 8, false);
      const arc = new THREE.Mesh(tubeGeo, matAccentViolet);
      fluxGroup.add(arc);
    }
    g.add(fluxGroup);

    // Terminals + input leads mounted on the back magnet side
    const termGeo = new THREE.BoxGeometry(0.14, 0.14, 0.24);
    const termPos = new THREE.Mesh(termGeo, new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0x9f1239, emissiveIntensity: 0.45 }));
    termPos.position.set(0.75, -0.82, -1.52);
    const termNeg = new THREE.Mesh(termGeo, matAccentBlue);
    termNeg.position.set(-0.75, -0.82, -1.52);
    g.add(termPos, termNeg);
  }

  /* --- LAYER 1: Voice Coil (with InstancedMesh copper windings!) --- */
  const voiceCoilGroup = new THREE.Group();
  layerGroups[1].add(voiceCoilGroup);

  const coilWindingsCount = 16;
  const windingGeo = new THREE.TorusGeometry(0.495, 0.022, 10, 48);
  const coilInstanced = new THREE.InstancedMesh(windingGeo, matCopper, coilWindingsCount);
  {
    const dummy = new THREE.Object3D();
    for (let i = 0; i < coilWindingsCount; i++) {
      dummy.position.set(0, 0, -0.92 + i * 0.044);
      dummy.updateMatrix();
      coilInstanced.setMatrixAt(i, dummy.matrix);
    }
    coilInstanced.instanceMatrix.needsUpdate = true;
    voiceCoilGroup.add(coilInstanced);

    // Lightweight bobbin former tube
    const bobbinGeo = new THREE.CylinderGeometry(0.478, 0.478, 0.88, 40, 1, true);
    bobbinGeo.rotateX(Math.PI / 2);
    const bobbin = new THREE.Mesh(bobbinGeo, matBobbin);
    bobbin.position.z = -0.58;
    voiceCoilGroup.add(bobbin);

    // Electrical tinsel lead curves from rear to coil
    const leadMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.6,
    });
    const leadCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.75, -0.82, -1.42),
      new THREE.Vector3(0.95, -0.68, -0.95),
      new THREE.Vector3(0.68, -0.35, -0.45),
      new THREE.Vector3(0.49, -0.1, -0.25),
    ]);
    const leadCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, -0.82, -1.42),
      new THREE.Vector3(-0.95, -0.68, -0.95),
      new THREE.Vector3(-0.68, -0.35, -0.45),
      new THREE.Vector3(-0.49, -0.1, -0.25),
    ]);
    voiceCoilGroup.add(new THREE.Mesh(new THREE.TubeGeometry(leadCurveR, 28, 0.018, 8, false), leadMat));
    voiceCoilGroup.add(new THREE.Mesh(new THREE.TubeGeometry(leadCurveL, 28, 0.018, 8, false), leadMat));
  }

  // Animated glowing electrical signal pulses along the leads
  const pulseCurves = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.75, -0.82, -1.42),
      new THREE.Vector3(0.95, -0.68, -0.95),
      new THREE.Vector3(0.68, -0.35, -0.45),
      new THREE.Vector3(0.49, -0.1, -0.25),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, -0.82, -1.42),
      new THREE.Vector3(-0.95, -0.68, -0.95),
      new THREE.Vector3(-0.68, -0.35, -0.45),
      new THREE.Vector3(-0.49, -0.1, -0.25),
    ]),
  ];
  const pulseCount = 10;
  const pulseGeo = new THREE.SphereGeometry(0.045, 12, 12);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const pulseInstanced = new THREE.InstancedMesh(pulseGeo, pulseMat, pulseCount);
  layerGroups[1].add(pulseInstanced);

  /* --- LAYER 2: Corrugated Spider Suspension --- */
  const spiderGroup = new THREE.Group();
  layerGroups[2].add(spiderGroup);
  {
    const pts = [];
    const innerR = 0.48;
    const outerR = 1.18;
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = innerR + (outerR - innerR) * t;
      const wave = Math.sin(t * Math.PI * 10) * 0.045 * (1 - Math.abs(t - 0.5) * 0.4);
      pts.push(new THREE.Vector2(r, -0.22 + wave));
    }
    const spiderMesh = new THREE.Mesh(latheOnZ(pts, 56), matSpider);
    spiderGroup.add(spiderMesh);

    // Inner collar ring
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.025, 10, 48), matSpider);
    collar.position.z = -0.22;
    spiderGroup.add(collar);
  }

  /* --- LAYER 3: Basket / Frame (with InstancedMesh mounting screws!) --- */
  {
    const g = layerGroups[3];

    // Outer mounting flange ring
    const flangePts = [
      new THREE.Vector2(1.56, 0.62),
      new THREE.Vector2(1.94, 0.62),
      new THREE.Vector2(1.94, 0.72),
      new THREE.Vector2(1.56, 0.72),
      new THREE.Vector2(1.56, 0.62),
    ];
    g.add(new THREE.Mesh(latheOnZ(flangePts, 56), matBasket));

    // Rear mounting ring
    const rearRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.075, 12, 48), matBasket);
    rearRing.position.z = -0.28;
    g.add(rearRing);

    // Structural spokes connecting rear ring to front flange
    const spokeCount = 6;
    for (let i = 0; i < spokeCount; i++) {
      const a = (i / spokeCount) * Math.PI * 2 + 0.26;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(Math.cos(a) * 1.18, Math.sin(a) * 1.18, -0.28),
        new THREE.Vector3(Math.cos(a) * 1.56, Math.sin(a) * 1.56, 0.08),
        new THREE.Vector3(Math.cos(a) * 1.72, Math.sin(a) * 1.72, 0.64)
      );
      const spoke = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.075, 10, false), matBasket);
      g.add(spoke);
    }

    // InstancedMesh mounting bolts around the outer rim
    const boltCount = 8;
    const boltGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.08, 6);
    boltGeo.rotateX(Math.PI / 2);
    const bolts = new THREE.InstancedMesh(boltGeo, matSteel, boltCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < boltCount; i++) {
      const a = (i / boltCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 1.78, Math.sin(a) * 1.78, 0.72);
      dummy.rotation.set(0, 0, a);
      dummy.updateMatrix();
      bolts.setMatrixAt(i, dummy.matrix);
    }
    bolts.instanceMatrix.needsUpdate = true;
    g.add(bolts);
  }

  /* --- LAYER 4: Diaphragm Cone & Rubber Roll Surround --- */
  const coneGroup = new THREE.Group();
  layerGroups[4].add(coneGroup);
  {
    const conePts = [
      new THREE.Vector2(0.48, -0.22),
      new THREE.Vector2(0.76, 0.05),
      new THREE.Vector2(1.12, 0.34),
      new THREE.Vector2(1.44, 0.56),
    ];
    coneGroup.add(new THREE.Mesh(latheOnZ(conePts, 56), matCone));

    // Decorative accent ribs on cone
    const rib1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.014, 8, 56), matAccentBlue);
    rib1.position.z = 0.21;
    coneGroup.add(rib1);

    // Curved rubber roll surround
    const surrPts = [];
    const sSteps = 18;
    for (let i = 0; i <= sSteps; i++) {
      const t = i / sSteps;
      const ang = t * Math.PI;
      const r = 1.56 - Math.cos(ang) * 0.13;
      const z = 0.58 + Math.sin(ang) * 0.15;
      surrPts.push(new THREE.Vector2(r, z));
    }
    coneGroup.add(new THREE.Mesh(latheOnZ(surrPts, 56), matSurround));
  }

  /* --- LAYER 5: Dust Cap & Protective Trim Ring (with InstancedMesh grille dots) --- */
  const dustCapGroup = new THREE.Group();
  layerGroups[5].add(dustCapGroup);
  {
    // Central spherical dome dust cap
    const capPts = [];
    const cSteps = 18;
    for (let i = 0; i <= cSteps; i++) {
      const t = i / cSteps;
      const ang = t * (Math.PI / 2);
      const r = Math.sin(ang) * 0.51;
      const z = 0.02 + Math.cos(ang) * 0.24;
      capPts.push(new THREE.Vector2(r, z));
    }
    dustCapGroup.add(new THREE.Mesh(latheOnZ(capPts, 48), matDustCap));

    // Subtle glowing blue trim around dust cap edge
    const capTrim = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.014, 8, 48), matAccentBlue);
    capTrim.position.z = 0.02;
    dustCapGroup.add(capTrim);

    // Front protective bezel ring
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.065, 14, 64), matSteel);
    bezel.position.z = 0.78;
    dustCapGroup.add(bezel);

    // InstancedMesh subtle acoustic micro-dots around bezel ring
    const dotCount = 36;
    const dotGeo = new THREE.SphereGeometry(0.022, 8, 8);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const dots = new THREE.InstancedMesh(dotGeo, dotMat, dotCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < dotCount; i++) {
      const a = (i / dotCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 1.78, Math.sin(a) * 1.78, 0.845);
      dummy.updateMatrix();
      dots.setMatrixAt(i, dummy.matrix);
    }
    dots.instanceMatrix.needsUpdate = true;
    dustCapGroup.add(dots);
  }

  /* --- Longitudinal Air-Pressure Wave Molecules (InstancedMesh!) --- */
  const airCols = 9; // slices along Z
  const airPerRing = 14;
  const airTotal = airCols * airPerRing;
  const airGeo = new THREE.SphereGeometry(0.042, 8, 8);
  const airMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.78,
  });
  const airInstanced = new THREE.InstancedMesh(airGeo, airMat, airTotal);
  const airBasePositions = [];
  for (let iz = 0; iz < airCols; iz++) {
    const zBase = 1.25 + iz * 0.36;
    const ringR = 0.45 + iz * 0.14;
    for (let ia = 0; ia < airPerRing; ia++) {
      const ang = (ia / airPerRing) * Math.PI * 2 + iz * 0.25;
      airBasePositions.push({
        x: Math.cos(ang) * ringR,
        y: Math.sin(ang) * ringR,
        z: zBase,
        slice: iz,
      });
    }
  }
  speakerRoot.add(airInstanced);

  // Subtle expanding wavefront rings in front of speaker
  const waveRings = [];
  const waveRingCount = 3;
  for (let i = 0; i < waveRingCount; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.018, 8, 56), rMat);
    ring.userData.offset = i / waveRingCount;
    speakerRoot.add(ring);
    waveRings.push(ring);
  }

  // Lorentz force indicator arrow (visible mainly in Stage 2)
  const forceArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(0, 0.72, -0.55),
    0.8,
    0xf59e0b,
    0.22,
    0.14
  );
  forceArrow.visible = false;
  speakerRoot.add(forceArrow);

  /* -------------------------------------------------------------------------- */
  /*  HTML Overlay Labels                                                       */
  /* -------------------------------------------------------------------------- */

  const LAYERS_INFO = [
  {
    name: "آهنربای دائمی و صفحات قطب",
    desc: "یک میدان مغناطیسی ثابت و بسیار متمرکز درون شکاف هوایی ایجاد می‌کند.",
    color: "#a78bfa",
  },
  {
    name: "سیم‌پیچ صوتی (Voice Coil)",
    desc: "جریان متناوب صدا از این سیم‌پیچ مسی می‌گذرد و طبق نیروی لورنتس جلو و عقب می‌شود.",
    color: "#f59e0b",
  },
  {
    name: "عنکبوتی (Spider)",
    desc: "فنر موج‌دار مرکزی که سیم‌پیچ را وسط شکاف نگه می‌دارد و به جای خود برمی‌گرداند.",
    color: "#eab308",
  },
  {
    name: "شاسی و سبد (Basket)",
    desc: "اسکلت محکم فلزی که تمام اجزا را در یک محور دقیق نگه می‌دارد.",
    color: "#94a3b8",
  },
  {
    name: "مخروط دیافراگم و حاشیهٔ لاستیکی",
    desc: "با حرکت عقب‌وجلو هوا را فشرده و منبسط می‌کند و موج صوتی می‌سازد.",
    color: "#38bdf8",
  },
  {
    name: "کلاهک گردگیر و حلقهٔ محافظ",
    desc: "مانع ورود گردوغبار به شکاف موتور می‌شود و پخش امواج را یکنواخت‌تر می‌کند.",
    color: "#22c55e",
  },
];

const SHORT_LAYER_LABELS = [
    "آهنربا",
    "سیم‌پیچ صوتی",
    "عنکبوتی",
    "شاسی و سبد",
    "مخروط دیافراگم",
    "کلاهک گردگیر",
  ];

  const labelDefs = [
    // Stage 0 (overview)
    { stage: 0, text: "ورودی سیگنال برق", color: "#38bdf8", pos: () => new THREE.Vector3(0.85, -1.15, -1.65) },
    { stage: 0, text: "موتور مغناطیسی", color: "#a78bfa", pos: () => new THREE.Vector3(-0.35, 1.45, -1.25) },
    { stage: 0, text: "مخروط دیافراگم", color: "#38bdf8", pos: () => new THREE.Vector3(1.15, -0.05, 0.5 + animState.coneOffset) },
    { stage: 0, text: "موج فشار هوا (صدا)", color: "#22c55e", pos: () => new THREE.Vector3(0, 1.25, 2.85) },

    // Stage 1 (motor zoom)
    { stage: 1, text: "آهنربای دائمی", color: "#a78bfa", pos: () => new THREE.Vector3(-0.15, 1.15, -1.35 + layerGroups[0].position.z) },
    { stage: 1, text: "شکاف هوایی (B)", color: "#c084fc", pos: () => new THREE.Vector3(0.62, 0.15, -0.66 + layerGroups[0].position.z) },
    { stage: 1, text: "سیم‌پیچ صوتی (I)", color: "#f59e0b", pos: () => new THREE.Vector3(0.0, -0.78, -0.5 + layerGroups[1].position.z + animState.coneOffset) },
    { stage: 1, text: "نیروی لورنتس (F)", color: "#fbbf24", pos: () => new THREE.Vector3(0.0, 0.92, 0.08 + layerGroups[1].position.z) },

    // Stage 2 (6-layer exploded cutaway)
    ...LAYERS_INFO.map((info, i) => ({
      stage: 2,
      text: `${toFaDigits(i + 1)}. ${SHORT_LAYER_LABELS[i]}`,
      color: info.color,
      pos: () => {
        const baseZ = [-1.05, -0.55, -0.22, 0.35, 0.42, 0.72][i];
        const yLift = [1.58, -1.35, 1.48, -1.55, 1.58, -1.45][i];
        return new THREE.Vector3(0, yLift, baseZ + layerGroups[i].position.z);
      },
    })),

    // Stage 3 (lab)
    { stage: 3, text: "خروجی موج فشار هوا", color: "#22c55e", pos: () => new THREE.Vector3(0, 1.45, 2.55) },
  ];

  const labelEls = labelDefs.map((def) => {
    const el = document.createElement("div");
    el.className = "label-3d";
    el.innerHTML = `<span class="dot" style="background:${def.color}"></span>${def.text}`;
    el.style.opacity = "0";
    overlayLabels.appendChild(el);
    return { el, def };
  });

  const tempProj = new THREE.Vector3();
  function updateLabels() {
    const w = viewportWrap.clientWidth;
    const h = viewportWrap.clientHeight;
    for (const item of labelEls) {
      if (item.def.stage !== animState.stageIndex) {
        item.el.style.opacity = "0";
        continue;
      }
      tempProj.copy(item.def.pos());
      tempProj.project(camera);
      const visible = tempProj.z > -1 && tempProj.z < 1 && Math.abs(tempProj.x) <= 0.96 && Math.abs(tempProj.y) <= 0.92;
      if (!visible) {
        item.el.style.opacity = "0";
        continue;
      }
      const padX = w < 460 ? 52 : 76;
      const padY = 48;
      const sx = Math.max(padX, Math.min(w - padX, (tempProj.x * 0.5 + 0.5) * w));
      const sy = Math.max(padY, Math.min(h - padY, (-tempProj.y * 0.5 + 0.5) * h));
      item.el.style.transform = `translate(-50%, -50%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
      item.el.style.opacity = "1";
    }
  }

  /* -------------------------------------------------------------------------- */
  /*  Pointer / Touch Orbit Controls with Anti-Clipping Clamping                */
  /* -------------------------------------------------------------------------- */

  const detach=attachViewportGestures(canvas,{
    orbit(dx,dy){
      animState.lastInteractTime=performance.now()/1000;
      camRig.desiredTheta-=dx*.0085;
      camRig.desiredPhi=THREE.MathUtils.clamp(camRig.desiredPhi-dy*.0075,camRig.minPhi,camRig.maxPhi);
    },
    zoom(factor){camRig.desiredRadius=THREE.MathUtils.clamp(camRig.desiredRadius*factor,camRig.minRadius,camRig.maxRadius);},
    reset(){applyStageCamera(STAGES[animState.stageIndex]);},
  });

  function drawScope(instantWave) {
    const ctx = scopeCtx;
    const w = scopeCanvas.width;
    const h = scopeCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();

    const isMotorStage = animState.stageIndex === 1;
    const cycles = isMotorStage ? 2.0 : 1.5 + (labState.freq - 40) / 110;
    const ampRatio = isMotorStage ? Math.abs(labState.manualMotorCurrent) : labState.amp / 100;
    const maxY = h * 0.38;

    // Waveform curve
    ctx.strokeStyle = isMotorStage ? "#f59e0b" : "#38bdf8";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = 0; x <= w; x++) {
      const t = x / w;
      let val;
      if (isMotorStage) {
        val = labState.manualMotorCurrent;
      } else {
        val = sampleWave(labState.wave, t * cycles * Math.PI * 2 - animState.phase) * ampRatio;
      }
      const y = h / 2 - val * maxY;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Live sampling dot at center
    const sampleY = h / 2 - instantWave * maxY;
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(w * 0.5, sampleY, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    return [
      'طول موج: ' + (SPEED_OF_SOUND / labState.freq).toFixed(2) + ' متر',
      isMotorStage?'جهت حرکت: '+(instantWave>.08?'رو به جلو':instantWave<-.08?'رو به عقب':'تعادل'):WAVE_NAMES[labState.wave],
      audioEnabled?'صدای آزمایشی روشن است':'صدای آزمایشی خاموش است',
    ];
  }

  /* -------------------------------------------------------------------------- */
  /*  Stage UI & Lab Bindings                                                   */
  /* -------------------------------------------------------------------------- */

  function applyStageCamera(stage) {
    const scale = getAspectScale();
    camRig.desiredTheta = stage.cam.theta;
    camRig.desiredPhi = stage.cam.phi;
    camRig.desiredRadius = THREE.MathUtils.clamp(
      stage.cam.radius * scale,
      camRig.minRadius,
      camRig.maxRadius
    );
    camRig.desiredTarget.set(...stage.cam.target);
  }

  function handleResize() {
    const w = Math.max(1, viewportWrap.clientWidth);
    const h = Math.max(1, viewportWrap.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    applyStageCamera(STAGES[animState.stageIndex]);
  }

  const observer=new ResizeObserver(handleResize);
  observer.observe(viewportWrap);
  handleResize();
  const dummyObj = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  let motionClock=0;
  function animate(dt,{elapsed:position,playing}){
    const stage=STAGES[animState.stageIndex];
    const moving=playing&&!reducedMotion;
    if(moving)motionClock=position;
    const elapsed=motionClock;
    // Smooth stage transition parameters
    animState.explodeCurrent = THREE.MathUtils.lerp(animState.explodeCurrent, animState.explodeTarget, dt * 4.5);
    animState.cutawayCurrent = THREE.MathUtils.lerp(animState.cutawayCurrent, animState.cutawayTarget, dt * 4.2);

    // Smooth lighting transitions
    animState.keyLightCurrent = THREE.MathUtils.lerp(animState.keyLightCurrent, stage.lightPreset.key, dt * 3.5);
    animState.rimLightCurrent = THREE.MathUtils.lerp(animState.rimLightCurrent, stage.lightPreset.rim, dt * 3.5);
    animState.fillLightCurrent = THREE.MathUtils.lerp(animState.fillLightCurrent, stage.lightPreset.fill, dt * 3.5);
    keyLight.intensity = animState.keyLightCurrent;
    rimLight.intensity = animState.rimLightCurrent;
    fillLight.intensity = animState.fillLightCurrent;

    // Apply 6-layer explode offsets along Z
    for (let i = 0; i < layerGroups.length; i++) {
      layerGroups[i].position.z = LAYER_EXPLODE_Z[i] * animState.explodeCurrent;
    }

    // Cutaway transparency in Stage 2 so the voice coil inside the magnet gap is clearly visible
    const frontAlpha = 1.0 - animState.cutawayCurrent * 0.86;
    matCone.opacity = frontAlpha;
    matSurround.opacity = frontAlpha;
    matDustCap.opacity = frontAlpha;
    matBasket.opacity = 1.0 - animState.cutawayCurrent * 0.72;
    cutawayMaterials.forEach((m) => {
      m.depthWrite = m.opacity > 0.65;
    });

    // Compute live audio waveform & cone mechanical displacement
    const visualFreq = 0.8 + (labState.freq / 420) * 6.5; // scaled visually for clear human perception
    animState.phase += (moving?dt:0) * visualFreq * Math.PI * 2 * 0.45;

    let instantWave;
    if (animState.stageIndex === 1) {
      instantWave = labState.manualMotorCurrent;
    } else {
      instantWave = sampleWave(labState.wave, animState.phase) * (labState.amp / 100);
    }
    const targetOffset = instantWave * (animState.stageIndex === 1 ? 0.24 : 0.16);
    animState.coneOffset = THREE.MathUtils.lerp(animState.coneOffset, targetOffset, dt * 18);

    // Move moving-coil assembly together: voice coil + spider + cone + dust cap
    voiceCoilGroup.position.z = animState.coneOffset;
    spiderGroup.position.z = animState.coneOffset * 0.65;
    coneGroup.position.z = animState.coneOffset;
    dustCapGroup.position.z = animState.coneOffset;

    // Highlight copper coil emissive glow proportional to instantaneous current
    matCopper.emissiveIntensity = 0.25 + Math.abs(instantWave) * 1.15;

    // Lorentz force arrow in Stage 2
    forceArrow.visible = animState.stageIndex === 1;
    if (forceArrow.visible) {
      const dir = instantWave >= 0 ? 1 : -1;
      forceArrow.setDirection(new THREE.Vector3(0, 0, dir));
      forceArrow.setLength(Math.max(0.22, Math.abs(instantWave) * 1.05), 0.2, 0.13);
      forceArrow.position.z = -0.55 + layerGroups[1].position.z;
    }

    // Animate glowing electrical input pulses along twin leads
    for (let i = 0; i < pulseCount; i++) {
      const curve = pulseCurves[i % 2];
      const t = ((elapsed * (0.45 + labState.freq / 700) + i / pulseCount) % 1 + 1) % 1;
      const p = curve.getPointAt(t);
      dummyObj.position.copy(p);
      const s = 0.6 + Math.abs(instantWave) * 0.7;
      dummyObj.scale.setScalar(s);
      dummyObj.updateMatrix();
      pulseInstanced.setMatrixAt(i, dummyObj.matrix);
    }
    pulseInstanced.instanceMatrix.needsUpdate = true;

    // Animate longitudinal air-pressure wave molecules (InstancedMesh)
    const waveAmp = animState.stageIndex === 1 ? Math.abs(labState.manualMotorCurrent) * 0.1 : (labState.amp / 100) * 0.22;
    const k = 1.0 + (labState.freq / 420) * 2.2;
    const frontShift = layerGroups[5].position.z;
    for (let i = 0; i < airTotal; i++) {
      const base = airBasePositions[i];
      const localPhase = k * base.z - animState.phase * 1.15;
      const dz = Math.sin(localPhase) * waveAmp;
      const compression = Math.cos(localPhase); // >0 compressed, <0 rarefied
      dummyObj.position.set(base.x, base.y, base.z + dz + frontShift * 0.8);
      const sc = 0.72 + Math.max(-0.25, compression * 0.45) * (labState.amp / 100 + 0.25);
      dummyObj.scale.setScalar(sc);
      dummyObj.updateMatrix();
      airInstanced.setMatrixAt(i, dummyObj.matrix);
      tmpColor.setHSL(0.39 - compression * 0.08, 0.85, 0.52 + compression * 0.14);
      airInstanced.setColorAt(i, tmpColor);
    }
    airInstanced.instanceMatrix.needsUpdate = true;
    if (airInstanced.instanceColor) airInstanced.instanceColor.needsUpdate = true;

    // Animate expanding wavefront rings
    for (const ring of waveRings) {
      const t = ((elapsed * (0.28 + labState.freq / 1200) + ring.userData.offset) % 1 + 1) % 1;
      ring.position.z = 1.1 + frontShift * 0.85 + t * 3.1;
      const rScale = 0.85 + t * 1.45;
      ring.scale.setScalar(rScale);
      ring.material.opacity = (1 - t) * (0.12 + (labState.amp / 100) * 0.24);
    }

    // Gentle auto-orbit in Stage 1 / Stage 3 when user isn't actively dragging
    if (moving && !animState.isUserDragging && stage.orbitSpeed > 0 && performance.now()/1000 - animState.lastInteractTime > 3.5) {
      camRig.desiredTheta += stage.orbitSpeed * dt;
    }

    // Guarantee minimum camera radius stays strictly outside model bounding sphere
    const safeMinRadius = 3.1 + animState.explodeCurrent * 1.35;
    camRig.desiredRadius = Math.max(safeMinRadius, Math.min(camRig.maxRadius, camRig.desiredRadius));

    // Smoothly damp camera rig
    camRig.theta = THREE.MathUtils.lerp(camRig.theta, camRig.desiredTheta, dt * 5.0);
    camRig.phi = THREE.MathUtils.lerp(camRig.phi, camRig.desiredPhi, dt * 5.0);
    camRig.radius = THREE.MathUtils.lerp(camRig.radius, camRig.desiredRadius, dt * 5.0);
    camRig.target.lerp(camRig.desiredTarget, dt * 5.0);

    camera.position.set(
      camRig.target.x + camRig.radius * Math.sin(camRig.phi) * Math.sin(camRig.theta),
      camRig.target.y + camRig.radius * Math.cos(camRig.phi),
      camRig.target.z + camRig.radius * Math.sin(camRig.phi) * Math.cos(camRig.theta)
    );
    camera.lookAt(camRig.target);

    renderer.render(scene, camera);
    updateLabels();
    return {metrics:drawScope(instantWave)};
  }

  return {
    stage(index){
      animState.stageIndex=index;
      const stage=STAGES[index];
      animState.explodeTarget=labState.explode=stage.explode;
      setValue('explode',Math.round(stage.explode*100),{notify:false});
      animState.cutawayTarget=stage.cutaway;
      applyStageCamera(stage);
    },
    change(id,value){
      if(id==='frequency')labState.freq=value;
      if(id==='amplitude')labState.amp=value;
      if(id==='wave')labState.wave=value;
      if(id==='explode')animState.explodeTarget=labState.explode=value/100;
      if(id==='current')labState.manualMotorCurrent=value/100;
      updateAudioParams();
    },
    action(id){if(id==='audio')toggleAudio();},
    seek({elapsed}){motionClock=elapsed;animState.phase=elapsed*(.8+labState.freq/420*6.5)*Math.PI*2*.45;},
    update:animate,
    resize:handleResize,
    dispose(){
      detach();
      observer.disconnect();
      renderer.dispose();
      audioCtx?.close();
    },
  };
}
