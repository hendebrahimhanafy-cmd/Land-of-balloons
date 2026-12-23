import { useMemo, useState } from "react";
import { Check, Copy, MessageCircle, Palette as PaletteIcon, Sparkles, Users } from "lucide-react";
import { toast } from "sonner";
import DecorationPreview from "./DecorationPreview";
import {
  addOns,
  decorStyles,
  egp,
  eventTypes,
  packages,
  palettes,
  waLink,
} from "@/data/site";

type PackageId = "basic" | "premium" | "luxe";

export default function Customizer() {
  const [eventId, setEventId] = useState("birthday");
  const [styleId, setStyleId] = useState("classic");
  const [paletteId, setPaletteId] = useState("mauve");
  const [custom, setCustom] = useState<[string, string, string]>(["#6B3F6F", "#C9A46A", "#EFE4F1"]);
  const [useCustom, setUseCustom] = useState(false);
  const [guests, setGuests] = useState(40);
  const [packageId, setPackageId] = useState<PackageId>("premium");
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>(["cake", "photo"]);
  const [hasLights, setHasLights] = useState(true);
  const [hasFlowers, setHasFlowers] = useState(true);
  const [hasCake, setHasCake] = useState(true);

  const event = eventTypes.find(e => e.id === eventId) ?? eventTypes[0];
  const style = decorStyles.find(s => s.id === styleId) ?? decorStyles[0];
  const pack = packages.find(p => p.id === packageId) ?? packages[1];
  const activePalette = palettes.find(p => p.id === paletteId) ?? palettes[0];
  const colors: [string, string, string] = useCustom ? custom : activePalette.colors;

  const chosenAddOns = addOns.filter(a => selectedAddOns.includes(a.id));

  const total = useMemo(() => {
    const base = event.base * style.multiplier * pack.multiplier;
    const guestsExtra = Math.max(0, guests - 30) * 140;
    const addonsTotal = chosenAddOns.reduce(
      (sum, a) => sum + (a.perGuest ? a.price * guests : a.price),
      0,
    );
    return base + guestsExtra + addonsTotal;
  }, [event, style, pack, guests, chosenAddOns]);

  const low = Math.round((total * 0.92) / 100) * 100;
  const high = Math.round((total * 1.15) / 100) * 100;

  const summary = useMemo(() => {
    const lines = [
      `أهلًا Land of Balloons 👋`,
      `عايزة أعمل ${event.label} بستايل ${style.label}.`,
      `الألوان المختارة: ${colors.join(" / ")}`,
      `الباقة: ${pack.label} — عدد الضيوف: ${guests}`,
      chosenAddOns.length ? `إضافات: ${chosenAddOns.map(a => a.label).join("، ")}` : "من غير إضافات",
      `السعر التقديري اللي ظهرلي: ${egp(low)} – ${egp(high)}`,
      `ممكن نبعت عرض السعر النهائي؟`,
    ];
    return lines.join("\n");
  }, [event, style, colors, pack, guests, chosenAddOns, low, high]);

  const toggleAddOn = (id: string) =>
    setSelectedAddOns(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      toast.success("تم نسخ ملخص التصميم");
    } catch {
      toast.error("مش قادر أنسخ، جرّبي تاني");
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

          <div className="relative aspect-[900/620] w-full bg-secondary/40">
            <DecorationPreview
              styleId={styleId}
              colors={colors}
              label={event.label}
              hasLights={hasLights}
              hasFlowers={hasFlowers}
              hasCake={hasCake}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-2 bg-gradient-to-t from-black/45 to-transparent px-4 pb-3 pt-10 text-[0.7rem] text-white/95">
              <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">{event.emoji} {event.label}</span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">{style.label}</span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">{pack.label}</span>
            </div>
          </div>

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
            السعر بيتأثر بنوع المناسبة والستايل والباقة وعدد الضيوف والإضافات. العرض النهائي بنبعته بعد مراجعة المكان والتاريخ.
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
              onClick={copySummary}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white px-4 py-3 text-sm font-bold text-primary transition hover:bg-primary/5"
            >
              <Copy className="size-4" />
              انسخ الملخص
            </button>
          </div>
        </div>
      </div>

      {/* أدوات التخصيص */}
      <div className="order-2 space-y-4">
        <Block step="1" title="نوع المناسبة">
          <div className="flex flex-wrap gap-2">
            {eventTypes.map(e => (
              <button
                key={e.id}
                type="button"
                onClick={() => setEventId(e.id)}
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
                onClick={() => setStyleId(s.id)}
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
          <div className="grid grid-cols-2 gap-2">
            {palettes.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPaletteId(p.id);
                  setUseCustom(false);
                }}
                className={`flex items-center gap-2 rounded-2xl border p-2.5 text-start transition ${
                  !useCustom && paletteId === p.id
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border bg-white hover:border-primary/40"
                }`}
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
            ))}
          </div>

          <div className="mt-3 rounded-2xl border border-dashed border-primary/25 bg-white/60 p-3">
            <button
              type="button"
              onClick={() => setUseCustom(v => !v)}
              className="flex w-full items-center justify-between text-xs font-bold text-primary"
            >
              <span>عايزة ألوان مخصوصة (كود لون)</span>
              <span>{useCustom ? "−" : "+"}</span>
            </button>
            {useCustom && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {(["الأساسي", "الثانوي", "المكمّل"] as const).map((label, i) => (
                  <label key={label} className="flex flex-col items-center gap-1.5 text-[0.65rem] font-semibold text-muted-foreground">
                    {label}
                    <input
                      type="color"
                      value={custom[i]}
                      onChange={e => {
                        const next = [...custom] as [string, string, string];
                        next[i] = e.target.value;
                        setCustom(next);
                      }}
                      className="h-10 w-full cursor-pointer rounded-lg border border-border bg-white p-0.5"
                      aria-label={label}
                    />
                    <span className="font-mono text-[0.6rem] uppercase">{custom[i]}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </Block>

        <Block step="4" title="التفاصيل والميزانية">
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
                max={300}
                step={5}
                value={guests}
                onChange={e => setGuests(Number(e.target.value))}
                className="w-full accent-[#6B3F6F]"
                aria-label="عدد الضيوف"
              />
              <div className="mt-1 flex justify-between text-[0.6rem] text-muted-foreground">
                <span>10</span>
                <span>300</span>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">الباقة</p>
              <div className="grid grid-cols-3 gap-2">
                {packages.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPackageId(p.id as PackageId)}
                    className={`rounded-xl border px-2 py-2.5 text-center transition ${
                      packageId === p.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-white text-foreground/80 hover:border-primary/40"
                    }`}
                  >
                    <span className="block text-xs font-bold">{p.label.replace("باقة ", "")}</span>
                    <span className={`mt-0.5 block text-[0.6rem] ${packageId === p.id ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                      ×{p.multiplier}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">إضافات (اختياري)</p>
              <div className="flex flex-wrap gap-1.5">
                {addOns.map(a => {
                  const active = selectedAddOns.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleAddOn(a.id)}
                      className={`rounded-full border px-2.5 py-1.5 text-[0.68rem] font-semibold transition ${
                        active
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-white text-foreground/70 hover:border-primary/40"
                      }`}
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
