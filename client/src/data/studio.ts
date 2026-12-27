import { asset } from "./site";

export type VenueId = "ballroom" | "villa" | "garden" | "sea" | "evening";
export type BackdropMaterialId =
  | "velvet"
  | "chiffon"
  | "fluted"
  | "oakwood"
  | "sequin"
  | "greenery"
  | "marble"
  | "acrylic";
export type BackdropShape = "arch" | "doubleArch" | "tripleArch" | "panel" | "round" | "none";
export type FrameFinish = "gold" | "silver" | "white" | "none";
export type BalloonFinish = "mix" | "matte" | "chrome" | "pearl" | "confetti";
export type GarlandLayout = "full" | "half" | "wall" | "columns" | "floor" | "ring";
export type BalloonDensity = "light" | "standard" | "lush";
export type SignStyle = "warmNeon" | "colorNeon" | "goldAcrylic" | "none";
export type FurnitureMode = "plinths" | "table" | "sofa" | "chairs" | "none";
export type FloralMode = "white" | "blush" | "pampas" | "none";
export type RugStyle = "none" | "glossy" | "velvet" | "jute";

export interface StudioState {
  venue: VenueId;
  backdropShape: BackdropShape;
  backdropMaterial: BackdropMaterialId;
  secondaryMaterial: BackdropMaterialId;
  frameFinish: FrameFinish;
  balloonFinish: BalloonFinish;
  layout: GarlandLayout;
  density: BalloonDensity;
  signText: string;
  signStyle: SignStyle;
  marqueeNumber: string;
  furniture: FurnitureMode;
  hasCake: boolean;
  hasDesserts: boolean;
  florals: FloralMode;
  hasFoil: boolean;
  hasHelium: boolean;
  hasPampasVases: boolean;
  hasLanterns: boolean;
  hasCandles: boolean;
  hasChandelier: boolean;
  hasUplights: boolean;
  hasStringLights: boolean;
  hasColoredLights: boolean;
  eveningMood: boolean;
  rug: RugStyle;
}

export const venues: {
  id: VenueId;
  label: string;
  desc: string;
  img: string;
  groundY: number;
  reflective: number;
  dark: boolean;
}[] = [
  {
    id: "ballroom",
    label: "قاعة فندق",
    desc: "بانوهات كريمي وأرضية رخام لامع",
    img: asset("/images/studio/venue-ballroom.webp"),
    groundY: 0.81,
    reflective: 0.22,
    dark: false,
  },
  {
    id: "villa",
    label: "فيلا / بيت",
    desc: "إضاءة نهارية وباركيه دافئ وستائر",
    img: asset("/images/studio/venue-villa.webp"),
    groundY: 0.82,
    reflective: 0.08,
    dark: false,
  },
  {
    id: "garden",
    label: "حديقة أوبن إير",
    desc: "أشجار وخضرة مع ليدات مسائية",
    img: asset("/images/studio/venue-garden.webp"),
    groundY: 0.82,
    reflective: 0.05,
    dark: true,
  },
  {
    id: "sea",
    label: "تراس على البحر",
    desc: "إطلالة بحر إسكندرية وقت الغروب",
    img: asset("/images/studio/venue-sea.webp"),
    groundY: 0.82,
    reflective: 0.09,
    dark: false,
  },
  {
    id: "evening",
    label: "قاعة سهرة فخمة",
    desc: "إضاءة درامية تبرز النيون والشيمر",
    img: asset("/images/studio/venue-evening.webp"),
    groundY: 0.8,
    reflective: 0.3,
    dark: true,
  },
];

