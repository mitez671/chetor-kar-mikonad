export const STAGES = [
  {
    id: 0,
    key: 'overview',
    number: '۱',
    shortLabel: 'نمای کلی و مسیر',
    title: 'نمای کلی و مسیر تیک آف: از سکون تا اوج‌گیری',
    summary:
      'هواپیما برای بلند شدن به دو حرکت هم‌زمان نیاز دارد: شتاب‌گیری رو به جلو با نیروی پیشران موتورها و انحراف جریان هوا به پایین توسط بال‌ها تا نیروی برا از وزن هواپیما بیشتر شود.',
    formula: 'T > D (شتاب‌گیری) · L ≳ W (جدایی از باند)',
    formulaNote: 'روی باند، نیروی خالصِ رو به جلو سرعت را افزایش می‌دهد. نزدیک لحظهٔ جدایی، برا تقریباً به وزن می‌رسد.',
    keyFacts: [
      { label: 'سرعت تصمیم (V1)', value: '۱۴۰ تا ۱۵۵ گره', detail: 'آخرین نقطه برای انصراف ایمن از پرواز' },
      { label: 'سرعت چرخش (VR)', value: '۱۴۵ تا ۱۶۰ گره', detail: 'خلبان دماغه را حدود ۱۰° بالا می‌آورد' },
      { label: 'سرعت صعود ایمن (V2)', value: '۱۵۵ تا ۱۷۰ گره', detail: 'سرعت کافی برای صعود پایدار پس از جدایی' },
      { label: 'مسیر انرژی', value: 'سوخت ← پیشران ← جریان هوا ← برا', detail: 'تبدیل انرژی شیمیایی به حرکت و ارتفاع' },
    ],
  },
  {
    id: 1,
    key: 'engine',
    number: '۲',
    shortLabel: 'موتور توربوفن',
    title: 'زوم روی موتور توربوفن و زیراجزای تولید پیشران',
    summary:
      'موتور توربوفن با چرخاندن پره‌های بزرگ فن، حجم عظیمی از هوا را به عقب می‌راند. بخش کوچکی از هوا وارد هستهٔ موتور می‌شود، فشرده و با سوخت مشتعل می‌گردد تا توربین و فن را بچرخاند؛ اما بیشترین نیروی پیشران از جریان سرد کناری (بای‌پس) تولید می‌شود.',
    formula: 'T ≈ ṁ × (Vₑ − V₀)',
    formulaNote: 'نیروی پیشران (T) حاصل شتاب دادن جرم بزرگی از هوا (ṁ) از سرعت ورودی به خروجی است.',
    subParts: [
      {
        name: 'فن ورودی (Fan)',
        detail: 'پره‌های پهن جلویی (ساخته‌شده با InstancedMesh) که بیش از ۸۰٪ پیشران را از طریق هوای بای‌پس می‌سازند.',
      },
      {
        name: 'کمپرسور چندمرحله‌ای',
        detail: 'فشار و دمای هوا را پیش از ورود به محفظه احتراق تا چندین برابر بالا می‌برد.',
      },
      {
        name: 'محفظه احتراق',
        detail: 'سوخت جت در هوای فشرده می‌سوزد و گاز داغ با انرژی بالا تولید می‌کند.',
      },
      {
        name: 'توربین و نازل خروجی',
        detail: 'گاز داغ توربین را می‌چرخاند تا توان فن تأمین شود و سپس از نازل با سرعت خارج می‌شود.',
      },
    ],
  },
  {
    id: 2,
    key: 'cutaway',
    number: '۳',
    shortLabel: 'برش شش‌لایه بال',
    title: 'نمای برش بال با شش لایه جدا از هم و مسیر جریان هوا',
    summary:
      'بال هواپیما مقطع آیرودینامیکی (ایرفویل) دارد. هوای عبوری از روی سطح منحنی بالایی تندتر حرکت می‌کند و فشار کمتری می‌سازد، در حالی که زیر بال فشار بیشتری باقی می‌ماند و هوا به پایین منحرف می‌شود. این اختلاف فشار و قانون سوم نیوتن، نیروی برا را می‌سازند.',
    exaggerationNote:
      'توجه علمی: ضخامت و فاصلهٔ بین این شش لایه در مدل سه‌بعدی برای دیدن واضح اجزا و مسیر جریان هوا بزرگ‌نمایی شده است.',
    formula: 'L = ½ × ρ × V² × S × Cₗ',
    formulaNote: 'چگالی هوا (ρ)، مربع سرعت (V²)، مساحت بال (S) و ضریب برا (Cₗ) تعیین‌کنندهٔ نیروی برا هستند.',
  },
  {
    id: 3,
    key: 'lab',
    number: '۴',
    shortLabel: 'آزمایشگاه تعاملی',
    title: 'آزمایشگاه تعاملی تیک آف: تنظیم مستقل متغیرها',
    summary:
      'با تغییر مستقل قدرت موتور، زاویهٔ فلپ‌ها، زاویهٔ دماغه و باد روبه‌رو ببینید چطور تعادل میان پیشران، برا و وزن تغییر می‌کند. اگر زاویهٔ حمله بیش از حد بالا برود، جریان هوا از روی بال جدا می‌شود و پدیدهٔ واماندگی (استال) رخ می‌دهد.',
    formula: 'L / W ≥ 1.0  و  AoA ≤ 14°',
    formulaNote: 'آستانه‌های نمایش‌داده‌شده تنظیمات این مدل آموزشی‌اند و به هواپیمای مشخصی تعلق ندارند.',
  },
];

