import {createRenderer} from '../../scene-renderer.js';
import {attachViewportGestures} from '../../scene-gestures.js';
import * as THREE from '../../vendor/three.module.js';

/* ============================================================
   شبکه عصبی چطور عبارت منطقی AND را یاد می‌گیرد؟
   - مسیر رفت (Forward) و مسیر بازخورد خطا (Feedback Loop) کاملاً مجزا هستند
   - نورون‌های چندلایه شیشه‌ای با حلقه‌های چرخان ژیروسکوپی
   - محاسبهٔ دقیق Sigmoid، تابع خطا (MSE) و پس‌انتشار گرادیان
   ============================================================ */

export const LAB_DEFAULTS = {
  learningRate: 0.80,
  sampleIndex: 3, // (1, 1) -> 1
};

export const LEGEND_DEFS = [
  { num: '۱', name: 'ورودی‌ها', role: 'x₁ و x₂ و بایاس b', tone: 'cyan' },
  { num: '۲', name: 'وزن‌ها', role: 'w₁ , w₂ , b (قابل یادگیری)', tone: 'amber' },
  { num: '۳', name: 'مسیر رفت', role: 'فیروزه‌ای / سبز (Forward)', tone: 'cyan' },
  { num: '۴', name: 'تابع سیگموید', role: 'σ(z) ∈ (0, 1)', tone: 'green' },
  { num: '۵', name: 'خطا (MSE)', role: 'L = ½(ŷ − y)²', tone: 'coral' },
  { num: '۶', name: 'مسیر بازخورد مجزا', role: 'مرجانی (Backprop)', tone: 'coral' },
];

export const STAGES = [
  {
    id: 'forward-and',
    tabKicker: 'مرحلهٔ ۱',
    tabTitle: 'ساختار و مسیر رفت',
    overline: 'مرحلهٔ ۱ · محاسبهٔ پیش‌رو',
    title: 'نورون چطور عبارت منطقی AND را حساب می‌کند؟',
    desc: 'دو ورودی باینری (x₁ و x₂) در وزن‌های خود ضرب می‌شوند و با بایاس (b) جمع می‌گردند. سپس نتیجه از تابع سیگموید عبور می‌کند تا عددی بین ۰ و ۱ به‌عنوان پیش‌بینی (ŷ) ساخته شود.',
    points: [
      'در گیت AND فقط وقتی هر دو ورودی ۱ باشند خروجی باید ۱ شود؛ در سایر حالت‌ها خروجی ۰ است.',
      'مسیر رفت با کپسول‌های نوری فیروزه‌ای از چپ به راست حرکت می‌کند.',
      'با تغییر دکمه‌های (0,0) تا (1,1) در آزمایشگاه، اعداد زنده در فرمول‌ها عوض می‌شوند.',
    ],
    cutawayNote: 'z = w₁·x₁ + w₂·x₂ + b   و   ŷ = σ(z) = 1 / (1 + e⁻ᶻ)',
    duration: 11000,
    viewLabel: 'نمای مسیر رفت',
  },
  {
    id: 'error-loop',
    tabKicker: 'مرحلهٔ ۲',
    tabTitle: 'مسیر مجزای بازخورد',
    overline: 'مرحلهٔ ۲ · پس‌انتشار خطا',
    title: 'چرا خطا از همان مسیر رفت برنمی‌گردد؟',
    desc: 'در نمایش مهندسی، مسیر رفت و مسیر بازخورد خطا کاملاً جدا هستند: پس از مقایسهٔ ŷ با پاسخ درست (y) در واحد خطا، گرادیان‌ها از طریق حلقهٔ مرجانیِ بالایی مستقیماً به حلقه‌های وزن (w₁, w₂, b) برمی‌گردند تا آن‌ها را اصلاح کنند.',
    points: [
      'واحد خطا اختلاف پیش‌بینی و هدف را می‌سنجد: L = ½(ŷ − y)².',
      'سیگنال بازخورد (δ) با قاعدهٔ زنجیره‌ای مشتق محاسبه می‌شود و مستقیماً روی وزن‌ها می‌نشیند.',
      'حلقه‌های برنجی روی ورودی‌ها همان وزن‌هایی هستند که در هر گام آموزش تنظیم می‌شوند.',
    ],
    cutawayNote: 'δ = (ŷ − y)·ŷ·(1 − ŷ)  ←  ∂L/∂wᵢ = δ·xᵢ  ←  wᵢ ← wᵢ − η·∂L/∂wᵢ',
    duration: 12000,
    viewLabel: 'حلقهٔ مجزای بازخورد',
  },
  {
    id: 'loss-landscape',
    tabKicker: 'مرحلهٔ ۳',
    tabTitle: 'کاسهٔ خطا و گرادیان',
    overline: 'مرحلهٔ ۳ · کمینه‌سازی خطا',
    title: 'گرادیان نزولی چطور بهترین وزن‌ها را پیدا می‌کند؟',
    desc: 'کاسهٔ سه‌بعدی زیر نورون نمایش مقدار خطا (MSE) نسبت به وزن‌ها است. گویِ طلایی در جهت مخالف شیب (گرادیان) به سمت کف کاسه حرکت می‌کند تا خطای تمام ۴ ردیف جدول AND به کمترین مقدار برسد.',
    points: [
      'هر چه نرخ یادگیری (η) بزرگ‌تر باشد، گام اصلاح وزن‌ها بلندتر است.',
      'با پایین آمدن گوی به کف کاسه، خطا به صفر نزدیک می‌شود.',
      'سیگنال بازخورد در بالای صحنه دقیقاً مقدار حرکت همین گوی را به وزن‌ها می‌فرستد.',
    ],
    cutawayNote: 'معیار موفقیت: خروجی برای (0,0)، (0,1)، (1,0) نزدیک ۰ و برای (1,1) نزدیک ۱ شود.',
    duration: 11000,
    viewLabel: 'منظرهٔ تابع خطا',
  },
  {
    id: 'truth-table',
    tabKicker: 'مرحلهٔ ۴',
    tabTitle: 'آموزش کامل AND',
    overline: 'مرحلهٔ ۴ · جدول درستی زنده',
    title: 'یادگیری خودکار هر ۴ حالت جدول درستی AND',
    desc: 'با تکرار چرخهٔ رفت (فیروزه‌ای) و برگشت مجزا (مرجانی)، نورون وزن‌های مثبت را روی w₁ و w₂ و یک بایاس منفی را روی b یاد می‌گیرد تا فقط در حالت (1,1) فعال شود.',
    points: [
      'تابلوی شیشه‌ای سمت راست هر ۴ ردیف جدول AND را با تیک سبز زنده نشان می‌دهد.',
      'می‌توانید دکمهٔ «بازنشانی» را بزنید و دوباره شاهد یادگیری دقیق نورون باشید.',
      'در حالت همگرا معمولاً w₁ و w₂ مثبت و b منفی (مثلاً حدود −3 تا −4) می‌شود.',
    ],
    cutawayNote: 'این پرسپترون کاملاً واقعی است و تمامی مشتق‌ها و به‌روزرسانی‌ها زنده در مرورگر محاسبه می‌شوند.',
    duration: 13000,
    viewLabel: 'نمای کامل و جدول درستی',
  },
];

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const sigmoid = (z) => 1 / (1 + Math.exp(-THREE.MathUtils.clamp(z, -12, 12)));