export const backdropMaterials: {
  id: BackdropMaterialId;
  label: string;
  desc: string;
  tex?: string;
  tintable: boolean;
  swatchBg?: string;
}[] = [
  {
    id: "velvet",
    label: "قطيفة فاخرة",
    desc: "ملمس مخملي ناعم بياخد لونك",
    tex: asset("/images/studio/tex-velvet.webp"),
    tintable: true,
  },
  {
    id: "chiffon",
    label: "شيفون وطيّات",
    desc: "قماش درابيه انسيابي رومانسي",
    tex: asset("/images/studio/tex-chiffon.webp"),
    tintable: true,
  },
  {
    id: "fluted",
    label: "خشب مضلّع ملوّن",
    desc: "شرائح مودرن مطلية بلون الديكور",
    tex: asset("/images/studio/tex-fluted.webp"),
    tintable: true,
  },
  {
    id: "oakwood",
    label: "خشب طبيعي دافئ",
    desc: "شرائح خشب أرو طبيعي للستايل البوهو",
    tex: asset("/images/studio/tex-fluted.webp"),
    tintable: false,
    swatchBg: "linear-gradient(135deg,#c9a278,#9f7348)",
  },
  {
    id: "sequin",
    label: "شيمر / ترتر لامع",
    desc: "خلفية ترتر بتلمع مع الإضاءة",
    tex: asset("/images/studio/tex-sequin.webp"),
    tintable: true,
  },
  {
    id: "greenery",
    label: "حائط زرع طبيعي",
    desc: "ورق شجر كثيف أخضر طبيعي",
    tex: asset("/images/studio/tex-greenery.webp"),
    tintable: false,
  },
  {
    id: "marble",
    label: "رخام كالاكاتا",
    desc: "رخام أبيض بعروق ذهبي ورمادي",
    tex: asset("/images/studio/tex-marble.webp"),
    tintable: false,
  },
  {
    id: "acrylic",
    label: "أكريليك لامع",
    desc: "سطح زجاجي لامع عاكس عصري",
    tintable: true,
    swatchBg: "linear-gradient(135deg,#f8f4fb 0%,#d7c5df 45%,#ffffff 52%,#b594bf 100%)",
  },
];

export const backdropShapes: { id: BackdropShape; label: string; desc: string }[] = [
  { id: "doubleArch", label: "قوسين متداخلين", desc: "أشهر تصميم عصري بلونين" },
  { id: "arch", label: "قوس كلاسيك", desc: "قوس واحد متناسق وأنيق" },
  { id: "tripleArch", label: "3 أقواس فخمة", desc: "عرض عريض للمناسبات الكبيرة" },
  { id: "panel", label: "بانل مستطيل", desc: "مثالي للستائر والشيمر" },
  { id: "round", label: "طوق دائري", desc: "دايرة كاملة رومانسية" },
  { id: "none", label: "بدون خلفية", desc: "مباشرة على المكان أو البحر" },
];

export const frameFinishes: { id: FrameFinish; label: string; color: string }[] = [
  { id: "gold", label: "ذهبي مطفي", color: "#C9A46A" },
  { id: "silver", label: "فضي كروم", color: "#CFD5DC" },
  { id: "white", label: "أبيض ناعم", color: "#F7F4F0" },
  { id: "none", label: "بدون إطار", color: "transparent" },
];

export const balloonFinishes: { id: BalloonFinish; label: string; desc: string }[] = [
  { id: "mix", label: "ميكس مات + كروم", desc: "الأفخم: توازن بين المطفي واللامع" },
  { id: "matte", label: "لاتكس مات مخملي", desc: "ناعم مطفي بدون لمعة زيادة" },
  { id: "chrome", label: "كروم معدني لامع", desc: "لمعة مرايا فخمة وواضحة" },
  { id: "pearl", label: "لؤلؤي ساتان", desc: "لمعة حريرية هادية للعرايس والسبوع" },
  { id: "confetti", label: "مع بالونات كونفيتي", desc: "بالونات شفافة جواها لمعة ذهبي" },
];

export const balloonLayouts: { id: GarlandLayout; label: string }[] = [
  { id: "full", label: "جارلاند عضوي كامل" },
  { id: "half", label: "نص قوس عصري" },
  { id: "ring", label: "طوق دائري" },
  { id: "columns", label: "عمودين وقوس" },
  { id: "wall", label: "حيطة بالونات" },
  { id: "floor", label: "باقات أرضية" },
];

