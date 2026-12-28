import {createRenderer} from '../../scene-renderer.js';
import {attachViewportGestures} from '../../scene-gestures.js';
import * as THREE from '../../vendor/three.module.js';

/* ============================================================
   اینترنت فیبر نوری چطور به خانه می‌رسد؟
   صحنه، مراحل، متن‌ها، برچسب‌ها و مسیر دوربین در همین ماژول است.
   ============================================================ */

export const LAB_DEFAULTS = {
  mode: 'both',
  speed: 1.0,
};

export const LEGEND_DEFS = [
  { num: '۱', name: 'لپ‌تاپ کاربر', role: 'ارسال درخواست سایت', tone: 'cyan' },
  { num: '۲', name: 'ONT خانه', role: 'تبدیل برق ↔ نور', tone: 'green' },
  { num: '۳', name: 'اسپلیتر غیرفعال', role: 'تقسیم نور بین شاخه‌ها', tone: 'yellow' },
  { num: '۴', name: 'OLT اپراتور', role: 'مدیریت شبکهٔ فیبر', tone: 'cyan' },
  { num: '۵', name: 'مسیر رفت', role: 'درخواست (نارنجی)', tone: 'amber' },
  { num: '۶', name: 'مسیر برگشت', role: 'پاسخ سرور (سبز)', tone: 'green' },
];

export const STAGES = [
  {
    id: 'laptop-request',
    tabKicker: 'مرحلهٔ ۱',
    tabTitle: 'درخواست در لپ‌تاپ',
    overline: 'مرحلهٔ ۱ · شروع از مرورگر',
    title: 'وقتی سایت را در لپ‌تاپ باز می‌کنید چه می‌شود؟',
    desc: 'با وارد کردن آدرس یک سایت، درخواستِ رفت (نارنجی) از طریق کابل شبکه وارد دستگاه ONT می‌شود تا برای سفر در فیبر نوری به پالس نور تبدیل گردد.',
    points: [
      'مرورگر روی صفحهٔ لپ‌تاپ وضعیت ارسال و دریافت پاسخ را زنده نشان می‌دهد.',
      'کابل آبی (LAN) اتصال کوتاهِ بین لپ‌تاپ و پشت دستگاه ONT را برقرار می‌کند.',
      'مسیر رفت با رنگ نارنجی و مسیر برگشت پاسخ با رنگ سبز متمایز شده‌اند.',
    ],
    cutawayNote: 'برای بازپخش دوبارهٔ لحظهٔ کلیک تا بارگذاری سایت، دکمهٔ «ارسال دوبارهٔ درخواست و پالس» را بزنید.',
    duration: 10000,
    viewLabel: 'نمای میز کار',
  },
  {
    id: 'ont-connector',
    tabKicker: 'مرحلهٔ ۲',
    tabTitle: 'پشت ONT و کانکتور',
    overline: 'مرحلهٔ ۲ · ورود به درگاه نوری',
    title: 'از پشت دستگاه ONT تا کانکتور سبز SC/APC',
    desc: 'کابل زرد فیبر نوری با کانکتور سبز رنگ SC/APC به پشت دستگاه ONT متصل می‌شود. با نزدیک شدن دوربین، برش موضعی باز می‌شود تا ساختار داخلی کانکتور و هستهٔ نوری دیده شوند.',
    points: [
      'قاب پلاستیکی دارای شیارهای تهویه و درگاه‌های شبکهٔ RJ45 با پین‌های طلایی است.',
      'فرول سرامیکی سفید صیقل زاویه‌دار دارد تا بازتاب نور مزاحم را کم کند.',
      'پالس نارنجی به بیرون (سمت سرور) می‌رود و پالس سبز به گیرندهٔ نوری برمی‌گردد.',
    ],
    cutawayNote: 'در این نما، پوشش بالایی کانکتور به‌صورت آموزشی کنار می‌رود تا محل دقیق اتصال هستهٔ شیشه‌ای دیده شود.',
    duration: 10000,
    viewLabel: 'نمای برش کانکتور',
  },
  {
    id: 'inside-fiber',
    tabKicker: 'مرحلهٔ ۳',
    tabTitle: 'داخل کابل فیبر',
    overline: 'مرحلهٔ ۳ · ساختار لایه‌به‌لایه',
    title: 'سفر رفت و برگشت نور داخل مقطع فیبر',
    desc: 'روکش زرد از ضربه و خمش محافظت می‌کند، لایهٔ واسط رشته‌ها را نگه می‌دارد و غلاف شیشه‌ای نور را درون هستهٔ مرکزی محبوس می‌کند تا با کمترین افت جابه‌جا شود.',
    points: [
      'پالس نارنجی نمایش آموزشی درخواستِ در حال خروج به سمت سرور است.',
      'پالس سبز نمایش آموزشی داده‌ای است که از سرور به سمت خانه برمی‌گردد.',
      'هر سه لایه (روکش، غلاف و هسته) با رنگ و جنس مجزا ساخته شده‌اند.',
    ],
    cutawayNote: 'این بزرگ‌نمایی با مقیاس واقعی فاصلهٔ زیادی دارد؛ قطر هستهٔ فیبر تک‌مد واقعی حدود ۹ میکرومتر (باریک‌تر از یک تار مو) است.',
    duration: 10000,
    viewLabel: 'نمای بزرگ‌نمایی کابل',
  },
  {
    id: 'round-trip-network',
    tabKicker: 'مرحلهٔ ۴',
    tabTitle: 'رفت و برگشت تا سرور',
    overline: 'مرحلهٔ ۴ · شبکهٔ کامل',
    title: 'مسیر رفت و برگشت: از لپ‌تاپ تا سرور سایت',
    desc: 'درخواست نارنجی از لپ‌تاپ و ONT به اسپلیتر غیرفعال و OLT اپراتور می‌رود و به سرور سایت می‌رسد. سرور پاسخ را می‌سازد و پالس سبز از مسیر برگشت به لپ‌تاپ برمی‌گردد تا سایت کامل باز شود.',
    points: [
      'اسپلیتر غیرفعال بدون نیاز به برق، سیگنال نوری را بین شاخه‌های مشترکین تقسیم می‌کند.',
      'هنگام رسیدن درخواست به سرور، حلقهٔ پردازش روشن می‌شود و پاسخ برمی‌گردد.',
      'با رسیدن پالس سبز به خانهٔ نمونه، چراغ ONT روشن و صفحهٔ سایت کامل بارگذاری می‌شود.',
    ],
    cutawayNote: 'از پنل آزمایشگاه می‌توانید سرعت را کم کنید یا فقط مسیر رفت / فقط مسیر برگشت را نمایش دهید.',
    duration: 13000,
    viewLabel: 'نمای شبکهٔ کامل',
  },
];

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/* ---------- بافت‌های رویه‌ای (بدون تصویر خارجی) ---------- */
function createPlasticTexture(baseHex, noiseAmount = 8) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  const img = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * noiseAmount;
    img.data[i] = THREE.MathUtils.clamp(img.data[i] + n, 0, 255);
    img.data[i + 1] = THREE.MathUtils.clamp(img.data[i + 1] + n, 0, 255);
    img.data[i + 2] = THREE.MathUtils.clamp(img.data[i + 2] + n, 0, 255);
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrushedMetalTexture(baseHex = '#334155') {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y++) {
    const a = Math.random() * 0.08;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    ctx.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRearPanelSilkscreen() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#182436';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = 'rgba(148,163,184,0.28)';
  ctx.fillRect(36, 48, c.width - 72, 2);
  ctx.font = 'bold 28px "Vazirmatn", "Segoe UI", Tahoma, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('12V DC', 165, 38);
  ctx.fillText('RESET', 310, 38);
  ctx.fillText('LAN 1', 465, 38);
  ctx.fillText('LAN 2', 635, 38);
  ctx.fillStyle = '#46dd92';
  ctx.fillText('PON  SC/APC', 835, 38);
  ctx.font = '600 18px "Vazirmatn", "Segoe UI", Tahoma, sans-serif';
  ctx.fillStyle = '#6e87ab';
  ctx.fillText('ONT • FIBER HOME TERMINAL', 512, 234);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPcbTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c4a39';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#46dd92';
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 10; i++) {
    const y = 26 + i * 22;
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(140 + (i % 3) * 28, y);
    ctx.lineTo(185 + (i % 3) * 28, y + (i % 2 === 0 ? 10 : -10));
    ctx.lineTo(480, y + (i % 2 === 0 ? 10 : -10));
    ctx.stroke();
  }
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#ffc46b';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.arc(60 + i * 36, 210, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioFloorTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#071120';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(130, 178, 242, 0.11)';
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