export const WING_LAYERS = [
  {
    id: 0,
    name: '۱. پوسته بالایی (ایرفویل کم‌فشار)',
    shortName: 'پوسته بالایی',
    color: '#38bdf8',
    description:
      'سطح منحنی بالایی بال باعث افزایش سرعت جریان هوا و افت فشار استاتیکی (اصل برنولی) روی بال می‌شود؛ بخش عمدهٔ نیروی مکش بال از همین ناحیه می‌آید.',
  },
  {
    id: 1,
    name: '۲. تیرک‌ها و دنده‌های سازه‌ای',
    shortName: 'اسکلت داخلی',
    color: '#cbd5e1',
    description:
      'دنده‌ها (Ribs) شکل دقیق ایرفویل را حفظ می‌کنند و تیرک‌های طولی (Spars) بار سنگین نیروی برا را با ایمنی به بدنهٔ اصلی هواپیما منتقل می‌کنند.',
  },
  {
    id: 2,
    name: '۳. مخزن سوخت و لوله‌های هیدرولیک',
    shortName: 'مخزن و هیدرولیک',
    color: '#f59e0b',
    description:
      'بخش زیادی از سوخت هواپیما درون بال ذخیره می‌شود تا مرکز ثقل متعادل بماند. خطوط هیدرولیک نیز فرمان حرکت فلپ‌ها و اسلت‌ها را منتقل می‌کنند.',
  },
  {
    id: 3,
    name: '۴. اسلت‌های لبه حمله (Slats)',
    shortName: 'اسلت لبه حمله',
    color: '#22d3ee',
    description:
      'در زمان تیک آف به جلو و پایین باز می‌شوند تا هوا از شکاف باریک به روی بال هدایت شود و در زاویه‌های حملهٔ بالا جریان هوا جدا نشود.',
  },
  {
    id: 4,
    name: '۵. فلپ‌های لبه فرار (Flaps)',
    shortName: 'فلپ لبه فرار',
    color: '#fb923c',
    description:
      'به عقب و پایین گسترش می‌یابند تا هم مساحت مؤثر بال (S) و هم انحنای ایرفویل بیشتر شود و هواپیما در سرعت‌های پایین‌تر روی باند بلند شود.',
  },
  {
    id: 5,
    name: '۶. پوسته پایینی و جریان رو به پایین',
    shortName: 'پوسته پایینی',
    color: '#60a5fa',
    description:
      'سطح صاف‌تر زیر بال فشار بیشتری نسبت به سطح بالایی دارد و هوا را به سمت پایین هدایت می‌کند (Downwash) تا واکنش رو به بالا به هواپیما وارد شود.',
  },
];