export const balloonDensities: { id: BalloonDensity; label: string }[] = [
  { id: "light", label: "ناعم وخفيف" },
  { id: "standard", label: "متوسط متوازن" },
  { id: "lush", label: "كثيف فاخر" },
];

export const signStyles: { id: SignStyle; label: string }[] = [
  { id: "warmNeon", label: "نيون دافئ" },
  { id: "colorNeon", label: "نيون ملوّن" },
  { id: "goldAcrylic", label: "أكريليك ذهبي 3D" },
  { id: "none", label: "بدون كتابة" },
];

export const furnitureModes: { id: FurnitureMode; label: string; desc: string }[] = [
  { id: "plinths", label: "3 اسطوانات عرض", desc: "أحدث ستايل للتورتة والحلويات" },
  { id: "table", label: "طاولة تورتة بقماش", desc: "مفرش ساتان أبيض بحافة ذهبي" },
  { id: "chairs", label: "كرسيين عرايس ذهبي", desc: "ستايل كوشة كلاسيك أنيق" },
  { id: "sofa", label: "كنبة كوشة مخمل", desc: "كنبة فخمة للأفراح والخطوبة" },
  { id: "none", label: "مساحة فاضية للتصوير", desc: "بدون أثاث في المنتصف" },
];

export const floralModes: { id: FloralMode; label: string }[] = [
  { id: "white", label: "ورد أبيض وكريمي" },
  { id: "blush", label: "ورد وردي وموف" },
  { id: "pampas", label: "بامباس وريش بوهو" },
  { id: "none", label: "بدون ورد" },
];

export const rugStyles: { id: RugStyle; label: string }[] = [
  { id: "none", label: "أرضية المكان" },
  { id: "glossy", label: "ممر أبيض لامع" },
  { id: "velvet", label: "سجادة قطيفة" },
  { id: "jute", label: "سجادة بوهو جوت" },
];

export const studioProps = {
  cake: asset("/images/studio/prop-cake.webp"),
  plinths: asset("/images/studio/prop-plinths.webp"),
  table: asset("/images/studio/prop-table.webp"),
  sofa: asset("/images/studio/prop-sofa.webp"),
  chairs: asset("/images/studio/prop-chairs.webp"),
  desserts: asset("/images/studio/prop-desserts.webp"),
  flowersWhite: asset("/images/studio/prop-flowers-white.webp"),
  flowersBlush: asset("/images/studio/prop-flowers-blush.webp"),
  pampas: asset("/images/studio/prop-pampas.webp"),
  chandelier: asset("/images/studio/prop-chandelier.webp"),
  candles: asset("/images/studio/prop-candles.webp"),
  lanterns: asset("/images/studio/prop-lanterns.webp"),
};

export const defaultStudioState: StudioState = {
  venue: "ballroom",
  backdropShape: "doubleArch",
  backdropMaterial: "velvet",
  secondaryMaterial: "fluted",
  frameFinish: "gold",
  balloonFinish: "mix",
  layout: "full",
  density: "standard",
  signText: "عيد ميلاد سعيد",
  signStyle: "warmNeon",
  marqueeNumber: "",
  furniture: "plinths",
  hasCake: true,
  hasDesserts: true,
  florals: "white",
  hasFoil: true,
  hasHelium: false,
  hasPampasVases: false,
  hasLanterns: false,
  hasCandles: true,
  hasChandelier: false,
  hasUplights: true,
  hasStringLights: false,
  hasColoredLights: false,
  eveningMood: false,
  rug: "none",
};

