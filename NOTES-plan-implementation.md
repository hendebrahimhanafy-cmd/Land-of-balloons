# نقاط خطة الإطلاق — الحالة في الموقع

المصدر: تاسك «إعداد خطة سوشيال ميديا لصفحة الديكور» (task id eGLlwjumYKajcXlvYnCCxk)، ملف «إطلاق Land of Balloons — من أداة تصميم لأوردرات».

## المنفَّذ
- **3 طرق تسليم** في أداة التخصيص (خطوة 4): تنفيذ كامل (×1) / تصميم + إشراف (×0.45) / ملف التصميم فقط (×0.25). ومعاها شريط تعريفي في قسم الباقات.
- **6 أمثلة جاهزة بأسعارها** أعلى أدوات التخصيص، وكل واحدة بزر «عايزة زي ده» يحمّل التصميم في المعاينة.
- **زر «شاركي تصميمك»**: يولّد صورة PNG 1080px عليها المشهد + اسم المناسبة + اللوجو + الاسم والستايل والسعر، ويستخدم Web Share أو يحمّل الصورة (حلقة المشاركة).
- **ضبط الأسعار** لتبدأ من 900 ج.م: أساس المناسبات 1000–6500، الباقات ×0.9 / ×1.5 / ×2.4، الإضافات 400–1200، ضيوف +60 بعد 20 ضيف.
- **عرض الإطلاق**: شريط أعلى الموقع «أول 5 حجوزات — خصم 10% + اسم مجسم هدية» قابل للإغلاق.
- **سطر في الهيرو**: «عيد ميلاد، سبوع، خطوبة في البيت — من 900 ج.م».
- زر واتساب موجود في المعاينة + زرار عائم + نموذج الحجز.

## المتبقي (خارج الموقع)
نشر الموقع، لينك في البايو، بوست الإطلاق، 20 تجربة ناعمة، إعلان 100 ج/يوم، فيديوهات تسجيل الشاشة.

## النشر (ديسمبر 2026)
الموقع اتبنى بـ`pnpm build:static` (المخرجات في `dist/public`) واترفع على استضافة Surge المجانية:
- اللينك: https://landofballoons.surge.sh
- الحساب: hendebrahimhanafy@gmail.com (Free plan)
- إعادة الرفع بعد أي تعديل: `cd dist/public && npx surge . landofballoons.surge.sh` (محتاج تسجيل دخول بحساب Surge).
- ملاحظة: الحساب محتاج تفعيل الإيميل من رسالة Surge، وإلا الموقع ممكن يتقفل.
- GitHub: الحساب hendebrahimhanafy-cmd موجود، لكن صلاحية ربط Manus مش بتسمح بإنشاء ريبو؛ لو اتعمل ريبو يدوي نقدر نرفع الكود عليه.

## نسخة GitHub (ديسمبر 2026)
- الريبو: https://github.com/hendebrahimhanafy-cmd/Land-of-balloons (public)
- فرع `main` = الكود المصدري، فرع `gh-pages` = النسخة المبنية (base = ./).
- البناء للنشر: `VITE_BASE=./ pnpm build:static` ثم رفع محتوى `dist/public` على `gh-pages`.
- GitHub Pages لسه محتاج تفعيل يدوي من Settings → Pages → Branch: gh-pages (صلاحية pages:write مش متاحة للربط).

## صفحة الإدارة (ديسمبر 2026)
- الرابط: https://landofballoons.surge.sh/#/admin (وأيضًا https://hendebrahimhanafy-cmd.github.io/Land-of-balloons/#/admin)
- تقرأ وتكتب ملف `client/src/data/site-config.json` في ريبو GitHub عبر Contents API.
- تحتاج GitHub token (scope repo) يُخزَّن في localStorage باسم `lob_gh_token`؛ يمكن تمريره مرة واحدة عبر `#/admin?t=TOKEN` ثم يُمسح من الرابط.
- الأسعار المعروضة: packages.price + floor، eventBases، addOns، offers (تظهر في قسم «العروض والخصومات» + الشريط العلوي).
- البناء: GitHub Actions (deploy.yml) يبني بـ VITE_BASE=./ ويرفع gh-pages؛ Surge يُبنى بـ VITE_BASE=/ ويُرفع يدويًا.

## أداة التخصيص — تحديث ديسمبر 2026
- الألوان: مصفوفة مفتوحة لحد 6 ألوان (mix من أي بلتات + color picker + مسح). لا يوجد paletteId/useCustom.
- DecorationPreview props: styleId, colors[], label, backdrop(arch|panel|round|organic|none), layout(full|half|wall|columns|floor), hasLights, hasFlowers, hasCake, hasFoil, hasDrapes, hasChairs, hasCarpet, hasStringLights, hasColoredLights, hasCandles, hasNeon.
- ترتيب الطبقات: خلفية → ستائر → بوكيه → بانل → بالونات → الاسم → تورتة/شموع → معدني → ورود → فينيت/حبيبات.
- خطوات الأداة: 1 مناسبة، 2 ستايل، 3 ألوان، 4 تنسيق وإضاءة، 5 تسليم، 6 تفاصيل وميزانية.
