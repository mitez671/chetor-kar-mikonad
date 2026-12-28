import {createRenderer} from '../../scene-renderer.js';
import {attachViewportGestures} from '../../scene-gestures.js';
import * as THREE from '../../vendor/three.module.js';

/* ============================================================
   تلویزیون LED چگونه تصویر می‌سازد؟
   صحنه، مراحل، متن‌ها و مسیر دوربین در همین ماژول است.
   همهٔ هندسه‌ها و تصویر با کد ساخته می‌شوند.
   ============================================================ */

const REF_ASPECT = 16 / 9;
const SCREEN_W = 16;
const SCREEN_H = 9;
const SCREEN_CY = 0.1;
const FLOOR_Y = -5.68;
const GRID_X = 100;
const GRID_Y = 56;
const TARGET_COL = 68;
const TARGET_ROW_TOP = 22;
const TARGET_U = (TARGET_COL + 0.5) / GRID_X;
const TARGET_V = 1 - (TARGET_ROW_TOP + 0.5) / GRID_Y;
const TARGET_CELL = new THREE.Vector2(TARGET_COL, GRID_Y - 1 - TARGET_ROW_TOP);
const TARGET_P = new THREE.Vector3(-8 + SCREEN_W * TARGET_U, SCREEN_CY + (TARGET_V - 0.5) * SCREEN_H, 0.036);
const LAYER_W = 9.2;
const LAYER_H = 5.0;
const ORIGIN = new THREE.Vector3(0, 0, 0);

export const LAB_LIMITS = { backlightMin: 15, backlightMax: 100, defaultBacklight: 85 };
export const PRESETS = {
  red: [100, 0, 0],
  all: [88, 88, 88],
};

export const LAYER_DEFS = [
  { key: 'led', num: '۱', name: 'آرایهٔ LED سفید', role: 'نور سفید را می‌سازد', tone: 'tone-amber', accent: 0xffd27a, closedZ: -0.275, explodedZ: -2.25, thick: 0.1 },
  { key: 'diffuser', num: '۲', name: 'پخش‌کنندهٔ نور', role: 'نور را یکنواخت می‌کند', tone: 'tone-snow', accent: 0xdcecff, closedZ: -0.165, explodedZ: -1.35, thick: 0.065 },
  { key: 'backpol', num: '۳', name: 'قطبندهٔ پشتی', role: 'جهت نوسان نور را تنظیم می‌کند', tone: 'tone-blue', accent: 0x7db1ff, closedZ: -0.055, explodedZ: -0.45, thick: 0.04 },
  { key: 'lc', num: '۴', name: 'لایهٔ کریستال مایع', role: 'عبور نور را کنترل می‌کند', tone: 'tone-teal', accent: 0x66e3da, closedZ: 0.055, explodedZ: 0.45, thick: 0.06 },
  { key: 'rgb', num: '۵', name: 'فیلترهای رنگی RGB', role: 'رنگ را می‌سازد', tone: 'tone-pink', accent: 0xff9fc4, closedZ: 0.165, explodedZ: 1.35, thick: 0.035 },
  { key: 'frontpol', num: '۶', name: 'قطبندهٔ جلویی', role: 'نور کنترل‌شده را عبور می‌دهد', tone: 'tone-cyan', accent: 0x8bd8ff, closedZ: 0.275, explodedZ: 2.25, thick: 0.03 },
];

export const STAGES = [
  {
    id: 'signal',
    overline: 'مرحلهٔ ۱ · سیگنال و داده',
    tabKicker: 'از کابل تا پنل',
    tabTitle: 'از HDMI تا پنل',
    duration: 13000,
    title: 'تصویر چگونه به پنل می‌رسد؟',
    desc: 'تصویر از دستگاه پخش‌کننده وارد درگاه HDMI می‌شود. برد اصلی داده‌های دیجیتال را به فرمان‌های روشن و خاموش تبدیل می‌کند و آن‌ها را از راه کابل‌های تخت به مدار کنترل پنل می‌رساند. پالس‌های آبی مسیر داده‌اند و نور سفید، نور پس‌زمینه را نشان می‌دهد.',
    points: [
      'کابل HDMI تصویر و صدا را وارد تلویزیون می‌کند.',
      'برد اصلی پالس‌های داده را می‌سازد و می‌فرستد.',
      'کابل تخت فرمان‌ها را به مدار کنترل پنل (T-CON) می‌برد.',
    ],
  },
  {
    id: 'pixel',
    overline: 'مرحلهٔ ۲ · پیکسل و زیرپیکسل',
    tabKicker: 'سفر به درون تصویر',
    tabTitle: 'پیکسل از نزدیک',
    duration: 10500,
    title: 'یک پیکسل را از نزدیک ببین',
    desc: 'دوربین روی یک پیکسل از تصویر قفل می‌کند و نزدیک می‌شود. هر پیکسل از سه زیرپیکسل کنار هم ساخته شده است: قرمز، سبز و آبی. با تغییر شدت هر کانال، همان زیرپیکسل روشن‌تر یا کم‌نورتر می‌شود و رنگ ترکیبی پیکسل عوض می‌شود.',
    points: [
      'مرکز زوم ثابت است؛ همین پیکسل از تصویر انتخاب شده است.',
      'چشم ما سه نور کنار هم را با هم یک رنگ می‌بیند.',
      'بیشترِ رنگ‌های صفحه از ترکیب همین سه کانال ساخته می‌شود.',
    ],
  },
  {
    id: 'light',
    overline: 'مرحلهٔ ۳ · نور و لایه‌ها',
    tabKicker: 'نمای برش پنل',
    tabTitle: 'نور از کجا؟',
    duration: 15500,
    title: 'نور از کجا می‌آید؟',
    desc: 'پنل از چند لایهٔ نازک ساخته شده است. LEDهای سفید در پشت، نور می‌سازند. پخش‌کنندهٔ نور آن را یکنواخت می‌کند و قطبندهٔ پشتی جهت نوسان نور را تنظیم می‌کند. کریستال مایع مثل یک شیر، مقدار عبور نور را برای هر زیرپیکسل تنظیم می‌کند. فیلترهای رنگی نور را به قرمز، سبز و آبی تبدیل می‌کنند و قطبندهٔ جلویی نور کنترل‌شده را بیرون می‌فرستد.',
    points: [
      'نور سفید از LEDها آغاز می‌شود و از هر شش لایه می‌گذرد.',
      'کریستال مایع نوری که عبور می‌دهد را کم یا زیاد می‌کند.',
      'فیلتر رنگی رنگ را می‌سازد؛ شدت نور همچنان به کریستال مایع بستگی دارد.',
    ],
    cutawayNote: 'چیدمان قطعات و ضخامت لایه‌ها برای آموزش بزرگ‌نمایی شده‌اند. در واقعیت فاصلهٔ لایه‌ها بسیار کمتر است و لایهٔ کریستال مایع از یک تار مو هم نازک‌تر است.',
  },
  {
    id: 'lab',
    overline: 'مرحلهٔ ۴ · آزمایش تعاملی',
    tabKicker: 'یادگیری با آزمایش',
    tabTitle: 'آزمایش رنگ و نور',
    duration: 12500,
    title: 'آزمایش روشنایی و رنگ',
    desc: 'حالا تلویزیون را از روبه‌رو می‌بینیم. اسلایدر نور پس‌زمینه، روشنایی LEDهای سفید پشت پنل و در نتیجه روشنایی کل تصویر را کم و زیاد می‌کند. اسلایدرهای RGB رنگ پیکسل انتخابی را عوض می‌کنند. حالت «فقط قرمز» را با «هر سه کانال» مقایسه کن.',
    points: [
      'کاهش نور پس‌زمینه، همهٔ رنگ‌ها را کم‌نور می‌کند؛ نه فقط یک کانال را.',
      'اگر کانال سبز و آبی صفر باشند، پیکسل فقط قرمز می‌ماند.',
      'هر سه کانال با هم، نور روشن‌تر و نزدیک به سفید می‌سازند.',
    ],
  },
];

/* ---------- ابزارهای ریاضی ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const smoother = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- شکل‌های گرد ---------- */
function traceRoundedRect(path, w, h, r, cx = 0, cy = 0, clockwise = false) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const rr = Math.min(r, w / 2, h / 2);
  if (!clockwise) {
    path.moveTo(x + rr, y);
    path.lineTo(x + w - rr, y);
    path.quadraticCurveTo(x + w, y, x + w, y + rr);
    path.lineTo(x + w, y + h - rr);
    path.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    path.lineTo(x + rr, y + h);
    path.quadraticCurveTo(x, y + h, x, y + h - rr);
    path.lineTo(x, y + rr);
    path.quadraticCurveTo(x, y, x + rr, y);
  } else {
    path.moveTo(x + rr, y);
    path.quadraticCurveTo(x, y, x, y + rr);
    path.lineTo(x, y + h - rr);
    path.quadraticCurveTo(x, y + h, x + rr, y + h);
    path.lineTo(x + w - rr, y + h);
    path.quadraticCurveTo(x + w, y + h, x + w, y + h - rr);
    path.lineTo(x + w, y + rr);
    path.quadraticCurveTo(x + w, y, x + w - rr, y);
  }
  path.closePath();
  return path;
}
function roundedRectShape(w, h, r, cx = 0, cy = 0) {
  return traceRoundedRect(new THREE.Shape(), w, h, r, cx, cy, false);
}
function roundedRectPoints(w, h, r, cx = 0, cy = 0, seg = 6) {
  const pts = [];
  const corners = [
    [cx + w / 2 - r, cy - h / 2 + r, -Math.PI / 2],
    [cx + w / 2 - r, cy + h / 2 - r, 0],
    [cx - w / 2 + r, cy + h / 2 - r, Math.PI / 2],
    [cx - w / 2 + r, cy - h / 2 + r, Math.PI],
  ];
  for (const [x, y, a0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      pts.push(new THREE.Vector3(x + Math.cos(a) * r, y + Math.sin(a) * r, 0));
    }
  }
  return pts;
}
function slabGeometry(w, h, r, depth, curveSegments = 10) {
  const geo = new THREE.ExtrudeGeometry(roundedRectShape(w, h, r), { depth, bevelEnabled: false, curveSegments });
  geo.translate(0, 0, -depth / 2);
  return geo;
}
function roundedPlateGeometry(w, h, r, curveSegments = 10) {
  return new THREE.ShapeGeometry(roundedRectShape(w, h, r), curveSegments);
}
function outlineLoop(w, h, r, cx = 0, cy = 0, z = 0) {
  const pts = roundedRectPoints(w, h, r, cx, cy, 6).map((p) => p.setZ(z));
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  return new THREE.LineLoop(geo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }));
}

/* ---------- بافت‌های ساخته‌شده با Canvas ---------- */
function makeCanvasTexture(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}
function makeGlowTexture() {
  return makeCanvasTexture(128, 128, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.22, 'rgba(255,255,255,.82)');
    g.addColorStop(0.55, 'rgba(255,255,255,.22)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });
}
function makeFloorGlowTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(1, 0.5);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.48);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(0.32, 'rgba(255,255,255,.42)');
    g.addColorStop(0.7, 'rgba(255,255,255,.1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}
function makeLineTexture(colorA, colorB, vertical = false, count = 8) {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    if (vertical) {
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = i % 2 ? colorA : colorB;
        ctx.fillRect((i / count) * w, 0, w / count + 0.5, h);
      }
    } else {
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = i % 2 ? colorA : colorB;
        ctx.fillRect(0, (i / count) * h, w, h / count + 0.5);
      }
    }
  });
}