function createLaptopScreenController() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  const ctx = c.getContext('2d');
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  let lastKey = '';

  function draw(mode, progress = 0) {
    const bucket = Math.floor(progress * 18);
    const key = `${mode}-${bucket}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.fillStyle = '#08111f';
    ctx.fillRect(0, 0, 640, 400);

    // Chrome top bar
    ctx.fillStyle = '#152338';
    ctx.fillRect(0, 0, 640, 52);
    ['#ff5d68', '#ffc46b', '#46dd92'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(28 + i * 20, 26, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#08111f';
    ctx.beginPath();
    ctx.roundRect(108, 12, 504, 28, 14);
    ctx.fill();
    ctx.strokeStyle = mode === 'loaded' ? '#46dd92' : mode === 'loading' ? '#72e1ff' : '#f59e0b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#e5f0ff';
    ctx.font = 'bold 16px "Vazirmatn", "Segoe UI", Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('https://example.ir', 360, 32);

    if (mode === 'requesting' || mode === 'loading') {
      ctx.fillStyle = mode === 'requesting' ? '#f59e0b' : '#72e1ff';
      ctx.fillRect(0, 52, Math.max(40, 640 * THREE.MathUtils.clamp(progress, 0.1, 0.94)), 5);

      ctx.fillStyle = '#132238';
      ctx.beginPath(); ctx.roundRect(44, 88, 552, 118, 14); ctx.fill();
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.roundRect(44 + i * 190, 232, 172, 122, 12); ctx.fill();
      }

      ctx.fillStyle = 'rgba(5, 11, 21, 0.92)';
      ctx.beginPath(); ctx.roundRect(140, 152, 360, 76, 16); ctx.fill();
      ctx.strokeStyle = mode === 'requesting' ? '#f59e0b' : '#72e1ff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = mode === 'requesting' ? '#ffc46b' : '#72e1ff';
      ctx.font = 'bold 21px "Vazirmatn", "Segoe UI", Tahoma, sans-serif';
      ctx.fillText(mode === 'requesting' ? 'در حال ارسال درخواست…' : 'در حال دریافت پاسخ سرور…', 320, 198);
    } else {
      ctx.fillStyle = '#46dd92';
      ctx.fillRect(0, 52, 640, 4);

      const grad = ctx.createLinearGradient(44, 82, 596, 206);
      grad.addColorStop(0, '#1d4ed8');
      grad.addColorStop(0.55, '#0891b2');
      grad.addColorStop(1, '#16a34a');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.roundRect(44, 82, 552, 124, 16); ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 27px "Vazirmatn", "Segoe UI", Tahoma, sans-serif';
      ctx.fillText('سایت با موفقیت بارگذاری شد ✓', 320, 138);
      ctx.fillStyle = '#dff5ff';
      ctx.font = '600 16px "Vazirmatn", "Segoe UI", Tahoma, sans-serif';
      ctx.fillText('پاسخ سرور از مسیر برگشت رسید', 320, 174);

      const cardColors = ['#18345a', '#104439', '#2b2a66'];
      const cardTitles = ['سرعت بالا', 'اتصال پایدار', 'رفت و برگشت'];
      for (let i = 0; i < 3; i++) {
        const cx = 44 + i * 190;
        ctx.fillStyle = cardColors[i];
        ctx.beginPath(); ctx.roundRect(cx, 230, 172, 128, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#f2f7ff';
        ctx.font = 'bold 17px "Vazirmatn", "Segoe UI", Tahoma, sans-serif';
        ctx.fillText(cardTitles[i], cx + 86, 286);
        ctx.fillStyle = 'rgba(226,232,240,0.42)';
        ctx.beginPath(); ctx.roundRect(cx + 24, 306, 124, 8, 4); ctx.fill();
        ctx.beginPath(); ctx.roundRect(cx + 40, 322, 92, 8, 4); ctx.fill();
      }
    }

    texture.needsUpdate = true;
  }

  draw('requesting', 0.25);
  return { texture, draw };
}

/* ---------- ابزارهای هندسهٔ سه‌بعدی ---------- */
function createRoundedBoxGeometry(w, h, d, radius = 0.08, bevel = 0.03) {
  const x = -w / 2;
  const y = -h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + w - radius, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + radius);
  shape.lineTo(x + w, y + h - radius);
  shape.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  shape.lineTo(x + radius, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 12,
  });
  geo.translate(0, 0, -d / 2);
  geo.computeVertexNormals();
  return geo;
}

function buildCutawayShellGeometry(curve, rInner, rOuter, thetaStart, thetaEnd, tubularSegs = 64, radialSegs = 26) {
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions = [];
  const uvs = [];
  const indices = [];

  const pt = (i, r, theta) => {
    const p = curve.getPointAt(i / tubularSegs);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const cs = Math.cos(theta);
    const sn = Math.sin(theta);
    return new THREE.Vector3(p.x + r * (cs * N.x + sn * B.x), p.y + r * (cs * N.y + sn * B.y), p.z + r * (cs * N.z + sn * B.z));
  };

  const quad = (a, b, c, d, u0 = 0, v0 = 0, u1 = 1, v1 = 1) => {
    const base = positions.length / 3;
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, d.x, d.y, d.z);
    uvs.push(u0, v0, u1, v0, u1, v1, u0, v1);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  for (let i = 0; i < tubularSegs; i++) {
    const u0 = i / tubularSegs;
    const u1 = (i + 1) / tubularSegs;
    for (let j = 0; j < radialSegs; j++) {
      const v0 = j / radialSegs;
      const v1 = (j + 1) / radialSegs;
      const t0 = thetaStart + v0 * (thetaEnd - thetaStart);
      const t1 = thetaStart + v1 * (thetaEnd - thetaStart);
      const o00 = pt(i, rOuter, t0), o10 = pt(i + 1, rOuter, t0), o11 = pt(i + 1, rOuter, t1), o01 = pt(i, rOuter, t1);
      const i00 = pt(i, rInner, t0), i10 = pt(i + 1, rInner, t0), i11 = pt(i + 1, rInner, t1), i01 = pt(i, rInner, t1);
      quad(o00, o10, o11, o01, u0, v0, u1, v1);
      quad(i00, i01, i11, i10, u0, v0, u1, v1);
      if (i === 0) quad(i00, o00, o01, i01, 0, v0, 1, v1);
      if (i === tubularSegs - 1) quad(o10, i10, i11, o11, 0, v0, 1, v1);
    }
    quad(pt(i, rInner, thetaStart), pt(i + 1, rInner, thetaStart), pt(i + 1, rOuter, thetaStart), pt(i, rOuter, thetaStart), u0, 0, u1, 1);
    quad(pt(i, rOuter, thetaEnd), pt(i + 1, rOuter, thetaEnd), pt(i + 1, rInner, thetaEnd), pt(i, rInner, thetaEnd), u0, 0, u1, 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function makePulseBead(coreHex, glowHex, r = 0.14) {
  const g = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 18), new THREE.MeshBasicMaterial({ color: coreHex }));
  g.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(r * 2.3, 16, 16),
      new THREE.MeshBasicMaterial({ color: glowHex, transparent: true, opacity: 0.56, blending: THREE.AdditiveBlending, depthWrite: false })
    )
  );
  return g;
}

function buildLaptop(textures, screenCtrl, scale = 1) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);
  const aluMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, map: textures.brushedMetal, roughness: 0.28, metalness: 0.78 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0b1322, roughness: 0.55, metalness: 0.25 });

  const base = new THREE.Mesh(createRoundedBoxGeometry(2.6, 0.09, 1.78, 0.08, 0.02), aluMat);
  base.position.set(0, 0.06, 0);
  base.castShadow = true; base.receiveShadow = true;
  root.add(base);

  const kb = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.02, 0.92), darkMat);
  kb.position.set(0, 0.115, -0.18);
  root.add(kb);
  for (let r = 0; r < 4; r++) {
    const row = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.025, 0.14), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
    row.position.set(0, 0.128, -0.48 + r * 0.2);
    root.add(row);
  }
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.014, 0.44), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.24, metalness: 0.65 }));
  pad.position.set(0, 0.118, 0.56);
  root.add(pad);

  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.9, 18), darkMat);
  hinge.rotation.z = Math.PI / 2; hinge.position.set(0, 0.13, -0.84);
  root.add(hinge);

  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.13, -0.84);
  lidGroup.rotation.x = -0.22;
  root.add(lidGroup);

  const lid = new THREE.Mesh(createRoundedBoxGeometry(2.6, 1.66, 0.06, 0.08, 0.018), aluMat);
  lid.position.set(0, 0.85, 0); lid.castShadow = true;
  lidGroup.add(lid);

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.48, 1.54, 0.02), darkMat);
  bezel.position.set(0, 0.85, 0.04);
  lidGroup.add(bezel);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.34, 1.44), new THREE.MeshBasicMaterial({ map: screenCtrl.texture }));
  screen.position.set(0, 0.85, 0.053);
  lidGroup.add(screen);

  return root;
}

/* ---------- ساخت چهار صحنهٔ اصلی ---------- */
function buildStage1(textures, screenCtrl) {
  const group = new THREE.Group();
  const laptop = buildLaptop(textures, screenCtrl, 1.0);
  laptop.position.set(-1.35, 0, 0.25);
  laptop.rotation.y = 0.22;
  group.add(laptop);

  const miniOnt = new THREE.Group();
  miniOnt.position.set(2.05, 0, -0.15);
  miniOnt.rotation.y = -0.26;
  group.add(miniOnt);

  const ontBody = new THREE.Mesh(
    createRoundedBoxGeometry(1.75, 0.44, 1.15, 0.08, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xecf0f5, map: textures.whitePlastic, roughness: 0.36 })
  );
  ontBody.position.set(0, 0.26, 0); ontBody.castShadow = true; ontBody.receiveShadow = true;
  miniOnt.add(ontBody);

  const ledMat = new THREE.MeshStandardMaterial({ color: 0x46dd92, emissive: 0x46dd92, emissiveIntensity: 1.4 });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), ledMat);
  led.position.set(-0.42, 0.33, 0.59);
  miniOnt.add(led);

  const greenPort = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35 }));
  greenPort.position.set(0.88, 0.26, -0.12);
  miniOnt.add(greenPort);

  const lanCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.10, -0.05),
    new THREE.Vector3(0.45, 0.06, -0.28),
    new THREE.Vector3(1.00, 0.08, -0.35),
    new THREE.Vector3(1.38, 0.24, -0.25),
  ]);
  const lanMesh = new THREE.Mesh(new THREE.TubeGeometry(lanCurve, 36, 0.042, 12, false), new THREE.MeshStandardMaterial({ color: 0x72e1ff, roughness: 0.42 }));
  lanMesh.castShadow = true;
  group.add(lanMesh);

  const fiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.90, 0.26, -0.32),
    new THREE.Vector3(3.65, 0.22, -0.52),
    new THREE.Vector3(4.55, 0.12, -0.62),
  ]);
  const fiberMesh = new THREE.Mesh(new THREE.TubeGeometry(fiberCurve, 32, 0.046, 12, false), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
  fiberMesh.castShadow = true;
  group.add(fiberMesh);

  const outPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.10, -0.05),
    new THREE.Vector3(0.45, 0.06, -0.28),
    new THREE.Vector3(1.00, 0.08, -0.35),
    new THREE.Vector3(1.52, 0.24, -0.22),
    new THREE.Vector3(2.85, 0.26, -0.32),
    new THREE.Vector3(3.65, 0.22, -0.52),
    new THREE.Vector3(4.55, 0.12, -0.62),
  ]);

  const outBead = makePulseBead(0xfef3c7, 0xf59e0b, 0.11);
  const retBead = makePulseBead(0xdcfce7, 0x46dd92, 0.11);
  group.add(outBead, retBead);

  return { group, outPath, outBead, retBead, ledMat };
}

function buildStage2(textures) {
  const root = new THREE.Group();
  const plasticMat = new THREE.MeshStandardMaterial({ color: 0xecf0f5, map: textures.whitePlastic, bumpMap: textures.whitePlastic, bumpScale: 0.008, roughness: 0.36 });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x182436, roughness: 0.55 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, map: textures.brushedMetal, roughness: 0.28, metalness: 0.88 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a346, roughness: 0.24, metalness: 0.92 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.9 });
  const greenSleeveMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.34 });
  const greenCutMat = new THREE.MeshStandardMaterial({ color: 0x46dd92, roughness: 0.48 });
  const ferruleMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.16, clearcoat: 0.55 });
  const yellowJacketMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.44 });
  const claddingMat = new THREE.MeshPhysicalMaterial({ color: 0x72e1ff, roughness: 0.08, transparent: true, opacity: 0.58, transmission: 0.35, ior: 1.46 });
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x72e1ff, emissiveIntensity: 1.25 });

  [[-1.45, 0.04, -0.9], [1.45, 0.04, -0.9], [-1.45, 0.04, 0.9], [1.45, 0.04, 0.9]].forEach(([fx, fy, fz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 20), rubberMat);
    foot.position.set(fx, fy, fz); foot.castShadow = true;
    root.add(foot);
  });

  const body = new THREE.Mesh(createRoundedBoxGeometry(3.6, 0.68, 2.2, 0.14, 0.05), plasticMat);
  body.position.set(0, 0.44, 0); body.castShadow = true; body.receiveShadow = true;
  root.add(body);

  const ventBack = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.02, 0.72), darkTrimMat);
  ventBack.position.set(0, 0.822, 0.1);
  root.add(ventBack);
  for (let i = -10; i <= 10; i++) {
    if (i % 2 === 0) continue;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.68), plasticMat);
    slat.position.set(i * 0.115, 0.828, 0.1);
    root.add(slat);
  }

  const rearBay = new THREE.Mesh(
    new THREE.BoxGeometry(3.32, 0.54, 0.08),
    new THREE.MeshStandardMaterial({ map: textures.rearPanel, roughness: 0.58 })
  );
  rearBay.position.set(0, 0.43, -1.115);
  root.add(rearBay);

  [-0.12, 0.42].forEach((px) => {
    const g = new THREE.Group();
    g.position.set(px, 0.40, -1.155);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.12), metalMat));
    const cav = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.13), rubberMat);
    cav.position.set(0, -0.01, -0.01);
    g.add(cav);
    for (let p = 0; p < 8; p++) {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.08, 0.06), brassMat);
      pin.position.set(-0.105 + p * 0.03, -0.07, -0.03);
      g.add(pin);
    }
    root.add(g);
  });

  const optGroup = new THREE.Group();
  optGroup.position.set(1.08, 0.41, -1.14);
  root.add(optGroup);

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.95), new THREE.MeshStandardMaterial({ map: textures.pcb, roughness: 0.42 }));
  pcb.position.set(0, -0.14, 0.46);
  optGroup.add(pcb);

  const receiverCan = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.16, 24), metalMat);
  receiverCan.rotation.x = Math.PI / 2; receiverCan.position.set(0, 0, 0.28);
  optGroup.add(receiverCan);

  const flange = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.12), greenSleeveMat);
  flange.position.set(0, 0, -0.02);
  optGroup.add(flange);

  const alignSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.46, 24, 1, true, Math.PI * 0.2, Math.PI * 1.6), brassMat);
  alignSleeve.rotation.x = Math.PI / 2; alignSleeve.position.set(0, 0, -0.16);
  optGroup.add(alignSleeve);

  const ferruleGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.44, 28);
  const fPos = ferruleGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const y = fPos.getY(i);
    if (y > 0.19) fPos.setY(i, y + fPos.getZ(i) * Math.tan(THREE.MathUtils.degToRad(14)));
  }
  ferruleGeo.computeVertexNormals();
  const ferrule = new THREE.Mesh(ferruleGeo, ferruleMat);
  ferrule.rotation.x = Math.PI / 2; ferrule.position.set(0, 0, -0.26);
  optGroup.add(ferrule);

  const innerCladding = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.35, 20), claddingMat);
  innerCladding.rotation.x = Math.PI / 2; innerCladding.position.set(0, 0, -0.52);
  optGroup.add(innerCladding);

  const innerCore = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.48, 16), coreMat);
  innerCore.rotation.x = Math.PI / 2; innerCore.position.set(0, 0, -0.45);
  optGroup.add(innerCore);

  const lowerHousing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.56), greenSleeveMat);
  lowerHousing.position.set(0, -0.055, -0.34);
  optGroup.add(lowerHousing);

  const cutawayCoverGroup = new THREE.Group();
  optGroup.add(cutawayCoverGroup);
  const upperHousing = new THREE.Mesh(new THREE.BoxGeometry(0.242, 0.115, 0.56), greenSleeveMat);
  upperHousing.position.set(0, 0.058, -0.34);
  cutawayCoverGroup.add(upperHousing);
  for (let r = 0; r < 5; r++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.258, 0.018, 0.022), greenCutMat);
    rib.position.set(0, 0.112, -0.22 - r * 0.065);
    cutawayCoverGroup.add(rib);
  }
  for (let b = 0; b < 5; b++) {
    const rad = THREE.MathUtils.lerp(0.095, 0.060, b / 4);
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.04, 0.055, 22, 1, false, Math.PI * 0.95, Math.PI * 1.1), greenSleeveMat);
    bot.rotation.x = Math.PI / 2; bot.position.set(0, 0, -0.66 - b * 0.068);
    optGroup.add(bot);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.04, 0.055, 22, 1, false, -Math.PI * 0.05, Math.PI * 1.0), greenSleeveMat);
    top.rotation.x = Math.PI / 2; top.position.set(0, 0, -0.66 - b * 0.068);
    cutawayCoverGroup.add(top);
  }

  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.96),
    new THREE.Vector3(0.04, -0.02, -1.65),
    new THREE.Vector3(0.45, -0.26, -2.25),
    new THREE.Vector3(1.45, -0.37, -2.55),
    new THREE.Vector3(2.85, -0.37, -2.40),
  ]);
  const cableMesh = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 48, 0.044, 16, false), yellowJacketMat);
  cableMesh.castShadow = true;
  optGroup.add(cableMesh);

  const outPulse = makePulseBead(0xfef3c7, 0xf59e0b, 0.025);
  const retPulse = makePulseBead(0xdcfce7, 0x46dd92, 0.025);
  optGroup.add(outPulse, retPulse);

  return { root, optGroup, cutawayCoverGroup, outPulse, retPulse };
}

function buildStage3() {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.8, -0.15, 0.55),
    new THREE.Vector3(-2.6, 0.25, 0.15),
    new THREE.Vector3(0.0, 0.0, -0.05),
    new THREE.Vector3(2.8, -0.18, -0.25),
    new THREE.Vector3(5.8, 0.08, -0.55),
  ]);
  const t0 = Math.PI * 0.45;
  const t1 = Math.PI * 1.88;

  group.add(new THREE.Mesh(buildCutawayShellGeometry(curve, 0.66, 0.82, t0, t1, 72, 26), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 })));
  const bufCurve = new THREE.CatmullRomCurve3(curve.getPoints(24).slice(2, 24));
  group.add(new THREE.Mesh(buildCutawayShellGeometry(bufCurve, 0.47, 0.59, t0 - 0.18, t1 + 0.08, 64, 24), new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.88, roughness: 0.48 })));
  group.add(new THREE.Mesh(buildCutawayShellGeometry(curve, 0.21, 0.42, t0 - 0.06, t1 + 0.28, 72, 26), new THREE.MeshPhysicalMaterial({ color: 0x72e1ff, roughness: 0.08, transparent: true, opacity: 0.62, transmission: 0.35, clearcoat: 0.8 })));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.12, 20, false), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x72e1ff, emissiveIntensity: 1.05 })));

  const outBead = makePulseBead(0xfef3c7, 0xf59e0b, 0.17);
  outBead.add(new THREE.PointLight(0xf59e0b, 3.6, 4.5, 1.6));
  const retBead = makePulseBead(0xdcfce7, 0x46dd92, 0.17);
  retBead.add(new THREE.PointLight(0x46dd92, 3.6, 4.5, 1.6));
  group.add(outBead, retBead);

  return { group, curve, outBead, retBead };
}

function buildStage4(textures, screenCtrl) {
  const group = new THREE.Group();
  const rackMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, map: textures.brushedMetal, roughness: 0.42, metalness: 0.62 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0b1322, roughness: 0.55 });
  const outRailMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.4 });
  const retRailMat = new THREE.MeshStandardMaterial({ color: 0x46dd92, emissive: 0x16a34a, emissiveIntensity: 0.4 });
  const yellowFiberMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 });

  const laptop = buildLaptop(textures, screenCtrl, 0.72);
  laptop.position.set(-6.8, 0, 0.55); laptop.rotation.y = 0.48;
  group.add(laptop);

  const homeOnt = new THREE.Group();
  homeOnt.position.set(-4.2, 0, 0.25);
  group.add(homeOnt);
  const ontBox = new THREE.Mesh(createRoundedBoxGeometry(1.42, 0.42, 0.96, 0.08, 0.03), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, map: textures.whitePlastic, roughness: 0.34 }));
  ontBox.position.set(0, 0.24, 0); ontBox.castShadow = true;
  homeOnt.add(ontBox);

  const ontLedMat = new THREE.MeshStandardMaterial({ color: 0x46dd92, emissive: 0x46dd92, emissiveIntensity: 0.35 });
  const ontLed = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), ontLedMat);
  ontLed.position.set(-0.25, 0.30, 0.50);
  homeOnt.add(ontLed);
  const ontLedHalo = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), new THREE.MeshBasicMaterial({ color: 0x46dd92, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
  ontLed.add(ontLedHalo);

  const splitter = new THREE.Group();
  splitter.position.set(-0.8, 0, 0);
  group.add(splitter);
  const spBody = new THREE.Mesh(createRoundedBoxGeometry(1.48, 0.50, 1.48, 0.1, 0.03), darkMat);
  spBody.position.set(0, 0.26, 0); spBody.castShadow = true;
  splitter.add(spBody);
  const spCover = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.10, 1.22), new THREE.MeshPhysicalMaterial({ color: 0x72e1ff, roughness: 0.18, transparent: true, opacity: 0.42 }));
  spCover.position.set(0, 0.54, 0);
  splitter.add(spCover);
  const splitterGlowMat = new THREE.MeshStandardMaterial({ color: 0x72e1ff, emissive: 0x72e1ff, emissiveIntensity: 0.45 });
  const spNode = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 18), splitterGlowMat);
  spNode.position.set(0, 0.52, 0);
  splitter.add(spNode);

  [-2.25, -1.35, 2.25].forEach((nz) => {
    const nc = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.55, 0.44, nz * 0.18), new THREE.Vector3(-2.6, 0.34, nz * 0.65), new THREE.Vector3(-3.8, 0.28, nz)]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(nc, 28, 0.038, 10, false), yellowFiberMat));
    const nBox = new THREE.Mesh(createRoundedBoxGeometry(0.76, 0.34, 0.58, 0.05, 0.02), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 }));
    nBox.position.set(-4.05, 0.18, nz);
    group.add(nBox);
  });

  const olt = new THREE.Group();
  olt.position.set(2.8, 0, 0);
  group.add(olt);
  const oltBody = new THREE.Mesh(createRoundedBoxGeometry(1.52, 2.2, 1.24, 0.08, 0.03), rackMat);
  oltBody.position.set(0, 1.12, 0); oltBody.castShadow = true;
  olt.add(oltBody);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.28, 0.08), darkMat);
    blade.position.set(0, 0.52 + b * 0.42, 0.64);
    olt.add(blade);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.04), new THREE.MeshStandardMaterial({ color: 0x72e1ff, emissive: 0x72e1ff, emissiveIntensity: 1.5 }));
    led.position.set(-0.42, 0.52 + b * 0.42, 0.68);
    olt.add(led);
  }

  const server = new THREE.Group();
  server.position.set(6.75, 0, 0);
  group.add(server);
  const srvBody = new THREE.Mesh(createRoundedBoxGeometry(1.85, 2.75, 1.48, 0.1, 0.03), rackMat);
  srvBody.position.set(0, 1.40, 0); srvBody.castShadow = true;
  server.add(srvBody);

  const srvCoreGlowMat = new THREE.MeshStandardMaterial({ color: 0x72e1ff, emissive: 0x72e1ff, emissiveIntensity: 0.7 });
  const srvRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 14, 40), srvCoreGlowMat);
  srvRing.position.set(0, 1.75, 0.76);
  server.add(srvRing);

  const srvLedMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.35 });
  for (let d = 0; d < 5; d++) {
    const drive = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 0.08), darkMat);
    drive.position.set(0, 0.45 + d * 0.22, 0.74);
    server.add(drive);
    const dLed = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), srvLedMat);
    dLed.position.set(-0.56, 0.45 + d * 0.22, 0.79);
    server.add(dLed);
  }

  const outCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.15, 0.35, 0.78),
    new THREE.Vector3(-4.2, 0.34, 0.62),
    new THREE.Vector3(-0.8, 0.46, 0.56),
    new THREE.Vector3(2.8, 0.92, 0.58),
    new THREE.Vector3(5.9, 1.35, 0.55),
  ]);
  const retCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(5.9, 1.35, -0.55),
    new THREE.Vector3(2.8, 0.92, -0.58),
    new THREE.Vector3(-0.8, 0.46, -0.56),
    new THREE.Vector3(-4.2, 0.34, -0.32),
    new THREE.Vector3(-6.35, 0.35, 0.18),
  ]);

  const outRail = new THREE.Mesh(new THREE.TubeGeometry(outCurve, 72, 0.062, 12, false), outRailMat);
  const retRail = new THREE.Mesh(new THREE.TubeGeometry(retCurve, 72, 0.062, 12, false), retRailMat);
  group.add(outRail, retRail);

  const outBead = makePulseBead(0xfef3c7, 0xf59e0b, 0.15);
  const retBead = makePulseBead(0xdcfce7, 0x46dd92, 0.15);
  group.add(outBead, retBead);

  return { group, outCurve, retCurve, outRail, retRail, outBead, retBead, splitterGlowMat, srvCoreGlowMat, srvLedMat, srvRing, ontLedMat, ontLedHalo };
}

/* ---------- منحنی‌های دوربین ---------- */
const CAM_CURVES = [
  {
    pos: new THREE.CatmullRomCurve3([new THREE.Vector3(-1.35, 1.9, 4.3), new THREE.Vector3(-0.1, 1.85, 4.7), new THREE.Vector3(0.95, 1.68, 4.95)]),
    tgt: new THREE.CatmullRomCurve3([new THREE.Vector3(-1.15, 0.85, 0.05), new THREE.Vector3(0.15, 0.65, -0.1), new THREE.Vector3(0.65, 0.6, -0.15)]),
  },
  {
    pos: new THREE.CatmullRomCurve3([new THREE.Vector3(3.45, 2.15, -3.95), new THREE.Vector3(2.85, 1.42, -3.25), new THREE.Vector3(1.92, 0.88, -2.55), new THREE.Vector3(1.38, 0.62, -2.28)]),
    tgt: new THREE.CatmullRomCurve3([new THREE.Vector3(0.15, 0.42, -0.35), new THREE.Vector3(0.65, 0.42, -0.95), new THREE.Vector3(1.02, 0.41, -1.35), new THREE.Vector3(1.08, 0.41, -1.36)]),
  },
  {
    pos: new THREE.CatmullRomCurve3([new THREE.Vector3(-3.2, 0.95, 3.05), new THREE.Vector3(-1.1, 0.72, 2.45), new THREE.Vector3(1.2, 0.55, 2.25), new THREE.Vector3(3.3, 0.62, 2.75)]),
    tgt: new THREE.CatmullRomCurve3([new THREE.Vector3(-2.3, 0.12, 0.1), new THREE.Vector3(-0.35, 0.02, -0.02), new THREE.Vector3(1.3, -0.10, -0.12), new THREE.Vector3(2.8, -0.14, -0.25)]),
  },
  {
    pos: new THREE.CatmullRomCurve3([new THREE.Vector3(-0.4, 5.2, 11.4), new THREE.Vector3(0.2, 6.2, 12.6), new THREE.Vector3(0.0, 5.0, 11.8)]),
    tgt: new THREE.CatmullRomCurve3([new THREE.Vector3(0.0, 0.75, 0.0), new THREE.Vector3(0.2, 0.85, 0.0), new THREE.Vector3(-0.2, 0.75, 0.0)]),
  },
];

/* ---------- ایجاد صحنهٔ اصلی ---------- */
export function createScene({ canvas, pinsRoot }) {
  const renderer = createRenderer(THREE,{ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x061020, 0.024);

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 160);

  // Lights tuned for crisp hardware reflections matching led-tv-demo
  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x0b1322, 0.92));
  const key = new THREE.DirectionalLight(0xffffff, 2.25);
  key.position.set(5.5, 9.0, 6.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -10; key.shadow.camera.right = 10;
  key.shadow.camera.top = 10; key.shadow.camera.bottom = -10;
  key.shadow.bias = -0.0005;
  scene.add(key);

  const rearKey = new THREE.DirectionalLight(0xdff6ff, 1.5);
  rearKey.position.set(3.8, 3.6, -5.2);
  scene.add(rearKey);

  const rim = new THREE.DirectionalLight(0x72e1ff, 1.05);
  rim.position.set(-6.0, 4.0, -4.5);
  scene.add(rim);

  const textures = {
    whitePlastic: createPlasticTexture('#edf2f8', 9),
    brushedMetal: createBrushedMetalTexture('#334155'),
    rearPanel: createRearPanelSilkscreen(),
    pcb: createPcbTexture(),
    floor: createStudioFloorTexture(),
  };

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(30, 64),
    new THREE.MeshStandardMaterial({ map: textures.floor, roughness: 0.72, metalness: 0.14 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const screenCtrl = createLaptopScreenController();
  const s1 = buildStage1(textures, screenCtrl);
  const s2 = buildStage2(textures);
  const s3 = buildStage3();
  const s4 = buildStage4(textures, screenCtrl);

  scene.add(s1.group, s2.root, s3.group, s4.group);

  let yawOffset=0,pitchOffset=0,zoomScale=1;
  const detach=attachViewportGestures(canvas,{
    orbit(dx,dy){yawOffset=THREE.MathUtils.clamp(yawOffset-dx*.006,-.85,.85);pitchOffset=THREE.MathUtils.clamp(pitchOffset+dy*.005,-.35,.45);},
    zoom(factor){zoomScale=THREE.MathUtils.clamp(zoomScale*factor,.76,1.7);},
    reset(){yawOffset=pitchOffset=0;zoomScale=1;},
  });

  // Pins DOM cache (led-tv-demo style)
  const pinEls = new Map();
  const proj = new THREE.Vector3();

  function renderPins(list, width, height) {
    const activeIds = new Set();
    for (const item of list) {
      activeIds.add(item.id);
      let el = pinEls.get(item.id);
      if (!el) {
        el = document.createElement('div');
        el.className = `pin tone-${item.tone || 'cyan'}`;
        el.innerHTML = `<span class="pin-dot"></span><span class="pin-text"><strong>${item.title}</strong>${item.sub ? `<small>${item.sub}</small>` : ''}</span>`;
        pinsRoot.appendChild(el);
        pinEls.set(item.id, el);
      }
      proj.copy(item.pos).project(camera);
      const vis = item.visible !== false && proj.z >= -1 && proj.z <= 1 && proj.x >= -1 && proj.x <= 1 && proj.y >= -1 && proj.y <= 1;
      if (!vis) {
        el.style.opacity = '0';
        continue;
      }
      const x = THREE.MathUtils.clamp(((proj.x + 1) * 0.5) * width, 68, Math.max(68, width - 68));
      const y = THREE.MathUtils.clamp(((-proj.y + 1) * 0.5) * height, 58, Math.max(58, height - 30));
      el.style.left = `${x.toFixed(1)}px`;
      el.style.top = `${y.toFixed(1)}px`;
      el.style.opacity = '1';
    }
    for (const [id, el] of pinEls.entries()) {
      if (!activeIds.has(id)) el.style.opacity = '0';
    }
  }

  let stageIdx = 0;
  let pulseClock = 0;
  let totalTime = 0;
  let transitioning = false;
  let transT = 0;
  const fromPos = new THREE.Vector3();
  const fromTgt = new THREE.Vector3();
  const curTarget = new THREE.Vector3();

  function resize() {
    const parent = canvas.parentElement;
    const w = Math.max(1, parent?.clientWidth || 800);
    const h = Math.max(1, parent?.clientHeight || 450);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    return { w, h };
  }
  const ro = new ResizeObserver(resize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);
  resize();

  function setDesiredStage(nextIndex, { immediate = false } = {}) {
    stageIdx = THREE.MathUtils.clamp(nextIndex, 0, STAGES.length - 1);
    pulseClock = 0;
    yawOffset = 0;
    pitchOffset = 0;
    const posePos = CAM_CURVES[stageIdx].pos.getPointAt(0);
    const poseTgt = CAM_CURVES[stageIdx].tgt.getPointAt(0);
    if (immediate) {
      transitioning = false;
      camera.position.copy(posePos);
      curTarget.copy(poseTgt);
      camera.lookAt(curTarget);
    } else {
      transitioning = true;
      transT = 0;
      fromPos.copy(camera.position);
      fromTgt.copy(curTarget);
    }
  }

  function cancelTransition() {
    transitioning = false;
  }

  function triggerPulse() {
    pulseClock = 0;
  }

  function update(dt, { stageIndex, progress, mode = 'both', speed = 1, motion = true }) {
    if(motion){totalTime += dt;pulseClock += dt * speed;}
    const cycle = 5.4;
    if (pulseClock > cycle) pulseClock %= cycle;
    const pNorm = THREE.MathUtils.clamp(pulseClock / cycle, 0, 1);

    const showOut = mode === 'both' || mode === 'out';
    const showRet = mode === 'both' || mode === 'ret';

    // Camera tracking along curve + smooth transition + optional drag orbit
    const curvePos = CAM_CURVES[stageIndex].pos.getPointAt(easeInOutCubic(progress)).clone();
    const curveTgt = CAM_CURVES[stageIndex].tgt.getPointAt(easeInOutCubic(progress)).clone();

    if (camera.aspect < 0.9) {
      curvePos.sub(curveTgt).multiplyScalar(1.38).add(curveTgt);
    }

    if (Math.abs(yawOffset) > 0.001 || Math.abs(pitchOffset) > 0.001) {
      const offset = curvePos.clone().sub(curveTgt);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), yawOffset);
      offset.y = THREE.MathUtils.clamp(offset.y + pitchOffset * offset.length() * 0.45, 0.25, 11);
      curvePos.copy(curveTgt).add(offset);
    }

    curvePos.sub(curveTgt).multiplyScalar(zoomScale).add(curveTgt);
    if (transitioning) {
      transT += dt / 0.8;
      const e = easeInOutCubic(Math.min(1, transT));
      camera.position.lerpVectors(fromPos, curvePos, e);
      curTarget.lerpVectors(fromTgt, curveTgt, e);
      if (transT >= 1) transitioning = false;
    } else {
      camera.position.lerp(curvePos, Math.min(1, dt * 6));
      curTarget.lerp(curveTgt, Math.min(1, dt * 6));
    }
    camera.lookAt(curTarget);

    // Visibility per stage
    s1.group.visible = stageIndex === 0;
    s2.root.visible = stageIndex === 1;
    s3.group.visible = stageIndex === 2;
    s4.group.visible = stageIndex === 3;
    floor.visible = stageIndex !== 2;

    let statusText = 'در حال ارسال درخواست از لپ‌تاپ…';
    let statusTone = 'out';
    const pins = [];

    if (stageIndex === 0) {
      const outOn = showOut && pNorm <= 0.56;
      s1.outBead.visible = outOn;
      if (outOn) s1.outBead.position.copy(s1.outPath.getPointAt(THREE.MathUtils.clamp(pNorm / 0.52, 0, 1)));

      const retOn = showRet && pNorm >= 0.48 && pNorm <= 0.92;
      s1.retBead.visible = retOn;
      if (retOn) s1.retBead.position.copy(s1.outPath.getPointAt(1 - THREE.MathUtils.clamp((pNorm - 0.50) / 0.40, 0, 1)));

      if (pNorm < 0.48) {
        screenCtrl.draw('requesting', pNorm / 0.48);
        statusText = 'درخواست نارنجی از لپ‌تاپ خارج شد';
        statusTone = 'out';
      } else if (pNorm < 0.86) {
        screenCtrl.draw('loading', (pNorm - 0.48) / 0.38);
        statusText = 'در حال دریافت پاسخ از سرور…';
        statusTone = 'loading';
      } else {
        screenCtrl.draw('loaded', 1);
        statusText = 'پاسخ برگشت و سایت بارگذاری شد ✓';
        statusTone = 'loaded';
      }
      s1.ledMat.emissiveIntensity = retOn ? 2.8 : 1.1;

      pins.push(
        { id: 's1-lap', title: 'مرورگر لپ‌تاپ', sub: 'https://example.ir', pos: new THREE.Vector3(-1.35, 2.02, -0.45), tone: 'cyan' },
        { id: 's1-lan', title: 'کابل شبکه', sub: 'LAN', pos: new THREE.Vector3(0.68, 0.42, -0.32), tone: 'amber' },
        { id: 's1-ont', title: 'دستگاه ONT', sub: 'تبدیل برق و نور', pos: new THREE.Vector3(2.05, 0.88, -0.15), tone: 'green' }
      );
    } else if (stageIndex === 1) {
      const cut = smoothstep(0.32, 0.80, progress);
      s2.cutawayCoverGroup.position.set(0, cut * 0.42, 0);
      s2.cutawayCoverGroup.rotation.z = cut * 0.12;
      s2.cutawayCoverGroup.visible = cut < 0.99;

      s2.outPulse.visible = showOut;
      s2.retPulse.visible = showRet;
      const outT = (pNorm * 1.4) % 1.0;
      const retT = (pNorm * 1.4 + 0.5) % 1.0;
      s2.outPulse.position.set(0, 0.014, THREE.MathUtils.lerp(0.18, -1.15, outT));
      s2.retPulse.position.set(0, -0.014, THREE.MathUtils.lerp(-1.15, 0.18, retT));

      statusText = cut > 0.45 ? 'برش باز شد: عبور نور در فرول زاویه‌دار' : 'نزدیک شدن به کانکتور سبز SC/APC';
      statusTone = 'loading';

      const connW = new THREE.Vector3(0, 0.02, -0.32); s2.optGroup.localToWorld(connW);
      const ferW = new THREE.Vector3(0, 0.08, -0.14); s2.optGroup.localToWorld(ferW);
      const lanW = new THREE.Vector3(0.15, 0.55, -1.16); s2.root.localToWorld(lanW);
      pins.push(
        { id: 's2-conn', title: 'کانکتور SC/APC', sub: 'سبز زاویه‌دار', pos: connW, tone: 'green' },
        { id: 's2-fer', title: 'فرول سرامیکی', sub: 'محل عبور هسته', pos: ferW, tone: 'snow', visible: cut > 0.45 },
        { id: 's2-lan', title: 'درگاه شبکه', sub: 'LAN 1 & 2', pos: lanW, tone: 'cyan', visible: progress < 0.7 }
      );
    } else if (stageIndex === 2) {
      s3.outBead.visible = showOut;
      s3.retBead.visible = showRet;
      const outT = (pNorm * 1.2) % 1.0;
      const retT = 1 - ((pNorm * 1.2 + 0.35) % 1.0);
      s3.outBead.position.copy(s3.curve.getPointAt(outT)).add(new THREE.Vector3(0, 0.08, 0));
      s3.retBead.position.copy(s3.curve.getPointAt(retT)).add(new THREE.Vector3(0, -0.08, 0));

      statusText = 'حرکت رفت و برگشت نور داخل هستهٔ شیشه‌ای';
      statusTone = 'loading';

      pins.push(
        { id: 's3-j', title: 'روکش زرد', sub: 'محافظ ضربه و خمش', pos: s3.curve.getPointAt(0.24).add(new THREE.Vector3(0, 0.96, 0)), tone: 'yellow' },
        { id: 's3-c', title: 'غلاف شیشه‌ای', sub: 'Cladding', pos: s3.curve.getPointAt(0.52).add(new THREE.Vector3(0, 0.65, 0.15)), tone: 'cyan' },
        { id: 's3-core', title: 'هستهٔ فیبر', sub: 'مسیر رفت و برگشت', pos: s3.curve.getPointAt(0.72).add(new THREE.Vector3(0, -0.35, 0.15)), tone: 'snow' }
      );
    } else if (stageIndex === 3) {
      s4.outRail.visible = showOut;
      s4.retRail.visible = showRet;

      const outVis = showOut && pNorm <= 0.48;
      s4.outBead.visible = outVis;
      if (outVis) s4.outBead.position.copy(s4.outCurve.getPointAt(THREE.MathUtils.clamp(pNorm / 0.44, 0, 1)));

      const srvFlash = smoothstep(0.40, 0.48, pNorm) * (1 - smoothstep(0.54, 0.66, pNorm));
      s4.srvCoreGlowMat.emissiveIntensity = 0.65 + srvFlash * 3.8;
      s4.srvLedMat.emissiveIntensity = 0.35 + srvFlash * 2.8;
      s4.srvRing.rotation.z = totalTime * 0.9;

      const retVis = showRet && pNorm >= 0.50 && pNorm <= 0.95;
      s4.retBead.visible = retVis;
      if (retVis) s4.retBead.position.copy(s4.retCurve.getPointAt(THREE.MathUtils.clamp((pNorm - 0.52) / 0.40, 0, 1)));

      const splitPulse =
        smoothstep(0.18, 0.24, pNorm) * (1 - smoothstep(0.28, 0.34, pNorm)) +
        smoothstep(0.68, 0.74, pNorm) * (1 - smoothstep(0.78, 0.84, pNorm));
      s4.splitterGlowMat.emissiveIntensity = 0.45 + splitPulse * 2.8;

      const rx = showRet ? smoothstep(0.84, 0.92, pNorm) : 0;
      s4.ontLedMat.emissiveIntensity = 0.35 + rx * 3.2;
      s4.ontLedHalo.material.opacity = rx * 0.72;
      s4.ontLedHalo.scale.setScalar(0.9 + Math.sin(totalTime * 6) * 0.16);

      if (pNorm < 0.44) {
        screenCtrl.draw('requesting', pNorm / 0.44);
        statusText = 'مسیر رفت: درخواست به سمت سرور…';
        statusTone = 'out';
      } else if (pNorm < 0.54) {
        screenCtrl.draw('loading', 0.5);
        statusText = 'سرور در حال آماده‌سازی پاسخ است';
        statusTone = 'loading';
      } else if (pNorm < 0.90) {
        screenCtrl.draw('loading', 0.5 + ((pNorm - 0.54) / 0.36) * 0.45);
        statusText = 'مسیر برگشت: پاسخ به سمت لپ‌تاپ…';
        statusTone = 'loading';
      } else {
        screenCtrl.draw('loaded', 1);
        statusText = 'پاسخ رسید و سایت باز شد ✓';
        statusTone = 'loaded';
      }

      pins.push(
        { id: 's4-lap', title: 'لپ‌تاپ', sub: 'نمایش سایت', pos: new THREE.Vector3(-6.8, 1.72, 0.1), tone: 'cyan' },
        { id: 's4-ont', title: 'ONT خانه', sub: 'شاخهٔ نمونه', pos: new THREE.Vector3(-4.2, 0.88, 0.25), tone: 'green' },
        { id: 's4-sp', title: 'اسپلیتر غیرفعال', sub: 'تقسیم ۱ به ۴', pos: new THREE.Vector3(-0.8, 1.05, 0), tone: 'yellow' },
        { id: 's4-olt', title: 'OLT اپراتور', sub: 'مرکز مخابرات', pos: new THREE.Vector3(2.8, 2.55, 0), tone: 'cyan' },
        { id: 's4-srv', title: 'سرور وب‌سایت', sub: 'تولید پاسخ', pos: new THREE.Vector3(6.75, 3.05, 0), tone: 'amber' }
      );
    }

    const parent = canvas.parentElement;
    const w = parent?.clientWidth || 800;
    const h = parent?.clientHeight || 450;
    renderer.render(scene, camera);
    renderPins(pins, w, h);

    return {
      transitioning,
      viewLabel: STAGES[stageIndex].viewLabel,
      statusText,
      statusTone,
    };
  }

  return {
    setDesiredStage,
    cancelTransition,
    triggerPulse,
    dispose(){detach();ro.disconnect();renderer.dispose();},
    update,
  };
}
