import { useEffect, useState } from "react";
import { toast } from "sonner";

const REPO = "hendebrahimhanafy-cmd/Land-of-balloons";
const FILE = "client/src/data/site-config.json";
const API = `https://api.github.com/repos/${REPO}/contents/${FILE}`;
const TOKEN_KEY = "lob_gh_token";

type Pkg = { label: string; price: string; floor: number };
type AddOn = { id: string; label: string; price: number; perGuest?: boolean; emoji: string };
type Offer = { id: string; title: string; desc: string; badge?: string; active: boolean };
type Config = {
  packages: Record<string, Pkg>;
  eventBases: Record<string, number>;
  addOns: AddOn[];
  offers: Offer[];
};

const EVENT_LABELS: Record<string, string> = {
  birthday: "عيد ميلاد",
  wedding: "فرح",
  engagement: "خطوبة / كتب كتاب",
  babyshower: "سبوع / بيبي شاور",
  graduation: "تخرج",
  corporate: "إيفنت شركة",
  other: "مناسبة تانية",
};

const b64encode = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const b64decode = (s: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0)));

export default function Admin() {
  const [cfg, setCfg] = useState<Config | null>(null);
  const [sha, setSha] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const fromHash = window.location.hash.match(/[?&]t=([^&]+)/)?.[1];
    if (fromHash) {
      localStorage.setItem(TOKEN_KEY, decodeURIComponent(fromHash));
      window.history.replaceState(null, "", window.location.pathname + "#/admin");
    }
    setToken(localStorage.getItem(TOKEN_KEY) ?? "");
    fetch(API)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(d => {
        setCfg(JSON.parse(b64decode(d.content)));
        setSha(d.sha);
      })
      .catch(() => setErr("مش قادرة أحمّل الإعدادات. تأكدي من الإنترنت وحاولي تاني."));
  }, []);

  const setPkg = (id: string, patch: Partial<Pkg>) =>
    setCfg(c => (c ? { ...c, packages: { ...c.packages, [id]: { ...c.packages[id], ...patch } } } : c));

  const setEvent = (id: string, v: number) =>
    setCfg(c => (c ? { ...c, eventBases: { ...c.eventBases, [id]: v } } : c));

  const setAddOn = (i: number, patch: Partial<AddOn>) =>
    setCfg(c => {
      if (!c) return c;
      const list = [...c.addOns];
      list[i] = { ...list[i], ...patch };
      return { ...c, addOns: list };
    });

  const setOffer = (i: number, patch: Partial<Offer>) =>
    setCfg(c => {
      if (!c) return c;
      const list = [...c.offers];
      list[i] = { ...list[i], ...patch };
      return { ...c, offers: list };
    });

  const save = async () => {
    if (!cfg) return;
    if (!token.trim()) {
      toast.error("لازم تحطي الـ Token الأول (خطوة لمرة واحدة)");
      return;
    }
    setSaving(true);
    try {
      localStorage.setItem(TOKEN_KEY, token.trim());
      const res = await fetch(API, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token.trim()}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: "تحديث الأسعار والعروض من صفحة الإدارة",
          content: b64encode(JSON.stringify(cfg, null, 2) + "\n"),
          sha,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "فشل الحفظ");
      setSha(data.content.sha);
      toast.success("اتحفظ ✅ الموقع هيتحدّث خلال دقيقة");
    } catch (e) {
      toast.error(`مشكلة في الحفظ: ${(e as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  if (err) return <p className="p-10 text-center text-sm text-red-600">{err}</p>;
  if (!cfg) return <p className="p-10 text-center text-sm text-muted-foreground">بتحمّل البيانات…</p>;

  return (
    <div dir="rtl" className="min-h-screen bg-cream py-8">
      <div className="container max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-plum">صفحة الإدارة</h1>
            <p className="text-xs text-muted-foreground">عدّلي الأسعار والعروض، وبعد الحفظ الموقع يتحدّث تلقائيًا.</p>
          </div>
          <a href="./" className="rounded-full border border-primary/25 bg-white px-4 py-2 text-xs font-bold text-primary">
            رجوع للموقع
          </a>
        </div>

        <section className="card-soft mb-5 p-5">
          <h2 className="mb-2 text-sm font-bold text-plum">الأسعار الأساسية لكل مناسبة (ج.م)</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.keys(cfg.eventBases).map(id => (
              <label key={id} className="text-xs font-semibold text-plum">
                {EVENT_LABELS[id] ?? id}
                <input
                  type="number"
                  className="input mt-1 w-full"
                  value={cfg.eventBases[id]}
                  onChange={e => setEvent(id, Number(e.target.value))}
                />
              </label>
            ))}
          </div>
        </section>

        <section className="card-soft mb-5 p-5">
          <h2 className="mb-2 text-sm font-bold text-plum">الباقات</h2>
          <div className="space-y-3">
            {Object.keys(cfg.packages).map(id => (
              <div key={id} className="grid gap-3 rounded-2xl border border-border/70 bg-white p-3 sm:grid-cols-3">
                <label className="text-xs font-semibold text-plum">
                  اسم الباقة
                  <input
                    className="input mt-1 w-full"
                    value={cfg.packages[id].label}
                    onChange={e => setPkg(id, { label: e.target.value })}
                  />
                </label>
                <label className="text-xs font-semibold text-plum">
                  السعر المعروض
                  <input
                    className="input mt-1 w-full"
                    value={cfg.packages[id].price}
                    onChange={e => setPkg(id, { price: e.target.value })}
                  />
                </label>
                <label className="text-xs font-semibold text-plum">
                  أقل سعر في الحساب
                  <input
                    type="number"
                    className="input mt-1 w-full"
                    value={cfg.packages[id].floor}
                    onChange={e => setPkg(id, { floor: Number(e.target.value) })}
                  />
                </label>
              </div>
            ))}
          </div>
        </section>

        <section className="card-soft mb-5 p-5">
          <h2 className="mb-2 text-sm font-bold text-plum">الخدمات الإضافية</h2>
          <div className="space-y-2">
            {cfg.addOns.map((a, i) => (
              <div key={a.id} className="grid grid-cols-[1fr_5.5rem_auto] items-end gap-2">
                <label className="text-[0.7rem] font-semibold text-plum">
                  {i === 0 ? "الاسم" : ""}
                  <input className="input mt-1 w-full" value={a.label} onChange={e => setAddOn(i, { label: e.target.value })} />
                </label>
                <label className="text-[0.7rem] font-semibold text-plum">
                  {i === 0 ? "السعر" : ""}
                  <input
                    type="number"
                    className="input mt-1 w-full"
                    value={a.price}
                    onChange={e => setAddOn(i, { price: Number(e.target.value) })}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setCfg(c => (c ? { ...c, addOns: c.addOns.filter((_, k) => k !== i) } : c))}
                  className="mb-1 rounded-full border border-red-200 px-3 py-2 text-[0.7rem] font-bold text-red-600"
                >
                  حذف
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              setCfg(c =>
                c
                  ? {
                      ...c,
                      addOns: [
                        ...c.addOns,
                        { id: `custom${Date.now()}`, label: "خدمة جديدة", price: 500, emoji: "✨" },
                      ],
                    }
                  : c,
              )
            }
            className="mt-3 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
          >
            + إضافة خدمة
          </button>
        </section>

        <section className="card-soft mb-5 p-5">
          <h2 className="mb-2 text-sm font-bold text-plum">العروض والخصومات</h2>
          <div className="space-y-3">
            {cfg.offers.map((o, i) => (
              <div key={o.id} className="space-y-2 rounded-2xl border border-border/70 bg-white p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="text-[0.7rem] font-semibold text-plum">
                    العنوان
                    <input className="input mt-1 w-full" value={o.title} onChange={e => setOffer(i, { title: e.target.value })} />
                  </label>
                  <label className="text-[0.7rem] font-semibold text-plum">
                    الشارة (اختياري)
                    <input
                      className="input mt-1 w-full"
                      value={o.badge ?? ""}
                      onChange={e => setOffer(i, { badge: e.target.value })}
                    />
                  </label>
                </div>
                <label className="block text-[0.7rem] font-semibold text-plum">
                  التفاصيل
                  <input className="input mt-1 w-full" value={o.desc} onChange={e => setOffer(i, { desc: e.target.value })} />
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-[0.72rem] font-semibold text-plum">
                    <input type="checkbox" checked={o.active} onChange={e => setOffer(i, { active: e.target.checked })} />
                    مفعّل ويظهر في الموقع
                  </label>
                  <button
                    type="button"
                    onClick={() => setCfg(c => (c ? { ...c, offers: c.offers.filter((_, k) => k !== i) } : c))}
                    className="ms-auto rounded-full border border-red-200 px-3 py-1.5 text-[0.7rem] font-bold text-red-600"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              setCfg(c =>
                c
                  ? {
                      ...c,
                      offers: [
                        ...c.offers,
                        { id: `offer${Date.now()}`, title: "عرض جديد", desc: "اكتبي تفاصيل العرض", badge: "", active: false },
                      ],
                    }
                  : c,
              )
            }
            className="mt-3 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
          >
            + إضافة عرض
          </button>
        </section>

        <section className="card-soft mb-6 p-5">
          <h2 className="mb-1 text-sm font-bold text-plum">مفتاح الحفظ (مرة واحدة بس)</h2>
          <p className="mb-2 text-[0.72rem] leading-relaxed text-muted-foreground">
            عشان الصفحة تقدر تحفظ على GitHub. المفتاح بيتخزن على جهازك بس، ومش بيتبعت لأي حد تاني.
          </p>
          <ol className="mb-3 list-decimal space-y-1 ps-5 text-[0.72rem] leading-relaxed text-plum">
            <li>
              افتحي{" "}
              <a
                href="https://github.com/settings/tokens/new?scopes=repo&description=Land%20of%20Balloons%20Admin"
                target="_blank"
                rel="noreferrer"
                className="font-bold text-primary underline"
              >
                اللينك ده
              </a>{" "}
              (الصلاحيات متحددة جاهزة).
            </li>
            <li>انزلي لآخر الصفحة ودوسي الزرار الأخضر <b>Generate token</b>.</li>
            <li>انسخي المفتاح اللي هيظهر (بيبدأ بـ ghp_) والصقيه تحت.</li>
          </ol>
          <input
            className="input w-full"
            placeholder="github_pat_..."
            value={token}
            onChange={e => setToken(e.target.value)}
          />
        </section>

        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-60"
        >
          {saving ? "بيتحفظ…" : "حفظ ونشر التعديلات"}
        </button>
        <p className="mt-3 text-center text-[0.7rem] text-muted-foreground">
          بعد الحفظ، GitHub بيبني الموقع تلقائيًا والتعديل بيظهر خلال دقيقة تقريبًا.
        </p>
      </div>
    </div>
  );
}
