import {createRenderer} from '../../scene-renderer.js';
import {attachViewportGestures} from '../../scene-gestures.js';
import * as THREE from "/vendor/three.module.js";

/* -------------------------------------------------------------------------- */
/*  Data & Stages                                                             */
/* -------------------------------------------------------------------------- */


const LAYERS_INFO = [
  {
    name: "برد کنترلر و مبدل DAC",
    desc: "داده‌های دیجیتال (صفر و یک) را از لپ‌تاپ می‌گیرد و به ولتاژ آنالوگ پیوسته برای لیزر تبدیل می‌کند.",
    color: "#38bdf8",
  },
  {
    name: "واحد لیزر و آینهٔ اسکنر",
    desc: "پرتو لیزر با فرمان برد کنترل روی آینهٔ چرخان می‌تابد و خط‌به‌خط روی درام اسکن می‌شود.",
    color: "#f59e0b",
  },
  {
    name: "غلتک حساس به نور (OPC Drum)",
    desc: "بار الکتریکی سطح آن دقیقاً جایی که لیزر می‌تابد تغییر می‌کند و تصویر پنهانِ صفحه ساخته می‌شود.",
    color: "#22d3ee",
  },
  {
    name: "کارتریج تونر",
    desc: "ذرات خشک و باردار تونر را فقط روی نواحیِ نوشته‌شدهٔ درام می‌نشاند.",
    color: "#a78bfa",
  },
  {
    name: "غلتک انتقال و مسیر کاغذ",
    desc: "برگهٔ سفید را از سینی می‌کشد و تصویر تونری را از درام به سطح کاغذ منتقل می‌کند.",
    color: "#94a3b8",
  },
  {
    name: "واحد تثبیت‌کننده (Fuser)",
    desc: "با گرمای بالا (حدود ۱۸۰ درجه) و فشار، تونر را ذوب و برای همیشه روی کاغذ تثبیت می‌کند.",
    color: "#fb7185",
  },
];

const SHORT_LAYER_LABELS = [
  "برد DAC",
  "لیزر و آینه",
  "درام OPC",
  "کارتریج تونر",
  "مسیر کاغذ",
  "فیوزر حرارتی",
];

const STAGES = [
  {
    id: 0,
    badge: "مرحله ۱",
    title: "ارسال دادهٔ دیجیتال از لپ‌تاپ به پرینتر",
    body: "وقتی روی دکمهٔ چاپ می‌زنید، درایور لپ‌تاپ متن نمونه و چیدمان صفحه را به بسته‌های دیجیتال (صفر و یک) تبدیل می‌کند و از طریق کابل USB یا شبکهٔ Wi-Fi به حافظهٔ برد کنترلر پرینتر می‌فرستد.",
    callout: "متن روی صفحهٔ لپ‌تاپ و متن در حال خروج از پرینتر هر دو به صورت زنده رندر می‌شوند — می‌توانید در کارت آزمایشگاه متن را عوض کنید.",
    showLayers: false,
    showDacControl: false,
    cam: { theta: 0.32, phi: 1.18, radius: 9.2, target: [-0.55, 0.25, 0.1] },
    explode: 0.0,
    cutaway: 0.0,
    orbitSpeed: 0.08,
    lightPreset: { key: 2.35, rim: 1.25, fill: 0.9 },
  },
  {
    id: 1,
    badge: "مرحله ۲",
    title: "تبدیل دیجیتال به آنالوگ (DAC و مدولاسیون لیزر)",
    body: "در قلب پرینتر، مبدل دیجیتال به آنالوگ (DAC) هر عدد باینری ۸ بیتی (۰ تا ۲۵۵) را به یک ولتاژ آنالوگ پیوسته (۰ تا ۵ ولت) تبدیل می‌کند. این ولتاژ مستقیماً شدت تابش دیود لیزر و در نتیجه میزان بار الکتریکی روی درام و تیرگی تونر را تنظیم می‌کند.",
    callout: "اسلایدر زیر را حرکت دهید تا تبدیل عدد دودویی به ولتاژ آنالوگ، شدت لیزر و تیرگی چاپ را به‌صورت هم‌زمان ببینید.",
    showLayers: false,
    showDacControl: true,
    cam: { theta: 0.58, phi: 1.14, radius: 4.5, target: [1.15, 0.55, 0.0] },
    explode: 0.18,
    cutaway: 0.85,
    orbitSpeed: 0.0,
    lightPreset: { key: 2.6, rim: 1.45, fill: 1.0 },
  },
  {
    id: 2,
    badge: "مرحله ۳",
    title: "نمای برش و جداسازی ۶ لایهٔ اصلی پرینتر",
    body: "پرینتر لیزری از شش بخش هماهنگ تشکیل شده که دادهٔ دیجیتال را گام‌به‌گام به تصویر فیزیکی روی کاغذ تبدیل می‌کنند: کنترلر/DAC ← لیزر ← درام OPC ← تونر ← مسیر انتقال کاغذ ← فیوزر حرارتی.",
    callout: "توجه علمی: برای دیدن واضح اجزا و مسیر تبدیل داده، ضخامت لایه‌ها و فاصلهٔ بین آن‌ها بزرگ‌نمایی شده است.",
    showLayers: true,
    showDacControl: false,
    cam: { theta: 0.78, phi: 1.12, radius: 11.2, target: [1.15, 1.25, 0.05] },
    explode: 1.0,
    cutaway: 0.82,
    orbitSpeed: 0.035,
    lightPreset: { key: 2.5, rim: 1.35, fill: 1.05 },
  },
  {
    id: 3,
    badge: "مرحله ۴",
    title: "آزمایشگاه تعاملی تبدیل داده و چاپ",
    body: "متن دلخواهتان را وارد کنید یا یکی از پریست‌ها را بزنید. تغییر تراکم تونر مستقیماً روی ولتاژ آنالوگ DAC، شدت پرتو لیزر و تیرگی متن چاپ‌شده روی برگهٔ خروجی اثر می‌گذارد.",
    callout: "می‌توانید هم‌زمان روی نوار پایین، پالس دیجیتال ورودی (آبی) و شکل موج آنالوگ خروجی (نارنجی) را مقایسه کنید.",
    showLayers: false,
    showDacControl: false,
    cam: { theta: 0.28, phi: 1.16, radius: 8.9, target: [-0.45, 0.25, 0.2] },
    explode: 0.08,
    cutaway: 0.25,
    orbitSpeed: 0.0,
    lightPreset: { key: 2.45, rim: 1.3, fill: 0.95 },
  },
];


