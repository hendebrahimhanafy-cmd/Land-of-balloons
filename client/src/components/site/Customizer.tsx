import { useEffect, useMemo, useRef, useState } from "react";
import {
  Baby,
  Bookmark,
  Building2,
  Cake,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  Flame,
  Flower2,
  Gem,
  Gift,
  GraduationCap,
  Heart,
  Lamp,
  Layers,
  Lightbulb,
  Maximize2,
  MessageCircle,
  Mic,
  Moon,
  Music,
  Palette as PaletteIcon,
  Share2,
  Shuffle,
  Sparkles,
  Sun,
  Trash2,
  Users,
  UtensilsCrossed,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";
import StudioCanvas, { type StudioCanvasHandle } from "./StudioCanvas";
import {
  addOns,
  decorStyles,
  deliveryModes,
  egp,
  eventTypes,
  packages,
  palettes,
  readyDesigns,
  waLink,
} from "@/data/site";
import {
  backdropMaterials,
  backdropShapes,
  balloonDensities,
  balloonFinishes,
  balloonLayouts,
  defaultStudioState,
  floralModes,
  frameFinishes,
  furnitureModes,
  rugStyles,
  signStyles,
  studioPatchForStyle,
  venues,
  type BackdropMaterialId,
  type BackdropShape,
  type StudioState,
} from "@/data/studio";

type PackageId = "basic" | "premium" | "luxe";
type TabId = "venue" | "backdrop" | "balloons" | "props" | "pricing";

export interface ExternalPreset {
  eventId: string;
  styleId: string;
  colors?: string[];
  signText?: string;
  nonce: number;
}

interface SavedDesign {
  id: string;
  name: string;
  eventId: string;
  styleId: string;
  colors: string[];
  studio: StudioState;
  packageId: PackageId;
  guests: number;
  deliveryId: string;
  selectedAddOns: string[];
}

const SAVED_KEY = "lob_saved_designs_v2";
const MAX_COLORS = 6;

const TABS: { id: TabId; num: string; label: string }[] = [
  { id: "venue", num: "١", label: "المكان" },
  { id: "backdrop", num: "٢", label: "الخامات" },
  { id: "balloons", num: "٣", label: "البالونات" },
  { id: "props", num: "٤", label: "التنسيق" },
  { id: "pricing", num: "٥", label: "السعر" },
];

function computeTotal(args: {
  eventBase: number;
  styleMul: number;
  packageId: PackageId;
  packFloor?: number;
  deliveryMul: number;
  guests: number;
  addonIds: string[];
  withAddons: boolean;
}) {
  const floor = args.packFloor ?? 1500;
  let rawBase: number;
  if (args.packageId === "basic") {
    rawBase = Math.max(args.eventBase, floor) * args.styleMul;
  } else if (args.packageId === "premium") {
    rawBase = Math.max(floor, args.eventBase * 1.15) * args.styleMul;
  } else {
    rawBase = Math.max(floor, args.eventBase * 1.5) * Math.min(args.styleMul, 1.12);
  }
  const base = rawBase * args.deliveryMul;
  const addonsTotal = args.withAddons
    ? addOns
        .filter(a => args.addonIds.includes(a.id))
        .reduce((sum, a) => sum + (a.perGuest ? a.price * args.guests : a.price), 0)
    : 0;
  return base + addonsTotal;
}

export default function Customizer({
  externalPreset,
  onSummaryChange,
}: {
  externalPreset?: ExternalPreset | null;
  onSummaryChange?: (summary: string) => void;
}) {
  const [tab, setTab] = useState<TabId>("venue");
  const [eventId, setEventId] = useState("birthday");
  const [styleId, setStyleId] = useState("classic");
  const [colors, setColors] = useState<string[]>(["#6B3F6F", "#C9A46A", "#EFE4F1", "#D9A3B0"]);
  const [studio, setStudio] = useState<StudioState>(defaultStudioState);
  const [guests, setGuests] = useState(30);
  const [packageId, setPackageId] = useState<PackageId>("basic");
  const [deliveryId, setDeliveryId] = useState("full");
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [mobilePinnedOpen, setMobilePinnedOpen] = useState(true);
  const [saved, setSaved] = useState<SavedDesign[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      return raw ? (JSON.parse(raw) as SavedDesign[]) : [];
    } catch {
      return [];
    }
  });

  const canvasRef = useRef<StudioCanvasHandle>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const patchStudio = (patch: Partial<StudioState>) => {
    setStudio(prev => ({ ...prev, ...patch }));
    setActivePreset(null);
  };

  // Handle gallery "صمّمي ديكور شبه ده" external trigger
  useEffect(() => {
    if (!externalPreset) return;
    setEventId(externalPreset.eventId);
    setStyleId(externalPreset.styleId);
    if (externalPreset.colors?.length) setColors(externalPreset.colors);
    const smart = studioPatchForStyle(externalPreset.styleId, externalPreset.eventId);
    setStudio(prev => ({
      ...prev,
      ...smart,
      ...(externalPreset.signText ? { signText: externalPreset.signText } : {}),
    }));
    setActivePreset(null);
    setTab("backdrop");
  }, [externalPreset]);

  const event = eventTypes.find(e => e.id === eventId) ?? eventTypes[0];
  const style = decorStyles.find(s => s.id === styleId) ?? decorStyles[0];
  const pack = packages.find(p => p.id === packageId) ?? packages[1];
  const delivery = deliveryModes.find(d => d.id === deliveryId) ?? deliveryModes[0];
  const venueInfo = venues.find(v => v.id === studio.venue) ?? venues[0];
  const matInfo = backdropMaterials.find(m => m.id === studio.backdropMaterial) ?? backdropMaterials[0];
  const secMatInfo = backdropMaterials.find(m => m.id === studio.secondaryMaterial) ?? backdropMaterials[2];
  const shapeInfo = backdropShapes.find(s => s.id === studio.backdropShape) ?? backdropShapes[0];
  const finishInfo = balloonFinishes.find(f => f.id === studio.balloonFinish) ?? balloonFinishes[0];
  const layoutInfo = balloonLayouts.find(l => l.id === studio.layout) ?? balloonLayouts[0];
  const furnInfo = furnitureModes.find(f => f.id === studio.furniture) ?? furnitureModes[0];
  const floralInfo = floralModes.find(f => f.id === studio.florals) ?? floralModes[0];

  const activePaletteIds = palettes.filter(p => p.colors.every(c => colors.includes(c))).map(p => p.id);
  const chosenAddOns = addOns.filter(a => selectedAddOns.includes(a.id));
  const isFullService = deliveryId === "full";
  const hasSecondaryArch =
    studio.backdropShape === "doubleArch" ||
    studio.backdropShape === "tripleArch" ||
    studio.backdropShape === "multiRect" ||
    studio.backdropShape === "layeredMulti" ||
    studio.backdropShape === "hollowCombo";

  const total = useMemo(
    () =>
      computeTotal({
        eventBase: event.base,
        styleMul: style.multiplier,
        packageId,
        packFloor: pack.floor,
        deliveryMul: delivery.multiplier,
        guests,
        addonIds: selectedAddOns,
        withAddons: isFullService,
      }),
    [event, style, packageId, pack, delivery, guests, selectedAddOns, isFullService],
  );

  const low = Math.round(total / 50) * 50;
  const high = Math.round((total * 1.12) / 50) * 50;

  const summary = useMemo(() => {
    const lights: string[] = [];
    if (studio.hasUplights) lights.push("سبوتات دافية");
    if (studio.hasStringLights) lights.push("سلسلة ليدات");
    if (studio.hasChandelier) lights.push("نجفة كريستال");
    if (studio.hasColoredLights) lights.push("إضاءة مسرحية ملونة");
    if (studio.hasCandles) lights.push("شموع وشمعدانات");

    const extras: string[] = [];
    if (studio.hasCake && (studio.furniture === "plinths" || studio.furniture === "table")) extras.push("تورتة 3 أدوار");
    if (studio.hasDesserts && (studio.furniture === "plinths" || studio.furniture === "table")) extras.push("ديسيرت بار");
    if (studio.hasLanterns) extras.push("فوانيس وأقفاص ديكور");
    if (studio.hasFoil) extras.push("بالونات فويل نجوم");
    if (studio.hasButterflies) extras.push("فراشات ذهبي 3D");
    if (studio.hasHelium) extras.push("باقات هيليوم");
    if (studio.marqueeNumber.trim()) extras.push(`رقم مضيء (${studio.marqueeNumber.trim()})`);
    if (studio.rug !== "none") extras.push(rugStyles.find(r => r.id === studio.rug)?.label ?? "");

    const lines = [
      `أهلًا Land of Balloons،`,
      `صمّمت ديكور من الموقع ودي تفاصيله:`,
      `• المناسبة: ${event.label} — ستايل ${style.label}`,
      `• المكان: ${venueInfo.label}${studio.eveningMood ? " (إضاءة مسائية)" : ""}`,
      `• الخلفية: ${shapeInfo.label}${studio.backdropShape !== "none" ? ` — خامة: ${matInfo.label}${hasSecondaryArch ? ` + ${secMatInfo.label}` : ""}` : ""}`,
      studio.signStyle !== "none" && studio.signText.trim()
        ? `• الكتابة على الخلفية: «${studio.signText.trim()}» (${signStyles.find(s => s.id === studio.signStyle)?.label})`
        : "",
      studio.layout === "none"
        ? `• البالونات: بدون بالونات (ورد وخامات) — الألوان: ${colors.join(" / ")}`
        : `• البالونات: ${layoutInfo.label} — خامة: ${finishInfo.label} — الألوان: ${colors.join(" / ")}`,
      `• الفرش والورد: ${furnInfo.label}${studio.florals !== "none" ? ` + ${floralInfo.label}` : ""}`,
      lights.length ? `• الإضاءة: ${lights.join("، ")}` : "",
      extras.length ? `• تفاصيل إضافية: ${extras.filter(Boolean).join("، ")}` : "",
      `• الباقة: ${pack.label} — عدد الضيوف: ${guests} — التسليم: ${delivery.label}`,
      isFullService && chosenAddOns.length ? `• خدمات إضافية: ${chosenAddOns.map(a => a.label).join("، ")}` : "",
      `• السعر التقديري: ${egp(low)} – ${egp(high)}`,
      `ممكن تأكيد التفاصيل وعرض السعر النهائي؟`,
    ];
    return lines.filter(Boolean).join("\n");
  }, [
    event,
    style,
    venueInfo,
    shapeInfo,
    matInfo,
    secMatInfo,
    hasSecondaryArch,
    layoutInfo,
    finishInfo,
    furnInfo,
    floralInfo,
    studio,
    colors,
    pack,
    guests,
    delivery,
    isFullService,
    chosenAddOns,
    low,
    high,
  ]);

  useEffect(() => {
    onSummaryChange?.(summary);
  }, [summary, onSummaryChange]);

  const selectEvent = (id: string) => {
    setEventId(id);
    setActivePreset(null);
    const smart = studioPatchForStyle(styleId, id);
    setStudio(prev => ({
      ...prev,
      signText: smart.signText ?? prev.signText,
      furniture: smart.furniture ?? prev.furniture,
      hasCake: smart.hasCake ?? prev.hasCake,
      hasDesserts: smart.hasDesserts ?? prev.hasDesserts,
      hasLanterns: smart.hasLanterns ?? prev.hasLanterns,
    }));
  };

  const selectStyle = (id: string) => {
    setStyleId(id);
    setActivePreset(null);
    const smart = studioPatchForStyle(id, eventId);
    setStudio(prev => ({ ...prev, ...smart }));
  };

  const applyPreset = (presetId: string) => {
    const p = readyDesigns.find(d => d.id === presetId);
    if (!p) return;
    setEventId(p.eventId);
    setStyleId(p.styleId);
    setColors((palettes.find(x => x.id === p.paletteId) ?? palettes[0]).colors);
    setGuests(p.guests);
    setPackageId(p.packageId as PackageId);
    setSelectedAddOns(p.addons);
    setDeliveryId("full");
    setStudio(prev => ({ ...prev, ...studioPatchForStyle(p.styleId, p.eventId) }));
    setActivePreset(p.id);
    toast.success(`تم تحميل تصميم: ${p.title}`);
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const randomizeInspire = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const pal = pick(palettes);
    const pal2 = pick(palettes);
    const mixedColors = Array.from(new Set([...pal.colors.slice(0, 2), pal2.colors[0], "#F7F1EB"])).slice(0, 4);
    const st = pick(decorStyles);
    const vn = pick(venues);
    const mat = pick(backdropMaterials);
    const mat2 = pick(backdropMaterials);
    const sh = pick(backdropShapes.filter(s => s.id !== "none"));
    const bf = pick(balloonFinishes);
    const ly = pick(balloonLayouts.filter(l => l.id !== "none"));

    setStyleId(st.id);
    setColors(mixedColors);
    setStudio(prev => ({
      ...prev,
      ...studioPatchForStyle(st.id, eventId),
      venue: vn.id,
      backdropShape: sh.id,
      backdropMaterial: mat.id,
      secondaryMaterial: mat2.id,
      balloonFinish: bf.id,
      layout: ly.id,
    }));
    setActivePreset(null);
    toast.success("فكرة جديدة جاهزة — عدّلي عليها براحتك");
  };

  const saveCurrentDesign = () => {
    const entry: SavedDesign = {
      id: `d_${Date.now()}`,
      name: `${event.label} — ${matInfo.label}`,
      eventId,
      styleId,
      colors,
      studio,
      packageId,
      guests,
      deliveryId,
      selectedAddOns,
    };
    const next = [entry, ...saved].slice(0, 6);
    setSaved(next);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota */
    }
    toast.success("اتحفظ التصميم في قائمتك — تقدري ترجعيله في أي وقت");
  };

  const loadSavedDesign = (d: SavedDesign) => {
    setEventId(d.eventId);
    setStyleId(d.styleId);
    setColors(d.colors);
    setStudio(d.studio);
    setPackageId(d.packageId);
    setGuests(d.guests);
    setDeliveryId(d.deliveryId);
    setSelectedAddOns(d.selectedAddOns);
    toast.success(`تم فتح: ${d.name}`);
  };

  const deleteSavedDesign = (id: string) => {
    const next = saved.filter(s => s.id !== id);
    setSaved(next);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const toggleAddOn = (id: string) => {
    setActivePreset(null);
    setSelectedAddOns(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const presetPrice = (p: (typeof readyDesigns)[number]) => {
    const ev = eventTypes.find(e => e.id === p.eventId) ?? eventTypes[0];
    const st = decorStyles.find(s => s.id === p.styleId) ?? decorStyles[0];
    const pk = packages.find(k => k.id === p.packageId) ?? packages[0];
    const raw = computeTotal({
      eventBase: ev.base,
      styleMul: st.multiplier,
      packageId: p.packageId as PackageId,
      packFloor: pk.floor,
      deliveryMul: 1,
      guests: p.guests,
      addonIds: p.addons,
      withAddons: true,
    });
    return Math.round(raw / 50) * 50;
  };

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      toast.success("تم نسخ تفاصيل التصميم والخامات");
    } catch {
      toast.error("مش قادر أنسخ، جرّبي تاني");
    }
  };

  const shareDesign = async () => {
    if (!canvasRef.current) return;
    setBusy(true);
    try {
      const blob = await canvasRef.current.exportCard({
        eventLabel: event.label,
        styleLabel: style.label,
        packLabel: pack.label,
        deliveryLabel: delivery.label,
        priceRange: `${low.toLocaleString("en-US")} – ${high.toLocaleString("en-US")} EGP`,
        colors,
        materialLabel: matInfo.label,
        balloonFinishLabel: finishInfo.label,
        venueLabel: venueInfo.label,
      });
      if (!blob) throw new Error("blob");

      const file = new File([blob], "land-of-balloons-studio-design.png", { type: "image/png" });
      const nav = navigator as Navigator & {
        canShare?: (data?: ShareData) => boolean;
        share?: (data: ShareData) => Promise<void>;
      };
      if (nav.canShare?.({ files: [file] }) && nav.share) {
        await nav.share({
          files: [file],
          text: `تصميمي من Land of Balloons: ${event.label} — ${matInfo.label}`,
        });
        toast.success("تم فتح المشاركة");
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "land-of-balloons-studio-design.png";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast.success("تم تحميل صورة التصميم بجودة عالية — جاهزة لواتساب أو الستوري");
      }
    } catch {
      toast.error("مش قادر أعمل الصورة، جرّبي تاني");
    } finally {
      setBusy(false);
    }
  };

  const tabIndex = TABS.findIndex(t => t.id === tab);

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[1.08fr_0.92fr] lg:items-start lg:gap-8">
      {/* ==================== عمود المعاينة الفوتوغرافية (مثبّت ذكيًا على الموبايل والديسكتوب) ==================== */}
      <div ref={stageRef} className="contents lg:sticky lg:top-24 lg:flex lg:flex-col lg:gap-4">
        <div className="sticky top-[4.55rem] z-30 order-1 lg:static lg:z-auto lg:order-none">
          <div className="card-soft overflow-hidden border-gold/35 bg-white/95 shadow-[0_18px_42px_-20px_rgba(44,22,48,0.52)] backdrop-blur-md lg:border-primary/15 lg:bg-card lg:shadow-[0_20px_50px_-34px_rgba(44,22,48,0.42)]">
            {/* شريط أدوات المعاينة */}
            <div className="flex items-center justify-between gap-1.5 border-b border-border/70 bg-white/92 px-2.5 py-2 sm:px-4 sm:py-2.5">
              <div className="flex min-w-0 items-center gap-1.5 text-[0.72rem] font-bold text-plum sm:gap-2 sm:text-sm">
                <span className="inline-block size-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                <span className="hidden sm:inline">استوديو المعاينة الواقعية</span>
                <span className="truncate rounded-full bg-primary/10 px-2 py-0.5 text-[0.66rem] font-bold text-primary lg:hidden">
                  {egp(low)} – {egp(high)}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={() => patchStudio({ eveningMood: !studio.eveningMood })}
                  title="تبديل إضاءة نهارية / مسائية"
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[0.65rem] font-bold transition sm:px-2.5 sm:text-[0.68rem] ${
                    studio.eveningMood
                      ? "border-plum bg-plum text-gold"
                      : "border-border bg-white text-plum hover:border-primary/40"
                  }`}
                >
                  {studio.eveningMood ? <Moon className="size-3" /> : <Sun className="size-3 text-amber-500" />}
                  <span className="hidden sm:inline">{studio.eveningMood ? "سهرة" : "نهار"}</span>
                </button>
                <button
                  type="button"
                  onClick={randomizeInspire}
                  title="اقترحي عليّ تصميم عشوائي"
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-2 py-1 text-[0.65rem] font-bold text-primary transition hover:border-primary/40 hover:bg-primary/5 sm:px-2.5 sm:text-[0.68rem]"
                >
                  <Shuffle className="size-3" />
                  <span className="hidden sm:inline">فاجئني</span>
                </button>
                <button
                  type="button"
                  onClick={saveCurrentDesign}
                  title="احفظي التصميم للمقارنة"
                  className="hidden items-center gap-1 rounded-full border border-border bg-white px-2.5 py-1 text-[0.68rem] font-bold text-plum transition hover:border-primary/40 hover:bg-primary/5 sm:inline-flex"
                >
                  <Bookmark className="size-3" />
                  احفظي
                </button>
                <button
                  type="button"
                  onClick={() => setZoomed(true)}
                  aria-label="تكبير المعاينة"
                  className="grid size-7 place-items-center rounded-full border border-border bg-white text-plum transition hover:border-primary/40 hover:text-primary"
                >
                  <Maximize2 className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobilePinnedOpen(v => !v)}
                  aria-label={mobilePinnedOpen ? "تصغير المعاينة مؤقتًا" : "إظهار المعاينة"}
                  className="inline-flex items-center gap-0.5 rounded-full border border-gold/40 bg-gold/15 px-2 py-1 text-[0.64rem] font-bold text-plum lg:hidden"
                >
                  {mobilePinnedOpen ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                  {mobilePinnedOpen ? "تصغير" : "إظهار"}
                </button>
              </div>
            </div>

            {/* مشهد الكانفاس الواقعي — مضغوط وأنيق على الموبايل ومكبر بالكامل على الديسكتوب */}
            <div className={mobilePinnedOpen ? "block" : "hidden lg:block"}>
              <div className="relative aspect-[16/10] w-full bg-[#231128] sm:aspect-[4/3]">
                <StudioCanvas
                  ref={canvasRef}
                  state={studio}
                  colors={colors}
                  styleId={styleId}
                  ariaLabel={`معاينة ديكور ${event.label} بخامة ${matInfo.label}`}
                />
                {/* شريط مواصفات شفاف أنيق أسفل المشهد */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-3 pb-2 pt-8 text-[0.62rem] font-semibold text-white/95 sm:px-3.5 sm:pb-3 sm:pt-10 sm:text-[0.67rem]">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="rounded-full bg-white/15 px-2 py-0.5 backdrop-blur-md sm:px-2.5 sm:py-1">
                      {venueInfo.label}
                    </span>
                    {studio.backdropShape !== "none" && (
                      <span className="rounded-full bg-white/15 px-2 py-0.5 backdrop-blur-md sm:px-2.5 sm:py-1">
                        {matInfo.label}
                      </span>
                    )}
                    <span className="hidden rounded-full bg-white/15 px-2.5 py-1 backdrop-blur-md sm:inline">
                      {finishInfo.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {colors.map((c, idx) => (
                      <span
                        key={`${c}-${idx}`}
                        className="size-3.5 rounded-full ring-1 ring-white/80 sm:size-4"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* شريط تحكم سريع تحت المشهد */}
              <div className="grid grid-cols-4 gap-1 border-t border-border/70 bg-white/90 p-1.5 text-center sm:gap-1.5 sm:p-2.5">
                {[
                  { label: "نجف كريستال", short: "نجف", value: studio.hasChandelier, set: (v: boolean) => patchStudio({ hasChandelier: v }) },
                  { label: "سلسلة ليدات", short: "ليدات", value: studio.hasStringLights, set: (v: boolean) => patchStudio({ hasStringLights: v }) },
                  { label: "شموع", short: "شموع", value: studio.hasCandles, set: (v: boolean) => patchStudio({ hasCandles: v }) },
                  { label: "تورتة", short: "تورتة", value: studio.hasCake, set: (v: boolean) => patchStudio({ hasCake: v }) },
                ].map(t => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => t.set(!t.value)}
                    aria-pressed={t.value}
                    className={`rounded-xl border px-1 py-1.5 text-[0.63rem] font-bold transition sm:px-1.5 sm:py-2 sm:text-[0.68rem] ${
                      t.value
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-border bg-white text-muted-foreground hover:border-primary/30"
                    }`}
                  >
                    {t.value ? "✓ " : ""}
                    <span className="sm:hidden">{t.short}</span>
                    <span className="hidden sm:inline">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="order-3 space-y-3 lg:order-none">
          {/* التصاميم المحفوظة للمقارنة */}
          {saved.length > 0 && (
            <div className="card-soft p-3.5">
              <p className="mb-2 flex items-center gap-1.5 text-[0.72rem] font-bold text-plum">
                <Bookmark className="size-3.5 text-gold" /> تصاميمك المحفوظة ({saved.length}) — دوسي للرجوع
              </p>
              <div className="flex flex-wrap gap-1.5">
                {saved.map(d => (
                  <div
                    key={d.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white py-1 pe-1.5 ps-2.5 text-[0.68rem] font-semibold text-plum"
                  >
                    <button type="button" onClick={() => loadSavedDesign(d)} className="flex items-center gap-1.5 hover:text-primary">
                      <span className="flex">
                        {d.colors.slice(0, 3).map((c, idx) => (
                          <span
                            key={`${c}-${idx}`}
                            className="size-3 rounded-full ring-1 ring-white"
                            style={{ backgroundColor: c, marginInlineStart: idx === 0 ? 0 : -4 }}
                          />
                        ))}
                      </span>
                      {d.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedDesign(d.id)}
                      aria-label="حذف"
                      className="rounded-full p-0.5 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* بطاقة السعر والإرسال */}
          <div className="card-soft border-gold/30 p-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[0.72rem] font-semibold text-muted-foreground">
                  السعر التقديري ({pack.label} • {guests} ضيف)
                </p>
                <p className="mt-1 font-display text-[1.25rem] font-bold leading-tight text-primary sm:text-2xl lg:text-[1.72rem]">
                  {egp(low)} – {egp(high)}
                </p>
              </div>
              <span className="rounded-full bg-gold/20 px-3 py-1 text-[0.66rem] font-bold text-plum">
                {delivery.label}
              </span>
            </div>
            <p className="mt-2 text-[0.71rem] leading-relaxed text-muted-foreground">
              {isFullService
                ? "خامات الخلفية والإضاءة بتساعدك تشوفي الشكل الحقيقي — والعرض النهائي بنبعته لك مكتوب بعد مراجعة المكان والتاريخ في إسكندرية."
                : `في وضع «${delivery.label}» السعر بيغطي التصميم والتجهيز فقط بدون تنفيذ كامل في المكان.`}
            </p>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <a
                href={waLink(summary)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:brightness-110"
              >
                <MessageCircle className="size-4" />
                ابعتي التصميم على واتساب
              </a>
              <button
                type="button"
                onClick={shareDesign}
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-4 py-3 text-sm font-bold text-plum transition hover:brightness-105 disabled:opacity-60"
              >
                {busy ? <Download className="size-4 animate-pulse" /> : <Share2 className="size-4" />}
                حمّلي / شاركي
              </button>
              <button
                type="button"
                onClick={copySummary}
                aria-label="انسخي الملخص"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white px-4 py-3 text-sm font-bold text-primary transition hover:bg-primary/5"
              >
                <Copy className="size-4" />
                <span className="sm:hidden">انسخي</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== لوحة التحكم بالخامات (5 تبويبات منظمة) ==================== */}
      <div className="order-2 flex flex-col gap-4 lg:order-none">
        {/* شريط التبويبات */}
        <div className="card-soft p-2">
          <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
            {TABS.map(t => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center justify-center gap-1 rounded-2xl px-2 py-2.5 text-[0.72rem] font-bold transition ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-transparent text-foreground/75 hover:bg-primary/8 hover:text-primary"
                  }`}
                >
                  <span
                    className={`grid size-4.5 shrink-0 place-items-center rounded-full text-[0.62rem] ${
                      active ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
                    }`}
                  >
                    {t.num}
                  </span>
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* محتوى التبويب الحالي */}
        <div className="card-soft space-y-5 p-4 sm:p-6">
          {/* ---------- TAB 1: المناسبة والمكان ---------- */}
          {tab === "venue" && (
            <>
              <div>
                <SectionLabel icon={<Sparkles className="size-4" />} title="اختاري نوع المناسبة" />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {eventTypes.map(e => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => selectEvent(e.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                        eventId === e.id
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-white text-foreground/80 hover:border-primary/40"
                      }`}
                    >
                      <EventTypeIcon id={e.id} active={eventId === e.id} />
                      {e.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <SectionLabel title="المكان / القاعة (خلفية حقيقية)" subtitle="اختاري أقرب مكان لمناسبتك عشان تشوفي الديكور في إضاءته الطبيعية" />
                <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {venues.map(v => {
                    const active = studio.venue === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => patchStudio({ venue: v.id, eveningMood: v.dark })}
                        className={`group overflow-hidden rounded-2xl border text-start transition ${
                          active
                            ? "border-primary ring-2 ring-primary/25"
                            : "border-border bg-white hover:border-primary/40"
                        }`}
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-plum/10">
                          <img
                            src={v.img}
                            alt={v.label}
                            loading="lazy"
                            className="size-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          {active && (
                            <span className="absolute end-2 top-2 grid size-5 place-items-center rounded-full bg-primary text-white shadow">
                              <Check className="size-3" />
                            </span>
                          )}
                        </div>
                        <div className="p-2">
                          <span className="block text-[0.74rem] font-bold text-plum">{v.label}</span>
                          <span className="block text-[0.62rem] text-muted-foreground">{v.desc}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <SectionLabel title="ستايل الديكور" />
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {decorStyles.map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selectStyle(s.id)}
                      className={`rounded-2xl border p-3 text-start transition ${
                        styleId === s.id
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border bg-white hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-plum">{s.label}</span>
                        {styleId === s.id && <Check className="size-3.5 text-primary" />}
                      </div>
                      <p className="mt-1 text-[0.64rem] leading-relaxed text-muted-foreground">{s.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-border/70 pt-4">
                <SectionLabel title="مش عارفة تبدأي منين؟ تصاميم جاهزة بضغطة" />
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {readyDesigns.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p.id)}
                      className={`rounded-2xl border p-3 text-start transition ${
                        activePreset === p.id
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border bg-white hover:border-primary/40"
                      }`}
                    >
                      <span className="block text-[0.76rem] font-bold text-plum">{p.title}</span>
                      <span className="mt-1 flex items-center justify-between gap-2">
                        <span className="text-[0.67rem] font-bold text-primary">من {egp(presetPrice(p))}</span>
                        <span className="text-[0.64rem] font-bold text-muted-foreground">جرّبي ده ←</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ---------- TAB 2: الخلفية والخامات ---------- */}
          {tab === "backdrop" && (
            <>
              <div>
                <SectionLabel
                  icon={<Layers className="size-4" />}
                  title="شكل الباك دروب (مربع، متعدد، أقواس، سداسي، دائري)"
                  subtitle="اختاري كوشة مربعة، 3 باك دروب مربعات جنب بعض، ميكس مربع وقوس، أو أقواس"
                />
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {backdropShapes.map(sh => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => patchStudio({ backdropShape: sh.id })}
                      className={`flex items-start gap-2.5 rounded-2xl border p-2.5 text-start transition ${
                        studio.backdropShape === sh.id
                          ? "border-primary bg-primary/6 shadow-sm"
                          : "border-border bg-white hover:border-primary/40"
                      }`}
                    >
                      <BackdropShapeIcon shape={sh.id} active={studio.backdropShape === sh.id} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.74rem] font-bold leading-snug text-plum">{sh.label}</span>
                        <span className="mt-0.5 block text-[0.6rem] leading-snug text-muted-foreground">{sh.desc}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {studio.backdropShape !== "none" && (
                <>
                  <div>
                    <SectionLabel
                      title="خامة الخلفية الأساسية (8 خامات حقيقية)"
                      subtitle="الخامات القابلة للتلوين بتاخد أول لون من اختياراتك تلقائيًا"
                    />
                    <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {backdropMaterials.map(m => {
                        const active = studio.backdropMaterial === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => patchStudio({ backdropMaterial: m.id })}
                            className={`overflow-hidden rounded-2xl border text-start transition ${
                              active
                                ? "border-primary ring-2 ring-primary/25"
                                : "border-border bg-white hover:border-primary/40"
                            }`}
                          >
                            <div className="relative h-14 w-full overflow-hidden bg-secondary">
                              {m.tex ? (
                                <img src={m.tex} alt={m.label} loading="lazy" className="size-full object-cover" />
                              ) : (
                                <span className="block size-full" style={{ background: m.swatchBg }} />
                              )}
                              {m.id === "oakwood" && (
                                <span className="absolute inset-0 bg-[#b88652]/55 mix-blend-multiply" />
                              )}
                              {m.tintable && m.tex && (
                                <span
                                  className="absolute inset-0 opacity-65 mix-blend-multiply"
                                  style={{ backgroundColor: colors[0] ?? "#6B3F6F" }}
                                />
                              )}
                              {active && (
                                <span className="absolute end-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-primary text-white shadow">
                                  <Check className="size-3" />
                                </span>
                              )}
                            </div>
                            <div className="p-2">
                              <span className="block text-[0.7rem] font-bold leading-tight text-plum">{m.label}</span>
                              <span className="mt-0.5 block text-[0.58rem] leading-snug text-muted-foreground">
                                {m.desc}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {hasSecondaryArch && (
                    <div>
                      <SectionLabel title="خامة الباك دروب الجانبي / الثاني" subtitle="امزجي خامتين مختلفتين زي قطيفة + رخام أو خشب + شيمر أو زرع طبيعي" />
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {backdropMaterials.map(m => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => patchStudio({ secondaryMaterial: m.id as BackdropMaterialId })}
                            className={`rounded-full border px-3 py-1.5 text-[0.7rem] font-bold transition ${
                              studio.secondaryMaterial === m.id
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-white text-foreground/75 hover:border-primary/40"
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <SectionLabel title="إطار الخلفية" />
                    <div className="mt-2 flex flex-wrap gap-2">
                      {frameFinishes.map(f => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => patchStudio({ frameFinish: f.id })}
                          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                            studio.frameFinish === f.id
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-white text-foreground/75 hover:border-primary/40"
                          }`}
                        >
                          {f.id !== "none" && (
                            <span
                              className="size-3.5 rounded-full ring-1 ring-black/15"
                              style={{ backgroundColor: f.color }}
                            />
                          )}
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* الكتابة المخصصة على الخلفية */}
              <div className="rounded-2xl border border-primary/15 bg-secondary/35 p-3.5">
                <SectionLabel
                  title="الكتابة على الخلفية (الاسم أو الجملة)"
                  subtitle="اكتبي أي اسم أو جملة بالعربي أو الإنجليزي وشوفيها نيون أو أكريليك ذهبي"
                />
                <input
                  type="text"
                  maxLength={32}
                  value={studio.signText}
                  onChange={e => patchStudio({ signText: e.target.value })}
                  placeholder="مثال: عيد ميلاد سارة / Happily Ever After"
                  className="input mt-2.5 bg-white"
                />
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {signStyles.map(ss => (
                    <button
                      key={ss.id}
                      type="button"
                      onClick={() => patchStudio({ signStyle: ss.id })}
                      className={`rounded-full border px-3 py-1.5 text-[0.7rem] font-bold transition ${
                        studio.signStyle === ss.id
                          ? "border-gold bg-gold/25 text-plum"
                          : "border-border bg-white text-foreground/70 hover:border-primary/40"
                      }`}
                    >
                      {ss.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ---------- TAB 3: البالونات والألوان ---------- */}
          {tab === "balloons" && (
            <>
              <div>
                <SectionLabel icon={<PaletteIcon className="size-4" />} title="خامة البالونات (5 خامات)" />
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {balloonFinishes.map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => patchStudio({ balloonFinish: f.id })}
                      className={`rounded-2xl border p-2.5 text-start transition ${
                        studio.balloonFinish === f.id
                          ? "border-primary bg-primary/6 shadow-sm"
                          : "border-border bg-white hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-plum">{f.label}</span>
                        {studio.balloonFinish === f.id && <Check className="size-3.5 text-primary" />}
                      </div>
                      <span className="mt-0.5 block text-[0.63rem] text-muted-foreground">{f.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-[1.3fr_0.7fr]">
                <div>
                  <SectionLabel title="توزيع البالونات" />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {balloonLayouts.map(l => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => patchStudio({ layout: l.id })}
                        className={`rounded-full border px-3 py-1.5 text-[0.7rem] font-bold transition ${
                          studio.layout === l.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-white text-foreground/75 hover:border-primary/40"
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <SectionLabel title="الكثافة" />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {balloonDensities.map(d => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => patchStudio({ density: d.id })}
                        className={`rounded-full border px-3 py-1.5 text-[0.7rem] font-bold transition ${
                          studio.density === d.id
                            ? "border-primary bg-primary/15 text-primary"
                            : "border-border bg-white text-foreground/75 hover:border-primary/40"
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* الألوان المفتوحة */}
              <div className="border-t border-border/70 pt-4">
                <SectionLabel
                  title="ألوان الديكور (مفتوحة لحد 6 ألوان)"
                  subtitle="اختاري بلتة، أو امزجي ألوان من أكتر من بلتة، أو حدّدي أي درجة بنفسك — أول لون بيأثر كمان على خامة الخلفية"
                />
                <div className="mt-2.5 rounded-2xl border border-primary/15 bg-secondary/30 p-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {colors.map((c, i) => (
                      <span key={`${c}-${i}`} className="relative inline-flex flex-col items-center">
                        <input
                          type="color"
                          value={c}
                          onChange={e => {
                            const next = [...colors];
                            next[i] = e.target.value;
                            setColors(next);
                            setActivePreset(null);
                          }}
                          aria-label={`اللون ${i + 1}`}
                          className="size-10 cursor-pointer rounded-full border-2 border-white p-0 shadow-sm ring-1 ring-black/10"
                          style={{ backgroundColor: c }}
                        />
                        {colors.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setColors(colors.filter((_, idx) => idx !== i))}
                            aria-label="امسحي اللون"
                            className="absolute -end-1 -top-1 grid size-4 place-items-center rounded-full bg-plum text-[0.55rem] font-bold text-white"
                          >
                            ✕
                          </button>
                        )}
                      </span>
                    ))}
                    {colors.length < MAX_COLORS && (
                      <label className="grid size-10 cursor-pointer place-items-center rounded-full border-2 border-dashed border-primary/40 bg-white text-primary transition hover:border-primary">
                        <span className="text-base font-bold leading-none">+</span>
                        <input
                          type="color"
                          value="#E9DCEF"
                          onChange={e => setColors(prev => [...prev, e.target.value].slice(0, MAX_COLORS))}
                          aria-label="ضيفي لون"
                          className="sr-only"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  {palettes.map(p => {
                    const active = activePaletteIds.includes(p.id);
                    return (
                      <div
                        key={p.id}
                        className={`rounded-2xl border p-2.5 transition ${
                          active ? "border-primary bg-primary/5 shadow-sm" : "border-border bg-white"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setColors(p.colors);
                            setActivePreset(null);
                          }}
                          className="flex w-full items-center gap-2 text-start"
                        >
                          <span className="flex shrink-0">
                            {p.colors.map((c, i) => (
                              <span
                                key={c}
                                className="size-5 rounded-full ring-2 ring-white"
                                style={{ backgroundColor: c, marginInlineStart: i === 0 ? 0 : -7 }}
                              />
                            ))}
                          </span>
                          <span className="text-[0.72rem] font-bold leading-tight text-plum">{p.label}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setColors(prev => Array.from(new Set([...prev, ...p.colors])).slice(0, MAX_COLORS));
                            setActivePreset(null);
                          }}
                          className="mt-1 text-[0.62rem] font-bold text-primary/80 hover:text-primary"
                        >
                          + امزجي ألوانها مع ألواني
                        </button>
                      </div>
                    );
                  })}
                </div>

                <details className="mt-2.5 rounded-2xl border border-border bg-white/70 p-3">
                  <summary className="cursor-pointer text-[0.72rem] font-bold text-primary">
                    درجات سريعة من كل البلتات — دوسي للإضافة
                  </summary>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {Array.from(
                      new Set([
                        ...palettes.flatMap(p => p.colors),
                        "#FFFFFF",
                        "#F7E7CE",
                        "#E8B4B8",
                        "#2C1630",
                        "#111111",
                        "#A67C52",
                      ]),
                    ).map(c => {
                      const picked = colors.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() =>
                            setColors(prev =>
                              picked
                                ? prev.length > 1
                                  ? prev.filter(x => x !== c)
                                  : prev
                                : [...prev, c].slice(0, MAX_COLORS),
                            )
                          }
                          aria-label={c}
                          className={`size-7 rounded-full border-2 shadow-sm transition ${
                            picked ? "scale-110 border-plum" : "border-white hover:scale-105"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      );
                    })}
                  </div>
                </details>
              </div>

              {/* إضافات البالونات والرقم المضيء */}
              <div className="grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-2">
                <div>
                  <SectionLabel title="إكسسوارات بالونات" />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <ToggleChip
                      label="نجوم فويل منفجرة"
                      active={studio.hasFoil}
                      onClick={() => patchStudio({ hasFoil: !studio.hasFoil })}
                    />
                    <ToggleChip
                      label="فراشات ذهبي 3D"
                      active={studio.hasButterflies}
                      onClick={() => patchStudio({ hasButterflies: !studio.hasButterflies })}
                    />
                    <ToggleChip
                      label="باقات هيليوم طايرة"
                      active={studio.hasHelium}
                      onClick={() => patchStudio({ hasHelium: !studio.hasHelium })}
                    />
                  </div>
                </div>
                <div>
                  <SectionLabel title="رقم مضيء بلمبات (اختياري)" />
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      dir="ltr"
                      value={studio.marqueeNumber}
                      onChange={e => patchStudio({ marqueeNumber: e.target.value.replace(/[^0-9A-Za-z]/g, "") })}
                      placeholder="مثال: 1 أو 5 أو 18"
                      className="input h-9 text-center text-xs font-bold"
                    />
                    {studio.marqueeNumber && (
                      <button
                        type="button"
                        onClick={() => patchStudio({ marqueeNumber: "" })}
                        className="rounded-full border border-border px-2.5 py-1.5 text-[0.68rem] font-bold text-muted-foreground hover:text-plum"
                      >
                        مسح
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ---------- TAB 4: الفرش والورد والإضاءة ---------- */}
          {tab === "props" && (
            <>
              <div>
                <SectionLabel title="فرش المنتصف (اسطوانات / كوشة / طاولة)" />
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {furnitureModes.map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => patchStudio({ furniture: f.id })}
                      className={`rounded-2xl border p-2.5 text-start transition ${
                        studio.furniture === f.id
                          ? "border-primary bg-primary/6 shadow-sm"
                          : "border-border bg-white hover:border-primary/40"
                      }`}
                    >
                      <span className="block text-xs font-bold text-plum">{f.label}</span>
                      <span className="mt-0.5 block text-[0.62rem] text-muted-foreground">{f.desc}</span>
                    </button>
                  ))}
                </div>

                {(studio.furniture === "plinths" || studio.furniture === "table") && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <ToggleChip
                      label="تورتة فاخرة 3 أدوار"
                      active={studio.hasCake}
                      onClick={() => patchStudio({ hasCake: !studio.hasCake })}
                    />
                    <ToggleChip
                      label="ستاند كب كيك وماكرون"
                      active={studio.hasDesserts}
                      onClick={() => patchStudio({ hasDesserts: !studio.hasDesserts })}
                    />
                  </div>
                )}
              </div>

              <div>
                <SectionLabel title="الورود والخامات الطبيعية" />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {floralModes.map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => patchStudio({ florals: f.id })}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                        studio.florals === f.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-white text-foreground/75 hover:border-primary/40"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <SectionLabel title="خامة الأرضية / الممر" />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {rugStyles.map(r => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => patchStudio({ rug: r.id })}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                        studio.rug === r.id
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border bg-white text-foreground/75 hover:border-primary/40"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <SectionLabel title="ديكورات أرضية فخمة" />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <ToggleChip
                    label="فوانيس وأقفاص عرايس"
                    active={studio.hasLanterns}
                    onClick={() => patchStudio({ hasLanterns: !studio.hasLanterns })}
                  />
                  <ToggleChip
                    label="شموع وشمعدانات زجاج"
                    active={studio.hasCandles}
                    onClick={() => patchStudio({ hasCandles: !studio.hasCandles })}
                  />
                  <ToggleChip
                    label="فازات بامباس جانبية"
                    active={studio.hasPampasVases}
                    onClick={() => patchStudio({ hasPampasVases: !studio.hasPampasVases })}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-gold/40 bg-gradient-to-br from-white to-lilac/25 p-3.5">
                <SectionLabel icon={<Lamp className="size-4 text-gold" />} title="استوديو الإضاءة والأجواء" />
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <ToggleChip
                    gold
                    label="نجفة كريستال فاخرة"
                    active={studio.hasChandelier}
                    onClick={() => patchStudio({ hasChandelier: !studio.hasChandelier })}
                  />
                  <ToggleChip
                    gold
                    label="سبوتات دافية"
                    active={studio.hasUplights}
                    onClick={() => patchStudio({ hasUplights: !studio.hasUplights })}
                  />
                  <ToggleChip
                    gold
                    label="سلسلة ليدات"
                    active={studio.hasStringLights}
                    onClick={() => patchStudio({ hasStringLights: !studio.hasStringLights })}
                  />
                  <ToggleChip
                    gold
                    label="إضاءة مسرحية ملوّنة"
                    active={studio.hasColoredLights}
                    onClick={() => patchStudio({ hasColoredLights: !studio.hasColoredLights })}
                  />
                  <ToggleChip
                    gold
                    label="إضاءة سهرة رومانسية"
                    active={studio.eveningMood}
                    onClick={() => patchStudio({ eveningMood: !studio.eveningMood })}
                  />
                </div>
              </div>
            </>
          )}

          {/* ---------- TAB 5: الباقة والتسليم والسعر ---------- */}
          {tab === "pricing" && (
            <>
              <div>
                <SectionLabel title="طريقة التسليم" />
                <div className="mt-2.5 space-y-2">
                  {deliveryModes.map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDeliveryId(d.id)}
                      className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-3 text-start transition ${
                        deliveryId === d.id
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border bg-white hover:border-primary/40"
                      }`}
                    >
                      <span>
                        <span className="block text-[0.8rem] font-bold text-plum">{d.label}</span>
                        <span className="mt-0.5 block text-[0.68rem] leading-relaxed text-muted-foreground">{d.desc}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-secondary px-2 py-1 text-[0.62rem] font-bold text-secondary-foreground">
                        {d.id === "full" ? "الأكثر طلبًا" : d.id === "supervision" ? "بدون تنفيذ" : "أوفر"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-plum">
                    <Users className="size-3.5 text-primary" /> عدد الضيوف التقريبي
                  </span>
                  <span className="rounded-full bg-primary/10 px-3 py-0.5 text-primary">{guests} ضيف</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={200}
                  step={5}
                  value={guests}
                  onChange={e => {
                    setGuests(Number(e.target.value));
                    setActivePreset(null);
                  }}
                  className="w-full accent-[#6B3F6F]"
                  aria-label="عدد الضيوف"
                />
                <div className="mt-1 flex justify-between text-[0.62rem] text-muted-foreground">
                  <span>10 ضيوف</span>
                  <span>100 ضيف</span>
                  <span>200 ضيف</span>
                </div>
              </div>

              <div>
                <SectionLabel title="مستوى الباقة" />
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {packages.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPackageId(p.id as PackageId);
                        setActivePreset(null);
                      }}
                      className={`rounded-2xl border px-2 py-3 text-center transition ${
                        packageId === p.id
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-white text-foreground/80 hover:border-primary/40"
                      }`}
                    >
                      <span className="block text-xs font-bold">{p.label.replace("باقة ", "")}</span>
                      <span
                        className={`mt-1 block text-[0.62rem] ${
                          packageId === p.id ? "text-primary-foreground/85" : "text-muted-foreground"
                        }`}
                      >
                        {p.price}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={isFullService ? "" : "opacity-50"}>
                <SectionLabel
                  title={`خدمات إضافية (اختياري)${isFullService ? "" : " — مع التنفيذ الكامل"}`}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {addOns.map(a => {
                    const active = selectedAddOns.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        disabled={!isFullService}
                        onClick={() => toggleAddOn(a.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.69rem] font-semibold transition ${
                          active
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-white text-foreground/75 hover:border-primary/40"
                        } ${isFullService ? "" : "cursor-not-allowed"}`}
                      >
                        <AddOnIcon id={a.id} active={active} />
                        {a.label}
                        <span className="ms-1 text-[0.6rem] opacity-70">
                          {a.perGuest ? `+${a.price}/فرد` : `+${a.price}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* أزرار التنقل بين خطوات الاستوديو */}
          <div className="flex items-center justify-between border-t border-border/70 pt-4">
            <button
              type="button"
              disabled={tabIndex === 0}
              onClick={() => setTab(TABS[Math.max(0, tabIndex - 1)].id)}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-4 py-2 text-xs font-bold text-plum transition hover:border-primary/40 disabled:opacity-35"
            >
              <ChevronRight className="size-3.5" />
              السابق
            </button>
            <span className="text-[0.68rem] font-semibold text-muted-foreground">
              خطوة {tabIndex + 1} من {TABS.length}
            </span>
            <button
              type="button"
              disabled={tabIndex === TABS.length - 1}
              onClick={() => setTab(TABS[Math.min(TABS.length - 1, tabIndex + 1)].id)}
              className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-35"
            >
              التالي
              <ChevronLeft className="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* نافذة تكبير المعاينة */}
      {zoomed && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-plum/90 p-4 backdrop-blur-md"
          onClick={() => setZoomed(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-4xl" onClick={e => e.stopPropagation()}>
            <div className="overflow-hidden rounded-3xl border border-white/20 shadow-2xl">
              <div className="aspect-[4/3] w-full">
                <StudioCanvas
                  state={studio}
                  colors={colors}
                  styleId={styleId}
                  ariaLabel={`معاينة مكبرة لديكور ${event.label}`}
                />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-white">
              <p className="text-sm font-bold">
                {event.label} • {venueInfo.label} • {matInfo.label} • {finishInfo.label}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={shareDesign}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold text-plum"
                >
                  <Download className="size-3.5" /> حمّلي الصورة HD
                </button>
                <button
                  type="button"
                  onClick={() => setZoomed(false)}
                  aria-label="إغلاق"
                  className="grid size-9 place-items-center rounded-full bg-white text-plum"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionLabel({
  icon,
  title,
  subtitle,
}: {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div>
      <h3 className="flex items-center gap-1.5 text-xs font-bold text-plum sm:text-[0.84rem]">
        {icon && <span className="text-primary">{icon}</span>}
        {title}
      </h3>
      {subtitle && <p className="mt-0.5 text-[0.67rem] leading-relaxed text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

function ToggleChip({
  label,
  active,
  onClick,
  gold = false,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  gold?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1.5 text-[0.7rem] font-bold transition ${
        active
          ? gold
            ? "border-gold bg-gold/25 text-plum"
            : "border-primary/50 bg-primary/12 text-primary"
          : "border-border bg-white text-foreground/60 hover:border-primary/40"
      }`}
    >
      {active ? "✓ " : "+ "}
      {label}
    </button>
  );
}

function BackdropShapeIcon({ shape, active }: { shape: BackdropShape; active: boolean }) {
  const stroke = active ? "#6B3F6F" : "#7D6280";
  const fillMain = active ? "rgba(107,63,111,0.18)" : "rgba(107,63,111,0.08)";
  const fillSec = active ? "rgba(201,164,106,0.38)" : "rgba(201,164,106,0.22)";

  return (
    <svg
      viewBox="0 0 36 30"
      className="mt-0.5 h-7 w-8 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      {shape === "squareFrame" && (
        <>
          <rect x="6" y="4" width="24" height="23" rx="1" fill={fillMain} stroke={stroke} strokeWidth="2.2" />
          <path d="M8 5 C11 11 11 17 8 26 M28 5 C25 11 25 17 28 26" stroke={stroke} strokeWidth="1.2" opacity="0.65" />
          <path d="M14 6v19 M18 6v19 M22 6v19" stroke="#C9A46A" strokeWidth="1" strokeDasharray="1.5 2.5" />
        </>
      )}
      {shape === "multiRect" && (
        <>
          <rect x="2.5" y="9" width="10" height="18" rx="1.2" fill={fillSec} stroke={stroke} strokeWidth="1.5" />
          <rect x="23.5" y="10.5" width="10" height="16.5" rx="1.2" fill={fillSec} stroke={stroke} strokeWidth="1.5" />
          <rect x="11" y="4" width="14" height="23" rx="1.2" fill={fillMain} stroke={stroke} strokeWidth="1.9" />
        </>
      )}
      {shape === "layeredMulti" && (
        <>
          <rect x="4" y="5" width="14" height="22" rx="1.2" fill={fillSec} stroke={stroke} strokeWidth="1.6" />
          <rect x="23.5" y="11" width="9" height="16" rx="1.2" fill={fillSec} stroke={stroke} strokeWidth="1.4" />
          <path d="M12.5 27V13a7.5 7.5 0 0 1 15 0v14Z" fill={fillMain} stroke={stroke} strokeWidth="1.9" />
        </>
      )}
      {shape === "hollowCombo" && (
        <>
          <path d="M4 27V12a8 8 0 0 1 16 0v15Z" fill={fillMain} stroke={stroke} strokeWidth="1.9" />
          <path d="M21 27V15.5a5.5 5.5 0 0 1 11 0V27" fill="none" stroke={stroke} strokeWidth="2.4" />
          <circle cx="25.5" cy="20" r="2.1" fill={fillSec} stroke={stroke} strokeWidth="0.9" />
          <circle cx="28" cy="23.5" r="2" fill={fillMain} stroke={stroke} strokeWidth="0.9" />
          <circle cx="24.5" cy="24" r="1.9" fill={fillSec} stroke={stroke} strokeWidth="0.9" />
        </>
      )}
      {shape === "openRing" && (
        <>
          <path d="M8 5h20v22H8Z" fill={fillSec} opacity="0.55" />
          <circle cx="18" cy="15.5" r="9.5" fill="none" stroke={stroke} strokeWidth="3.6" strokeDasharray="3.2 1.2" />
        </>
      )}
      {shape === "panel" && (
        <rect x="6" y="4.5" width="24" height="22.5" rx="2" fill={fillMain} stroke={stroke} strokeWidth="2" />
      )}
      {shape === "doubleArch" && (
        <>
          <path d="M16 27V10a6.5 6.5 0 0 1 13 0v17Z" fill={fillSec} stroke={stroke} strokeWidth="1.6" />
          <path d="M7 27V13.5a7.5 7.5 0 0 1 15 0V27Z" fill={fillMain} stroke={stroke} strokeWidth="1.9" />
        </>
      )}
      {shape === "tripleArch" && (
        <>
          <path d="M3 27V15.5a4.5 4.5 0 0 1 9 0V27Z" fill={fillSec} stroke={stroke} strokeWidth="1.5" />
          <path d="M24 27V15.5a4.5 4.5 0 0 1 9 0V27Z" fill={fillSec} stroke={stroke} strokeWidth="1.5" />
          <path d="M11 27V11a7 7 0 0 1 14 0v16Z" fill={fillMain} stroke={stroke} strokeWidth="1.9" />
        </>
      )}
      {shape === "hexagon" && (
        <>
          <polygon points="18,3 29,9.5 29,21.5 18,27.5 7,21.5 7,9.5" fill={fillMain} stroke={stroke} strokeWidth="2" />
          <path d="M11 27.5h14" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      {shape === "arch" && (
        <path d="M10 27V13a8 8 0 0 1 16 0v14Z" fill={fillMain} stroke={stroke} strokeWidth="2" />
      )}
      {shape === "round" && (
        <>
          <circle cx="18" cy="14.5" r="10.5" fill={fillMain} stroke={stroke} strokeWidth="2" />
          <path d="M12 27h12" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {shape === "none" && (
        <>
          <rect x="6" y="5" width="24" height="21" rx="2" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 2.5" opacity="0.65" />
          <path d="M11 21 L25 10" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        </>
      )}
    </svg>
  );
}

function EventTypeIcon({ id, active }: { id: string; active: boolean }) {
  const cls = `size-3.5 shrink-0 ${active ? "text-gold" : "text-primary/80"}`;
  switch (id) {
    case "birthday":
      return <Cake className={cls} />;
    case "wedding":
      return <Heart className={cls} />;
    case "engagement":
      return <Gem className={cls} />;
    case "babyshower":
      return <Baby className={cls} />;
    case "graduation":
      return <GraduationCap className={cls} />;
    case "corporate":
      return <Building2 className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

function AddOnIcon({ id, active }: { id: string; active: boolean }) {
  const cls = `size-3.5 shrink-0 ${active ? "text-primary" : "text-gold"}`;
  switch (id) {
    case "cake":
      return <Cake className={cls} />;
    case "photo":
      return <Camera className={cls} />;
    case "video":
      return <Video className={cls} />;
    case "dj":
      return <Music className={cls} />;
    case "led":
      return <Lightbulb className={cls} />;
    case "flowers":
      return <Flower2 className={cls} />;
    case "catering":
      return <UtensilsCrossed className={cls} />;
    case "fireworks":
      return <Flame className={cls} />;
    case "gifts":
      return <Gift className={cls} />;
    case "host":
      return <Mic className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}
