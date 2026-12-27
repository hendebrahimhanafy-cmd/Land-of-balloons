/**
 * بيانات الموقع المركزية — عدّلي من هنا فقط.
 * ملاحظة: اللينكات المعلّمة بـ TODO محتاجة اللينك الحقيقي منك.
 */
import siteConfig from "./site-config.json";

export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\/+/, "")}`;

export const site = {
  brandEn: "Land of Balloons",
  brandAr: "Land of Balloons",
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
  { id: "birthday", label: "عيد ميلاد", emoji: "🎂", base: siteConfig.eventBases.birthday, note: "بالونات + خلفية + ترابيزة تورتة" },
  { id: "wedding", label: "فرح", emoji: "💍", base: siteConfig.eventBases.wedding, note: "مسرح + مدخل عروسة + طاولات" },
  { id: "engagement", label: "خطوبة / كتب كتاب", emoji: "💐", base: siteConfig.eventBases.engagement, note: "كوشة + ورود + إضاءة" },
  { id: "babyshower", label: "سبوع / بيبي شاور", emoji: "🍼", base: siteConfig.eventBases.babyshower, note: "بالونات باستيل + ديسك تورتة" },
  { id: "graduation", label: "تخرج", emoji: "🎓", base: siteConfig.eventBases.graduation, note: "بالونات + أرقام + ترابيزة" },
  { id: "corporate", label: "إيفنت شركة", emoji: "🏢", base: siteConfig.eventBases.corporate, note: "استيج + براندنج + إضاءة" },
  { id: "other", label: "مناسبة تانية", emoji: "✨", base: siteConfig.eventBases.other, note: "احكيلنا الفكرة وإحنا ننفذها" },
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
    label: siteConfig.packages.basic.label,
    multiplier: 1,
    price: siteConfig.packages.basic.price,
    desc: "لديكور بسيط في البيت أو ركن صغير",
    items: ["خلفية ديكور + بالون أرش", "ترابيزة تورتة مزينة", "إضاءة دافية بسيطة", "تركيب وفك في نفس اليوم"],
    floor: siteConfig.packages.basic.floor,
  },
  {
    id: "premium",
    label: siteConfig.packages.premium.label,
    multiplier: 1.8,
    price: siteConfig.packages.premium.price,
    desc: "الأكثر طلبًا لأعياد الميلاد والخطوبة",
    items: ["ديكور كامل للركن بكرسيين للعرسان", "ورود طبيعية أو صناعية فاخرة", "إضاءة LED + سبوتات", "تصوير فوتوغرافي ساعة"],
    featured: true,
    floor: siteConfig.packages.premium.floor,
  },
  {
    id: "luxe",
    label: siteConfig.packages.luxe.label,
    multiplier: 2.6,
    price: siteConfig.packages.luxe.price,
    desc: "للمناسبات الكبيرة والأفراح",
    items: ["تصميم 3D قبل التنفيذ", "مسرح/كوشة كاملة + مدخل", "تنسيق طاولات وكراسي", "فريق تنفيذ كامل ومسؤول موقع", "إضاءة مسرحية ونجف", "تنسيق مع القاعة والمطبخ"],
    floor: siteConfig.packages.luxe.floor,
  },
];

export type AddOn = { id: string; label: string; price: number; perGuest?: boolean; emoji: string };

export const addOns: AddOn[] = siteConfig.addOns as AddOn[];

export type Offer = {
  id: string;
  title: string;
  desc: string;
  badge?: string;
  active: boolean;
};

export const offers: Offer[] = (siteConfig.offers ?? []) as Offer[];
export const activeOffers = () => offers.filter(o => o.active);

export const galleryItems = [
  { id: 43, src: asset("/images/real/land-of-balloons-43.webp"), title: "HELLO Baby — خشب مضلّع وبوهو بامباس", cat: "babyshower", style: "boho" },
  { id: 45, src: asset("/images/real/land-of-balloons-45.webp"), title: "عيد ميلاد Dania — كوكوميلون ورقم مضيء", cat: "birthday", style: "kids" },
  { id: 46, src: asset("/images/real/land-of-balloons-46.webp"), title: "عيد ميلاد — باك دروبين شركة المرعبين", cat: "birthday", style: "kids" },
  { id: 47, src: asset("/images/real/land-of-balloons-47.webp"), title: "طوق بالونات مفرّغ — شيفون وفراشات ذهبي", cat: "babyshower", style: "romantic" },
  { id: 48, src: asset("/images/real/land-of-balloons-48.webp"), title: "عيد ميلاد ميني ماوس — باك دروب مربع وشيمر", cat: "birthday", style: "kids" },
  { id: 44, src: asset("/images/real/land-of-balloons-44.webp"), title: "HELLO Baby — نيون دافئ وكور كروم", cat: "babyshower", style: "boho" },
  { id: 1, src: asset("/images/real/land-of-balloons-16.webp"), title: "كوشة أفراح — Happily Ever After", cat: "wedding", style: "classic" },
  { id: 2, src: asset("/images/real/land-of-balloons-13.webp"), title: "عيد ميلاد — باربي بينك", cat: "birthday", style: "romantic" },
  { id: 3, src: asset("/images/real/land-of-balloons-22.webp"), title: "استقبال مولود — سحاب وطيارات", cat: "babyshower", style: "classic" },
  { id: 4, src: asset("/images/real/land-of-balloons-04.webp"), title: "كوشة عرايس — أبيض وإضاءة دافئة", cat: "wedding", style: "classic" },
  { id: 5, src: asset("/images/real/land-of-balloons-25.webp"), title: "عيد ميلاد — ليون كينج", cat: "birthday", style: "kids" },
  { id: 6, src: asset("/images/real/land-of-balloons-39.webp"), title: "Better Together — كنبة نيون", cat: "engagement", style: "romantic" },
  { id: 7, src: asset("/images/real/land-of-balloons-29.webp"), title: "عيد ميلاد — أفنجرز", cat: "birthday", style: "modern" },
  { id: 8, src: asset("/images/real/land-of-balloons-41.webp"), title: "استقبال مولود — فيل أزرق وذهبي", cat: "babyshower", style: "classic" },
  { id: 9, src: asset("/images/real/land-of-balloons-10.webp"), title: "كوشة أفراح — كنبة ذهبي وورود", cat: "wedding", style: "luxe" },
  { id: 10, src: asset("/images/real/land-of-balloons-24.webp"), title: "عيد ميلاد — Zain نجوم ذهبي", cat: "birthday", style: "classic" },
  { id: 11, src: asset("/images/real/land-of-balloons-01.webp"), title: "سبوع بنوتة — روز جولد", cat: "babyshower", style: "romantic" },
  { id: 12, src: asset("/images/real/land-of-balloons-33.webp"), title: "كوشة أفراح — كراسي ذهب وورود", cat: "wedding", style: "classic" },
  { id: 13, src: asset("/images/real/land-of-balloons-02.webp"), title: "عيد ميلاد — سبايدرمان وأبطال", cat: "birthday", style: "modern" },
  { id: 14, src: asset("/images/real/land-of-balloons-37.webp"), title: "استقبال مولود — وردي وأجنحة", cat: "babyshower", style: "romantic" },
  { id: 15, src: asset("/images/real/land-of-balloons-30.webp"), title: "كوشة أفراح في الهواء الطلق", cat: "wedding", style: "romantic" },
  { id: 16, src: asset("/images/real/land-of-balloons-34.webp"), title: "حورية البحر — Laila", cat: "birthday", style: "romantic" },
  { id: 17, src: asset("/images/real/land-of-balloons-26.webp"), title: "استقبال مولود — Twinkle Little Star", cat: "babyshower", style: "classic" },
  { id: 18, src: asset("/images/real/land-of-balloons-14.webp"), title: "Better Together — خطوبة أبيض", cat: "engagement", style: "romantic" },
  { id: 19, src: asset("/images/real/land-of-balloons-23.webp"), title: "عيد ميلاد — يونيكورن وفراشات", cat: "birthday", style: "romantic" },
  { id: 20, src: asset("/images/real/land-of-balloons-31.webp"), title: "مدخل الفرح — قوس ورد أبيض", cat: "wedding", style: "classic" },
  { id: 21, src: asset("/images/real/land-of-balloons-05.webp"), title: "عيد ميلاد — قلعة الأميرات", cat: "birthday", style: "classic" },
  { id: 22, src: asset("/images/real/land-of-balloons-38.webp"), title: "استقبال مولود — نجوم أزرق وذهبي", cat: "babyshower", style: "classic" },
  { id: 23, src: asset("/images/real/land-of-balloons-40.webp"), title: "فوتوسيشن أفراح — إضاءة وورد", cat: "wedding", style: "romantic" },
  { id: 24, src: asset("/images/real/land-of-balloons-28.webp"), title: "عيد ميلاد — باو باترول", cat: "birthday", style: "kids" },
  { id: 25, src: asset("/images/real/land-of-balloons-27.webp"), title: "استقبال مولود — دببة ونجوم", cat: "babyshower", style: "classic" },
  { id: 26, src: asset("/images/real/land-of-balloons-06.webp"), title: "قلعة الأميرات — سفرة الحلويات", cat: "birthday", style: "classic" },
  { id: 27, src: asset("/images/real/land-of-balloons-21.webp"), title: "إيفنت شركة — ثيم سوشيال ميديا", cat: "corporate", style: "modern" },
  { id: 28, src: asset("/images/real/land-of-balloons-03.webp"), title: "استقبال مولود — أزرق وفضي", cat: "babyshower", style: "classic" },
  { id: 29, src: asset("/images/real/land-of-balloons-07.webp"), title: "ميكي ماوس — حفلة في الهواء الطلق", cat: "birthday", style: "kids" },
  { id: 30, src: asset("/images/real/land-of-balloons-36.webp"), title: "ديكور حروف LOVE — تفاصيل", cat: "engagement", style: "romantic" },
  { id: 31, src: asset("/images/real/land-of-balloons-18.webp"), title: "استقبال مولود — أزرق بجناحين", cat: "babyshower", style: "classic" },
  { id: 32, src: asset("/images/real/land-of-balloons-09.webp"), title: "فراشات — وردي وأبيض", cat: "birthday", style: "romantic" },
  { id: 33, src: asset("/images/real/land-of-balloons-42.webp"), title: "استقبال بيبي — It's a Girl", cat: "babyshower", style: "romantic" },
  { id: 34, src: asset("/images/real/land-of-balloons-11.webp"), title: "باندا — بينك وأبيض", cat: "birthday", style: "kids" },
  { id: 35, src: asset("/images/real/land-of-balloons-35.webp"), title: "حورية البحر — تفاصيل الركن", cat: "birthday", style: "romantic" },
  { id: 36, src: asset("/images/real/land-of-balloons-12.webp"), title: "بوس بيبي — أزرق وأسود", cat: "babyshower", style: "modern" },
  { id: 37, src: asset("/images/real/land-of-balloons-15.webp"), title: "بطبوط — أصفر وأزرق", cat: "birthday", style: "kids" },
  { id: 38, src: asset("/images/real/land-of-balloons-17.webp"), title: "ميكي ماوس — أحمر وأصفر", cat: "birthday", style: "kids" },
  { id: 39, src: asset("/images/real/land-of-balloons-08.webp"), title: "باو باترول — ركن كامل", cat: "birthday", style: "kids" },
  { id: 40, src: asset("/images/real/land-of-balloons-19.webp"), title: "باربي — تفاصيل الركن", cat: "birthday", style: "romantic" },
  { id: 41, src: asset("/images/real/land-of-balloons-20.webp"), title: "حورية البحر — موف ولبني", cat: "birthday", style: "romantic" },
];

export const heroImage = asset("/images/real/hero-wedding.webp");
export const heroTitle = "كوشة أفراح — Happily Ever After";

/** صور مختارة تظهر في شريط تحت الهيرو */
export const heroStrip = [
  { src: asset("/images/real/land-of-balloons-43.webp"), title: "HELLO Baby بوهو" },
  { src: asset("/images/real/land-of-balloons-45.webp"), title: "كوكوميلون" },
  { src: asset("/images/real/land-of-balloons-47.webp"), title: "طوق بالونات وفراشات" },
  { src: asset("/images/real/land-of-balloons-13.webp"), title: "باربي بينك" },
  { src: asset("/images/real/land-of-balloons-22.webp"), title: "استقبال مولود" },
  { src: asset("/images/real/land-of-balloons-25.webp"), title: "ليون كينج" },
  { src: asset("/images/real/land-of-balloons-39.webp"), title: "Better Together" },
  { src: asset("/images/real/land-of-balloons-29.webp"), title: "أفنجرز" },
  { src: asset("/images/real/land-of-balloons-33.webp"), title: "كوشة أفراح" },
  { src: asset("/images/real/land-of-balloons-41.webp"), title: "فيل أزرق" },
  { src: asset("/images/real/land-of-balloons-23.webp"), title: "يونيكورن" },
];

export const galleryFilters = [
  { id: "all", label: "كل الأعمال" },
  { id: "birthday", label: "أعياد ميلاد" },
  { id: "wedding", label: "أفراح" },
  { id: "engagement", label: "خطوبة" },
  { id: "babyshower", label: "سبوع وبيبي شاور" },
  { id: "corporate", label: "شركات" },
];

export const testimonials = [
  { name: "منة ع.", event: "عيد ميلاد بنتي", text: "أجمل حاجة إنهم خلوها تختار الألوان بنفسها من الموقع، وطلع الديكور طبق اللي شافته بالظبط. البنت مكنتش مصدقة." },
  { name: "أحمد و سارة", event: "فرح", text: "التنفيذ كان منظم جدًا والفريق محترم، والكوشة كانت أحلى من الصور اللي شفناها في المعاينة." },
  { name: "نهى م.", event: "بيبي شاور", text: "الموف والليلكي طلعوا راقيين جدًا، والضيوف كلهم سألوا مين اللي عمل الديكور." },
  { name: "كريم ح.", event: "إيفنت شركة", text: "احترافية في المواعيد وتنفيذ نظيف، والإضاءة غيرت شكل القاعة بالكامل." },
];

export const faqs = [
  { q: "أقدر أختار الألوان والخامات بنفسي؟", a: "أيوه، دي أهم ميزة عندنا. من استوديو «صمّمي ديكورك» تقدري تختاري المكان، وخامة الخلفية (قطيفة، شيفون، خشب مضلّع، شيمر، زرع طبيعي، رخام أو أكريليك)، وخامة البالونات، وتمزجي لحد 6 ألوان حرة وتكتبي الاسم بالنيون أو الأكريليك الذهبي — وتشوفي معاينة واقعية وسعر تقديري فورًا وتبعتيلنا التصميم على واتساب." },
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