const AND_TABLE = [
  { x1: 0, x2: 0, y: 0, label: '(0, 0)' },
  { x1: 0, x2: 1, y: 0, label: '(0, 1)' },
  { x1: 1, x2: 0, y: 0, label: '(1, 0)' },
  { x1: 1, x2: 1, y: 1, label: '(1, 1)' },
];

class AndNeuron {
  constructor() {
    this.reset();
  }
  reset() {
    this.w1 = 0.25;
    this.w2 = -0.20;
    this.b = 0.15;
    this.epoch = 0;
    this.lastMse = 0.25;
    this.evalAll();
  }
  forward(x1, x2) {
    const z = this.w1 * x1 + this.w2 * x2 + this.b;
    const a = sigmoid(z);
    return { z, a };
  }
  evalAll() {
    let sum = 0;
    for (const r of AND_TABLE) {
      const { a } = this.forward(r.x1, r.x2);
      const e = a - r.y;
      sum += e * e;
    }
    this.lastMse = sum / AND_TABLE.length;
    return this.lastMse;
  }
  trainEpoch(lr = 0.8) {
    let g1 = 0, g2 = 0, gb = 0;
    for (const r of AND_TABLE) {
      const { a } = this.forward(r.x1, r.x2);
      const delta = (a - r.y) * a * (1 - a);
      g1 += delta * r.x1;
      g2 += delta * r.x2;
      gb += delta;
    }
    this.w1 = THREE.MathUtils.clamp(this.w1 - lr * g1, -6, 6);
    this.w2 = THREE.MathUtils.clamp(this.w2 - lr * g2, -6, 6);
    this.b = THREE.MathUtils.clamp(this.b - lr * gb, -8, 6);
    this.epoch += 1;
    return this.evalAll();
  }
}