/** إعدادات ذكية تلقائية حسب نوع المناسبة والستايل */
export function studioPatchForStyle(styleId: string, eventId: string): Partial<StudioState> {
  const defaultSign =
    eventId === "wedding"
      ? "Happily Ever After"
      : eventId === "engagement"
        ? "Better Together"
        : eventId === "babyshower"
          ? "أهلًا بالبيبي"
          : eventId === "graduation"
            ? "مبروك التخرج"
            : eventId === "corporate"
              ? "Land of Balloons"
              : "عيد ميلاد سعيد";

  const isCouple = eventId === "wedding" || eventId === "engagement";

  if (styleId === "luxe") {
    return {
      venue: "evening",
      backdropShape: "tripleArch",
      backdropMaterial: "sequin",
      secondaryMaterial: "velvet",
      frameFinish: "gold",
      balloonFinish: "chrome",
      layout: "full",
      density: "lush",
      signText: defaultSign,
      signStyle: "warmNeon",
      furniture: isCouple ? "sofa" : "plinths",
      hasCake: !isCouple,
      hasDesserts: !isCouple,
      florals: "white",
      hasChandelier: true,
      hasCandles: true,
      hasLanterns: isCouple,
      hasUplights: true,
      hasStringLights: true,
      eveningMood: true,
      rug: "glossy",
    };
  }
  if (styleId === "romantic") {
    return {
      venue: isCouple ? "sea" : "ballroom",
      backdropShape: "arch",
      backdropMaterial: "chiffon",
      secondaryMaterial: "velvet",
      frameFinish: "gold",
      balloonFinish: "pearl",
      layout: "full",
      density: "standard",
      signText: defaultSign,
      signStyle: "warmNeon",
      furniture: isCouple ? "chairs" : "plinths",
      hasCake: !isCouple,
      hasDesserts: !isCouple,
      florals: "blush",
      hasCandles: true,
      hasLanterns: isCouple,
      hasStringLights: true,
      hasUplights: true,
      eveningMood: false,
      rug: isCouple ? "glossy" : "none",
    };
  }
  if (styleId === "boho") {
    return {
      venue: "garden",
      backdropShape: "doubleArch",
      backdropMaterial: "oakwood",
      secondaryMaterial: "fluted",
      frameFinish: "none",
      balloonFinish: "matte",
      layout: "half",
      density: "standard",
      signText: defaultSign,
      signStyle: "goldAcrylic",
      furniture: isCouple ? "sofa" : "plinths",
      hasCake: !isCouple,
      hasDesserts: false,
      florals: "pampas",
      hasPampasVases: true,
      hasCandles: true,
      hasLanterns: false,
      hasStringLights: true,
      eveningMood: false,
      rug: "jute",
    };
  }
  if (styleId === "modern") {
    return {
      venue: "villa",
      backdropShape: "doubleArch",
      backdropMaterial: "fluted",
      secondaryMaterial: "marble",
      frameFinish: "gold",
      balloonFinish: "mix",
      layout: "half",
      density: "standard",
      signText: defaultSign,
      signStyle: "goldAcrylic",
      furniture: isCouple ? "chairs" : "plinths",
      hasCake: !isCouple,
      hasDesserts: !isCouple,
      florals: "white",
      hasFoil: true,
      hasChandelier: false,
      hasUplights: true,
      eveningMood: false,
      rug: "none",
    };
  }
  if (styleId === "kids") {
    return {
      venue: "villa",
      backdropShape: "doubleArch",
      backdropMaterial: "acrylic",
      secondaryMaterial: "fluted",
      frameFinish: "white",
      balloonFinish: "confetti",
      layout: "full",
      density: "lush",
      signText: defaultSign,
      signStyle: "colorNeon",
      marqueeNumber: "5",
      furniture: "plinths",
      hasCake: true,
      hasDesserts: true,
      florals: "none",
      hasFoil: true,
      hasHelium: true,
      hasCandles: false,
      hasChandelier: false,
      hasUplights: true,
      eveningMood: false,
      rug: "none",
    };
  }
  // classic
  return {
    venue: "ballroom",
    backdropShape: "doubleArch",
    backdropMaterial: "velvet",
    secondaryMaterial: "marble",
    frameFinish: "gold",
    balloonFinish: "mix",
    layout: "full",
    density: "standard",
    signText: defaultSign,
    signStyle: "warmNeon",
    furniture: isCouple ? "chairs" : "plinths",
    hasCake: !isCouple,
    hasDesserts: !isCouple,
    florals: "white",
    hasFoil: true,
    hasCandles: true,
    hasUplights: true,
    eveningMood: false,
    rug: "none",
  };
}
