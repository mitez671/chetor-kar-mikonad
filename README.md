# چطور کار می‌کند؟

هر موضوع در پوشهٔ `dist/topics/<id>/` دو ورودی دارد. پس از افزودن یا تغییر درس، `node build-lessons.mjs` را از ریشهٔ مخزن اجرا کنید. این فرمان کاتالوگ و صفحهٔ همهٔ موضوع‌ها را از قالب مشترک می‌سازد. برای اجرای محلی از ریشهٔ مخزن `python -m http.server 8000 --directory dist` را بزنید و صفحهٔ اصلی را در مرورگر باز کنید.

## تعریف درس

`lesson.json` شامل `id` برابر نام پوشه، `name`، `title`، `group`، `detail`، `stages` و `controls` است. `order`، `source`، `note`، `legend`، `art` و `hue` اختیاری‌اند. هر مرحله `title`، `desc` و `seconds` دارد. `tab`، `point`، `points` و `formula` عنوان کوتاه و توضیح تکمیلی‌اند.

کنترل‌ها چهار نوع `range`، `select`، `text` و `button` دارند. هر کنترل `id` و `label` می‌گیرد. اسلایدر `min`، `max`، `step` و `value`، و فهرست `options` با عناصر `{value,label}` و `value` می‌گیرد. `stages` فهرست شمارهٔ مرحله‌هایی از صفر است که کنترل در آن‌ها دیده می‌شود. دکمه می‌تواند `changes` داشته باشد تا مقدار چند کنترل را هم‌زمان تنظیم کند.

## ماژول صحنه

`scene.js` تابع `createScene(context)` را صادر می‌کند. پخش‌کننده بوم و لایهٔ برچسب‌ها را در `context.canvas` و `context.pins` می‌دهد. برای هر فریم، `update(dt, state)` با `{step,elapsed,progress,playing,values}` فراخوانی می‌شود. صحنه می‌تواند `{view,metrics,transitioning}` برگرداند. `stage(index, {snap}, state)`، `change(id, value, state)`، `action(id, state)`، `seek(state)`، `resize()` و `dispose()` اختیاری‌اند.

برای چرخش و زوم، `attachViewportGestures(canvas,{orbit,zoom,reset})` را از `/scene-gestures.js` به کار ببرید و تابع پاک‌سازی آن را در `dispose()` فراخوانی کنید. پخش‌کننده حلقهٔ فریم، زمان، رابط کاربری و واکنش به اندازهٔ صفحه را اداره می‌کند. برای موضوع جدید، از فایل HTML، CSS و حلقهٔ مستقل صرف‌نظر کنید.

## نمایش آنلاین

شاخهٔ `main` پوشهٔ `docs` را با GitHub Pages منتشر می‌کند. `docs` رونوشت `dist` است؛ پس از هر تغییر، `node build-lessons.mjs` را بزنید و `dist` را دوباره در `docs` کپی کنید.