/* ---------- بافت‌های رویه‌ای ---------- */
function createFloorTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#06101e';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(120, 178, 248, 0.10)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i += 32) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTruthBoardController() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 360;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  let lastKey = '';

  function draw(neuron, activeIdx) {
    const key = `${neuron.epoch}-${activeIdx}-${neuron.w1.toFixed(2)}-${neuron.b.toFixed(2)}`;
    if (key === lastKey) return;
    lastKey = key;

    const rAct = AND_TABLE[activeIdx];
    const { z, a } = neuron.forward(rAct.x1, rAct.x2);
    const loss = 0.5 * (a - rAct.y) * (a - rAct.y);

    ctx.fillStyle = '#071324';
    ctx.fillRect(0, 0, 512, 360);
    ctx.strokeStyle = 'rgba(114, 225, 255, 0.5)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 352);

    ctx.fillStyle = '#72e1ff';
    ctx.font = 'bold 22px "Vazirmatn", "Segoe UI", Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('تابلوی فرمول‌ها و جدول درستی AND', 256, 36);

    // Live formula panel at top
    ctx.fillStyle = 'rgba(12, 26, 46, 0.92)';
    ctx.beginPath(); ctx.roundRect(22, 50, 468, 92, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(114, 225, 255, 0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.textAlign = 'left';
    ctx.font = 'bold 16px ui-monospace, monospace';
    ctx.fillStyle = '#72e1ff';
    ctx.fillText(`z = (${neuron.w1.toFixed(2)})(${rAct.x1}) + (${neuron.w2.toFixed(2)})(${rAct.x2}) + (${neuron.b.toFixed(2)}) = ${z.toFixed(2)}`, 36, 78);
    ctx.fillStyle = '#46dd92';
    ctx.fillText(`y_hat = sigmoid(z) = ${a.toFixed(3)}   target = ${rAct.y}`, 36, 104);
    ctx.fillStyle = '#ff8089';
    ctx.fillText(`Loss = 0.5*(y_hat - y)^2 = ${loss.toFixed(3)}`, 36, 130);

    // Compact truth table below
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9eb6d8';
    ctx.font = 'bold 16px ui-monospace, monospace';
    ctx.fillText('x1    x2    y    y_hat    ok', 256, 172);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(32, 182); ctx.lineTo(480, 182); ctx.stroke();

    AND_TABLE.forEach((r, idx) => {
      const y = 216 + idx * 38;
      const { a: pa } = neuron.forward(r.x1, r.x2);
      const ok = (pa >= 0.5 ? 1 : 0) === r.y;

      if (idx === activeIdx) {
        ctx.fillStyle = 'rgba(114, 225, 255, 0.16)';
        ctx.beginPath(); ctx.roundRect(26, y - 24, 460, 32, 8); ctx.fill();
      }
      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 18px ui-monospace, monospace';
      ctx.fillText(`${r.x1}     ${r.x2}     ${r.y}     ${pa.toFixed(2)}`, 216, y);
      ctx.fillStyle = ok ? '#46dd92' : '#ff5d68';
      ctx.font = 'bold 20px "Segoe UI", sans-serif';
      ctx.fillText(ok ? '✓' : '×', 428, y);
    });

    tex.needsUpdate = true;
  }
  return { texture: tex, draw };
}

/* ---------- نورون‌های شیشه‌ای چندلایه و زیبا ---------- */
function makeJewelNeuron(colorHex, radius = 0.42, hasDoubleRing = true) {
  const g = new THREE.Group();

  // Inner crystal energy core
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: colorHex,
    emissiveIntensity: 1.35,
    roughness: 0.12,
    metalness: 0.15,
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(radius * 0.48, 1), coreMat);
  g.add(core);

  // Outer translucent glass sphere
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 32, 32),
    new THREE.MeshPhysicalMaterial({
      color: colorHex,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    })
  );
  g.add(shell);

  // Brushed gyroscopic rings
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.22, metalness: 0.88 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.18, radius * 0.075, 14, 48), ringMat);
  ring1.rotation.x = Math.PI * 0.38;
  g.add(ring1);

  let ring2 = null;
  if (hasDoubleRing) {
    ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 1.34, radius * 0.048, 12, 48),
      new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.45, roughness: 0.2 })
    );
    ring2.rotation.y = Math.PI * 0.4;
    g.add(ring2);
  }

  // Soft additive bloom halo
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.65, 20, 20),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  g.add(halo);

  return { group: g, core, coreMat, ring1, ring2, halo };
}