/* ---------- تصویر ساده و رنگی تلویزیون ---------- */
function drawSoftCloud(ctx, cx, cy, rx, ry, rgb, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.55, `rgba(${rgb},${alpha * 0.55})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBalloon(ctx, cx, cy, s, palette, tilt = 0) {
  const w = 112 * s;
  const h = 122 * s;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,238,210,.72)';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(-w * 0.24, h * 0.9);
  ctx.lineTo(-w * 0.2, h * 1.26);
  ctx.moveTo(w * 0.24, h * 0.9);
  ctx.lineTo(w * 0.2, h * 1.26);
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 1.26);
  ctx.stroke();
  ctx.fillStyle = '#7c4d30';
  ctx.beginPath();
  ctx.roundRect(-w * 0.23, h * 1.24, w * 0.46, h * 0.28, 5 * s);
  ctx.fill();
  ctx.fillStyle = '#c98d54';
  ctx.beginPath();
  ctx.roundRect(-w * 0.26, h * 1.22, w * 0.52, h * 0.09, 4 * s);
  ctx.fill();

  const envelope = () => {
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.bezierCurveTo(w * 0.82, -h, w * 1.04, -h * 0.5, w, 0);
    ctx.bezierCurveTo(w * 0.96, h * 0.44, w * 0.4, h * 0.86, 0, h);
    ctx.bezierCurveTo(-w * 0.4, h * 0.86, -w * 0.96, h * 0.44, -w, 0);
    ctx.bezierCurveTo(-w * 1.04, -h * 0.5, -w * 0.82, -h, 0, -h);
    ctx.closePath();
  };
  ctx.save();
  envelope();
  ctx.clip();
  const bands = palette.length;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = palette[i];
    ctx.fillRect(-w + (2 * w * i) / bands - 1, -h * 1.08, (2 * w) / bands + 2, h * 2.22);
  }
  const shade = ctx.createLinearGradient(-w, 0, w, 0);
  shade.addColorStop(0, 'rgba(255,255,255,.28)');
  shade.addColorStop(0.32, 'rgba(255,255,255,.06)');
  shade.addColorStop(0.66, 'rgba(10,14,40,.06)');
  shade.addColorStop(1, 'rgba(8,12,35,.38)');
  ctx.fillStyle = shade;
  ctx.fillRect(-w * 1.1, -h * 1.1, w * 2.2, h * 2.3);
  const vshade = ctx.createLinearGradient(0, -h, 0, h);
  vshade.addColorStop(0, 'rgba(255,255,255,.12)');
  vshade.addColorStop(0.55, 'rgba(0,0,0,0)');
  vshade.addColorStop(1, 'rgba(10,15,40,.26)');
  ctx.fillStyle = vshade;
  ctx.fillRect(-w * 1.1, -h * 1.1, w * 2.2, h * 2.3);
  ctx.strokeStyle = 'rgba(255,255,255,.28)';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.22, w * 0.52, h * 0.1, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  envelope();
  ctx.strokeStyle = 'rgba(12,16,44,.34)';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
  const bg = ctx.createRadialGradient(0, h * 0.98, 0, 0, h * 0.98, 16 * s);
  bg.addColorStop(0, 'rgba(255,224,150,.85)');
  bg.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(0, h * 0.98, 16 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function buildPicture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 900;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const rng = mulberry32(20261227);
  const W = canvas.width;
  const H = canvas.height;

  // آسمان غروب
  const sky = ctx.createLinearGradient(0, 0, 0, 565);
  sky.addColorStop(0, '#0d1747');
  sky.addColorStop(0.24, '#1b327a');
  sky.addColorStop(0.48, '#3d5ba8');
  sky.addColorStop(0.66, '#b36b90');
  sky.addColorStop(0.81, '#ef8967');
  sky.addColorStop(0.93, '#ffb566');
  sky.addColorStop(1, '#ffd17b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // ستاره‌ها
  for (let i = 0; i < 80; i++) {
    const x = rng() * W;
    const y = rng() * 300;
    const r = 0.7 + rng() * 1.7;
    ctx.fillStyle = `rgba(255,244,224,${0.18 + rng() * 0.5 * (1 - y / 360)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // ابرها
  drawSoftCloud(ctx, 270, 250, 190, 30, '255,196,196', 0.34);
  drawSoftCloud(ctx, 105, 300, 150, 22, '255,214,176', 0.3);
  drawSoftCloud(ctx, 650, 320, 150, 18, '255,176,164', 0.3);
  drawSoftCloud(ctx, 1440, 255, 170, 20, '255,192,184', 0.3);
  drawSoftCloud(ctx, 1375, 420, 220, 25, '255,207,150', 0.34);
  drawSoftCloud(ctx, 760, 440, 190, 18, '255,180,140', 0.3);

  // هاله و قرص خورشید
  const sunX = 1100;
  const sunY = 322;
  const halo = ctx.createRadialGradient(sunX, sunY, 90, sunX, sunY, 460);
  halo.addColorStop(0, 'rgba(255,202,118,.58)');
  halo.addColorStop(0.34, 'rgba(255,168,108,.27)');
  halo.addColorStop(0.7, 'rgba(255,140,120,.08)');
  halo.addColorStop(1, 'rgba(255,140,120,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(560, 0, 1100, 700);
  const sun = ctx.createRadialGradient(sunX, sunY - 8, 10, sunX, sunY, 134);
  sun.addColorStop(0, '#fff9e2');
  sun.addColorStop(0.34, '#ffe493');
  sun.addColorStop(0.66, '#ffbe59');
  sun.addColorStop(0.9, '#ff974b');
  sun.addColorStop(1, '#ff7e48');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 132, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,244,210,.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 148, 0.15, 1.45);
  ctx.stroke();

  // پرنده‌ها
  ctx.strokeStyle = 'rgba(22,30,72,.7)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  for (const [bx, by, bs] of [[835, 255, 1], [900, 292, 0.8], [952, 272, 0.62], [772, 300, 0.7], [1295, 208, 0.58]]) {
    ctx.beginPath();
    ctx.moveTo(bx - 15 * bs, by - 5 * bs);
    ctx.quadraticCurveTo(bx - 6 * bs, by - 10 * bs, bx, by);
    ctx.quadraticCurveTo(bx + 7 * bs, by - 10 * bs, bx + 17 * bs, by - 4 * bs);
    ctx.stroke();
  }

  // کوه‌های دور و نزدیک
  const far = ctx.createLinearGradient(0, 400, 0, 560);
  far.addColorStop(0, '#54418a');
  far.addColorStop(1, '#7d5482');
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(0, 522);
  ctx.lineTo(160, 438);
  ctx.lineTo(300, 486);
  ctx.lineTo(470, 402);
  ctx.lineTo(640, 488);
  ctx.lineTo(810, 452);
  ctx.lineTo(990, 496);
  ctx.lineTo(1170, 446);
  ctx.lineTo(1370, 482);
  ctx.lineTo(1510, 432);
  ctx.lineTo(1600, 462);
  ctx.lineTo(1600, 570);
  ctx.lineTo(0, 570);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,213,220,.5)';
  for (const [px, py, pw] of [[470, 402, 30], [160, 438, 22], [1510, 432, 22]]) {
    ctx.beginPath();
    ctx.moveTo(px, py - 3);
    ctx.lineTo(px - pw, py + 36);
    ctx.lineTo(px - pw * 0.35, py + 25);
    ctx.lineTo(px, py + 44);
    ctx.lineTo(px + pw * 0.4, py + 24);
    ctx.lineTo(px + pw, py + 35);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#29275c';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(120, 498);
  ctx.lineTo(260, 534);
  ctx.lineTo(400, 510);
  ctx.lineTo(560, 552);
  ctx.lineTo(740, 514);
  ctx.lineTo(900, 548);
  ctx.lineTo(1050, 520);
  ctx.lineTo(1230, 550);
  ctx.lineTo(1420, 508);
  ctx.lineTo(1600, 548);
  ctx.lineTo(1600, 575);
  ctx.lineTo(0, 575);
  ctx.closePath();
  ctx.fill();

  // دریاچه
  const lake = ctx.createLinearGradient(0, 545, 0, 800);
  lake.addColorStop(0, '#37a2a5');
  lake.addColorStop(0.36, '#197a8f');
  lake.addColorStop(0.76, '#0d4f6d');
  lake.addColorStop(1, '#092f4e');
  ctx.fillStyle = lake;
  ctx.fillRect(0, 548, W, 270);
  ctx.fillStyle = 'rgba(255,214,160,.28)';
  ctx.fillRect(0, 548, W, 3);
  // موج‌های کوچک
  for (let i = 0; i < 95; i++) {
    const y = 566 + rng() * 215;
    const x = rng() * W;
    const w = 26 + rng() * 120;
    const a = 0.05 + rng() * 0.13;
    ctx.fillStyle = i % 3 === 0 ? `rgba(255,204,160,${a})` : `rgba(180,245,240,${a})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w, 1.6 + rng() * 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // بازتاب خورشید روی آب
  for (let i = 0; i < 31; i++) {
    const t = i / 30;
    const y = 564 + t * 176;
    const half = (1 - t * 0.72) * (128 - 46 * ((i % 3) / 3));
    const x = sunX + Math.sin(i * 1.7) * 16 * (1 - t * 0.5);
    ctx.fillStyle = `rgba(255,${Math.round(206 - 54 * t)},${Math.round(118 - 34 * t)},${0.6 * (1 - t * 0.7)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, half, 4.2 + 1.4 * Math.sin(i * 1.3), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 17; i++) {
    const t = i / 16;
    ctx.fillStyle = `rgba(255,239,190,${0.62 * (1 - t * 0.8)})`;
    ctx.beginPath();
    ctx.ellipse(sunX + Math.sin(i * 2.1) * 8, 566 + t * 150, (1 - t * 0.76) * 58, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // تپه‌های پیش‌زمینه
  const hillBack = ctx.createLinearGradient(0, 670, 0, 850);
  hillBack.addColorStop(0, '#156266');
  hillBack.addColorStop(1, '#0c3d4a');
  ctx.fillStyle = hillBack;
  ctx.beginPath();
  ctx.moveTo(0, 706);
  ctx.bezierCurveTo(230, 668, 400, 690, 600, 728);
  ctx.bezierCurveTo(800, 766, 1010, 700, 1220, 728);
  ctx.bezierCurveTo(1390, 750, 1500, 712, 1600, 688);
  ctx.lineTo(1600, 900);
  ctx.lineTo(0, 900);
  ctx.closePath();
  ctx.fill();
  const hillFront = ctx.createLinearGradient(0, 730, 0, 910);
  hillFront.addColorStop(0, '#0f4b56');
  hillFront.addColorStop(0.55, '#0a2f40');
  hillFront.addColorStop(1, '#061c2c');
  ctx.fillStyle = hillFront;
  ctx.beginPath();
  ctx.moveTo(0, 772);
  ctx.bezierCurveTo(240, 730, 470, 806, 720, 782);
  ctx.bezierCurveTo(980, 756, 1190, 822, 1420, 780);
  ctx.bezierCurveTo(1500, 766, 1560, 756, 1600, 752);
  ctx.lineTo(1600, 900);
  ctx.lineTo(0, 900);
  ctx.closePath();
  ctx.fill();
  // علف‌ها و گل‌ها
  for (let i = 0; i < 170; i++) {
    const x = rng() * W;
    const baseY = 748 + rng() * 150;
    const bh = 12 + rng() * 26;
    ctx.strokeStyle = `rgba(${60 + rng() * 40},${150 + rng() * 50},${130 + rng() * 40},${0.16 + rng() * 0.26})`;
    ctx.lineWidth = 1.4 + rng() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + (rng() - 0.5) * 14, baseY - bh * 0.6, x + (rng() - 0.5) * 28, baseY - bh);
    ctx.stroke();
  }
  const flowerColors = ['#ff8b8b', '#ffd166', '#ffa3bd', '#8cf0e0', '#fff0d0'];
  for (let i = 0; i < 58; i++) {
    const side = rng() < 0.5 ? rng() * 560 : 1040 + rng() * 560;
    const y = 748 + rng() * 145;
    const r = 3 + rng() * 5.5;
    const c = flowerColors[Math.floor(rng() * flowerColors.length)];
    ctx.fillStyle = c;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + rng();
      ctx.beginPath();
      ctx.arc(side + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe7a6';
    ctx.beginPath();
    ctx.arc(side, y, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  // بادکنک‌های هوایی
  drawBalloon(ctx, 408, 268, 1.0, ['#ff6b6b', '#ffd166', '#2ec4b6', '#fef3df', '#ff8fab', '#ff7b54', '#5ecbf0'], -0.05);
  drawBalloon(ctx, 694, 214, 0.43, ['#ffcf6b', '#ff7d8f', '#fef3df', '#3fc8c0'], 0.06);
  drawBalloon(ctx, 164, 420, 0.31, ['#67d5f2', '#fef3df', '#ff8a76'], -0.08);
  drawBalloon(ctx, 878, 478, 0.2, ['#ffb35c', '#ff7185', '#fff0d9'], 0.04);

  const px = Math.floor(TARGET_U * W);
  const py = Math.floor((1 - TARGET_V) * H);
  const data = ctx.getImageData(px, py, 1, 1).data;
  return { canvas, pixel: [data[0], data[1], data[2]] };
}

/* ---------- بافت بردها، قاب پشتی و لایه‌ها ---------- */
function makePcbTexture(kind) {
  const isMain = kind === 'main';
  const W = 768;
  const H = isMain ? 548 : 410;
  const rng = mulberry32(isMain ? 41 : 77);
  return makeCanvasTexture(W, H, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, isMain ? '#115148' : '#0e3968');
    g.addColorStop(0.55, isMain ? '#0b3d3a' : '#0b2b51');
    g.addColorStop(1, isMain ? '#062a29' : '#071e3c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(190,255,235,${0.02 + rng() * 0.04})`;
      ctx.fillRect(rng() * W, rng() * H, 1.5, 1.5);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < (isMain ? 56 : 34); i++) {
      let x = 30 + rng() * (W - 60);
      let y = 40 + rng() * (H - 100);
      let dir = Math.floor(rng() * 4);
      const gold = rng() < 0.28;
      ctx.strokeStyle = gold ? `rgba(236,183,88,${0.35 + rng() * 0.3})` : `rgba(98,214,183,${0.18 + rng() * 0.24})`;
      ctx.lineWidth = 1 + rng() * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      const segs = 2 + Math.floor(rng() * 3);
      for (let s = 0; s < segs; s++) {
        const len = 24 + rng() * 84;
        const nd = (dir + (rng() < 0.5 ? 1 : 3)) % 4;
        if (dir === 0) x += len; else if (dir === 1) y += len; else if (dir === 2) x -= len; else y -= len;
        x = clamp(x, 20, W - 20);
        y = clamp(y, 70, H - 36);
        ctx.lineTo(x, y);
        dir = nd;
      }
      ctx.stroke();
      if (rng() < 0.7) {
        ctx.fillStyle = 'rgba(240,196,110,.72)';
        ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(6,18,18,.9)';
        ctx.beginPath(); ctx.arc(x, y, 1.1, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(232,244,255,.8)';
    ctx.font = '700 21px Arial, sans-serif';
    ctx.fillText(isMain ? 'MAIN BOARD  ·  NURA 4K' : 'T-CON  ·  PANEL CONTROL', 26, 36);
    ctx.font = '600 12px Arial, sans-serif';
    ctx.fillStyle = 'rgba(220,238,255,.52)';
    ctx.fillText(isMain ? 'HDMI IN  →  VIDEO PROCESSOR  →  PANEL' : 'TIMING CONTROLLER  ·  ROW / COLUMN DRIVERS', 27, 56);
    const chipX = W * 0.44;
    const chipY = H * 0.56;
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = 'rgba(240,200,120,.85)';
      ctx.fillRect(chipX - 90 + i * 13, chipY + 64, 5, 13);
      ctx.fillRect(chipX - 90 + i * 13, chipY - 77, 5, 13);
      ctx.fillRect(chipX - 116, chipY - 55 + i * 9, 13, 5);
      ctx.fillRect(chipX + 103, chipY - 55 + i * 9, 13, 5);
    }
    for (let i = 0; i < 20; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(244,190,90,.85)' : 'rgba(255,224,150,.9)';
      ctx.fillRect(30 + i * 15, H - 26, 8, 20);
    }
    ctx.strokeStyle = 'rgba(230,246,255,.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, W - 16, H - 16);
  });
}

function makeCoverTexture() {
  return makeCanvasTexture(1024, 576, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#1e2a3e');
    g.addColorStop(0.5, '#131d2f');
    g.addColorStop(1, '#0c1423');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(190,212,245,${0.015 + (i % 5) * 0.006})`;
      ctx.fillRect(0, i * 6.4, w, 1.5);
    }
    // دریچه‌های تهویه
    for (let side = 0; side < 2; side++) {
      for (let r = 0; r < 6; r++) {
        const y = 96 + r * 23;
        const x = side === 0 ? 96 : 676;
        ctx.fillStyle = 'rgba(3,7,14,.72)';
        ctx.beginPath(); ctx.roundRect(x, y, 236, 9, 5); ctx.fill();
        ctx.fillStyle = 'rgba(150,180,220,.12)';
        ctx.fillRect(x + 8, y + 9, 220, 1.5);
      }
    }
    // نشان و نوشته‌های پشت قاب
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(214,230,252,.6)';
    ctx.font = '800 50px Arial, sans-serif';
    ctx.fillText('NŪRĀ', w / 2, 292);
    ctx.fillStyle = 'rgba(150,184,228,.5)';
    ctx.font = '600 16px Arial, sans-serif';
    ctx.fillText('DIRECT LED  ·  4K  ·  100 / 120 Hz', w / 2, 324);
    ctx.fillStyle = 'rgba(148,180,222,.32)';
    ctx.font = '600 12px Arial, sans-serif';
    ctx.fillText('MODEL N4K-55  ·  INPUT 100–240V~ 50/60Hz', w / 2, 356);
    ctx.strokeStyle = 'rgba(140,174,220,.22)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(20, 20, w - 40, h - 40, 28); ctx.stroke();
  });
}

function makeRibbonTexture() {
  return makeCanvasTexture(64, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#8e561e');
    g.addColorStop(0.16, '#e3a149');
    g.addColorStop(0.5, '#b9772c');
    g.addColorStop(0.84, '#e9ad58');
    g.addColorStop(1, '#85501c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let x = 6; x < w; x += 6) {
      ctx.fillStyle = 'rgba(255,230,168,.62)';
      ctx.fillRect(x, 0, 1.6, h);
    }
    for (let y = 0; y < h; y += 64) {
      ctx.fillStyle = 'rgba(65,36,12,.28)';
      ctx.fillRect(0, y, w, 2);
    }
  });
}

function makeDiffuserTexture() {
  const rng = mulberry32(3301);
  return makeCanvasTexture(768, 420, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(235,246,255,.5)');
    g.addColorStop(0.5, 'rgba(255,255,255,.24)');
    g.addColorStop(1, 'rgba(190,222,255,.46)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 48; i++) {
      const x = rng() * w, y = rng() * h, r = 30 + rng() * 90;
      const c = ctx.createRadialGradient(x, y, 0, x, y, r);
      c.addColorStop(0, 'rgba(255,255,255,.3)');
      c.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = c;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    for (let y = 14; y < h; y += 22) {
      for (let x = 14 + ((y / 22) % 2) * 11; x < w; x += 22) {
        ctx.beginPath(); ctx.arc(x, y, 1.7, 0, Math.PI * 2); ctx.fill();
      }
    }
  });
}

function makeLcTexture() {
  return makeCanvasTexture(768, 420, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(108,236,228,.28)');
    g.addColorStop(0.5, 'rgba(34,146,158,.14)');
    g.addColorStop(1, 'rgba(107,174,255,.25)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const cell = 42;
    for (let row = -1; row < h / cell + 1; row++) {
      for (let col = -1; col < w / cell + 1; col++) {
        const cx = col * cell + (row % 2 ? cell / 2 : 0);
        const cy = row * cell * 0.86;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
          const x = cx + Math.cos(a) * 16;
          const y = cy + Math.sin(a) * 16;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(130,247,238,.12)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(166,252,246,.48)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
  });
}

function makeRgbFilterTexture() {
  return makeCanvasTexture(1024, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const groups = 4;
    const gw = w / groups;
    const barW = 56;
    const gap = 13;
    const groupW = barW * 3 + gap * 2;
    const colors = [
      ['#ff8090', '#ff2f4d', '#b51033'],
      ['#7cf0b8', '#1ed583', '#0b8f58'],
      ['#93bdff', '#3d86ff', '#1747b8'],
    ];
    for (let g = 0; g < groups; g++) {
      const gx = g * gw + (gw - groupW) / 2;
      for (let c = 0; c < 3; c++) {
        const x = gx + c * (barW + gap);
        const grad = ctx.createLinearGradient(0, 28, 0, h - 28);
        grad.addColorStop(0, colors[c][0]);
        grad.addColorStop(0.45, colors[c][1]);
        grad.addColorStop(1, colors[c][2]);
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.roundRect(x, 26, barW, h - 52, 14); ctx.fill();
        ctx.globalAlpha = 0.24;
        ctx.fillStyle = 'rgba(255,255,255,.65)';
        ctx.beginPath(); ctx.roundRect(x + 8, 38, barW * 0.24, h - 76, 8); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  });
}

function makePolarizerTexture(diagonal = false) {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(210,235,255,.45)';
    ctx.lineWidth = 1.4;
    if (diagonal) {
      for (let i = -h; i < w + h; i += 11) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
      }
    } else {
      for (let y = 5; y < h; y += 9) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    }
  });
}

function makeGlassTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(190,225,255,0)');
    g.addColorStop(0.3, 'rgba(200,232,255,.22)');
    g.addColorStop(0.36, 'rgba(200,232,255,.05)');
    g.addColorStop(0.62, 'rgba(255,205,160,.09)');
    g.addColorStop(0.7, 'rgba(255,215,175,0)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/* ---------- نوار تخت ---------- */
function makeRibbonMesh(points, width, texture) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => p.clone()), false, 'centripetal');
  const N = 34;
  const pos = [], uv = [], idx = [];
  const side = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const p = curve.getPoint(t);
    const tan = curve.getTangent(t).normalize();
    side.set(-tan.y, tan.x, 0).normalize().multiplyScalar(width / 2);
    pos.push(p.x + side.x, p.y + side.y, p.z, p.x - side.x, p.y - side.y, p.z);
    uv.push(0, t, 1, t);
    if (i < N) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, transparent: true, opacity: 0.97, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 3;
  return mesh;
}

/* ---------- محو‌کردن کنترل‌شدهٔ گروه‌ها ---------- */
function collectFadeMats(group) {
  const mats = new Map();
  group.traverse((o) => {
    if (!o.material) return;
    [].concat(o.material).forEach((m) => {
      if (!mats.has(m)) {
        mats.set(m, { opacity: m.opacity, transparent: m.transparent, depthWrite: m.depthWrite });
      }
    });
  });
  return mats;
}
function applyFade(mats, fade) {
  const f = clamp(fade);
  mats.forEach((base, m) => {
    m.opacity = base.opacity * f;
    const trans = f < 0.999 || base.transparent;
    if (m.transparent !== trans) {
      m.transparent = trans;
      m.needsUpdate = true;
    }
    const dw = f < 0.999 ? false : base.depthWrite;
    if (m.depthWrite !== dw) m.depthWrite = dw;
    if (m.isShaderMaterial && m.uniforms && m.uniforms.uFade) m.uniforms.uFade.value = f;
  });
}

/* ---------- LEDهای نمونه با InstancedMesh ---------- */
function createLedInstances({ cols, rows, pitchX, pitchY, z, ledRadius = 0.1, ledDepth = 0.055, glowSize = 0.52, glowTex }) {
  const group = new THREE.Group();
  const count = cols * rows;
  const bodyGeo = new THREE.CylinderGeometry(ledRadius, ledRadius, ledDepth, 18);
  bodyGeo.rotateX(Math.PI / 2);
  const bodyMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, count);
  const haloGeo = new THREE.PlaneGeometry(glowSize, glowSize);
  const haloMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, toneMapped: false });
  const halos = new THREE.InstancedMesh(haloGeo, haloMat, count);
  halos.renderOrder = 2;
  const dummy = new THREE.Object3D();
  const white = new THREE.Color(1, 1, 1);
  let i = 0;
  const positions = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = (c - (cols - 1) / 2) * pitchX;
      const y = (r - (rows - 1) / 2) * pitchY;
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix);
      bodies.setColorAt(i, white);
      dummy.position.set(x, y, z + ledDepth * 0.5 + 0.012);
      dummy.updateMatrix();
      halos.setMatrixAt(i, dummy.matrix);
      halos.setColorAt(i, white);
      positions.push({ x, y });
      i++;
    }
  }
  bodies.instanceMatrix.needsUpdate = true;
  halos.instanceMatrix.needsUpdate = true;
  bodies.instanceColor.needsUpdate = true;
  halos.instanceColor.needsUpdate = true;
  group.add(bodies, halos);
  return { group, bodies, halos, count, positions, cols, rows };
}

const TMP_COLOR = new THREE.Color();
function updateLedInstances(rig, bl) {
  const bodyV = 0.08 + 0.92 * bl;
  TMP_COLOR.setRGB(bodyV, bodyV, bodyV * 0.97, THREE.SRGBColorSpace);
  for (let i = 0; i < rig.count; i++) rig.bodies.setColorAt(i, TMP_COLOR);
  rig.bodies.instanceColor.needsUpdate = true;
  const h = Math.max(0.04, bl);
  TMP_COLOR.setRGB(1.28 * h, 1.22 * h, 1.08 * h);
  for (let i = 0; i < rig.count; i++) rig.halos.setColorAt(i, TMP_COLOR);
  rig.halos.instanceColor.needsUpdate = true;
}

/* ---------- صفحهٔ نمایش با شیدر پیکسلی ---------- */
function createScreenMaterial(pictureTex) {
  const uniforms = {
    uMap: { value: pictureTex },
    uGrid: { value: new THREE.Vector2(GRID_X, GRID_Y) },
    uCenter: { value: TARGET_CELL.clone() },
    uReveal: { value: 0 },
    uFocus: { value: 0 },
    uOverride: { value: 0 },
    uPixel: { value: new THREE.Color(1, 1, 1) },
    uBacklight: { value: 1 },
    uFade: { value: 1 },
  };
  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;
  const fragmentShader = `
    uniform sampler2D uMap;
    uniform vec2 uGrid;
    uniform vec2 uCenter;
    uniform float uReveal;
    uniform float uFocus;
    uniform float uOverride;
    uniform float uBacklight;
    uniform float uFade;
    uniform vec3 uPixel;
    varying vec2 vUv;
    void main() {
      vec2 p = vUv * uGrid;
      vec2 c = floor(p);
      vec2 cc = clamp(c, vec2(0.0), uGrid - 1.0);
      vec2 cellUV = (cc + 0.5) / uGrid;
      vec2 f = fract(p);
      vec2 aa = max(fwidth(p) * 1.15, vec2(0.0001));
      vec2 edge = min(f, 1.0 - f);
      float gap = 0.085 * uReveal;
      float gridAmt = smoothstep(0.0, 0.18, uReveal);
      float gx = (1.0 - smoothstep(gap, gap + aa.x, edge.x)) * gridAmt;
      float gy = (1.0 - smoothstep(gap, gap + aa.y, edge.y)) * gridAmt;
      float mask = (1.0 - gx) * (1.0 - gy);
      float isTarget = step(abs(c.x - uCenter.x), 0.5) * step(abs(c.y - uCenter.y), 0.5);
      vec3 smoothCol = texture2D(uMap, vUv).rgb;
      vec3 quantCol = texture2D(uMap, cellUV).rgb;
      if (uOverride > 0.5) {
        smoothCol = mix(smoothCol, uPixel, isTarget);
        quantCol = mix(quantCol, uPixel, isTarget);
      }
      vec3 col = mix(smoothCol, quantCol, uReveal);
      col *= mix(mix(1.0, 0.34, uFocus), mix(1.0, 0.035, uFocus), isTarget);
      col *= mask;
      col *= uBacklight * uBacklight;
      gl_FragColor = vec4(col, uFade);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `;
  return new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: false, depthWrite: true, toneMapped: false });
}

/* ---------- بدنهٔ تلویزیون ---------- */
function buildTV(assets) {
  const tvRoot = new THREE.Group();
  const tvBody = new THREE.Group();
  tvRoot.add(tvBody);
  const metalDark = new THREE.MeshStandardMaterial({ color: 0x172132, metalness: 0.58, roughness: 0.33 });
  const metalMid = new THREE.MeshStandardMaterial({ color: 0x1d2a3d, metalness: 0.55, roughness: 0.3 });

  // قاب باریک
  const outer = roundedRectShape(16.6, 9.5, 0.3, 0, SCREEN_CY);
  const hole = traceRoundedRect(new THREE.Path(), 15.985, 9.0, 0.09, 0, SCREEN_CY, true);
  outer.holes.push(hole);
  const frameGeo = new THREE.ExtrudeGeometry(outer, { depth: 0.64, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 2, curveSegments: 10 });
  frameGeo.translate(0, 0, -0.575);
  const frame = new THREE.Mesh(frameGeo, metalDark);
  frame.castShadow = true;
  frame.receiveShadow = true;
  tvBody.add(frame);

  // صفحهٔ نمایش
  const screenMat = createScreenMaterial(assets.pictureTex);
  const screenUniforms = screenMat.uniforms;
  const screenGeo = new THREE.PlaneGeometry(SCREEN_W, SCREEN_H, 1, 1);
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.set(0, SCREEN_CY, 0.024);
  screen.renderOrder = 2;
  tvBody.add(screen);

  // براقیت شیشه
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(15.94, 8.94),
    new THREE.MeshBasicMaterial({ map: assets.glassTex, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  );
  glass.position.set(0, SCREEN_CY, 0.034);
  glass.renderOrder = 4;
  tvBody.add(glass);

  // چراغ وضعیت
  const statusMat = new THREE.SpriteMaterial({ map: assets.glowTex, color: 0xcdeaff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const statusGlow = new THREE.Sprite(statusMat);
  statusGlow.position.set(7.62, SCREEN_CY - 4.55, 0.1);
  statusGlow.scale.set(0.34, 0.34, 1);
  statusGlow.renderOrder = 6;
  tvBody.add(statusGlow);
  const statusDot = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), new THREE.MeshBasicMaterial({ color: 0xe8f7ff, toneMapped: false }));
  statusDot.position.set(7.62, SCREEN_CY - 4.55, 0.095);
  tvBody.add(statusDot);

  // پایه
  const neck = new THREE.Mesh(slabGeometry(1.5, 0.96, 0.17, 0.36), metalMid);
  neck.position.set(0, -5.04, -0.08);
  neck.castShadow = true;
  neck.receiveShadow = true;
  tvBody.add(neck);
  const base = new THREE.Mesh(slabGeometry(5.7, 1.95, 0.42, 0.16), metalMid);
  base.rotation.x = -Math.PI / 2;
  base.position.set(0, FLOOR_Y + 0.08, 0.16);
  base.castShadow = true;
  base.receiveShadow = true;
  tvBody.add(base);
  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.022, 0.05), new THREE.MeshBasicMaterial({ color: 0x7db7ff, transparent: true, opacity: 0.55, toneMapped: false }));
  baseTrim.position.set(0, FLOOR_Y + 0.095, 1.1);
  tvBody.add(baseTrim);

  // صفحهٔ پشتی داخلی
  const backplane = new THREE.Mesh(slabGeometry(16.05, 9.08, 0.14, 0.05), new THREE.MeshStandardMaterial({ color: 0x0e192a, metalness: 0.5, roughness: 0.58 }));
  backplane.position.set(0, SCREEN_CY, -0.3);
  tvBody.add(backplane);

  // درپوش پشت (در مرحلهٔ اول کنار می‌رود)
  const coverGroup = new THREE.Group();
  tvRoot.add(coverGroup);
  const coverSlab = new THREE.Mesh(slabGeometry(16.36, 9.22, 0.28, 0.03), new THREE.MeshStandardMaterial({ color: 0x162235, metalness: 0.5, roughness: 0.44 }));
  coverSlab.position.set(0, SCREEN_CY, -0.592);
  coverGroup.add(coverSlab);
  const coverArt = new THREE.Mesh(new THREE.PlaneGeometry(16.22, 9.08), new THREE.MeshBasicMaterial({ map: assets.coverTex, transparent: true, opacity: 1, toneMapped: false }));
  coverArt.rotation.y = Math.PI;
  coverArt.position.set(0, SCREEN_CY, -0.61);
  coverGroup.add(coverArt);

  // زیرپیکسل‌های سه‌بعدی برای نمای ماکرو
  const zoomGroup = new THREE.Group();
  zoomGroup.visible = false;
  tvBody.add(zoomGroup);
  const zoomBaseMat = new THREE.MeshBasicMaterial({ color: 0x03070e, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const zoomBase = new THREE.Mesh(roundedPlateGeometry(0.134, 0.135, 0.015, 8), zoomBaseMat);
  zoomBase.position.set(TARGET_P.x, TARGET_P.y, 0.045);
  zoomBase.renderOrder = 7;
  zoomGroup.add(zoomBase);
  const zoomBars = [];
  const zoomGlows = [];
  const zoomOffsets = [-0.048, 0, 0.048];
  const zoomBarColors = [new THREE.Color(1, 0, 0), new THREE.Color(0, 1, 0), new THREE.Color(0, 0, 1)];
  const barGeo = roundedPlateGeometry(0.036, 0.122, 0.016, 10);
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const bar = new THREE.Mesh(barGeo, mat);
    bar.position.set(TARGET_P.x + zoomOffsets[i], TARGET_P.y, 0.056);
    bar.renderOrder = 8;
    zoomGroup.add(bar);
    zoomBars.push({ mesh: bar, mat, baseColor: zoomBarColors[i] });
    const gMat = new THREE.SpriteMaterial({ map: assets.glowTex, color: 0x000000, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false });
    const glow = new THREE.Sprite(gMat);
    glow.position.set(TARGET_P.x + zoomOffsets[i], TARGET_P.y, 0.072);
    glow.scale.set(0.22, 0.3, 1);
    glow.renderOrder = 9;
    zoomGroup.add(glow);
    zoomGlows.push({ mesh: glow, mat: gMat, baseColor: zoomBarColors[i] });
  }

  return { tvRoot, tvBody, coverGroup, screenMat, screenUniforms, zoomGroup, zoomBaseMat, zoomBars, zoomGlows, statusMat, frame };
}

/* ---------- بردها، درگاه HDMI، کابل‌ها و پالس‌های داده ---------- */
function buildRear(tvBody, assets) {
  const rear = new THREE.Group();
  tvBody.add(rear);
  const zBoard = -0.368;
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x0b0d14, metalness: 0.35, roughness: 0.4 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xbac5d4, metalness: 0.8, roughness: 0.3 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x141820, metalness: 0.3, roughness: 0.55 });
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xe2b45d, toneMapped: false });
  const box = (w, h, d, x, y, z, mat, parent = rear) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // برد اصلی
  const mainBoard = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.55), new THREE.MeshBasicMaterial({ map: assets.pcbMain, toneMapped: false }));
  mainBoard.rotation.y = Math.PI;
  mainBoard.position.set(2.55, 0.12, zBoard);
  rear.add(mainBoard);
  // مدار کنترل پنل
  const tconBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 1.5), new THREE.MeshBasicMaterial({ map: assets.pcbTcon, toneMapped: false }));
  tconBoard.rotation.y = Math.PI;
  tconBoard.position.set(-2.85, 0.35, zBoard);
  rear.add(tconBoard);

  // تراشهٔ اصلی و پایه‌های آن
  box(0.64, 0.64, 0.085, 2.28, -0.02, -0.412, chipMat);
  box(0.4, 0.13, 0.012, 2.28, -0.02, -0.458, new THREE.MeshBasicMaterial({ color: 0x36465c, toneMapped: false }));
  for (let i = 0; i < 10; i++) {
    const p = -0.27 + i * 0.06;
    box(0.032, 0.018, 0.03, 2.28 - 0.365, -0.02 + p, -0.405, goldMat);
    box(0.032, 0.018, 0.03, 2.28 + 0.365, -0.02 + p, -0.405, goldMat);
    box(0.018, 0.032, 0.03, 2.28 + p, -0.02 - 0.365, -0.405, goldMat);
    box(0.018, 0.032, 0.03, 2.28 + p, -0.02 + 0.365, -0.405, goldMat);
  }
  box(0.34, 0.24, 0.06, 3.44, 0.58, -0.397, chipMat);
  box(0.2, 0.14, 0.05, 1.32, -0.7, -0.395, chipMat);

  // خازن‌ها
  const capGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.2, 16);
  capGeo.rotateX(Math.PI / 2);
  for (const [cx, cy] of [[3.85, -0.12], [3.72, -0.42], [3.98, 0.95], [1.25, 0.95], [1.2, -1.02], [3.4, -1.0]]) {
    const cap = new THREE.Mesh(capGeo, silverMat);
    cap.position.set(cx, cy, -0.408);
    rear.add(cap);
  }

  // تراشهٔ T-CON
  box(0.6, 0.5, 0.08, -2.85, 0.4, -0.412, chipMat);
  box(0.34, 0.11, 0.012, -2.85, 0.4, -0.456, new THREE.MeshBasicMaterial({ color: 0x36465c, toneMapped: false }));
  for (let i = 0; i < 8; i++) {
    const p = -0.2 + i * 0.056;
    box(0.026, 0.018, 0.028, -3.16, 0.4 + p, -0.405, goldMat);
    box(0.026, 0.018, 0.028, -2.54, 0.4 + p, -0.405, goldMat);
  }

  // کانکتورهای کابل تخت
  box(0.42, 0.17, 0.085, 1.02, 0.75, -0.397, darkMat);
  box(0.16, 0.42, 0.085, -1.52, 0.53, -0.402, darkMat);
  box(0.48, 0.17, 0.085, -3.35, 1.08, -0.392, darkMat);
  box(0.4, 0.17, 0.085, -2.25, 1.08, -0.392, darkMat);

  // درگاه HDMI
  const port = new THREE.Group();
  port.position.set(4.16, -0.52, -0.47);
  rear.add(port);
  box(0.68, 0.26, 0.18, 0, 0, 0, new THREE.MeshStandardMaterial({ color: 0xb6c1d0, metalness: 0.82, roughness: 0.28 }), port);
  box(0.56, 0.15, 0.025, 0, 0, -0.104, new THREE.MeshBasicMaterial({ color: 0x02050a, toneMapped: false }), port);
  box(0.46, 0.024, 0.028, 0, -0.046, -0.108, goldMat, port);
  box(0.22, 0.03, 0.03, 0, 0.055, -0.108, new THREE.MeshBasicMaterial({ color: 0x7d8999, toneMapped: false }), port);

  // دوشاخه و کابل HDMI در پشت تلویزیون
  const plug = new THREE.Group();
  plug.position.set(4.16, -0.52, -0.7);
  rear.add(plug);
  box(0.52, 0.2, 0.25, 0, 0, 0, darkMat, plug);
  box(0.56, 0.23, 0.035, 0, 0, -0.13, new THREE.MeshStandardMaterial({ color: 0x222b37, metalness: 0.5, roughness: 0.35 }), plug);
  box(0.018, 0.19, 0.22, -0.12, 0, 0.02, goldMat, plug);
  const cableCurve = new THREE.CatmullRomCurve3([
    V3(4.16, -0.52, -0.82), V3(4.5, -0.64, -0.9), V3(5.16, -0.98, -0.9), V3(5.62, -1.85, -0.84),
    V3(5.38, -3.05, -0.79), V3(4.86, -4.32, -0.72), V3(4.88, -5.24, -0.66), V3(5.34, -5.62, -0.3),
  ], false, 'centripetal');
  const cableGeo = new THREE.TubeGeometry(cableCurve, 96, 0.055, 8, false);
  const cable = new THREE.Mesh(cableGeo, new THREE.MeshStandardMaterial({ color: 0x0b1018, metalness: 0.15, roughness: 0.48 }));
  rear.add(cable);

  // کابل‌های تخت
  rear.add(makeRibbonMesh([
    V3(1.02, 0.75, -0.385), V3(0.35, 0.97, -0.445), V3(-0.55, 0.93, -0.45), V3(-1.15, 0.72, -0.43), V3(-1.54, 0.53, -0.405),
  ], 0.31, assets.ribbonTex));
  rear.add(makeRibbonMesh([
    V3(-3.35, 1.08, -0.385), V3(-3.35, 2.25, -0.4), V3(-3.15, 3.5, -0.4), V3(-2.7, 4.5, -0.385),
  ], 0.36, assets.ribbonTex));
  rear.add(makeRibbonMesh([
    V3(-2.25, 1.08, -0.385), V3(-2.25, 2.5, -0.39), V3(-1.95, 3.6, -0.39), V3(-1.55, 4.5, -0.385),
  ], 0.28, assets.ribbonTex));

  // مسیر پالس‌های آبی داده
  const dataCurve = new THREE.CatmullRomCurve3([
    V3(4.16, -0.52, -0.6), V3(3.68, -0.45, -0.58), V3(2.98, -0.22, -0.56), V3(2.28, -0.02, -0.53),
    V3(1.72, 0.42, -0.51), V3(1.02, 0.76, -0.49), V3(0.25, 0.95, -0.51), V3(-0.55, 0.91, -0.51),
    V3(-1.2, 0.7, -0.48), V3(-1.54, 0.53, -0.47), V3(-2.2, 0.38, -0.48), V3(-2.85, 0.4, -0.51),
    V3(-2.82, 0.95, -0.49), V3(-2.24, 2.2, -0.48), V3(-2.12, 3.4, -0.47), V3(-1.75, 4.46, -0.46),
  ], false, 'centripetal');
  const traceMat = new THREE.MeshBasicMaterial({ color: 0x2f8cff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const trace = new THREE.Mesh(new THREE.TubeGeometry(dataCurve, 220, 0.012, 5, false), traceMat);
  trace.renderOrder = 5;
  rear.add(trace);
  const pulseMat = new THREE.SpriteMaterial({ map: assets.glowTex, color: 0x66c8ff, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const pulses = [];
  for (let i = 0; i < 12; i++) {
    const s = new THREE.Sprite(pulseMat);
    s.scale.set(0.32, 0.32, 1);
    s.renderOrder = 6;
    rear.add(s);
    pulses.push(s);
  }

  // درخشش سفید نور پس‌زمینه در حاشیهٔ پنل
  const edgeMat = new THREE.SpriteMaterial({ map: assets.glowTex, color: 0xfff0d8, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const edgeSprites = [];
  const addEdge = (x, y) => {
    const s = new THREE.Sprite(edgeMat);
    s.position.set(x, y, -0.35);
    s.scale.set(0.46, 0.46, 1);
    s.renderOrder = 2;
    rear.add(s);
    edgeSprites.push(s);
  };
  for (let x = -6.9; x <= 6.91; x += 1.38) addEdge(x, 4.18);
  for (let x = -6.0; x <= 6.01; x += 1.5) addEdge(x, -3.95);
  for (let y = -2.6; y <= 2.61; y += 1.3) { addEdge(-7.16, y); addEdge(7.16, y); }

  return { rear, pulses, pulseMat, traceMat, edgeMat, edgeSprites, dataCurve };
}

/* ---------- نمای برش: شش لایه در امتداد عمق ---------- */
function buildCutaway(assets) {
  const cutaway = new THREE.Group();
  cutaway.position.set(-0.32, SCREEN_CY - 0.04, 0);
  cutaway.rotation.y = -0.58;
  const layers = [];

  const ledRig = createLedInstances({ cols: 9, rows: 4, pitchX: 0.94, pitchY: 1.02, z: 0.095, ledRadius: 0.1, ledDepth: 0.055, glowSize: 0.52, glowTex: assets.glowTex });

  LAYER_DEFS.forEach((def) => {
    const g = new THREE.Group();
    g.position.z = def.closedZ;
    cutaway.add(g);
    let plateMat;
    if (def.key === 'led') {
      plateMat = new THREE.MeshStandardMaterial({ color: 0x101b2f, metalness: 0.52, roughness: 0.44 });
    } else if (def.key === 'diffuser') {
      plateMat = new THREE.MeshBasicMaterial({ color: 0xd7e7f7, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
    } else if (def.key === 'backpol') {
      plateMat = new THREE.MeshBasicMaterial({ color: 0x203650, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
    } else if (def.key === 'lc') {
      plateMat = new THREE.MeshBasicMaterial({ color: 0x3f8d9b, transparent: true, opacity: 0.46, side: THREE.DoubleSide, depthWrite: false });
    } else if (def.key === 'rgb') {
      plateMat = new THREE.MeshBasicMaterial({ color: 0x1a2c48, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });
    } else {
      plateMat = new THREE.MeshBasicMaterial({ color: 0x0d1b2e, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
    }
    const plate = new THREE.Mesh(slabGeometry(LAYER_W, LAYER_H, 0.3, def.thick), plateMat);
    g.add(plate);

    // لبهٔ نورانی برای خوانایی لایه
    const outline = outlineLoop(LAYER_W, LAYER_H, 0.3, 0, 0, def.thick / 2 + 0.014);
    outline.material.color.setHex(def.accent);
    outline.material.opacity = def.key === 'frontpol' || def.key === 'backpol' ? 0.82 : 0.62;
    g.add(outline);

    if (def.key === 'led') {
      g.add(ledRig.group);
    } else {
      let overlay = null;
      const overlayMat = (map, opacity = 1) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
      if (def.key === 'diffuser') overlay = new THREE.Mesh(new THREE.PlaneGeometry(LAYER_W - 0.08, LAYER_H - 0.08), overlayMat(assets.diffuserTex, 0.9));
      if (def.key === 'backpol') overlay = new THREE.Mesh(new THREE.PlaneGeometry(LAYER_W - 0.08, LAYER_H - 0.08), overlayMat(assets.polBackTex, 0.85));
      if (def.key === 'lc') overlay = new THREE.Mesh(new THREE.PlaneGeometry(LAYER_W - 0.08, LAYER_H - 0.08), overlayMat(assets.lcTex, 0.95));
      if (def.key === 'rgb') overlay = new THREE.Mesh(new THREE.PlaneGeometry(LAYER_W - 0.1, LAYER_H - 0.1), overlayMat(assets.rgbTex, 1));
      if (def.key === 'frontpol') overlay = new THREE.Mesh(new THREE.PlaneGeometry(LAYER_W - 0.08, LAYER_H - 0.08), overlayMat(assets.polFrontTex, 0.72));
      if (overlay) {
        overlay.position.z = def.thick / 2 + 0.006;
        overlay.renderOrder = 1;
        g.add(overlay);
      }
    }
    layers.push({ group: g, def });
  });

  // مقصد سه پرتو نور: سه زیرپیکسل R، G و B در جلوی پنل
  const outputGroup = new THREE.Group();
  outputGroup.position.z = layers[5].def.explodedZ + 0.075;
  cutaway.add(outputGroup);
  const padBaseMat = new THREE.MeshBasicMaterial({ color: 0x050b15, transparent: true, opacity: 0.94, depthWrite: false, toneMapped: false });
  const padBase = new THREE.Mesh(roundedPlateGeometry(1.24, 1.62, 0.16, 8), padBaseMat);
  padBase.position.set(2.15, -1.05, 0);
  padBase.renderOrder = 11;
  outputGroup.add(padBase);
  const padOutline = outlineLoop(1.24, 1.62, 0.16, 2.15, -1.05, 0.012);
  padOutline.material.color.setHex(0xbfe6ff);
  padOutline.material.opacity = 0.66;
  padOutline.renderOrder = 14;
  outputGroup.add(padOutline);

  const outputBars = [];
  const outputGlows = [];
  const outX = [1.85, 2.15, 2.45];
  const outBase = [new THREE.Color(1, 0, 0), new THREE.Color(0, 1, 0), new THREE.Color(0, 0, 1)];
  const outGeo = roundedPlateGeometry(0.2, 1.18, 0.08, 10);
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const bar = new THREE.Mesh(outGeo, mat);
    bar.position.set(outX[i], -1.05, 0.045);
    bar.renderOrder = 13;
    outputGroup.add(bar);
    outputBars.push({ mesh: bar, mat, baseColor: outBase[i] });
    const gMat = new THREE.SpriteMaterial({ map: assets.glowTex, color: 0x000000, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, toneMapped: false });
    const glow = new THREE.Sprite(gMat);
    glow.position.set(outX[i], -1.05, 0.04);
    glow.scale.set(0.72, 1.5, 1);
    glow.renderOrder = 10;
    outputGroup.add(glow);
    outputGlows.push({ mesh: glow, mat: gMat, baseColor: outBase[i] });
  }

  // سه مسیر نور از LEDهای پشت تا زیرپیکسل‌ها (در حالت بازشده)
  const ledCols = [1, 3, 5];
  const beamCurves = [];
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff0d5, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false });
  const pulseMat = new THREE.SpriteMaterial({ map: assets.glowTex, color: 0xfff3dc, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false });
  const beamPulses = [];
  ledCols.forEach((col, i) => {
    const src = ledRig.positions[1 * 9 + col];
    const dst = outX[i];
    const curve = new THREE.CatmullRomCurve3([
      V3(src.x, src.y, -2.12),
      V3(src.x * 0.42 + 0.5, -1.52, -0.85),
      V3(lerp(src.x, dst, 0.72), -1.84, 0.65),
      V3(dst, -1.05, 2.35),
    ], false, 'centripetal');
    beamCurves.push(curve);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.028, 6, false), beamMat);
    tube.renderOrder = 20;
    cutaway.add(tube);
    for (let k = 0; k < 4; k++) {
      const sp = new THREE.Sprite(pulseMat);
      sp.scale.set(0.3, 0.3, 1);
      sp.renderOrder = 21;
      cutaway.add(sp);
      beamPulses.push({ sprite: sp, curve, offset: k / 4 + i * 0.11 });
    }
  });

  return { cutaway, layers, ledRig, outputGroup, outputBars, outputGlows, padBaseMat, padOutline, beamCurves, beamPulses, beamMat, pulseMat };
}

/* ---------- پنجرهٔ کوچک پشت پنل (نمایش LEDها) ---------- */
function buildPipRig(glowTex) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06101d);
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 40);
  camera.position.set(0.55, 1.75, 6.8);
  camera.lookAt(0, 0, 0.1);
  scene.add(new THREE.HemisphereLight(0xbcd8ff, 0x07101d, 1.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3.5, 5, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x6ea8ff, 1.5);
  rim.position.set(-5, 2, -3);
  scene.add(rim);
  const panel = new THREE.Mesh(slabGeometry(5.9, 3.35, 0.3, 0.16), new THREE.MeshStandardMaterial({ color: 0x101c2e, metalness: 0.52, roughness: 0.46 }));
  scene.add(panel);
  const rimLine = outlineLoop(5.9, 3.35, 0.3, 0, 0, 0.095);
  rimLine.material.color.setHex(0x5d8fc8);
  rimLine.material.opacity = 0.7;
  scene.add(rimLine);
  const leds = createLedInstances({ cols: 7, rows: 4, pitchX: 0.7, pitchY: 0.68, z: 0.115, ledRadius: 0.105, ledDepth: 0.06, glowSize: 0.54, glowTex });
  scene.add(leds.group);
  return { scene, camera, leds };
}

/* ---------- مسیرهای دوربین برای هر مرحله ---------- */
function makeCurve(points) {
  return new THREE.CatmullRomCurve3(points, false, 'centripetal');
}
function buildStagePaths() {
  return [
    {
      // ۱: روبه‌رو → چرخش از سمت راست → پشت پنل
      pos: makeCurve([
        V3(0, 0.35, 16.8), V3(2.8, 0.78, 15.9), V3(10.6, 1.8, 11.0), V3(15.5, 2.75, 2.4),
        V3(13.9, 2.85, -7.8), V3(5.0, 2.0, -14.0), V3(2.5, 1.38, -14.2),
      ]),
      target: makeCurve([
        V3(0, -0.35, 0), V3(0.04, -0.3, 0), V3(0.15, -0.05, -0.08), V3(0.2, 0.08, -0.18),
        V3(0.22, 0.12, -0.28), V3(0.25, 0.15, -0.36), V3(0.2, 0.14, -0.36),
      ]),
    },
    {
      // ۲: نزدیک‌شدن به پیکسل مشخص روی تصویر (مرکز زوم ثابت)
      pos: makeCurve([
        V3(4.25, 1.95, 7.7), V3(3.65, 1.7, 7.0), V3(3.15, 1.2, 3.3),
        V3(TARGET_P.x + 0.05, TARGET_P.y + 0.05, 1.25), V3(TARGET_P.x, TARGET_P.y, 0.9),
      ]),
      targetFixed: TARGET_P,
      fitReduce: 0.86,
    },
    {
      // ۳: از روبه‌رو کنار پنل → نمای برش بازشده
      pos: makeCurve([
        V3(8.4, 3.0, 12.2), V3(8.0, 2.78, 11.9), V3(7.4, 2.5, 11.7), V3(6.7, 2.25, 11.45), V3(6.2, 2.1, 11.25),
      ]),
      target: makeCurve([V3(0.25, 0.02, 0.0), V3(0.2, 0.02, 0.0), V3(0.12, 0.01, 0.0), V3(0.05, 0.0, 0.0), V3(-0.05, 0.0, 0.0)]),
      fitReduce: 0.86,
    },
    {
      // ۴: بازگشت به نمای جلوی تلویزیون
      pos: makeCurve([V3(0, 0.35, 16.8), V3(0.35, 0.55, 16.2), V3(0.15, 0.3, 15.3), V3(0.05, 0.2, 14.8)]),
      target: makeCurve([V3(0, -0.35, 0), V3(0, -0.32, 0), V3(0, -0.3, 0), V3(0, -0.28, 0)]),
    },
  ];
}

const _posePos = new THREE.Vector3();
const _poseTarget = new THREE.Vector3();
function poseFromPath(path, stage, p) {
  const t = clamp(p);
  path.pos.getPoint(t, _posePos);
  if (path.targetFixed) _poseTarget.copy(path.targetFixed);
  else path.target.getPoint(t, _poseTarget);
  return { pos: _posePos.clone(), target: _poseTarget.clone(), fov: 36, fitReduce: path.fitReduce || 1, stage };
}
function clonePose(pose) {
  return { pos: pose.pos.clone(), target: pose.target.clone(), fov: pose.fov, fitReduce: pose.fitReduce, stage: pose.stage };
}
function cloneVis(vis) {
  return { ...vis };
}

/* ---------- برچسب‌های شناور ---------- */
function createPins(pinsRoot) {
  const pins = [];
  const add = (def) => {
    const el = document.createElement('div');
    el.className = `pin ${def.cls}`;
    el.innerHTML = def.html;
    pinsRoot.appendChild(el);
    const pin = { ...def, el };
    pins.push(pin);
    return pin;
  };

  add({ stage: 0, anchor: V3(4.16, -0.52, -0.58), offset: [-10, 58], cls: 'pin--signal tone-blue', html: '<span class="pin-dot tone-blue"></span><span class="pin-text"><strong>درگاه HDMI</strong><small>ورود تصویر و صدا</small></span>' });
  add({ stage: 0, anchor: V3(2.28, -0.02, -0.45), offset: [0, 66], cls: 'pin--signal tone-cyan', html: '<span class="pin-dot tone-cyan"></span><span class="pin-text"><strong>برد اصلی</strong><small>پردازش داده‌ها</small></span>' });
  add({ stage: 0, anchor: V3(0.1, 0.93, -0.47), offset: [0, -64], cls: 'pin--signal tone-amber', html: '<span class="pin-dot tone-amber"></span><span class="pin-text"><strong>کابل تخت</strong><small>انتقال فرمان‌ها</small></span>' });
  add({ stage: 0, anchor: V3(-2.85, 0.4, -0.45), offset: [0, 68], cls: 'pin--signal tone-violet', html: '<span class="pin-dot tone-violet"></span><span class="pin-text"><strong>مدار کنترل پنل (T-CON)</strong><small>فرمان به ردیف‌ها و ستون‌ها</small></span>' });

  const sub = [
    { x: -0.048, letter: 'R', name: 'قرمز', cls: 'pin-letter--r' },
    { x: 0, letter: 'G', name: 'سبز', cls: 'pin-letter--g' },
    { x: 0.048, letter: 'B', name: 'آبی', cls: 'pin-letter--b' },
  ];
  sub.forEach((s) => {
    add({
      stage: 1,
      anchor: V3(TARGET_P.x + s.x, TARGET_P.y - 0.064, 0.07),
      offset: [0, 28],
      cls: 'pin--subpixel',
      html: `<span class="pin-letter ${s.cls}">${s.letter}</span><small>${s.name}</small>`,
    });
  });

  LAYER_DEFS.forEach((layer, i) => {
    add({
      stage: 2,
      layerIndex: i,
      offset: [0, i % 2 === 0 ? -20 : 20],
      cls: `pin--layer ${layer.tone}`,
      html: `<span class="pin-num">${layer.num}</span><span class="pin-text"><strong>${layer.name}</strong><small>${layer.role}</small></span>`,
    });
  });

  add({
    stage: 3,
    anchor: TARGET_P.clone(),
    offset: [0, 0],
    cls: 'pin--pixel',
    html: '<span class="pin-reticle"></span><span class="pin-text"><strong>پیکسل آزمایش</strong><small>رنگش را عوض کن</small></span>',
  });

  return pins;
}

/* ============================================================
   ساخت صحنه و حلقهٔ به‌روزرسانی
   ============================================================ */
export function createLedTvScene(options) {
  const canvas = options.canvas;
  const pinsRoot = options.pinsRoot;
  const pipCanvas = options.pipCanvas;

  const picture = buildPicture();
  const assets = {
    pictureTex: new THREE.CanvasTexture(picture.canvas),
    glowTex: makeGlowTexture(),
    floorGlowTex: makeFloorGlowTexture(),
    pcbMain: makePcbTexture('main'),
    pcbTcon: makePcbTexture('tcon'),
    coverTex: makeCoverTexture(),
    ribbonTex: makeRibbonTexture(),
    diffuserTex: makeDiffuserTexture(),
    lcTex: makeLcTexture(),
    rgbTex: makeRgbFilterTexture(),
    polBackTex: makePolarizerTexture(false),
    polFrontTex: makePolarizerTexture(true),
    glassTex: makeGlassTexture(),
  };
  assets.pictureTex.colorSpace = THREE.SRGBColorSpace;
  assets.pictureTex.anisotropy = 8;

  const renderer = createRenderer(THREE,{ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.03, 260);

  // نورپردازی استودیو
  scene.add(new THREE.HemisphereLight(0xa9c8ff, 0x07101a, 1.3));
  const keyLight = new THREE.DirectionalLight(0xe2edff, 2.6);
  keyLight.position.set(7.5, 12, 10);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -13;
  keyLight.shadow.camera.right = 13;
  keyLight.shadow.camera.top = 11;
  keyLight.shadow.camera.bottom = -10;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 42;
  keyLight.shadow.bias = -0.0008;
  keyLight.shadow.normalBias = 0.03;
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x7fb9ff, 1.6);
  rimLight.position.set(-9, 5.5, -8);
  scene.add(rimLight);
  const warmLight = new THREE.PointLight(0xffb57a, 28, 28, 2);
  warmLight.position.set(-7.5, 0.5, 5.5);
  scene.add(warmLight);

  // کف و هالهٔ نور پس‌زمینه
  const floor = new THREE.Mesh(new THREE.CircleGeometry(26, 80), new THREE.MeshStandardMaterial({ color: 0x0b1526, roughness: 0.58, metalness: 0.34 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_Y;
  floor.receiveShadow = true;
  scene.add(floor);
  const floorGlowMat = new THREE.MeshBasicMaterial({ map: assets.floorGlowTex, color: 0xd7e9ff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(24, 11), floorGlowMat);
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.set(0, FLOOR_Y + 0.015, 0.6);
  floorGlow.renderOrder = 1;
  scene.add(floorGlow);
  [8.1, 10.9].forEach((r) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.035, 96), new THREE.MeshBasicMaterial({ color: 0x6ea9e0, transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, FLOOR_Y + 0.02, 0.6);
    ring.renderOrder = 2;
    scene.add(ring);
  });

  // تلویزیون، پشت پنل و نمای برش
  const tv = buildTV(assets);
  scene.add(tv.tvRoot);
  const rear = buildRear(tv.tvBody, assets);
  const cut = buildCutaway(assets);
  scene.add(cut.cutaway);
  const tvMats = collectFadeMats(tv.tvBody);
  const coverMats = collectFadeMats(tv.coverGroup);
  const cutMats = collectFadeMats(cut.cutaway);

  const pins = createPins(pinsRoot);
  const paths = buildStagePaths();
  const initialRgb = picture.pixel.map((v) => Math.round((v / 255) * 100));

  // پنجرهٔ کوچک پشت پنل
  let pipRenderer = null;
  let pip = null;
  if (pipCanvas) {
    pipRenderer = createRenderer(THREE,{ canvas: pipCanvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    pipRenderer.setClearColor(0x06101d, 1);
    pipRenderer.outputColorSpace = THREE.SRGBColorSpace;
    pipRenderer.toneMapping = THREE.NoToneMapping;
    pip = buildPipRig(assets.glowTex);
  }

  let width = 900, height = 506;
  let desiredStage = 0, currentStage = 0;
  let transition = null;
  let tvFade = 1, cutFade = 0, coverFade = 1;
  let clock = 0;
  let lastBasePose = null, lastVis = null;
  let viewLabel = 'نمای روبه‌رو';

  const _anchorWorld = new THREE.Vector3();
  const _proj = new THREE.Vector3();

  /* ---------- وضعیت دیداری هر مرحله ---------- */
  function visualForStage(stage, p) {
    const base = { p, reveal: 0, focus: 0, zoomAlpha: 0, override: false, explode: 0, rotationY: 0.3 };
    if (stage === 1) {
      const reveal = smooth(0.14, 0.56, p);
      const focus = smooth(0.58, 0.93, p);
      return { ...base, reveal, focus, zoomAlpha: focus, override: true };
    }
    if (stage === 2) {
      const explode = smoother(0.1, 0.38, p);
      return { ...base, explode, rotationY: lerp(-0.64, -0.48, smooth(0, 1, p)) };
    }
    if (stage === 3) return { ...base, override: true };
    return base;
  }
  function fadesFor(stage) {
    return stage === 2 ? { tv: 0, cut: 1 } : { tv: 1, cut: 0 };
  }
  function viewLabelFor(stage, p) {
    if (stage === 0) return p < 0.16 ? 'نمای روبه‌رو' : p < 0.78 ? 'چرخش دور بدنه' : 'پشت پنل · مسیر داده';
    if (stage === 1) return p < 0.5 ? 'نزدیک‌شدن به پیکسل' : 'زیرپیکسل‌های RGB';
    if (stage === 2) return p < 0.4 ? 'بازکردن لایه‌ها' : 'نمای برش · مسیر نور';
    return 'نمای روبه‌رو · آزمایش';
  }
  function poseForStage(stage, p) {
    return poseFromPath(paths[stage], stage, p);
  }
  function transitionDuration(from, to) {
    if (from === to) return 0.95;
    const table = {
      '0>1': 1.55, '1>0': 1.35, '1>2': 1.65, '2>1': 1.55, '2>3': 1.4,
      '3>2': 1.35, '3>0': 1.5, '0>3': 1.25, '1>3': 1.4, '3>1': 1.45, '0>2': 1.45, '2>0': 1.5,
    };
    return table[`${from}>${to}`] || 1.3;
  }

  /* ---------- شروع انتقال به مرحله ---------- */
  function setDesiredStage(index, opts = {}) {
    const next = Math.min(3, Math.max(0, Math.round(index)));
    if (opts.immediate || !lastBasePose) {
      desiredStage = next;
      currentStage = next;
      transition = null;
      lastBasePose = poseForStage(next, 0);
      return;
    }
    const fromStage = currentStage;
    desiredStage = next;
    transition = {
      t: 0,
      duration: opts.duration || transitionDuration(fromStage, next),
      from: clonePose(lastBasePose),
      fromStage,
      fromVis: cloneVis(lastVis || visualForStage(fromStage, 0)),
      fromTvFade: tvFade,
      fromCutFade: cutFade,
      fromCoverFade: coverFade,
    };
  }
  function cancelTransition() {
    transition = null;
    currentStage = desiredStage;
  }

  /* ---------- درون‌یابی امن دوربین (چرخش بیرون بدنه) ---------- */
  function interpolatePose(from, to, s) {
    const sph = (v) => {
      const r = Math.max(0.2, v.length());
      return { r, theta: Math.atan2(v.x, v.z), phi: Math.asin(clamp(v.y / r, -1, 1)) };
    };
    const a = sph(from.pos);
    const b = sph(to.pos);
    let dTheta = b.theta - a.theta;
    dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta));
    const rBase = lerp(a.r, b.r, s);
    const need = 12.5 * Math.min(1, Math.abs(dTheta) / 1.05);
    const extra = Math.max(0, need - rBase);
    const r = rBase + extra * Math.sin(Math.PI * s);
    const theta = a.theta + dTheta * s;
    const phi = lerp(a.phi, b.phi, s);
    const pos = V3(r * Math.cos(phi) * Math.sin(theta), r * Math.sin(phi), r * Math.cos(phi) * Math.cos(theta));
    return {
      pos,
      target: from.target.clone().lerp(to.target, s),
      fov: lerp(from.fov, to.fov, s),
      fitReduce: lerp(from.fitReduce, to.fitReduce, s),
      stage: to.stage,
    };
  }
  let userYaw=0, userZoom=1;
  const up=new THREE.Vector3(0,1,0);
  const detach=attachViewportGestures(canvas,{
    orbit(dx){userYaw=clamp(userYaw-dx*.004,-.25,.25);},
    zoom(factor){userZoom=clamp(userZoom*factor,.84,1.7);},
    reset(){userYaw=0;userZoom=1;},
  });
  function applyCameraPose(pose) {
    const aspect = width / height;
    const k = aspect < REF_ASPECT ? (REF_ASPECT / aspect) * 0.96 * pose.fitReduce : 1;
    camera.position.copy(pose.pos).sub(pose.target).applyAxisAngle(up,userYaw).multiplyScalar(k*userZoom).add(pose.target);
    camera.lookAt(pose.target);
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
  }

  /* ---------- رنگ‌ها و زیرپیکسل‌ها ---------- */
  function applyScreen(vis, rgb, bl) {
    const u = tv.screenUniforms;
    u.uReveal.value = vis.reveal;
    u.uFocus.value = vis.focus;
    u.uOverride.value = vis.override ? 1 : 0;
    u.uPixel.value.setRGB(rgb[0] / 100, rgb[1] / 100, rgb[2] / 100, THREE.SRGBColorSpace);
    u.uBacklight.value = bl;
  }
  function applyZoom(alpha, rgb, bl) {
    const a = clamp(alpha);
    tv.zoomGroup.visible = a > 0.004;
    if (!tv.zoomGroup.visible) return;
    tv.zoomBaseMat.opacity = 0.92 * a;
    for (let i = 0; i < 3; i++) {
      const v = clamp((rgb[i] / 100) * bl);
      const c = i === 0 ? v : 0;
      const cg = i === 1 ? v : 0;
      const cb = i === 2 ? v : 0;
      const bar = tv.zoomBars[i];
      bar.mat.color.setRGB(c, cg, cb, THREE.SRGBColorSpace);
      bar.mat.opacity = Math.min(1, a * 1.08);
      const glow = tv.zoomGlows[i];
      glow.mat.color.setRGB(c, cg, cb, THREE.SRGBColorSpace);
      glow.mat.opacity = 0.42 * Math.pow(v, 0.9) * a;
    }
  }
  function applyCutaway(vis, rgb, bl) {
    cut.cutaway.rotation.y = vis.rotationY;
    const e = clamp(vis.explode);
    cut.layers.forEach((layer) => {
      layer.group.position.z = lerp(layer.def.closedZ, layer.def.explodedZ, e);
    });
    cut.outputGroup.position.z = cut.layers[5].group.position.z + 0.075;
    cut.cutaway.updateMatrixWorld(true);
    updateLedInstances(cut.ledRig, bl);

    const outAlpha = smooth(0.55, 0.92, e);
    cut.padBaseMat.opacity = 0.94 * outAlpha;
    cut.padOutline.material.opacity = 0.66 * outAlpha;
    for (let i = 0; i < 3; i++) {
      const v = clamp((rgb[i] / 100) * bl);
      const c = i === 0 ? v : 0;
      const cg = i === 1 ? v : 0;
      const cb = i === 2 ? v : 0;
      const bar = cut.outputBars[i];
      bar.mat.color.setRGB(c, cg, cb, THREE.SRGBColorSpace);
      bar.mat.opacity = outAlpha;
      const glow = cut.outputGlows[i];
      glow.mat.color.setRGB(c, cg, cb, THREE.SRGBColorSpace);
      glow.mat.opacity = 0.36 * outAlpha * Math.pow(v, 0.9);
    }
    const beamAlpha = outAlpha * (0.28 + 0.72 * bl);
    cut.beamMat.opacity = 0.82 * beamAlpha;
    cut.pulseMat.opacity = 0.95 * beamAlpha;
    cut.beamPulses.forEach((item) => {
      const t = (clock * 0.085 + item.offset) % 1;
      item.curve.getPointAt(t, item.sprite.position);
      const s = 0.24 + 0.08 * Math.sin(Math.PI * t);
      item.sprite.scale.set(s, s, 1);
    });
  }

  /* ---------- برچسب‌ها ---------- */
  function updatePins(vis, transitioning) {
    const offsetScale = Math.min(width / 900, 1.05);
    const active = !transitioning && !transition;
    for (const pin of pins) {
      let alpha = 0;
      if (active && pin.stage === desiredStage) {
        if (pin.stage === 0) alpha = smooth(0.76, 0.86, vis.p);
        else if (pin.stage === 1) alpha = vis.focus;
        else if (pin.stage === 2) alpha = smooth(0.36, 0.5, vis.p) * smooth(0.5, 1, vis.explode);
        else alpha = 1;
      }
      if (alpha > 0.012) {
        if (pin.layerIndex != null) {
          const topEdge = pin.layerIndex % 2 === 0;
          _anchorWorld.set(0, topEdge ? LAYER_H / 2 + 0.05 : -LAYER_H / 2 - 0.05, cut.layers[pin.layerIndex].group.position.z);
          _anchorWorld.applyMatrix4(cut.cutaway.matrixWorld);
        } else {
          _anchorWorld.copy(pin.anchor);
        }
        _proj.copy(_anchorWorld).project(camera);
        if (_proj.z < -1 || _proj.z > 1) alpha = 0;
        else {
          let x = (_proj.x * 0.5 + 0.5) * width + pin.offset[0] * offsetScale;
          let y = (-_proj.y * 0.5 + 0.5) * height + pin.offset[1] * offsetScale;
          if (pin.stage !== 3) {
            x = clamp(x, 46, width - 46);
            y = clamp(y, 30, height - 30);
          }
          pin.el.style.left = `${x.toFixed(1)}px`;
          pin.el.style.top = `${y.toFixed(1)}px`;
        }
      }
      pin.el.style.opacity = alpha > 0.012 ? alpha.toFixed(3) : '0';
    }
  }

  /* ---------- اندازه و پنجرهٔ پشت پنل ---------- */
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (pipRenderer && pipCanvas) {
      const pw = Math.max(1, Math.round(pipCanvas.clientWidth || 180));
      const ph = Math.max(1, Math.round(pipCanvas.clientHeight || 101));
      pipRenderer.setPixelRatio(dpr);
      pipRenderer.setSize(pw, ph, false);
      pip.camera.aspect = pw / ph;
      pip.camera.updateProjectionMatrix();
    }
  }
  resize();
  let resizeObserver;
  if (typeof ResizeObserver !== 'undefined') {
    const ro = resizeObserver = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);
    if (pipCanvas && pipCanvas.parentElement) ro.observe(pipCanvas.parentElement);
  }
  window.addEventListener('resize', resize);

  lastBasePose = poseForStage(0, 0);
  lastVis = visualForStage(0, 0);

  /* ---------- به‌روزرسانی هر فریم ---------- */
  function update(dt, input = {}) {
    const step = Math.min(0.2, Math.max(0, dt));
    if(input.motion!==false)clock += step;
    const rgb = input.rgb || initialRgb;
    const bl = clamp(input.backlight == null ? 0.85 : input.backlight, 0, 1);
    const progress = clamp(input.progress == null ? 0 : input.progress);
    let transitioning = false;
    let vis, pose;
    let trRaw = 0, trS = 0;

    if (transition) {
      transition.t += step;
      trRaw = clamp(transition.t / transition.duration);
      trS = easeInOut(trRaw);
      const dest = poseForStage(desiredStage, 0);
      pose = interpolatePose(transition.from, dest, trS);
      tvFade = lerp(transition.fromTvFade, fadesFor(desiredStage).tv, trS);
      cutFade = lerp(transition.fromCutFade, fadesFor(desiredStage).cut, trS);
      coverFade = lerp(transition.fromCoverFade, 1, trS);
      if (desiredStage === 2 && transition.fromStage === 1) {
        // خروج از نمای ماکرو به نمای برش: زیرپیکسل‌ها آرام محو می‌شوند
        vis = visualForStage(2, 0);
        const hold = transition.fromVis;
        const holdMix = 1 - smooth(0.35, 0.65, trRaw);
        vis.reveal = hold.reveal * holdMix;
        vis.focus = hold.focus * holdMix;
        vis.override = hold.override;
        vis.zoomAlpha = hold.focus * (1 - smooth(0.15, 0.55, trRaw));
        vis.explode = 0;
      } else {
        vis = visualForStage(desiredStage, 0);
      }
      if (trRaw >= 1) {
        transition = null;
        currentStage = desiredStage;
        vis = visualForStage(currentStage, progress);
        pose = poseForStage(currentStage, progress);
        const tf = fadesFor(currentStage);
        tvFade = tf.tv;
        cutFade = tf.cut;
        coverFade = currentStage === 0 ? 1 - smooth(0.66, 0.77, vis.p) : 1;
        viewLabel = viewLabelFor(currentStage, progress);
        transitioning = false;
      } else {
        transitioning = true;
        viewLabel = 'در حال جابه‌جایی…';
      }
    } else {
      currentStage = desiredStage;
      vis = visualForStage(currentStage, progress);
      pose = poseForStage(currentStage, progress);
      const tf = fadesFor(currentStage);
      tvFade = tf.tv;
      cutFade = tf.cut;
      coverFade = currentStage === 0 ? 1 - smooth(0.66, 0.77, vis.p) : 1;
      viewLabel = viewLabelFor(currentStage, progress);
    }

    lastBasePose = clonePose(pose);
    lastVis = cloneVis(vis);
    applyCameraPose(pose);

    // محو‌شدن کنترل‌شدهٔ قاب‌ها و لایه‌ها
    applyFade(tvMats, tvFade);
    applyFade(coverMats, coverFade);
    applyFade(cutMats, cutFade);
    tv.tvBody.visible = tvFade > 0.004;
    tv.coverGroup.visible = tvFade > 0.004 && coverFade > 0.004;
    cut.cutaway.visible = cutFade > 0.004;

    applyScreen(vis, rgb, bl);
    applyZoom(vis.zoomAlpha || 0, rgb, bl);
    applyCutaway(vis, rgb, bl);

    // پالس‌های آبی مسیر داده و نور سفید حاشیه
    let rearSignal = 0;
    if (!transition && currentStage === 0) rearSignal = smooth(0.62, 0.76, vis.p);
    else if (transition && transition.fromStage === 0 && desiredStage !== 0) {
      rearSignal = smooth(0.62, 0.76, transition.fromVis.p) * (1 - smooth(0, 0.4, trRaw));
    }
    rear.pulseMat.opacity = 0.95 * rearSignal * (0.35 + 0.65 * bl);
    rear.traceMat.opacity = 0.42 * rearSignal;
    rear.edgeMat.opacity = 0.58 * rearSignal * bl;
    rear.pulses.forEach((sp, i) => {
      const t = (clock * 0.062 + i / 12) % 1;
      rear.dataCurve.getPointAt(t, sp.position);
      const sc = 0.25 + 0.07 * Math.sin(Math.PI * t);
      sp.scale.set(sc, sc, 1);
    });

    // هالهٔ کف و چراغ وضعیت
    floorGlowMat.opacity = 0.42 * Math.pow(bl, 1.15) * (0.3 + 0.7 * tvFade);
    tv.statusMat.opacity = (0.72 + 0.2 * Math.sin(clock * 2.4)) * tvFade;

    updatePins(vis, transitioning);
    renderer.render(scene, camera);

    if (pipRenderer && desiredStage === 3) {
      updateLedInstances(pip.leds, bl);
      pipRenderer.render(pip.scene, pip.camera);
    }

    return { transitioning, viewLabel: transitioning ? 'در حال جابه‌جایی…' : viewLabel };
  }

  return {
    initialRgb,
    dispose(){detach();resizeObserver?.disconnect();window.removeEventListener("resize",resize);renderer.dispose();pipRenderer?.dispose();},
    setDesiredStage,
    cancelTransition,
    isTransitioning: () => transition !== null,
    update,
    resize,
    getDesiredStage: () => desiredStage,
  };
}