export const LAB_PRESETS = [
  {
    id: 'standard',
    label: 'تیک آف استاندارد',
    throttle: 92,
    flaps: 15,
    pitch: 10,
    headwind: 10,
  },
  {
    id: 'short-runway',
    label: 'باند کوتاه و پرفشار',
    throttle: 100,
    flaps: 25,
    pitch: 12,
    headwind: 20,
  },
  {
    id: 'near-stall',
    label: 'خطر استال (زاویه زیاد)',
    throttle: 58,
    flaps: 0,
    pitch: 15,
    headwind: 0,
  },
  {
    id: 'low-lift',
    label: 'سرعت ناکافی روی باند',
    throttle: 45,
    flaps: 0,
    pitch: 4,
    headwind: 0,
  },
];

export function computeTakeoffPhysics({ throttle, flaps, pitch, headwind }) {
  // Reference simplified narrow-body airliner (approx 68 metric tons -> 667 kN)
  const weightKN = 667;
  const maxThrustKN = 240; // combined twin turbofan takeoff rating
  const rho = 1.225; // sea-level air density kg/m^3
  const wingArea = 124; // m^2

  const throttleRatio = throttle / 100;
  const thrustKN = maxThrustKN * Math.pow(throttleRatio, 1.35);

  // Airspeed achieved near rotation zone (in knots)
  const groundSpeedKt = 78 + throttleRatio * 88 - flaps * 0.22;
  const airspeedKt = Math.max(40, groundSpeedKt + headwind * 0.85);
  const airspeedMs = airspeedKt * 0.51444;

  // Critical stall AoA rises slightly with slats/flaps extended
  const stallAngle = 12.6 + (flaps / 30) * 2.2;
  const stalled = pitch > stallAngle;

  // Lift coefficient C_L responds to pitch (AoA) + flaps camber boost
  const baseCL = 0.24 + (flaps / 30) * 0.44;
  let cl = baseCL + pitch * 0.095;
  if (stalled) {
    const excess = pitch - stallAngle;
    cl = Math.max(0.38, (baseCL + stallAngle * 0.095) * (1 - Math.min(0.58, excess * 0.18)));
  }

  // Lift force in kN: 0.5 * rho * V^2 * S * CL
  const liftKN = (0.5 * rho * airspeedMs * airspeedMs * wingArea * cl) / 1000;
  const dragCoeff = 0.032 + (flaps / 30) * 0.035 + 0.048 * cl * cl + (stalled ? 0.16 : 0);
  const dragKN = (0.5 * rho * airspeedMs * airspeedMs * wingArea * dragCoeff) / 1000;

  const liftToWeight = liftKN / weightKN;
  const runwayMeters = Math.round(
    Math.max(980, Math.min(3900, 3400 - throttleRatio * 1550 - flaps * 18 - headwind * 16 + (stalled ? 650 : 0)))
  );

  // Engine internal telemetry (for Stage 2 & Lab)
  const fanRpmPct = Math.round(28 + throttleRatio * 72);
  const egtCelsius = Math.round(410 + throttleRatio * 515);
  const exhaustSpeedMs = Math.round(145 + throttleRatio * 340);

  let statusKey = 'roll';
  let statusText = 'در حال شتاب‌گیری روی باند (برا کمتر از وزن)';
  if (stalled) {
    statusKey = 'stall';
    statusText = 'هشدار واماندگی (استال): جریان هوا از روی بال جدا شده است';
  } else if (liftToWeight >= 1.0 && thrustKN > dragKN) {
    statusKey = 'liftoff';
    statusText = 'برا در این مدل برای جدایی از باند کافی است';
  }

  return {
    weightKN,
    thrustKN: Math.round(thrustKN),
    dragKN: Math.round(dragKN),
    liftKN: Math.round(liftKN),
    liftToWeight,
    airspeedKt: Math.round(airspeedKt),
    groundSpeedKt: Math.round(groundSpeedKt),
    stallAngle: Number(stallAngle.toFixed(1)),
    stalled,
    runwayMeters,
    fanRpmPct,
    egtCelsius,
    exhaustSpeedMs,
    statusKey,
    statusText,
  };
}