function makeCapsulePulse(coreHex, glowHex, r = 0.11) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.55, r * 1.8, 8, 16), new THREE.MeshBasicMaterial({ color: coreHex }));
  body.rotation.z = Math.PI / 2;
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(r * 1.95, 16, 16),
    new THREE.MeshBasicMaterial({ color: glowHex, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  g.add(body, glow);
  return g;
}

/* ---------- ساخت مسیرهای زیبا و کاملاً مجزای رفت و بازخورد ---------- */
function buildConduit(curve, colorHex, radius = 0.055, opacity = 0.58) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.42,
    roughness: 0.18,
    metalness: 0.1,
    transparent: true,
    opacity,
    clearcoat: 0.8,
  });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 52, radius, 14, false), mat);
  return { mesh, mat };
}

export function createScene({ canvas, pinsRoot }) {
  const renderer = createRenderer(THREE,{ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050e1c, 0.02);
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 160);

  // Studio lights
  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x091322, 1.0));
  const key = new THREE.DirectionalLight(0xffffff, 2.3);
  key.position.set(5, 8, 7);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x72e1ff, 1.25);
  rim.position.set(-7, 5, -5);
  scene.add(rim);
  const warm = new THREE.DirectionalLight(0xff8089, 0.85);
  warm.position.set(4, 6, -4);
  scene.add(warm);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(30, 64),
    new THREE.MeshStandardMaterial({ map: createFloorTexture(), roughness: 0.7, metalness: 0.16 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.25;
  scene.add(floor);

  const neuron = new AndNeuron();
  const truthBoard = createTruthBoardController();

  // === Hero Scene Group ===
  const root = new THREE.Group();
  scene.add(root);

  // Nodes positioned horizontally in a spacious, unmistakable engineering layout
  const posX1 = new THREE.Vector3(-4.6, 2.0, 0);
  const posX2 = new THREE.Vector3(-4.6, 0.65, 0);
  const posB = new THREE.Vector3(-4.6, -0.55, 0);
  const posSum = new THREE.Vector3(-0.7, 0.85, 0);
  const posSig = new THREE.Vector3(1.8, 0.85, 0);
  const posOut = new THREE.Vector3(4.1, 0.85, 0);
  const posErr = new THREE.Vector3(5.9, 2.45, 0); // Dedicated Error/Loss Comparator ABOVE output!

  const nX1 = makeJewelNeuron(0x38bdf8, 0.36, false); nX1.group.position.copy(posX1);
  const nX2 = makeJewelNeuron(0x38bdf8, 0.36, false); nX2.group.position.copy(posX2);
  const nB = makeJewelNeuron(0xa78bfa, 0.30, false); nB.group.position.copy(posB);
  const nSum = makeJewelNeuron(0x72e1ff, 0.72, true); nSum.group.position.copy(posSum);
  const nOut = makeJewelNeuron(0x46dd92, 0.48, true); nOut.group.position.copy(posOut);
  const nErr = makeJewelNeuron(0xff5d68, 0.44, true); nErr.group.position.copy(posErr);

  root.add(nX1.group, nX2.group, nB.group, nSum.group, nOut.group, nErr.group);

  // Sigmoid glass gate with glowing S-curve inside!
  const sigBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.96, 0.24),
    new THREE.MeshPhysicalMaterial({ color: 0x0b1a2e, roughness: 0.16, transparent: true, opacity: 0.78, clearcoat: 0.9 })
  );
  sigBox.position.copy(posSig);
  root.add(sigBox);
  const sPts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const x = THREE.MathUtils.lerp(-0.42, 0.42, t);
    const y = (sigmoid((t - 0.5) * 10) - 0.5) * 0.62;
    sPts.push(new THREE.Vector3(posSig.x + x, posSig.y + y, posSig.z + 0.14));
  }
  root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sPts), 24, 0.036, 10, false), new THREE.MeshBasicMaterial({ color: 0x46dd92 })));

  // === FORWARD CONDUITS (Left -> Right, Cyan/Green) ===
  const fwdC1 = new THREE.CatmullRomCurve3([posX1, new THREE.Vector3(-2.7, 1.85, 0.1), posSum]);
  const fwdC2 = new THREE.CatmullRomCurve3([posX2, new THREE.Vector3(-2.7, 0.72, 0.0), posSum]);
  const fwdCb = new THREE.CatmullRomCurve3([posB, new THREE.Vector3(-2.6, -0.35, -0.1), posSum]);
  const fwdSumSig = new THREE.CatmullRomCurve3([posSum, posSig]);
  const fwdSigOut = new THREE.CatmullRomCurve3([posSig, posOut]);
  const fwdOutErr = new THREE.CatmullRomCurve3([posOut, new THREE.Vector3(5.2, 1.45, 0), posErr]);

  const c1Vis = buildConduit(fwdC1, 0x38bdf8, 0.062);
  const c2Vis = buildConduit(fwdC2, 0x38bdf8, 0.062);
  const cbVis = buildConduit(fwdCb, 0xa78bfa, 0.052);
  root.add(c1Vis.mesh, c2Vis.mesh, cbVis.mesh);
  root.add(buildConduit(fwdSumSig, 0x72e1ff, 0.072).mesh);
  root.add(buildConduit(fwdSigOut, 0x46dd92, 0.072).mesh);
  root.add(buildConduit(fwdOutErr, 0xffc46b, 0.048).mesh);

  // Brass weight collars (w1, w2, b) right on the forward conduits
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.25, roughness: 0.24, metalness: 0.88 });
  const w1Pos = fwdC1.getPointAt(0.48);
  const w2Pos = fwdC2.getPointAt(0.48);
  const bPos = fwdCb.getPointAt(0.48);
  const makeCollar = (p) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.30, 28), brassMat);
    c.position.copy(p); c.rotation.z = Math.PI / 2;
    root.add(c);
    return c;
  };
  const collarW1 = makeCollar(w1Pos);
  const collarW2 = makeCollar(w2Pos);
  const collarB = makeCollar(bPos);

  // === SEPARATE OVERHEAD FEEDBACK / BACKPROP BUS (Coral/Red, distinct arched return loop!) ===
  const fbBusMain = new THREE.CatmullRomCurve3([
    posErr,
    new THREE.Vector3(3.8, 3.85, -0.55),
    new THREE.Vector3(0.4, 4.15, -0.55),
    new THREE.Vector3(-2.65, 3.65, -0.35),
    w1Pos,
  ]);
  const fbDropW2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.55, 3.68, -0.35),
    new THREE.Vector3(-2.75, 2.35, -0.45),
    w2Pos,
  ]);
  const fbDropB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.55, 3.68, -0.35),
    new THREE.Vector3(-3.05, 1.35, -0.75),
    bPos,
  ]);

  const fbMatMain = buildConduit(fbBusMain, 0xff5d68, 0.056, 0.72);
  const fbMatW2 = buildConduit(fbDropW2, 0xff5d68, 0.044, 0.62);
  const fbMatB = buildConduit(fbDropB, 0xff5d68, 0.044, 0.62);
  root.add(fbMatMain.mesh, fbMatW2.mesh, fbMatB.mesh);

  // Multiple smooth capsule pulse streams along BOTH forward and feedback paths
  const fwdPulses = [
    makeCapsulePulse(0xe0f2fe, 0x38bdf8, 0.11),
    makeCapsulePulse(0xe0f2fe, 0x38bdf8, 0.11),
    makeCapsulePulse(0xf3e8ff, 0xa78bfa, 0.095),
    makeCapsulePulse(0xdcfce7, 0x46dd92, 0.12),
  ];
  const fbPulses = [
    makeCapsulePulse(0xffe4e6, 0xff5d68, 0.115),
    makeCapsulePulse(0xffe4e6, 0xff5d68, 0.105),
    makeCapsulePulse(0xffe4e6, 0xff5d68, 0.095),
  ];
  fwdPulses.forEach((p) => root.add(p));
  fbPulses.forEach((p) => root.add(p));

  // === 3D Loss Landscape Bowl ===
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(0.3, -1.95, 1.9);
  root.add(bowlGroup);
  const bowlGeo = new THREE.PlaneGeometry(5.8, 3.4, 34, 22);
  bowlGeo.rotateX(-Math.PI / 2);
  const bp = bowlGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), z = bp.getZ(i);
    bp.setY(i, x * x * 0.09 + z * z * 0.16);
  }
  bowlGeo.computeVertexNormals();
  bowlGroup.add(new THREE.Mesh(bowlGeo, new THREE.MeshStandardMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.42 })));
  const marble = makeCapsulePulse(0xfef3c7, 0xf59e0b, 0.18);
  bowlGroup.add(marble);

  // === 3D Live Truth Table Display Board (Stage 4) ===
  const boardMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.3, 3.05),
    new THREE.MeshBasicMaterial({ map: truthBoard.texture, side: THREE.DoubleSide })
  );
  boardMesh.position.set(5.3, -0.35, 1.65);
  boardMesh.rotation.y = -0.34;
  root.add(boardMesh);

  let sampleIdx = LAB_DEFAULTS.sampleIndex;
  let clock = 0;
  let autoTimer = 0;
  let stageIdx = 0;
  let transitioning = false;
  let transT = 0;
  const fromPos = new THREE.Vector3();
  const fromTgt = new THREE.Vector3();
  const curTarget = new THREE.Vector3();

  // Smooth 360° orbit + wheel/pinch zoom + double-tap reset
  let userMoved = false;
  let orbitYaw = 0, orbitPitch = 0.2, orbitDist = 11.2;
  let tYaw = 0, tPitch = 0.2, tDist = 11.2;
  function startOrbit(){
    if(userMoved)return;
    const offset=camera.position.clone().sub(curTarget);
    orbitDist=tDist=offset.length();
    orbitYaw=tYaw=Math.atan2(offset.x,offset.z);
    orbitPitch=tPitch=Math.asin(THREE.MathUtils.clamp(offset.y/Math.max(.1,orbitDist),-.95,.95));
    userMoved=true;
  }
  const detach=attachViewportGestures(canvas,{
    orbit(dx,dy){startOrbit();tYaw-=dx*.008;tPitch=THREE.MathUtils.clamp(tPitch+dy*.007,-.35,1.35);},
    zoom(factor){startOrbit();tDist=THREE.MathUtils.clamp(tDist*factor,3.2,24);},
    reset(){userMoved=false;},
  });

  const CAM_CURVES = [
    {
      pos: new THREE.CatmullRomCurve3([new THREE.Vector3(0.9, 1.85, 11.4), new THREE.Vector3(0.6, 1.75, 11.1), new THREE.Vector3(0.4, 1.65, 11.0)]),
      tgt: new THREE.CatmullRomCurve3([new THREE.Vector3(0.8, 0.45, 0.4), new THREE.Vector3(0.7, 0.45, 0.4), new THREE.Vector3(0.6, 0.45, 0.4)]),
    },
    {
      pos: new THREE.CatmullRomCurve3([new THREE.Vector3(1.2, 3.3, 10.6), new THREE.Vector3(0.2, 3.55, 10.8), new THREE.Vector3(-0.6, 3.15, 10.4)]),
      tgt: new THREE.CatmullRomCurve3([new THREE.Vector3(0.4, 1.85, -0.2), new THREE.Vector3(0.2, 1.95, -0.2), new THREE.Vector3(-0.1, 1.85, -0.2)]),
    },
    {
      pos: new THREE.CatmullRomCurve3([new THREE.Vector3(-1.4, 1.4, 9.8), new THREE.Vector3(0.3, 1.2, 9.6), new THREE.Vector3(1.8, 1.6, 9.9)]),
      tgt: new THREE.CatmullRomCurve3([new THREE.Vector3(0.2, -0.2, 0.8), new THREE.Vector3(0.2, -0.3, 1.1), new THREE.Vector3(0.2, -0.1, 0.9)]),
    },
    {
      pos: new THREE.CatmullRomCurve3([new THREE.Vector3(-0.8, 2.5, 11.4), new THREE.Vector3(0.6, 2.3, 11.2), new THREE.Vector3(1.2, 2.4, 11.4)]),
      tgt: new THREE.CatmullRomCurve3([new THREE.Vector3(0.6, 1.15, 0.2), new THREE.Vector3(0.9, 1.15, 0.3), new THREE.Vector3(0.8, 1.15, 0.3)]),
    },
  ];

  const pinEls = new Map();
  const proj = new THREE.Vector3();
  function renderPins(list, w, h) {
    const active = new Set();
    for (const item of list) {
      active.add(item.id);
      let el = pinEls.get(item.id);
      if (!el) {
        el = document.createElement('div');
        pinsRoot.appendChild(el);
        pinEls.set(item.id, el);
      }
      el.className = `pin tone-${item.tone || 'cyan'}`;
      el.innerHTML = `<span class="pin-dot"></span><span class="pin-text"><strong>${item.title}</strong>${item.sub ? `<small>${item.sub}</small>` : ''}</span>`;
      proj.copy(item.pos).project(camera);
      const vis = item.visible !== false && proj.z >= -1 && proj.z <= 1 && proj.x >= -1 && proj.x <= 1 && proj.y >= -1 && proj.y <= 1;
      if (!vis) { el.style.opacity = '0'; continue; }
      el.style.left = `${THREE.MathUtils.clamp(((proj.x + 1) * 0.5) * w, 72, Math.max(72, w - 72)).toFixed(1)}px`;
      el.style.top = `${THREE.MathUtils.clamp(((-proj.y + 1) * 0.5) * h, 56, Math.max(56, h - 28)).toFixed(1)}px`;
      el.style.opacity = '1';
    }
    for (const [id, el] of pinEls.entries()) {
      if (!active.has(id)) el.style.opacity = '0';
    }
  }

  function resize() {
    const p = canvas.parentElement;
    const w = Math.max(1, p?.clientWidth || 800);
    const h = Math.max(1, p?.clientHeight || 450);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(canvas.parentElement || document.body);
  resize();

  function setDesiredStage(idx, { immediate = false } = {}) {
    stageIdx = THREE.MathUtils.clamp(idx, 0, STAGES.length - 1);
    userMoved = false;
    const p = CAM_CURVES[stageIdx].pos.getPointAt(0);
    const t = CAM_CURVES[stageIdx].tgt.getPointAt(0);
    if (immediate) {
      transitioning = false;
      camera.position.copy(p); curTarget.copy(t); camera.lookAt(curTarget);
    } else {
      transitioning = true; transT = 0;
      fromPos.copy(camera.position); fromTgt.copy(curTarget);
    }
  }

  function update(dt, { stageIndex, progress, lr = 0.8, motion = true }) {
    if(motion)clock += dt;

    // Auto-train smoothly on Stage 4 so the user sees all 4 AND rows turn green!
    if (stageIndex === 3 && neuron.epoch < 60) {
      autoTimer += dt;
      if (autoTimer >= 0.45) {
        autoTimer = 0;
        neuron.trainEpoch(lr);
      }
    }

    const r = AND_TABLE[sampleIdx];
    const { z, a } = neuron.forward(r.x1, r.x2);
    const loss = 0.5 * (a - r.y) * (a - r.y);
    const delta = (a - r.y) * a * (1 - a);

    truthBoard.draw(neuron, sampleIdx);

    // Rotate jewel gyroscopic rings smoothly
    [nX1, nX2, nB, nSum, nOut, nErr].forEach((n, i) => {
      n.core.rotation.y = clock * (0.7 + i * 0.12);
      n.ring1.rotation.z = clock * (0.45 + (i % 2) * 0.25);
      if (n.ring2) n.ring2.rotation.x = -clock * 0.6;
    });

    // Live emissive feedback from real input/output values
    nX1.coreMat.emissiveIntensity = 0.4 + r.x1 * 1.4;
    nX2.coreMat.emissiveIntensity = 0.4 + r.x2 * 1.4;
    nOut.coreMat.emissiveIntensity = 0.35 + a * 1.75;
    nErr.coreMat.emissiveIntensity = 0.35 + Math.min(2.0, loss * 6.0);

    // Conduit colors reflect weight sign dynamically
    const setWColor = (cVis, w) => {
      const hex = w >= 0 ? 0x38bdf8 : 0xff5d68;
      cVis.mat.color.setHex(hex);
      cVis.mat.emissive.setHex(hex);
    };
    setWColor(c1Vis, neuron.w1);
    setWColor(c2Vis, neuron.w2);
    setWColor(cbVis, neuron.b);

    // Visibility per stage
    const showFb = stageIndex >= 1;
    fbMatMain.mesh.visible = fbMatW2.mesh.visible = fbMatB.mesh.visible = showFb;
    nErr.group.visible = showFb;
    bowlGroup.visible = stageIndex >= 2;
    boardMesh.visible = true;

    // Animate forward pulse stream
    const tF = (clock * 0.42) % 1.0;
    fwdPulses[0].position.copy(fwdC1.getPointAt(tF));
    fwdPulses[1].position.copy(fwdC2.getPointAt((tF + 0.18) % 1.0));
    fwdPulses[2].position.copy(fwdCb.getPointAt((tF + 0.35) % 1.0));
    fwdPulses[3].position.copy(fwdSigOut.getPointAt((tF + 0.6) % 1.0));

    // Animate dedicated overhead feedback pulse stream
    fbPulses.forEach((p, idx) => {
      p.visible = showFb;
      if (!showFb) return;
      const tB = (clock * 0.45 + idx * 0.33) % 1.0;
      if (idx === 0) p.position.copy(fbBusMain.getPointAt(tB));
      else if (idx === 1) p.position.copy(fbDropW2.getPointAt(tB));
      else p.position.copy(fbDropB.getPointAt(tB));
    });

    // Loss marble moves toward bowl center as real MSE approaches 0
    const lossNorm = THREE.MathUtils.clamp(neuron.lastMse / 0.25, 0, 1);
    const mx = Math.cos(clock * 0.7) * (lossNorm * 2.2);
    const mz = Math.sin(clock * 0.7) * (lossNorm * 1.25);
    marble.position.set(mx, mx * mx * 0.09 + mz * mz * 0.16 + 0.2, mz);

    // Camera tracking (respects free user orbit & zoom smoothly)
    const cPos = CAM_CURVES[stageIndex].pos.getPointAt(easeInOutCubic(progress)).clone();
    const cTgt = CAM_CURVES[stageIndex].tgt.getPointAt(easeInOutCubic(progress)).clone();
    if (camera.aspect < 0.9) cPos.sub(cTgt).multiplyScalar(1.42).add(cTgt);

    if (userMoved) {
      orbitYaw = THREE.MathUtils.lerp(orbitYaw, tYaw, Math.min(1, dt * 10));
      orbitPitch = THREE.MathUtils.lerp(orbitPitch, tPitch, Math.min(1, dt * 10));
      orbitDist = THREE.MathUtils.lerp(orbitDist, tDist, Math.min(1, dt * 10));
      const cp = Math.cos(orbitPitch);
      camera.position.set(
        curTarget.x + orbitDist * cp * Math.sin(orbitYaw),
        curTarget.y + orbitDist * Math.sin(orbitPitch),
        curTarget.z + orbitDist * cp * Math.cos(orbitYaw)
      );
    } else if (transitioning) {
      transT += dt / 0.8;
      const e = easeInOutCubic(Math.min(1, transT));
      camera.position.lerpVectors(fromPos, cPos, e);
      curTarget.lerpVectors(fromTgt, cTgt, e);
      if (transT >= 1) transitioning = false;
    } else {
      camera.position.lerp(cPos, Math.min(1, dt * 6));
      curTarget.lerp(cTgt, Math.min(1, dt * 6));
    }
    camera.lookAt(curTarget);

    // Pins
    const pins = [
      { id: 'p-x1', title: `x₁ = ${r.x1}`, sub: `w₁ = ${neuron.w1.toFixed(2)}`, pos: posX1.clone().add(new THREE.Vector3(0, 0.65, 0)), tone: 'cyan' },
      { id: 'p-x2', title: `x₂ = ${r.x2}`, sub: `w₂ = ${neuron.w2.toFixed(2)}`, pos: posX2.clone().add(new THREE.Vector3(-0.2, 0.55, 0)), tone: 'cyan' },
      { id: 'p-b', title: `بایاس b`, sub: neuron.b.toFixed(2), pos: posB.clone().add(new THREE.Vector3(0, -0.58, 0)), tone: 'violet' },
      { id: 'p-sum', title: 'جمع وزن‌دار Σ', sub: `z = ${z.toFixed(2)}`, pos: posSum.clone().add(new THREE.Vector3(0, 1.15, 0)), tone: 'cyan' },
      { id: 'p-sig', title: 'سیگموید σ(z)', sub: `ŷ = ${a.toFixed(2)}`, pos: posSig.clone().add(new THREE.Vector3(0, -0.82, 0)), tone: 'green' },
    ];
    if (showFb) {
      pins.push(
        { id: 'p-err', title: 'واحد خطا (Loss)', sub: `L = ${loss.toFixed(3)}`, pos: posErr.clone().add(new THREE.Vector3(0, 0.78, 0)), tone: 'coral' },
        { id: 'p-fb', title: 'مسیر مجزای بازخورد', sub: 'اصلاح وزن‌ها (∂L/∂w)', pos: new THREE.Vector3(0.4, 4.45, -0.55), tone: 'coral' }
      );
    }

    const pEl = canvas.parentElement;
    renderer.render(scene, camera);
    renderPins(pins, pEl?.clientWidth || 800, pEl?.clientHeight || 450);

    return {
      transitioning,
      viewLabel: STAGES[stageIndex].viewLabel,
      metrics: {
        loss: neuron.lastMse,
        epoch: neuron.epoch,
        predictionText: `ورودی ${r.label} ← خروجی: ${a.toFixed(2)} (هدف: ${r.y})`,
        mathZ: `z = (${neuron.w1.toFixed(2)})(${r.x1}) + (${neuron.w2.toFixed(2)})(${r.x2}) + (${neuron.b.toFixed(2)}) = ${z.toFixed(2)}`,
        mathA: `ŷ = σ(${z.toFixed(2)}) = ${a.toFixed(3)}`,
        mathL: `L = ½(${a.toFixed(2)} − ${r.y})² = ${loss.toFixed(3)}  |  δ = ${delta.toFixed(3)}`,
        mathW: `w₁=${neuron.w1.toFixed(2)}  w₂=${neuron.w2.toFixed(2)}  b=${neuron.b.toFixed(2)}`,
      },
    };
  }

  return {
    setDesiredStage,
    cancelTransition: () => { transitioning = false; },
    trainStep: (lr) => { neuron.trainEpoch(lr); },
    resetWeights: () => { neuron.reset(); },
    setSample: (idx) => { sampleIdx = THREE.MathUtils.clamp(idx, 0, AND_TABLE.length - 1); },
    update,
    dispose(){detach();resizeObserver.disconnect();renderer.dispose();},
  };
}
