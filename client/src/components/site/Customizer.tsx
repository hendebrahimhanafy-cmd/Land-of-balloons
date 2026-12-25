import { useMemo, useRef, useState } from "react";
import { Check, Copy, Download, MessageCircle, Palette as PaletteIcon, Share2, Sparkles, Users } from "lucide-react";
import { toast } from "sonner";
import DecorationPreview, { type BackdropShape, type GarlandLayout } from "./DecorationPreview";
import {
  asset,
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

type PackageId = "basic" | "premium" | "luxe";

function computeTotal(args: {
  eventBase: number;
  styleMul: number;
  packMul: number;
  packFloor?: number;
  deliveryMul: number;
  guests: number;
  addonIds: string[];
  withAddons: boolean;
}) {
  const base =
    Math.max(args.eventBase * args.styleMul * args.packMul, args.packFloor ?? 0) * args.deliveryMul;
  const guestsExtra = args.withAddons ? Math.max(0, args.guests - 20) * 60 : 0;
  const addonsTotal = args.withAddons
    ? addOns
        .filter(a => args.addonIds.includes(a.id))
        .reduce((sum, a) => sum + (a.perGuest ? a.price * args.guests : a.price), 0)
    : 0;
  return base + guestsExtra + addonsTotal;
}

export default function Customizer() {
  const [eventId, setEventId] = useState("birthday");
  const [styleId, setStyleId] = useState("classic");
  const [colors, setColors] = useState<string[]>(["#6B3F6F", "#C9A46A", "#EFE4F1", "#D9A3B0"]);
  const [guests, setGuests] = useState(30);
  const [packageId, setPackageId] = useState<PackageId>("premium");
  const [deliveryId, setDeliveryId] = useState("full");
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>(["cake", "photo"]);
  const [hasLights, setHasLights] = useState(true);
  const [hasFlowers, setHasFlowers] = useState(true);
  const [hasCake, setHasCake] = useState(true);
  const [backdrop, setBackdrop] = useState<BackdropShape>("arch");
  const [layout, setLayout] = useState<GarlandLayout>("full");
  const [hasFoil, setHasFoil] = useState(true);
  const [hasDrapes, setHasDrapes] = useState(true);
  const [hasChairs, setHasChairs] = useState(true);
  const [hasCarpet, setHasCarpet] = useState(false);
  const [hasStringLights, setHasStringLights] = useState(false);
  const [hasColoredLights, setHasColoredLights] = useState(false);
  const [hasCandles, setHasCandles] = useState(false);
  const [hasNeon, setHasNeon] = useState(true);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const event = eventTypes.find(e => e.id === eventId) ?? eventTypes[0];
  const style = decorStyles.find(s => s.id === styleId) ?? decorStyles[0];
  const pack = packages.find(p => p.id === packageId) ?? packages[1];
  const delivery = deliveryModes.find(d => d.id === deliveryId) ?? deliveryModes[0];
  const MAX_COLORS = 6;
  const activePaletteIds = palettes.filter(p => p.colors.every(c => colors.includes(c))).map(p => p.id);

  const chosenAddOns = addOns.filter(a => selectedAddOns.includes(a.id));
  const isFullService = deliveryId === "full";

  const total = useMemo(
    () =>
      computeTotal({
        eventBase: event.base,
        styleMul: style.multiplier,
        packMul: pack.multiplier,
        packFloor: pack.floor,
        deliveryMul: delivery.multiplier,
        guests,
        addonIds: selectedAddOns,
        withAddons: isFullService,
      }),
    [event, style, pack, delivery, guests, selectedAddOns, isFullService],
  );

  const low = Math.round((total * 0.92) / 50) * 50;
  const high = Math.round((total * 1.12) / 50) * 50;

  const summary = useMemo(() => {
    const lines = [
      `أهلًا Land of Balloons 👋`,
      `عايزة أعمل ${event.label} بستايل ${style.label}.`,
      `الألوان المختارة: ${colors.join(" / ")}`,
      `الباقة: ${pack.label} — عدد الضيوف: ${guests}`,
      `طريقة التسليم: ${delivery.label}`,
      isFullService && chosenAddOns.length
        ? `إضافات: ${chosenAddOns.map(a => a.label).join("، ")}`
        : "",
      `السعر التقديري اللي ظهرلي: ${egp(low)} – ${egp(high)}`,
      `ممكن نبعت عرض السعر النهائي؟`,
    ];
    return lines.filter(Boolean).join("\n");
  }, [event, style, colors, pack, guests, delivery, isFullService, chosenAddOns, low, high]);

  const toggleAddOn = (id: string) => {
    setActivePreset(null);
    setSelectedAddOns(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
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
    setActivePreset(p.id);
    toast.success(`تم تحميل تصميم: ${p.title}`);
    previewRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const presetPrice = (p: (typeof readyDesigns)[number]) => {
    const ev = eventTypes.find(e => e.id === p.eventId) ?? eventTypes[0];
    const st = decorStyles.find(s => s.id === p.styleId) ?? decorStyles[0];
    const pk = packages.find(k => k.id === p.packageId) ?? packages[0];
    const raw = computeTotal({
      eventBase: ev.base,
      styleMul: st.multiplier,
      packMul: pk.multiplier,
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
      toast.success("تم نسخ ملخص التصميم");
    } catch {
      toast.error("مش قادر أنسخ، جرّبي تاني");
    }
  };

  const shareDesign = async () => {
    const svg = previewRef.current?.querySelector("svg");
    if (!svg) return;
    setBusy(true);
    try {
      await document.fonts.ready;
      const clone = svg.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      const labelEl = clone.querySelector("text");
      if (labelEl) labelEl.setAttribute("fill-opacity", "0");

      const svgString = new XMLSerializer().serializeToString(clone);
      const url = URL.createObjectURL(new Blob([svgString], { type: "image/svg+xml;charset=utf-8" }));
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("svg"));
        img.src = url;
      });

      const W = 1080;
      const sceneH = Math.round((W * 620) / 900);
      const H = sceneH + 190;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas");

      ctx.fillStyle = "#FBF6F1";
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0, W, sceneH);

      // اسم المناسبة على المشهد بخط الموقع
      ctx.save();
      ctx.direction = "rtl";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = '600 64px "El Messiri", "Tajawal", serif';
      ctx.shadowColor = colors[1] ?? colors[0];
      ctx.shadowBlur = 22;
      ctx.fillText(event.label, W / 2, sceneH * (352 / 620));
      ctx.restore();

      // شريط الهوية
      const bandY = sceneH;
      ctx.fillStyle = "#2C1630";
      ctx.fillRect(0, bandY, W, H - bandY);
      ctx.fillStyle = "#C9A46A";
      ctx.fillRect(0, bandY, W, 4);

      ctx.direction = "rtl";
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffffff";
      ctx.font = '600 42px "El Messiri", "Tajawal", serif';
      ctx.fillText("Land of Balloons", W - 130, bandY + 66);
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.font = '400 28px "Tajawal", sans-serif';
      ctx.fillText(`${style.label} • ${pack.label} • ${delivery.label}`, W - 130, bandY + 112);
      ctx.fillStyle = "#C9A46A";
      ctx.font = '600 26px "Tajawal", sans-serif';
      ctx.direction = "ltr";
      ctx.textAlign = "right";
      ctx.fillText(`${low.toLocaleString("en-US")} - ${high.toLocaleString("en-US")} EGP`, W - 130, bandY + 156);

      try {
        const logo = new Image();
        logo.crossOrigin = "anonymous";
        await new Promise<void>((resolve, reject) => {
          logo.onload = () => resolve();
          logo.onerror = () => reject(new Error("logo"));
          logo.src = asset("/images/logo-icon.png");
        });
        ctx.save();
        ctx.beginPath();
        ctx.arc(78, bandY + 95, 52, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(logo, 26, bandY + 43, 104, 104);
        ctx.restore();
      } catch {
        /* اللوجو مش حرج */
      }

      const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, "image/png", 0.95));
      URL.revokeObjectURL(url);
      if (!blob) throw new Error("blob");

      const file = new File([blob], "land-of-balloons-design.png", { type: "image/png" });
      const nav = navigator as Navigator & {
        canShare?: (data?: ShareData) => boolean;
        share?: (data: ShareData) => Promise<void>;
      };
      if (nav.canShare?.({ files: [file] }) && nav.share) {
        await nav.share({
          files: [file],
          text: `تصميمي من Land of Balloons: ${event.label} بستايل ${style.label}`,
        });
        toast.success("تم فتح المشاركة");
      } else {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "land-of-balloons-design.png";
        link.click();
        URL.revokeObjectURL(link.href);
        toast.success("تم تحميل صورة التصميم — جاهزة للستوري");
      }
    } catch {
      toast.error("مش قادر أعمل الصورة، جرّبي تاني");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
      {/* المعاينة */}
      <div className="order-1 lg:sticky lg:top-24 lg:self-start">
        <div className="card-soft overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Sparkles className="size-4" />
              معاينة حية
            </div>
            <div className="flex items-center gap-1.5">
              {colors.map(c => (
                <span
                  key={c}
                  className="size-5 rounded-full ring-1 ring-black/5"
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
          </div>

          <div ref={previewRef} className="relative aspect-[900/620] w-full bg-secondary/40">
            <DecorationPreview
              styleId={styleId}
              colors={colors}
              label={event.label}
              backdrop={backdrop}
              layout={layout}
              hasLights={hasLights}
              hasFlowers={hasFlowers}
              hasCake={hasCake}
              hasFoil={hasFoil}
              hasDrapes={hasDrapes}
              hasChairs={hasChairs}
              hasCarpet={hasCarpet}
              hasStringLights={hasStringLights}
              hasColoredLights={hasColoredLights}
              hasCandles={hasCandles}
              hasNeon={hasNeon}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-2 bg-gradient-to-t from-black/45 to-transparent px-4 pb-3 pt-10 text-[0.7rem] text-white/95">
              <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">{event.emoji} {event.label}</span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">{style.label}</span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">{pack.label}</span>
            </div>
          </div>

          <p className="border-t border-border/60 bg-white/70 px-4 py-2 text-center text-[0.66rem] leading-relaxed text-muted-foreground">
            المعاينة تقريبية بتتغير مع كل لون — وبعد ما تبعتيلنا التصميم، بنجهزلك موك أب واقعي على واتساب قبل التنفيذ.
          </p>

          <div className="grid grid-cols-3 gap-2 border-t border-border/70 p-3 text-center">
            {[
              { label: "إضاءة", value: hasLights, set: setHasLights },
              { label: "ورود", value: hasFlowers, set: setHasFlowers },
              { label: "تورتة", value: hasCake, set: setHasCake },
            ].map(t => (
              <button
                key={t.label}
                type="button"
                onClick={() => t.set(!t.value)}
                aria-pressed={t.value}
                className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                  t.value
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-border bg-white text-muted-foreground"
                }`}
              >
                {t.value ? "✓ " : ""}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* السعر */}
        <div className="card-soft mt-4 p-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">السعر التقديري</p>
              <p className="mt-1 font-display text-[1.2rem] font-bold leading-tight text-primary sm:text-2xl lg:text-[1.7rem]">
                {egp(low)} – {egp(high)}
              </p>
            </div>
            <span className="rounded-full bg-accent px-3 py-1 text-[0.65rem] font-bold text-accent-foreground">
              تقديري
            </span>
          </div>
          <p className="mt-2 text-[0.72rem] leading-relaxed text-muted-foreground">
            {isFullService
              ? "السعر بيتأثر بنوع المناسبة والستايل والباقة وعدد الضيوف والإضافات. العرض النهائي بنبعته بعد مراجعة المكان والتاريخ."
              : `في وضع «${delivery.label}» السعر بيغطي التصميم والتجهيز فقط، من غير تنفيذ في المكان أو إضافات.`}
          </p>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <a
              href={waLink(summary)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110"
            >
              <MessageCircle className="size-4" />
              ابعت التصميم على واتساب
            </a>
            <button
              type="button"
              onClick={shareDesign}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gold/90 px-4 py-3 text-sm font-bold text-plum transition hover:brightness-105 disabled:opacity-60"
            >
              {busy ? <Download className="size-4 animate-pulse" /> : <Share2 className="size-4" />}
              شاركي تصميمك
            </button>
            <button
              type="button"
              onClick={copySummary}
              aria-label="انسخ الملخص"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white px-4 py-3 text-sm font-bold text-primary transition hover:bg-primary/5"
            >
              <Copy className="size-4" />
              <span className="sm:hidden">انسخ</span>
            </button>
          </div>
        </div>
      </div>

      {/* أدوات التخصيص */}
      <div className="order-2 space-y-4">
        <section className="card-soft p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <h3 className="text-sm font-bold sm:text-base">مش عارفة تبدأي منين؟ جرّبي تصميم جاهز</h3>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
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
                <span className="block text-[0.78rem] font-bold text-plum">{p.title}</span>
                <span className="mt-1 flex items-center justify-between gap-2">
                  <span className="text-[0.68rem] font-semibold text-primary">
                    من {egp(presetPrice(p))}
                  </span>
                  <span className="text-[0.65rem] font-bold text-muted-foreground">عايزة زي ده ←</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <Block step="1" title="نوع المناسبة">
          <div className="flex flex-wrap gap-2">
            {eventTypes.map(e => (
              <button
                key={e.id}
                type="button"
                onClick={() => {
                  setEventId(e.id);
                  setActivePreset(null);
                }}
                className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  eventId === e.id
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-white text-foreground/80 hover:border-primary/40"
                }`}
              >
                <span className="me-1">{e.emoji}</span>
                {e.label}
              </button>
            ))}
          </div>
        </Block>

        <Block step="2" title="ستايل الديكور">
          <div className="grid grid-cols-2 gap-2">
            {decorStyles.map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setStyleId(s.id);
                  setActivePreset(null);
                }}
                className={`rounded-2xl border p-3 text-start transition ${
                  styleId === s.id
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border bg-white hover:border-primary/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">{s.label}</span>
                  {styleId === s.id && <Check className="size-4 text-primary" />}
                </div>
                <p className="mt-1 text-[0.68rem] leading-relaxed text-muted-foreground">{s.desc}</p>
              </button>
            ))}
          </div>
        </Block>

        <Block step="3" title="الألوان اللي بتحبيها" icon={<PaletteIcon className="size-4" />}>
          <p className="mb-3 text-[0.72rem] leading-relaxed text-muted-foreground">
            ابدئي ببلتة جاهزة، أو امزجي ألوان من أكتر من بلتة، أو حدّدي أي لون بنفسك — الألوان مفتوحة على بعضها.
          </p>

          <div className="grid grid-cols-2 gap-2">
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
                          style={{ backgroundColor: c, marginInlineStart: i === 0 ? 0 : -8 }}
                        />
                      ))}
                    </span>
                    <span className="text-[0.72rem] font-semibold leading-tight">{p.label}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setColors(prev => Array.from(new Set([...prev, ...p.colors])).slice(0, MAX_COLORS));
                      setActivePreset(null);
                    }}
                    className="mt-1.5 text-[0.62rem] font-bold text-primary/80 hover:text-primary"
                  >
                    + ضيفي ألوانها للمزيج
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-3 rounded-2xl border border-primary/15 bg-white/70 p-3">
            <p className="text-[0.7rem] font-bold text-plum">
              ألوانك الحالية <span className="text-muted-foreground">({colors.length} من {MAX_COLORS})</span>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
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
                    className="size-9 cursor-pointer rounded-full border-2 border-white p-0 shadow-sm ring-1 ring-black/10"
                    style={{ backgroundColor: c }}
                  />
                  <button
                    type="button"
                    onClick={() => setColors(colors.filter((_, idx) => idx !== i))}
                    aria-label="امسحي اللون"
                    className="absolute -end-1 -top-1 grid size-4 place-items-center rounded-full bg-plum text-[0.55rem] font-bold text-white"
                  >
                    ✕
                  </button>
                </span>
              ))}
              {colors.length < MAX_COLORS && (
                <label className="grid size-9 cursor-pointer place-items-center rounded-full border border-dashed border-primary/40 text-primary">
                  <span className="text-sm font-bold leading-none">+</span>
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
            <p className="mt-2 text-[0.62rem] text-muted-foreground">
              دوسي على أي لون لتغييره، أو ✕ لمسحه.
            </p>
          </div>

          <details className="mt-3 rounded-2xl border border-border bg-white/60 p-3">
            <summary className="cursor-pointer text-[0.72rem] font-bold text-primary">
              ألوان من كل البلتات — دوسي لتضيفي
            </summary>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Array.from(new Set(palettes.flatMap(p => p.colors))).map(c => {
                const picked = colors.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      setColors(prev =>
                        picked ? prev.filter(x => x !== c) : [...prev, c].slice(0, MAX_COLORS),
                      )
                    }
                    aria-label={c}
                    className={`size-7 rounded-full border-2 transition ${
                      picked ? "border-plum scale-110" : "border-white hover:scale-105"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                );
              })}
            </div>
          </details>
        </Block>

        <Block step="4" title="التنسيق والإضاءة" icon={<Sparkles className="size-4" />}>
          <p className="mb-3 text-[0.72rem] leading-relaxed text-muted-foreground">
            نفس الألوان بتتغير شكلها حسب شكل الخلفية وتوزيع البالونات والإضاءة — جرّبي أكتر من شكل.
          </p>

          <p className="mb-1.5 text-[0.68rem] font-bold text-plum">شكل الخلفية</p>
          <div className="flex flex-wrap gap-1.5">
            {([
              ["arch", "قوس"],
              ["panel", "مستطيل"],
              ["round", "دائري"],
              ["organic", "بوهيمي"],
              ["none", "بدون خلفية"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setBackdrop(id)}
                className={`rounded-full border px-3 py-1.5 text-[0.7rem] font-semibold transition ${
                  backdrop === id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-foreground/70 hover:border-primary/40"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <p className="mb-1.5 mt-3 text-[0.68rem] font-bold text-plum">توزيع البالونات</p>
          <div className="flex flex-wrap gap-1.5">
            {([
              ["full", "قوس كامل"],
              ["half", "نص قوس"],
              ["wall", "حيطة بالونات"],
              ["columns", "عمودين"],
              ["floor", "على الأرض"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setLayout(id)}
                className={`rounded-full border px-3 py-1.5 text-[0.7rem] font-semibold transition ${
                  layout === id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-foreground/70 hover:border-primary/40"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <p className="mb-1.5 mt-3 text-[0.68rem] font-bold text-plum">الإضاءة</p>
          <div className="flex flex-wrap gap-1.5">
            {([
              ["warm", "إضاءة دافية", hasLights, setHasLights],
              ["string", "سلسلة ليدات", hasStringLights, setHasStringLights],
              ["colored", "إضاءة ملوّنة", hasColoredLights, setHasColoredLights],
              ["candles", "شموع", hasCandles, setHasCandles],
              ["neon", "نيون الاسم", hasNeon, setHasNeon],
            ] as const).map(([id, label, value, set]) => (
              <button
                key={id}
                type="button"
                onClick={() => set(!value)}
                className={`rounded-full border px-3 py-1.5 text-[0.7rem] font-semibold transition ${
                  value
                    ? "border-gold bg-gold/20 text-plum"
                    : "border-border bg-white text-foreground/50 hover:border-primary/40"
                }`}
              >
                {value ? "✓ " : ""}
                {label}
              </button>
            ))}
          </div>

          <p className="mb-1.5 mt-3 text-[0.68rem] font-bold text-plum">تفاصيل إضافية</p>
          <div className="flex flex-wrap gap-1.5">
            {([
              ["foil", "بالونات معدنية", hasFoil, setHasFoil],
              ["drapes", "ستائر جانبية", hasDrapes, setHasDrapes],
              ["chairs", "كراسي", hasChairs, setHasChairs],
              ["carpet", "سجادة", hasCarpet, setHasCarpet],
            ] as const).map(([id, label, value, set]) => (
              <button
                key={id}
                type="button"
                onClick={() => set(!value)}
                className={`rounded-full border px-3 py-1.5 text-[0.7rem] font-semibold transition ${
                  value
                    ? "border-primary/60 bg-primary/10 text-primary"
                    : "border-border bg-white text-foreground/50 hover:border-primary/40"
                }`}
              >
                {value ? "✓ " : ""}
                {label}
              </button>
            ))}
          </div>

          <p className="mt-3 text-[0.62rem] leading-relaxed text-muted-foreground">
            الخيارات دي بتغيّر شكل المعاينة بس — السعر بيتحدد من نوع المناسبة والستايل والباقة والتسليم.
          </p>
        </Block>

        <Block step="5" title="طريقة التسليم">
          <div className="space-y-2">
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
                  {d.id === "full" ? "الأكثر طلبًا" : d.id === "supervision" ? "بدون تنفيذ" : "أرخص"}
                </span>
              </button>
            ))}
          </div>
        </Block>

        <Block step="6" title="التفاصيل والميزانية">
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="size-3.5" /> عدد الضيوف
                </span>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground">{guests}</span>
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
              <div className="mt-1 flex justify-between text-[0.6rem] text-muted-foreground">
                <span>10</span>
                <span>200</span>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">الباقة</p>
              <div className="grid grid-cols-3 gap-2">
                {packages.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPackageId(p.id as PackageId);
                      setActivePreset(null);
                    }}
                    className={`rounded-xl border px-2 py-2.5 text-center transition ${
                      packageId === p.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-white text-foreground/80 hover:border-primary/40"
                    }`}
                  >
                    <span className="block text-xs font-bold">{p.label.replace("باقة ", "")}</span>
                    <span className={`mt-0.5 block text-[0.6rem] ${packageId === p.id ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                      {p.price}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className={isFullService ? "" : "opacity-50"}>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">
                إضافات (اختياري) {isFullService ? "" : "— متاحة مع التنفيذ الكامل"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {addOns.map(a => {
                  const active = selectedAddOns.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      disabled={!isFullService}
                      onClick={() => toggleAddOn(a.id)}
                      className={`rounded-full border px-2.5 py-1.5 text-[0.68rem] font-semibold transition ${
                        active
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-white text-foreground/70 hover:border-primary/40"
                      } ${isFullService ? "" : "cursor-not-allowed"}`}
                    >
                      <span className="me-1">{a.emoji}</span>
                      {a.label}
                      <span className="ms-1 text-[0.6rem] opacity-70">
                        {a.perGuest ? `+${a.price}/فرد` : `+${a.price}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Block>
      </div>
    </div>
  );
}

function Block({
  step,
  title,
  icon,
  children,
}: {
  step: string;
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="card-soft p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
          {step}
        </span>
        <h3 className="flex items-center gap-1.5 text-sm font-bold sm:text-base">
          {icon}
          {title}
        </h3>
      </div>
      {children}
    </section>
  );
}