/* -------------------------------------------------------------------------- */
/*  DOM References                                                            */
/* -------------------------------------------------------------------------- */

export function createScene({canvas,viewport:viewportWrap,pins:overlayLabels,scope:scopeCanvas,setValue,reducedMotion}){
  const scopeCtx = scopeCanvas.getContext("2d");

  const labState = {
    sampleText: "سلام! این یک چاپ نمونه است",
    density: 82, // 15..100
    speed: 60,   // 20..100
    explode: 0.0,
    userExplodeOverride: false,
    manualDacByte: 180, // 0..255
    printCycle: 0.45,   // 0..1 progress of sheet emerging
  };

  const animState = {
    stageIndex: 0,
    explodeCurrent: 0,
    explodeTarget: 0,
    cutawayCurrent: 0,
    cutawayTarget: 0,
    keyLightCurrent: 2.35,
    rimLightCurrent: 1.25,
    fillLightCurrent: 0.9,
    isUserDragging: false,
    lastInteractTime: -10,
    dacTick: 0,
  };

  const camRig = {
    theta: 0.32,
    phi: 1.18,
    radius: 9.2,
    target: new THREE.Vector3(-0.55, 0.25, 0.1),
    desiredTheta: 0.32,
    desiredPhi: 1.18,
    desiredRadius: 9.2,
    desiredTarget: new THREE.Vector3(-0.55, 0.25, 0.1),
    minRadius: 3.4,
    maxRadius: 17.5,
    minPhi: 0.38,
    maxPhi: 2.05,
  };

  /* -------------------------------------------------------------------------- */
  /*  Utilities                                                                 */
  /* -------------------------------------------------------------------------- */

  function toFaDigits(str) {
    const map = "۰۱۲۳۴۵۶۷۸۹";
    return String(str).replace(/\d/g, (d) => map[d]);
  }

  function toBin8(n) {
    return Math.max(0, Math.min(255, Math.round(n))).toString(2).padStart(8, "0");
  }


  function getAspectScale() {
    const w = viewportWrap.clientWidth || 800;
    const h = viewportWrap.clientHeight || 420;
    const aspect = w / Math.max(1, h);
    if (aspect >= 1.25) return 1.0;
    if (aspect >= 0.9) return 1.22;
    return Math.min(1.92, 1.28 / Math.max(0.55, aspect));
  }

  /* -------------------------------------------------------------------------- */
  /*  Static Layer List                                                         */
  /* -------------------------------------------------------------------------- */


  /* -------------------------------------------------------------------------- */
  /*  Dynamic CanvasTextures for Laptop Screen & Printed Paper                  */
  /* -------------------------------------------------------------------------- */

  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 640;
  screenCanvas.height = 400;
  const screenCtx = screenCanvas.getContext("2d");
  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;

  const paperCanvas = document.createElement("canvas");
  paperCanvas.width = 512;
  paperCanvas.height = 640;
  const paperCtx = paperCanvas.getContext("2d");
  const paperTexture = new THREE.CanvasTexture(paperCanvas);
  paperTexture.colorSpace = THREE.SRGBColorSpace;

  function renderDocumentTextures() {
    const text = (labState.sampleText || "چاپ نمونه").trim();
    const densityAlpha = Math.max(0.22, labState.density / 100);

    // --- Laptop screen (dark app UI showing the white document preview) ---
    screenCtx.fillStyle = "#0b1222";
    screenCtx.fillRect(0, 0, 640, 400);

    // Top bar
    screenCtx.fillStyle = "#162238";
    screenCtx.fillRect(0, 0, 640, 48);
    screenCtx.fillStyle = "#38bdf8";
    screenCtx.beginPath();
    screenCtx.arc(28, 24, 7, 0, Math.PI * 2);
    screenCtx.fill();
    screenCtx.fillStyle = "#22c55e";
    screenCtx.beginPath();
    screenCtx.arc(52, 24, 7, 0, Math.PI * 2);
    screenCtx.fill();

    screenCtx.font = 'bold 20px "Vazirmatn", sans-serif';
    screenCtx.fillStyle = "#bae6fd";
    screenCtx.textAlign = "right";
    screenCtx.direction = "rtl";
    screenCtx.fillText("در حال ارسال به پرینتر لیزری...", 612, 31);

    // Document card on screen
    screenCtx.fillStyle = "#f8fafc";
    screenCtx.fillRect(58, 72, 524, 290);

    // Header accent stripe
    screenCtx.fillStyle = "#0284c7";
    screenCtx.fillRect(58, 72, 524, 12);

    // Main sample Persian text
    screenCtx.fillStyle = "#0f172a";
    screenCtx.textAlign = "center";
    screenCtx.font = 'bold 34px "Vazirmatn", sans-serif';
    screenCtx.fillText(text, 320, 175, 480);

    // Supporting lines representing document paragraphs
    screenCtx.fillStyle = "#64748b";
    screenCtx.fillRect(140, 215, 360, 10);
    screenCtx.fillRect(180, 240, 320, 10);
    screenCtx.fillRect(220, 265, 280, 10);

    // Binary footer bar on screen
    screenCtx.fillStyle = "#e0f2fe";
    screenCtx.fillRect(88, 298, 464, 42);
    screenCtx.fillStyle = "#0369a1";
    screenCtx.font = 'bold 17px monospace';
    screenCtx.direction = "ltr";
    screenCtx.fillText("DATA: 01010011 01100001 01101100 -> DAC", 320, 325);
    screenTexture.needsUpdate = true;

    // --- Printed paper sheet (white paper with darkness controlled by density!) ---
    paperCtx.fillStyle = "#f8fafc";
    paperCtx.fillRect(0, 0, 512, 640);

    // Thin top border
    paperCtx.fillStyle = `rgba(15, 23, 42, ${densityAlpha})`;
    paperCtx.fillRect(42, 48, 428, 10);

    // Document badge
    paperCtx.textAlign = "right";
    paperCtx.direction = "rtl";
    paperCtx.font = 'bold 20px "Vazirmatn", sans-serif';
    paperCtx.fillStyle = `rgba(30, 41, 59, ${densityAlpha * 0.85})`;
    paperCtx.fillText("خروجی چاپگر — متن نمونه", 468, 98);

    // Sample text matching laptop screen
    paperCtx.textAlign = "center";
    paperCtx.font = 'bold 38px "Vazirmatn", sans-serif';
    paperCtx.fillStyle = `rgba(8, 12, 20, ${densityAlpha})`;
    paperCtx.fillText(text, 256, 225, 430);

    // Simulated paragraph lines
    paperCtx.fillStyle = `rgba(30, 41, 59, ${densityAlpha * 0.72})`;
    paperCtx.fillRect(72, 285, 368, 12);
    paperCtx.fillRect(112, 318, 328, 12);
    paperCtx.fillRect(152, 351, 288, 12);
    paperCtx.fillRect(92, 398, 348, 12);
    paperCtx.fillRect(132, 431, 308, 12);

    // Simple printed checkmark/stamp box
    paperCtx.strokeStyle = `rgba(15, 23, 42, ${densityAlpha * 0.8})`;
    paperCtx.lineWidth = 4;
    paperCtx.strokeRect(72, 495, 368, 86);
    paperCtx.font = 'bold 22px "Vazirmatn", sans-serif';
    paperCtx.fillStyle = `rgba(15, 23, 42, ${densityAlpha})`;
    paperCtx.fillText(`تراکم لیزر: ${toFaDigits(labState.density)}٪`, 256, 546);

    paperTexture.needsUpdate = true;
  }

  renderDocumentTextures();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => renderDocumentTextures());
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

  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.9);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
  keyLight.position.set(5.5, 8.5, 6.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.25);
  rimLight.position.set(-6.5, 3.5, -5.0);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0xa78bfa, 0.9, 20);
  fillLight.position.set(1.0, 2.5, 4.5);
  scene.add(fillLight);

  // Studio floor grid
  const gridHelper = new THREE.GridHelper(20, 28, 0x1e3a5f, 0x0f1d33);
  gridHelper.position.y = -0.95;
  scene.add(gridHelper);

  // Shared materials
  const matMetalDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.32 });
  const matMetalLight = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
  const matBodyShell = new THREE.MeshStandardMaterial({
    color: 0x2c3e5a,
    metalness: 0.42,
    roughness: 0.34,
    transparent: true,
    opacity: 1.0,
  });
  const matPcb = new THREE.MeshStandardMaterial({ color: 0x0f5132, metalness: 0.3, roughness: 0.55 });
  const matDrum = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0e7490,
    emissiveIntensity: 0.32,
    metalness: 0.8,
    roughness: 0.18,
  });
  const matToner = new THREE.MeshStandardMaterial({ color: 0x2e1065, metalness: 0.25, roughness: 0.75 });
  const matFuser = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.55,
    metalness: 0.45,
    roughness: 0.3,
  });
  const matPaper = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.02, roughness: 0.85 });
  const matPrintedPaper = new THREE.MeshStandardMaterial({
    map: paperTexture,
    metalness: 0.02,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const matLaserGlow = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.85,
  });

  /* -------------------------------------------------------------------------- */
  /*  3D LAPTOP (Left side)                                                     */
  /* -------------------------------------------------------------------------- */

  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-2.65, -0.82, 0.25);
  laptopGroup.rotation.y = 0.38;
  scene.add(laptopGroup);

  {
    // Laptop base deck
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 1.85), matMetalDark);
    base.position.y = 0.06;
    laptopGroup.add(base);

    // InstancedMesh keyboard keys (5 rows × 11 cols = 55 keys)
    const keyRows = 5;
    const keyCols = 11;
    const keyGeo = new THREE.BoxGeometry(0.16, 0.025, 0.15);
    const keyMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.2, roughness: 0.6 });
    const keys = new THREE.InstancedMesh(keyGeo, keyMat, keyRows * keyCols);
    const dummy = new THREE.Object3D();
    let kIdx = 0;
    for (let r = 0; r < keyRows; r++) {
      for (let c = 0; c < keyCols; c++) {
        dummy.position.set(-0.98 + c * 0.195, 0.132, -0.52 + r * 0.21);
        dummy.updateMatrix();
        keys.setMatrixAt(kIdx++, dummy.matrix);
      }
    }
    keys.instanceMatrix.needsUpdate = true;
    laptopGroup.add(keys);

    // Trackpad
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.015, 0.42), matMetalLight);
    pad.position.set(0, 0.125, 0.64);
    laptopGroup.add(pad);

    // Screen lid tilted back cleanly
    const lid = new THREE.Group();
    lid.position.set(0, 0.12, -0.9);
    lid.rotation.x = -0.32;
    laptopGroup.add(lid);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.72, 0.08), matMetalDark);
    bezel.position.set(0, 0.86, 0);
    lid.add(bezel);

    const display = new THREE.Mesh(
      new THREE.PlaneGeometry(2.44, 1.52),
      new THREE.MeshBasicMaterial({ map: screenTexture })
    );
    display.position.set(0, 0.86, 0.045);
    lid.add(display);
  }

  /* -------------------------------------------------------------------------- */
  /*  Data Link Cable + InstancedMesh Digital Packets (0/1 cubes)               */
  /* -------------------------------------------------------------------------- */

  const dataCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.35, -0.68, 0.05),
    new THREE.Vector3(-0.75, -0.62, -0.52),
    new THREE.Vector3(-0.15, -0.25, -0.65),
    new THREE.Vector3(0.45, 0.55, -0.58),
    new THREE.Vector3(0.75, 1.15, -0.25),
  ]);
  const cableMesh = new THREE.Mesh(
    new THREE.TubeGeometry(dataCurve, 36, 0.032, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.45 })
  );
  scene.add(cableMesh);

  const packetCount = 14;
  const packetGeo = new THREE.BoxGeometry(0.11, 0.075, 0.075);
  const packetMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const packetInstanced = new THREE.InstancedMesh(packetGeo, packetMat, packetCount);
  scene.add(packetInstanced);

  /* -------------------------------------------------------------------------- */
  /*  3D LASER PRINTER (Right side, 6 separable layers!)                        */
  /* -------------------------------------------------------------------------- */

  const printerRoot = new THREE.Group();
  printerRoot.position.set(1.25, -0.82, 0.0);
  scene.add(printerRoot);

  // Outer translucent cutaway shell (fades open in Stage 2 & Stage 3!)
  const printerShell = new THREE.Mesh(new THREE.BoxGeometry(2.95, 2.05, 2.3), matBodyShell);
  printerShell.position.set(0, 1.02, 0);
  printerRoot.add(printerShell);

  // Base rubber feet / plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.14, 2.38), matMetalDark);
  plinth.position.set(0, 0.07, 0);
  printerRoot.add(plinth);

  // 6 Layer groups
  const layerGroups = Array.from({ length: 6 }, () => new THREE.Group());
  layerGroups.forEach((g) => printerRoot.add(g));

  // Y/Z explosion offsets for clean vertical+depth cutaway view in Stage 3
  const LAYER_EXPLODE_OFFSETS = [
    new THREE.Vector3(0, 2.55, -0.55), // 0: Controller & DAC PCB (top-back)
    new THREE.Vector3(0, 1.65, -0.2),  // 1: Laser & polygon mirror
    new THREE.Vector3(0, 0.55, 0.05),  // 2: OPC Drum
    new THREE.Vector3(-0.35, 0.45, -0.95), // 3: Toner cartridge
    new THREE.Vector3(0, -0.25, 0.45), // 4: Transfer roller & paper path
    new THREE.Vector3(0, 0.35, 1.45),  // 5: Fuser & printed output sheet
  ];

  /* --- LAYER 0: Controller Board & DAC --- */
  {
    const g = layerGroups[0];
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.25), matPcb);
    pcb.position.set(-0.2, 1.72, -0.2);
    g.add(pcb);

    // Main RIP processor chip
    const cpu = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.45), matMetalDark);
    cpu.position.set(-0.65, 1.8, -0.2);
    g.add(cpu);

    // Highlighted DAC chip (Digital-to-Analog Converter!)
    const dacChip = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.14, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.65 })
    );
    dacChip.position.set(0.15, 1.81, -0.2);
    g.add(dacChip);

    // InstancedMesh capacitors/pins on PCB
    const pinCount = 12;
    const pinGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.12, 10);
    const pins = new THREE.InstancedMesh(pinGeo, matMetalLight, pinCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < pinCount; i++) {
      dummy.position.set(-0.85 + (i % 6) * 0.32, 1.8, -0.62 + Math.floor(i / 6) * 0.84);
      dummy.updateMatrix();
      pins.setMatrixAt(i, dummy.matrix);
    }
    pins.instanceMatrix.needsUpdate = true;
    g.add(pins);
  }

  /* --- LAYER 1: Laser Diode & Polygon Mirror --- */
  const polygonMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 6), matMetalLight);
  const laserBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 8), matLaserGlow);
  {
    const g = layerGroups[1];
    const housing = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, 0.55), matMetalDark);
    housing.position.set(0.0, 1.38, -0.25);
    g.add(housing);

    const diode = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.35, 16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.8 })
    );
    diode.rotation.z = Math.PI / 2;
    diode.position.set(-0.62, 1.38, 0.08);
    g.add(diode);

    polygonMirror.position.set(0.0, 1.36, 0.08);
    g.add(polygonMirror);

    // Sweeping laser beam aimed downward onto the OPC drum
    laserBeam.position.set(0.0, 1.02, 0.08);
    g.add(laserBeam);
  }

  /* --- LAYER 2: OPC Photosensitive Drum --- */
  const opcDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.95, 32), matDrum);
  opcDrum.rotation.z = Math.PI / 2;
  opcDrum.position.set(0, 0.72, 0.08);
  layerGroups[2].add(opcDrum);

  /* --- LAYER 3: Toner Cartridge & Developer Roller --- */
  {
    const g = layerGroups[3];
    const hopper = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.52, 0.62), matToner);
    hopper.position.set(0, 0.86, -0.58);
    g.add(hopper);

    const devRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.88, 24), matMetalDark);
    devRoller.rotation.z = Math.PI / 2;
    devRoller.position.set(0, 0.72, -0.28);
    g.add(devRoller);

    // InstancedMesh toner powder particles
    const tonerCount = 42;
    const tGeo = new THREE.SphereGeometry(0.025, 6, 6);
    const tMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
    const tMesh = new THREE.InstancedMesh(tGeo, tMat, tonerCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tonerCount; i++) {
      dummy.position.set(
        -0.82 + ((i * 0.17) % 1.64),
        0.66 + Math.sin(i * 1.7) * 0.09,
        -0.25 + Math.cos(i * 2.3) * 0.08
      );
      dummy.updateMatrix();
      tMesh.setMatrixAt(i, dummy.matrix);
    }
    tMesh.instanceMatrix.needsUpdate = true;
    g.add(tMesh);
  }

  /* --- LAYER 4: Transfer Roller & Paper Input Stack --- */
  {
    const g = layerGroups[4];
    const transferRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.92, 24), matMetalLight);
    transferRoller.rotation.z = Math.PI / 2;
    transferRoller.position.set(0, 0.34, 0.08);
    g.add(transferRoller);

    const tray = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 1.2), matMetalDark);
    tray.position.set(0, 0.22, 0.65);
    g.add(tray);

    const paperStack = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.12, 1.05), matPaper);
    paperStack.position.set(0, 0.32, 0.65);
    g.add(paperStack);
  }

  /* --- LAYER 5: Fuser Unit & Live Printed Output Sheet --- */
  const fuserRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.94, 28), matFuser);
  const printedSheet = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.95), matPrintedPaper);
  {
    const g = layerGroups[5];
    fuserRoller.rotation.z = Math.PI / 2;
    fuserRoller.position.set(0, 0.62, 0.85);
    g.add(fuserRoller);

    const pressureRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.94, 24), matMetalDark);
    pressureRoller.rotation.z = Math.PI / 2;
    pressureRoller.position.set(0, 0.38, 0.85);
    g.add(pressureRoller);

    // Printed paper emerging flat toward the front (+Z) displaying the exact sample text!
    printedSheet.rotation.x = -Math.PI / 2 + 0.12;
    printedSheet.position.set(0, 0.56, 1.65);
    g.add(printedSheet);
  }

  /* -------------------------------------------------------------------------- */
  /*  HTML Overlay Labels                                                       */
  /* -------------------------------------------------------------------------- */

  const labelDefs = [
    // Stage 0
    { stage: 0, text: "لپ‌تاپ (متن نمونه)", color: "#38bdf8", pos: () => new THREE.Vector3(-2.65, 1.75, 0.05) },
    { stage: 0, text: "بسته‌های دیجیتال 0/1", color: "#7dd3fc", pos: () => new THREE.Vector3(-0.35, 0.35, -0.55) },
    { stage: 0, text: "پرینتر لیزری", color: "#a78bfa", pos: () => new THREE.Vector3(1.25, 1.6, 0.0) },
    { stage: 0, text: "برگهٔ چاپ‌شده", color: "#22c55e", pos: () => new THREE.Vector3(1.25, 0.35, 2.05) },

    // Stage 1 (DAC zoom)
    { stage: 1, text: "مبدل دیجیتال ← آنالوگ (DAC)", color: "#f59e0b", pos: () => new THREE.Vector3(1.4, 1.55 + layerGroups[0].position.y, -0.2) },
    { stage: 1, text: "پرتو لیزر آنالوگ", color: "#fbbf24", pos: () => new THREE.Vector3(1.25, 0.65 + layerGroups[1].position.y, 0.1) },
    { stage: 1, text: "درام OPC", color: "#22d3ee", pos: () => new THREE.Vector3(1.25, 0.05 + layerGroups[2].position.y, 0.15) },

    // Stage 2 (6-layer exploded cutaway)
    ...LAYERS_INFO.map((info, i) => ({
      stage: 2,
      text: `${toFaDigits(i + 1)}. ${SHORT_LAYER_LABELS[i]}`,
      color: info.color,
      pos: () => {
        const base = [
          new THREE.Vector3(1.05, 1.0, -0.2),
          new THREE.Vector3(1.25, 0.55, 0.08),
          new THREE.Vector3(1.25, -0.05, 0.08),
          new THREE.Vector3(1.25, 0.05, -0.62),
          new THREE.Vector3(1.75, -0.55, 0.45),
          new THREE.Vector3(0.45, -0.28, 1.95),
        ][i];
        return base.clone().add(layerGroups[i].position);
      },
    })),

    // Stage 3 (lab)
    { stage: 3, text: "متن نمونه روی لپ‌تاپ", color: "#38bdf8", pos: () => new THREE.Vector3(-2.65, 1.25, 0.1) },
    { stage: 3, text: "خروجی هم‌زمان روی کاغذ", color: "#22c55e", pos: () => new THREE.Vector3(1.25, 0.35, 2.0) },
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
      const padX = w < 460 ? 52 : 78;
      const padY = 48;
      const sx = Math.max(padX, Math.min(w - padX, (tempProj.x * 0.5 + 0.5) * w));
      const sy = Math.max(padY, Math.min(h - padY, (-tempProj.y * 0.5 + 0.5) * h));
      item.el.style.transform = `translate(-50%, -50%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
      item.el.style.opacity = "1";
    }
  }

  /* -------------------------------------------------------------------------- */
  /*  Orbit Controls (Mouse / Touch / Pinch + Anti-Clipping)                    */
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

  function drawScope(elapsed) {
    const ctx = scopeCtx;
    const w = scopeCanvas.width;
    const h = scopeCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Mid divider line
    ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const byteVal =
      animState.stageIndex === 1
        ? labState.manualDacByte
        : Math.round((labState.density / 100) * 255);
    const binStr = toBin8(byteVal);
    const voltage = ((byteVal / 255) * 5.0).toFixed(2);

    // Top half: Digital 8-bit square pulse train
    const bitW = w / 8;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const bit = binStr[i] === "1" ? 1 : 0;
      const x0 = i * bitW;
      const x1 = x0 + bitW;
      const y = bit ? 14 : 40;
      if (i === 0) ctx.moveTo(x0, y);
      else ctx.lineTo(x0, y);
      ctx.lineTo(x1, y);
    }
    ctx.stroke();

    // Bottom half: Analog DAC voltage curve (continuous)
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const baseAmp = byteVal / 255;
    for (let x = 0; x <= w; x += 2) {
      const t = x / w;
      const mod = 0.65 + 0.35 * Math.sin(t * Math.PI * 5 - elapsed * (1.2 + labState.speed / 35));
      const y = h - 10 - baseAmp * mod * (h * 0.38);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    return [
      'بایت ' + binStr + ' · ولتاژ مدل: ' + voltage + ' ولت',
      'پیشروی کاغذ: ' + toFaDigits(Math.round(labState.printCycle*100)) + '٪',
    ];
  }

  /* -------------------------------------------------------------------------- */
  /*  Stage UI & Lab Event Handlers                                             */
  /* -------------------------------------------------------------------------- */

  function applyStageCamera(stage) {
    const scale = getAspectScale();
    camRig.desiredTheta = stage.cam.theta;
    camRig.desiredPhi = stage.cam.phi;
    camRig.desiredRadius = THREE.MathUtils.clamp(stage.cam.radius * scale, camRig.minRadius, camRig.maxRadius);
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
  let motionClock=0;
  let reprinting=false;
  function animate(dt,{elapsed:position,playing}){
    const stage=STAGES[animState.stageIndex];
    const moving=playing&&!reducedMotion;
    if(moving)motionClock=position;
    const elapsed=motionClock;
    // Smooth stage transitions
    animState.explodeCurrent = THREE.MathUtils.lerp(animState.explodeCurrent, animState.explodeTarget, dt * 4.5);
    animState.cutawayCurrent = THREE.MathUtils.lerp(animState.cutawayCurrent, animState.cutawayTarget, dt * 4.2);

    // Printer outer shell cutaway transparency
    matBodyShell.opacity = 1.0 - animState.cutawayCurrent * 0.88;
    matBodyShell.depthWrite = matBodyShell.opacity > 0.65;

    // Apply 6-layer explode offsets
    for (let i = 0; i < layerGroups.length; i++) {
      layerGroups[i].position.copy(LAYER_EXPLODE_OFFSETS[i]).multiplyScalar(animState.explodeCurrent);
    }

    // Smooth lights
    animState.keyLightCurrent = THREE.MathUtils.lerp(animState.keyLightCurrent, stage.lightPreset.key, dt * 3.5);
    animState.rimLightCurrent = THREE.MathUtils.lerp(animState.rimLightCurrent, stage.lightPreset.rim, dt * 3.5);
    animState.fillLightCurrent = THREE.MathUtils.lerp(animState.fillLightCurrent, stage.lightPreset.fill, dt * 3.5);
    keyLight.intensity = animState.keyLightCurrent;
    rimLight.intensity = animState.rimLightCurrent;
    fillLight.intensity = animState.fillLightCurrent;

    // Rotate polygon mirror, OPC drum & fuser roller
    const speedScale = 0.4 + (labState.speed / 100) * 1.4;
    polygonMirror.rotation.y += (moving?dt:0) * 5.2 * speedScale;
    opcDrum.rotation.x += (moving?dt:0) * 1.6 * speedScale;
    fuserRoller.rotation.x += (moving?dt:0) * 2.2 * speedScale;

    // Sweep laser beam horizontally across drum width
    const sweepX = Math.sin(elapsed * 4.2 * speedScale) * 0.68;
    laserBeam.position.x = sweepX * 0.5;
    laserBeam.rotation.z = sweepX * 0.52;
    const laserStrength = animState.stageIndex === 1 ? labState.manualDacByte / 255 : labState.density / 100;
    matLaserGlow.opacity = 0.15 + laserStrength * 0.82;

    // Stream digital packet cubes (0/1) from laptop -> printer controller
    for (let i = 0; i < packetCount; i++) {
      const t = ((elapsed * (0.28 * speedScale) + i / packetCount) % 1 + 1) % 1;
      const p = dataCurve.getPointAt(t);
      dummyObj.position.copy(p);
      dummyObj.rotation.set(0, elapsed * 1.5 + i, 0);
      const s = 0.75 + 0.35 * Math.sin(elapsed * 4 + i);
      dummyObj.scale.setScalar(s);
      dummyObj.updateMatrix();
      packetInstanced.setMatrixAt(i, dummyObj.matrix);
    }
    packetInstanced.instanceMatrix.needsUpdate = true;

    // Progress printed paper emerging out of the fuser slot
    if(reprinting){
      labState.printCycle=Math.min(1,labState.printCycle+dt*.25*speedScale);
      if(labState.printCycle===1)reprinting=false;
    }else if(moving)labState.printCycle=(position*.095*speedScale)%1;
    const emerge = Math.min(1, labState.printCycle * 1.25);
    printedSheet.position.z = 0.95 + emerge * 0.98;
    printedSheet.scale.y = Math.max(0.18, emerge);

    // Gentle auto-orbit in Stage 1 / Stage 3 when not dragging
    if (moving && !animState.isUserDragging && stage.orbitSpeed > 0 && performance.now()/1000 - animState.lastInteractTime > 3.5) {
      camRig.desiredTheta += stage.orbitSpeed * dt;
    }

    // Clamp camera radius strictly outside model
    const safeMin = 3.4 + animState.explodeCurrent * 1.4;
    camRig.desiredRadius = Math.max(safeMin, Math.min(camRig.maxRadius, camRig.desiredRadius));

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
    return {metrics:drawScope(elapsed)};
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
      if(id==='sampleText'){labState.sampleText=value;renderDocumentTextures();}
      if(id==='density'){labState.density=value;renderDocumentTextures();}
      if(id==='speed')labState.speed=value;
      if(id==='explode')animState.explodeTarget=labState.explode=value/100;
      if(id==='byte'){
        labState.manualDacByte=value;
        const density=Math.max(15,Math.round(value*100/255));
        setValue('density',density);
      }
    },
    action(id){if(id==='reprint'){labState.printCycle=.02;reprinting=true;}},
    seek({elapsed}){motionClock=elapsed;labState.printCycle=(elapsed*.095*(.4+labState.speed/100*1.4))%1;},
    update:animate,
    resize:handleResize,
    dispose(){
      detach();
      observer.disconnect();
      renderer.dispose();
    },
  };
}
