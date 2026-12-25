/**
 * بيانات الموقع المركزية — عدّلي من هنا فقط.
 * ملاحظة: اللينكات المعلّمة بـ TODO محتاجة اللينك الحقيقي منك.
 */
export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\/+/, "")}`;

export const site = {
  brandEn: "Land of Balloons",
  brandAr: "أرض البالونات",
  tagline: "بنحوّل أي مناسبة لحكاية",
  /** حطي مسار اللوجو هنا بعد رفعه، مثال: "/images/logo.png" — لو فاضي هيظهر شعار البالونات المرسوم */
  logoUrl: asset("/images/logo-icon.png"),
  phoneDisplay: "0100 853 3232",
  phoneIntl: "201008533232",
  whatsappDisplay: "0122 237 7567",
  whatsapp: "201222377567",
  email: "hello@landofballoons.com",
  address: "الإسكندرية، مصر — بننفذ حاليًا في إسكندرية والمناطق القريبة",
  workingHours: "كل يوم من 10 صباحًا حتى 10 مساءً",
  leadTime: "الحجز قبل المناسبة بأسبوعين على الأقل — وأكتر حسب حجم المناسبة",
  social: {
    facebookPage: "https://www.facebook.com/share/1CeFbTwYWG/",
    facebookGroup: "https://www.facebook.com/share/g/1ESP2rh2BN/",
    instagram: "https://www.instagram.com/land.of.balloons",
    tiktok: "https://www.tiktok.com/", // TODO: لينك تيك توك
  },
};

export type EventType = {
  id: string;
  label: string;
  emoji: string;
  base: number;
  note: string;
};

export const eventTypes: EventType[] = [
  { id: "birthday", label: "عيد ميلاد", emoji: "🎂", base: 1600, note: "بالونات + خلفية + ترابيزة تورتة" },
  { id: "wedding", label: "فرح", emoji: "💍", base: 6000, note: "مسرح + مدخل عروسة + طاولات" },
  { id: "engagement", label: "خطوبة / كتب كتاب", emoji: "💐", base: 2400, note: "كوشة + ورود + إضاءة" },
  { id: "babyshower", label: "سبوع / بيبي شاور", emoji: "🍼", base: 1300, note: "بالونات باستيل + ديسك تورتة" },
  { id: "graduation", label: "تخرج", emoji: "🎓", base: 1500, note: "بالونات + أرقام + ترابيزة" },
  { id: "corporate", label: "إيفنت شركة", emoji: "🏢", base: 4500, note: "استيج + براندنج + إضاءة" },
  { id: "other", label: "مناسبة تانية", emoji: "✨", base: 1800, note: "احكيلنا الفكرة وإحنا ننفذها" },
];

export type DecorStyle = {
  id: string;
  label: string;
  desc: string;
  multiplier: number;
};

export const decorStyles: DecorStyle[] = [
  { id: "classic", label: "كلاسيك", desc: "قوس ناعم ودرابيه كريمي ولمسة ذهبي", multiplier: 1 },
  { id: "modern", label: "مودرن", desc: "خطوط هندسية وبالونات أورجانيك", multiplier: 1.1 },
  { id: "romantic", label: "رومانسي", desc: "ورود كتير وإضاءة دافية ودرابيه", multiplier: 1.2 },
  { id: "boho", label: "بوهيمي", desc: "بامباس وخشب وألوان ترابية", multiplier: 1.05 },
  { id: "kids", label: "كرتوني للأطفال", desc: "ألوان مرحة وكونفيتي ونجوم", multiplier: 0.95 },
  { id: "luxe", label: "فخم", desc: "قوسين + نجف + شمع + إضاءة مسرحية", multiplier: 1.45 },
];

export type Palette = {
  id: string;
  label: string;
  colors: [string, string, string];
};

/** الألوان الثلاثة: الأساسي / الثانوي / المعدني أو المكمّل */
export const palettes: Palette[] = [
  { id: "mauve", label: "موف كلاسيك", colors: ["#6B3F6F", "#C9A46A", "#EFE4F1"] },
  { id: "lilac", label: "ليلكي هادي", colors: ["#9B7FB8", "#E6D6F0", "#FBF6F1"] },
  { id: "plum", label: "برقوقي فخم", colors: ["#4A2148", "#C9A46A", "#E8CFD8"] },
  { id: "rose", label: "وردي رومانسي", colors: ["#C9748A", "#E9D3C3", "#C9A46A"] },
  { id: "sage", label: "سيج بوهيمي", colors: ["#7E9478", "#D9C3A5", "#F1E8DA"] },
  { id: "candy", label: "كاندي للأطفال", colors: ["#8C5FD1", "#F49AC1", "#FFD166"] },
  { id: "navy", label: "كحلي وذهبي", colors: ["#1F2A4A", "#C9A46A", "#E4E7F0"] },
  { id: "teal", label: "تركواز ومينت", colors: ["#2E8B8B", "#BFE3D8", "#F6F1E7"] },
];

/** طرق التسليم — من خطة الإطلاق: تنفيذ كامل / تصميم وإشراف / ملف تصميم */
export type DeliveryMode = { id: string; label: string; desc: string; multiplier: number };

export const deliveryModes: DeliveryMode[] = [
  { id: "full", label: "تنفيذ كامل", desc: "إحنا بنجيب كل حاجة وننفذ في المكان", multiplier: 1 },
  { id: "supervision", label: "تصميم + إشراف", desc: "بنصمم ونجهز العناصر ونشرف على التنفيذ", multiplier: 0.45 },
  { id: "file", label: "ملف التصميم فقط", desc: "ملف ألوان وعناصر وخطة تنفيذ تنفذيها بنفسك", multiplier: 0.25 },
];

/** 6 أمثلة جاهزة بأسعارها — زر «عايزة زي ده» */
export type ReadyDesign = {
  id: string;
  title: string;
  eventId: string;
  styleId: string;
  paletteId: string;
  guests: number;
  packageId: string;
  addons: string[];
};

export const readyDesigns: ReadyDesign[] = [
  { id: "r1", title: "عيد ميلاد بنت — ليلكي", eventId: "birthday", styleId: "romantic", paletteId: "lilac", guests: 25, packageId: "basic", addons: ["cake"] },
  { id: "r2", title: "سبوع بيبي — باستيل", eventId: "babyshower", styleId: "classic", paletteId: "lilac", guests: 20, packageId: "basic", addons: ["cake", "balloons"] },
  { id: "r3", title: "خطوبة في البيت — وردي", eventId: "engagement", styleId: "romantic", paletteId: "rose", guests: 30, packageId: "premium", addons: ["flowers", "led"] },
  { id: "r4", title: "عيد ميلاد ولد — كاندي", eventId: "birthday", styleId: "kids", paletteId: "candy", guests: 20, packageId: "premium", addons: ["cake", "gifts"] },
  { id: "r5", title: "تخرج — كحلي وذهبي", eventId: "graduation", styleId: "modern", paletteId: "navy", guests: 40, packageId: "premium", addons: ["photo", "led"] },
  { id: "r6", title: "فرح صغير — برقوقي فاخر", eventId: "wedding", styleId: "luxe", paletteId: "plum", guests: 80, packageId: "luxe", addons: ["flowers", "dj", "photo"] },
];

export type Package = {
  id: string;
  label: string;
  multiplier: number;
  price: string;
  desc: string;
  items: string[];
  featured?: boolean;
  floor?: number;
};

export const packages: Package[] = [
  {
    id: "basic",
    label: "باقة أساسية",
    multiplier: 1,
    price: "من 1,500 ج.م",
    desc: "لديكور بسيط في البيت أو ركن صغير",
    items: ["خلفية ديكور + بالون أرش", "ترابيزة تورتة مزينة", "إضاءة دافية بسيطة", "تركيب وفك في نفس اليوم"],
    floor: 1500,
  },
  {
    id: "premium",
    label: "باقة مميزة",
    multiplier: 1.8,
    price: "من 4,000 ج.م",
    desc: "الأكثر طلبًا لأعياد الميلاد والخطوبة",
    items: ["ديكور كامل للركن بكرسيين للعرسان", "ورود طبيعية أو صناعية فاخرة", "إضاءة LED + سبوتات", "تصوير فوتوغرافي ساعة"],
    featured: true,
    floor: 4000,
  },
  {
    id: "luxe",
    label: "باقة فاخرة",
    multiplier: 2.6,
    price: "من 10,000 ج.م",
    desc: "للمناسبات الكبيرة والأفراح",
    items: ["تصميم 3D قبل التنفيذ", "مسرح/كوشة كاملة + مدخل", "تنسيق طاولات وكراسي", "فريق تنفيذ كامل ومسؤول موقع", "إضاءة مسرحية ونجف", "تنسيق مع القاعة والمطبخ"],
    floor: 10000,
  },
];

export type AddOn = { id: string; label: string; price: number; perGuest?: boolean; emoji: string };

export const addOns: AddOn[] = [
  { id: "cake", label: "تورتة مناسبة", price: 700, emoji: "🎂" },
  { id: "photo", label: "تصوير فوتوغرافي", price: 900, emoji: "📸" },
  { id: "video", label: "فيديو ريلز", price: 1200, emoji: "🎥" },
  { id: "dj", label: "دي جي وصوتيات", price: 1200, emoji: "🎧" },
  { id: "led", label: "إضاءة LED ملونة", price: 600, emoji: "💡" },
  { id: "flowers", label: "حوطة ورود طبيعية", price: 900, emoji: "🌷" },
  { id: "catering", label: "ضيافة وبوفيه", price: 120, perGuest: true, emoji: "🍽️" },
  { id: "fountain", label: "نافورة شوكولاتة", price: 900, emoji: "🍫" },
  { id: "fireworks", label: "ألعاب نارية باردة", price: 800, emoji: "🎆" },
  { id: "gifts", label: "توزيعات للضيوف", price: 20, perGuest: true, emoji: "🎁" },
  { id: "host", label: "موديريتور للحفلة", price: 1000, emoji: "🎤" },
  { id: "balloons", label: "بالونات هيليوم إضافية", price: 400, emoji: "🎈" },
];

export const galleryItems = [
  { id: 1, src: asset("/images/hero.webp"), title: "قاعة أفراح — موف وذهبي", cat: "wedding", style: "classic" },
  { id: 2, src: asset("/images/wedding.webp"), title: "مسرح عروسة بدرابيه برقوقي", cat: "wedding", style: "luxe" },
  { id: 3, src: asset("/images/table.webp"), title: "تنسيق طاولات وورود", cat: "wedding", style: "luxe" },
  { id: 4, src: asset("/images/birthday.webp"), title: "عيد ميلاد — ليلكي وروز جولد", cat: "birthday", style: "romantic" },
  { id: 5, src: asset("/images/engagement.webp"), title: "كوشة خطوبة بإطار دائري", cat: "engagement", style: "modern" },
  { id: 6, src: asset("/images/babyshower.webp"), title: "بيبي شاور — باستيل", cat: "babyshower", style: "romantic" },
  { id: 7, src: asset("/images/graduation.webp"), title: "تخرج — بنفسجي وذهبي", cat: "graduation", style: "kids" },
  { id: 8, src: asset("/images/corporate.webp"), title: "إيفنت شركة — إضاءة بنفسجي", cat: "corporate", style: "modern" },
];

export const heroImage = asset("/images/hero.webp");

export const galleryFilters = [
  { id: "all", label: "كل الأعمال" },
  { id: "wedding", label: "أفراح" },
  { id: "birthday", label: "أعياد ميلاد" },
  { id: "engagement", label: "خطوبة" },
  { id: "babyshower", label: "بيبي شاور" },
  { id: "graduation", label: "تخرج" },
  { id: "corporate", label: "شركات" },
];

export const testimonials = [
  { name: "منة ع.", event: "عيد ميلاد بنتي", text: "أجمل حاجة إنهم خلوها تختار الألوان بنفسها من الموقع، وطلع الديكور طبق اللي شافته بالظبط. البنت مكنتش مصدقة." },
  { name: "أحمد و سارة", event: "فرح", text: "التنفيذ كان منظم جدًا والفريق محترم، والكوشة كانت أحلى من الصور اللي شفناها في المعاينة." },
  { name: "نهى م.", event: "بيبي شاور", text: "الموف والليلكي طلعوا راقيين جدًا، والضيوف كلهم سألوا مين اللي عمل الديكور." },
  { name: "كريم ح.", event: "إيفنت شركة", text: "احترافية في المواعيد وتنفيذ نظيف، والإضاءة غيرت شكل القاعة بالكامل." },
];

export const faqs = [
  { q: "أقدر أختار الألوان بنفسي؟", a: "أيوه، دي أهم ميزة عندنا. من أداة «صمّم ديكورك» تختاري ستايل الديكور وتحددي الألوان الثلاثة بنفسك (أو تختاري من لوحات جاهزة)، وتشوفي معاينة حية بتتغير فورًا مع سعر تقديري، وبعدها تبعتيلنا التصميم على واتساب بضغطة." },
  { q: "السعر التقديري اللي بيظهر نهائي؟", a: "لأ، هو تقديري بيساعدك تحطي ميزانية. بعد ما تبعتيلنا التصميم بنراجع المكان والتاريخ والتفاصيل ونبعتلك عرض سعر نهائي مكتوب." },
  { q: "أحجز قبل المناسبة بقد إيه؟", a: "بنحتاج الحجز قبل المناسبة بأسبوعين على الأقل، وكل ما المناسبة تكبر (فرح أو إيفنت كبير) بنحتاج وقت أطول — ممكن شهر أو أكتر. الحجز المبكر بيضمنلك التاريخ والعناصر اللي اختارتيها." },
  { q: "بتحتاجوا مقدم حجز؟", a: "بنحجز التاريخ بمقدم 30%، والباقي يوم التنفيذ. المقدم غير مسترد لو الإلغاء قبل أقل من 7 أيام من الموعد." },
  { q: "بتنفذوا بره إسكندرية؟", a: "حاليًا بنشتغل في إسكندرية والمناطق القريبة منها، والقاهرة مش متاحة في الفترة الحالية. ابعتيلي المكان بالتفصيل وهنأكدلك لو نقدر نوصله." },
  { q: "بتاخدوا وقت قد إيه في التركيب؟", a: "الحفلات الصغيرة من 2 لـ 3 ساعات، والأفراح والمناسبات الكبيرة بنبدأ التركيب قبلها بيوم حسب حجم الشغل." },
  { q: "أقدر أعدّل التصميم بعد الحجز؟", a: "أيوه، التعديلات في الألوان أو الإضافات مسموحة لحد 5 أيام قبل المناسبة بشرط توفر العناصر." },
];

export const stats = [
  { value: "+850", label: "حفلة اتنفذت" },
  { value: "+9", label: "سنين خبرة" },
  { value: "4.9/5", label: "تقييم العملاء" },
  { value: "48", label: "ساعة متوسط التجهيز" },
];

export function waLink(text: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function egp(n: number) {
  return `${Math.round(n).toLocaleString("en-US")} ج.م`;
}
