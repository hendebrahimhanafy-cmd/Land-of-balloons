import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Baby,
  Building2,
  CalendarCheck,
  Camera,
  Clock,
  GraduationCap,
  Heart,
  MapPin,
  MessageCircle,
  Instagram,
  PartyPopper,
  Palette,
  Phone,
  Quote,
  Send,
  Sparkles,
  Star,
  Target,
  Truck,
  Eye,
  Gem,
} from "lucide-react";
import { toast } from "sonner";
import Customizer from "@/components/site/Customizer";
import { Footer, Header } from "@/components/site/Chrome";
import {
  activeOffers,
  deliveryModes,
  eventTypes,
  faqs,
  galleryFilters,
  galleryItems,
  heroImage,
  heroStrip,
  heroTitle,
  packages,
  site,
  stats,
  testimonials,
  waLink,
} from "@/data/site";

const serviceCards = [
  { icon: PartyPopper, title: "أعياد ميلاد", text: "بالون أرش وخلفيات وترابيزة تورتة، بألوان البطل أو البطلة المفضلة." },
  { icon: Heart, title: "أفراح", text: "كوشة ومسرح ومدخل عروسة وتنسيق طاولات، من التصميم لحد آخر شمعة." },
  { icon: Gem, title: "خطوبة وكتب كتاب", text: "كوشة رومانسية بإطارات وورود وإضاءة دافية، بألوان تناسب ذوقكم." },
  { icon: Baby, title: "بيبي شاور", text: "بالونات باستيل وديسك حلويات وتفاصيل ناعمة للتصوير." },
  { icon: GraduationCap, title: "تخرج", text: "ديكور احتفالي بأرقام وأسماء وإكسسوارات التخرج." },
  { icon: Building2, title: "إيفنتات شركات", text: "استيج وبراندنج وإضاءة احترافية لمناسبات الشركات والمؤتمرات." },
];

const steps = [
  { icon: Palette, title: "اختاري الستايل والألوان", text: "من أداة التخصيص تختاري نوع المناسبة والستايل وتحددي ألوانك، وتشوفي معاينة حية." },
  { icon: MessageCircle, title: "ابعتيلنا التصميم", text: "بضغطة واحدة التصميم كله يوصلنا على واتساب مع السعر التقديري." },
  { icon: CalendarCheck, title: "نثبّت التفاصيل", text: "بنراجع المكان والتاريخ وبنبعت عرض سعر نهائي ومقترح تنفيذ." },
  { icon: Truck, title: "بننفذ ونصور", text: "فريق التركيب بيجهز قبل الموعد، وبنصور لك الحفلة جاهزة." },
];

export default function Home() {
  return (
    <div id="top" className="min-h-screen bg-cream">
      <PromoBar />
      <Header />
      <main>
        <Hero />
        <TrustBar />
        <Services />
        <DesignSection />
        <Mission />
        <Gallery />
        <Packages />
        <Offers />
        <Steps />
        <Testimonials />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}

function PromoBar() {
  const [open, setOpen] = useState(true);
  const promo = activeOffers()[0];
  if (!open || !promo) return null;
  return (
    <div className="relative bg-plum text-cream">
      <div className="container flex items-center justify-center gap-3 py-2 text-center text-[0.72rem] font-semibold sm:text-[0.78rem]">
        <Sparkles className="hidden size-3.5 shrink-0 text-gold sm:block" />
        <p>
          {promo.badge ? `${promo.badge}: ` : ""}
          <span className="text-gold">{promo.title}</span>
        </p>
        <a href="#design" className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[0.68rem] hover:bg-white/25">
          ابدأي
        </a>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="إغلاق العرض"
          className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-cream/70 hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container relative grid items-center gap-10 pb-14 pt-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:pb-20 lg:pt-12">
        <div className="reveal">
          <span className="eyebrow">
            <Sparkles className="size-3.5" />
            تنظيم حفلات وديكور — الإسكندرية
          </span>

          <h1 className="mt-5 font-display text-[2.1rem] leading-[1.25] text-plum sm:text-5xl lg:text-[3.4rem]">
            حوّلي مناسبتك لديكور
            <span className="relative mx-2 inline-block text-primary">
              بألوانك
              <svg viewBox="0 0 120 12" className="absolute -bottom-1 right-0 h-2.5 w-full" aria-hidden="true">
                <path d="M2 8 C 30 2, 60 10, 118 4" stroke="#C9A46A" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
            </span>
            اللي بتحبيها
          </h1>

          <p className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-foreground/70 sm:text-base">
            أعياد ميلاد، أفراح، خطوبة، بيبي شاور وأي إيفنت. اختاري ستايل الديكور وحددي الألوان بنفسك،
            وشوفي معاينة حية وسعر تقديري فورًا — وبعدها إحنا بننفذ بالظبط اللي شوفتيه.
          </p>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <a
              href="#design"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition hover:brightness-110"
            >
              <Palette className="size-4" />
              ابدأي تصميم ديكورك
            </a>
            <a
              href="#gallery"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white/80 px-6 py-3.5 text-sm font-bold text-primary transition hover:bg-white"
            >
              شوفي أعمالنا
              <ArrowLeft className="size-4" />
            </a>
          </div>

          <p className="mt-3 text-[0.78rem] font-semibold text-primary">
            عيد ميلاد، سبوع، خطوبة في البيت — من 1,500 ج.م
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.75rem] font-semibold text-foreground/60">
            <span className="flex items-center gap-1.5">
              <Star className="size-3.5 fill-[#C9A46A] text-[#C9A46A]" /> 4.9 من 5 تقييم
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarCheck className="size-3.5 text-primary" /> +850 حفلة اتنفذت
            </span>
            <span className="flex items-center gap-1.5">
              <Camera className="size-3.5 text-primary" /> تصوير احترافي
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5 text-primary" /> التنفيذ حاليًا في إسكندرية
            </span>
          </div>
        </div>

        <div className="relative">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/60 shadow-[0_30px_70px_-40px_rgba(44,22,48,0.6)]">
            <img
              src={heroImage}
              alt="كوشة أفراح من تنفيذ Land of Balloons في الإسكندرية"
              className="aspect-[4/3] w-full object-contain"
              loading="eager"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-plum/70 to-transparent p-4 pt-14">
              <p className="text-[0.7rem] font-semibold text-white/80">أحدث أعمالنا</p>
              <p className="font-display text-lg text-white">{heroTitle}</p>
            </div>
          </div>

          <div className="float-slow absolute -start-4 top-6 hidden rounded-2xl border border-white/70 bg-white/90 px-4 py-3 shadow-xl backdrop-blur sm:block">
            <p className="text-[0.62rem] font-bold text-muted-foreground">ألوانك المختارة</p>
            <div className="mt-1.5 flex gap-1.5">
              {["#6B3F6F", "#C9A46A", "#EFE4F1", "#D9A3B0"].map(c => (
                <span key={c} className="size-5 rounded-full ring-2 ring-white" style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>

          <div className="float-slower absolute -end-5 top-1/3 hidden rounded-2xl border border-white/70 bg-white/95 px-4 py-3 shadow-xl sm:block">
            <p className="text-[0.62rem] font-bold text-muted-foreground">معاينة حية + سعر تقديري</p>
            <p className="mt-0.5 font-display text-sm font-bold text-primary">بتتغير مع كل لون تختاريه</p>
          </div>
        </div>
      </div>

      <div className="container relative pb-8">
        <div className="flex items-end justify-between gap-3">
          <p className="text-[0.72rem] font-bold text-foreground/55">لمحة من شغلنا الحقيقي في إسكندرية</p>
          <a href="#gallery" className="flex shrink-0 items-center gap-1 text-[0.72rem] font-bold text-primary">
            {galleryItems.length} صورة من أعمالنا
            <ArrowLeft className="size-3.5" />
          </a>
        </div>
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {heroStrip.map(item => (
            <a
              key={item.src}
              href="#gallery"
              className="group relative h-28 w-[5.5rem] shrink-0 overflow-hidden rounded-2xl border border-white/70 bg-plum/10 shadow-sm sm:h-32 sm:w-24"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 scale-110 bg-cover bg-center opacity-80 blur-md"
                style={{ backgroundImage: `url(${item.src})` }}
              />
              <img
                src={item.src}
                alt={item.title}
                loading="lazy"
                className="relative size-full object-contain transition duration-500 group-hover:scale-105"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function TrustBar() {
  const items = ["بالونات هيليوم", "ورود طبيعية", "إضاءة LED", "تصوير فوتوغرافي", "تورتة", "دي جي", "توزيعات ضيوف"];
  return (
    <div className="border-y border-border/70 bg-white/60">
      <div className="container flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-3.5 text-[0.72rem] font-semibold text-foreground/55">
        {items.map(i => (
          <span key={i} className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-gold" />
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}

function SectionHead({
  eyebrow,
  title,
  text,
  center = true,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="mt-4 font-display text-[1.7rem] leading-snug text-plum sm:text-4xl">{title}</h2>
      {text && <p className="mt-3 text-sm leading-relaxed text-foreground/65 sm:text-[0.95rem]">{text}</p>}
    </div>
  );
}

function Services() {
  return (
    <section id="services" className="section-pad">
      <div className="container">
        <SectionHead
          eyebrow="خدماتنا"
          title="أي مناسبة، وإحنا بنجهزها"
          text="من حفلة صغيرة في البيت لحفل فرح كامل في قاعة — بنختار الديكور المناسب وننفذه بنفس فريقنا."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {serviceCards.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="group card-soft p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_50px_-34px_rgba(44,22,48,0.55)]"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-plum">{title}</h3>
              <p className="mt-1.5 text-[0.82rem] leading-relaxed text-foreground/65">{text}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { icon: Camera, t: "تصوير وتوثيق", d: "فوتوغرافي وفيديو ريلز" },
            { icon: PartyPopper, t: "تنسيق كامل", d: "ديكور + ضيافة + تنظيم" },
            { icon: Truck, t: "تنفيذ في المكان", d: "تركيب وفك بنفس اليوم" },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex items-center gap-3 rounded-2xl border border-border/70 bg-white/70 px-4 py-3">
              <Icon className="size-4 text-primary" />
              <div>
                <p className="text-xs font-bold text-plum">{t}</p>
                <p className="text-[0.7rem] text-muted-foreground">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DesignSection() {
  return (
    <section id="design" className="relative section-pad">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-secondary/50 via-transparent to-secondary/40" aria-hidden="true" />
      <div className="container relative">
        <SectionHead
          eyebrow="أهم ميزة عندنا"
          title="صمّمي ديكورك بنفسك"
          text="اختاري نوع المناسبة وستايل الديكور والألوان اللي بتحبيها، وشوفي المعاينة الحية والسعر التقديري بيتغيروا فورًا مع كل اختيار — قبل ما تحجزي."
        />
        <div className="mt-9">
          <Customizer />
        </div>
      </div>
    </section>
  );
}

function Mission() {
  const cards = [
    {
      icon: Target,
      label: "هدفنا",
      title: "إن كل عميل يشوف ديكوره قبل ما يدفع",
      text: "هدفنا نخلي تنظيم الحفلة تجربة واضحة من غير مفاجآت: العميل يختار الستايل والألوان بنفسه، يشوف معاينة حية وسعر تقديري، ويعرف بالظبط هيستلم إيه — قبل أي مقدم حجز.",
    },
    {
      icon: Eye,
      label: "رؤيتنا",
      title: "أول اسم في مصر يخلي الديكور بتصميم العميل",
      text: "نطمح إن «Land of Balloons» تبقى الوجهة الأولى في مصر لأي مناسبة، بأداة تخصيص تبقى مرجع، وبفريق تنفيذ يخلي الصورة اللي على الشاشة هي نفسها اللي في المكان.",
    },
    {
      icon: Heart,
      label: "وعدنا",
      title: "اللي تختاريه هو اللي بيتنفذ",
      text: "بنشتغل بشفافية في السعر، والتزام في المواعيد، ونظافة في التنفيذ. ولو حصل أي ظرف، بنتفق معاك على بديل يرضيك قبل يوم المناسبة — مش بعده.",
    },
  ];

  return (
    <section id="mission" className="section-pad">
      <div className="container">
        <SectionHead
          eyebrow="هدفنا ورؤيتنا"
          title="بنشتغل على حاجة واحدة: مناسبة تفتكريها بحلوها"

        />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {cards.map(({ icon: Icon, label, title, text }, i) => (
            <article
              key={label}
              className={`card-soft relative overflow-hidden p-6 ${i === 1 ? "bg-primary text-primary-foreground" : ""}`}
            >
              <span
                className={`grid size-11 place-items-center rounded-2xl ${
                  i === 1 ? "bg-white/15 text-white" : "bg-primary/10 text-primary"
                }`}
              >
                <Icon className="size-5" />
              </span>
              <p className={`mt-4 text-[0.68rem] font-bold tracking-wider ${i === 1 ? "text-white/70" : "text-primary/70"}`}>
                {label}
              </p>
              <h3 className={`mt-1 text-lg font-bold leading-snug ${i === 1 ? "text-white" : "text-plum"}`}>{title}</h3>
              <p className={`mt-2.5 text-[0.82rem] leading-relaxed ${i === 1 ? "text-white/80" : "text-foreground/65"}`}>
                {text}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map(s => (
            <div key={s.label} className="rounded-2xl border border-border/70 bg-white/70 px-4 py-4 text-center">
              <p className="font-display text-2xl font-bold text-primary">{s.value}</p>
              <p className="mt-1 text-[0.7rem] font-semibold text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Gallery() {
  const [filter, setFilter] = useState("all");
  const [visible, setVisible] = useState(12);
  const [zoom, setZoom] = useState<number | null>(null);
  const all = useMemo(
    () => (filter === "all" ? galleryItems : galleryItems.filter(g => g.cat === filter)),
    [filter],
  );
  const items = all.slice(0, visible);
  const zoomed = zoom === null ? null : galleryItems.find(g => g.id === zoom) ?? null;

  return (
    <section id="gallery" className="section-pad bg-white/50">
      <div className="container">
        <div className="flex flex-col items-center gap-6">
          <SectionHead
            eyebrow="أعمالنا"
            title="شوفي شغلنا الحقيقي"
            text={`${galleryItems.length} صورة من ديكورات نفذناها فعليًا في إسكندرية — أعياد ميلاد، أفراح، خطوبة، سبوع وإيفنتات شركات. كل واحدة كانت اختيار عميل.`}
          />
          <div className="flex flex-wrap justify-center gap-2">
            {galleryFilters.map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFilter(f.id);
                  setVisible(12);
                }}
                className={`rounded-full border px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                  filter === f.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-foreground/70 hover:border-primary/40"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {items.map(g => (
            <figure
              key={g.id}
              className="group relative cursor-zoom-in overflow-hidden rounded-3xl border border-plum/15 bg-gradient-to-br from-[#3C2241] to-[#221224]"
              onClick={() => setZoom(g.id)}
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 opacity-60"
                style={{ background: "radial-gradient(120% 90% at 70% 10%, rgba(201,164,106,0.22), transparent 65%)" }}
              />
              <img
                src={g.src}
                alt={g.title}
                loading="lazy"
                className="relative aspect-[4/5] w-full object-contain p-2 transition duration-500 group-hover:scale-[1.02]"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-plum/80 via-plum/25 to-transparent p-4 pt-12 text-white">
                <p className="text-[0.8rem] font-bold leading-snug sm:text-sm">{g.title}</p>
                <p className="text-[0.68rem] text-white/75">
                  {galleryFilters.find(f => f.id === g.cat)?.label}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>

        {all.length > visible && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setVisible(v => v + 12)}
              className="rounded-full border border-primary/25 bg-white px-5 py-2.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-primary-foreground"
            >
              شوفي المزيد من الصور ({all.length - visible} متبقية)
            </button>
          </div>
        )}

        {zoomed && (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-plum/90 p-4 backdrop-blur-sm"
            onClick={() => setZoom(null)}
            role="dialog"
            aria-modal="true"
          >
            <div className="relative max-h-full w-full max-w-lg">
              <img src={zoomed.src} alt={zoomed.title} className="max-h-[82vh] w-full rounded-3xl object-contain" />
              <p className="mt-3 text-center text-sm font-bold text-white">{zoomed.title}</p>
              <button
                type="button"
                onClick={() => setZoom(null)}
                aria-label="إغلاق"
                className="absolute -top-3 end-0 grid size-9 place-items-center rounded-full bg-white text-plum shadow-lg"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-primary/15 bg-white/80 px-5 py-5 text-center sm:flex-row sm:justify-between sm:text-start">
          <p className="text-sm font-semibold text-plum">
            عايزة تشوفي فيديوهات وصور أكتر لكل حفلة؟
            <span className="mt-1 block text-[0.75rem] font-normal text-muted-foreground">
              تابعينا على انستجرام وصفحتنا وجروبنا على فيسبوك.
            </span>
          </p>
          <div className="flex gap-2">
            <a
              href={site.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-full bg-gold px-4 py-2.5 text-xs font-bold text-plum"
            >
              <Instagram className="size-3.5" />
              انستجرام
            </a>
            <a
              href={site.social.facebookPage}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground"
            >
              الصفحة
            </a>
            <a
              href={site.social.facebookGroup}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-primary/25 bg-white px-4 py-2.5 text-xs font-bold text-primary"
            >
              الجروب
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Packages() {
  return (
    <section id="packages" className="section-pad">
      <div className="container">
        <SectionHead
          eyebrow="الباقات"
          title="باقات واضحة تبدأ منها"
          text="الأسعار تقديرية وبتتحدد نهائيًا حسب المكان والتاريخ والتفاصيل. تقدري تضيفي أي خدمة على أي باقة."
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {packages.map(p => (
            <article
              key={p.id}
              className={`relative flex flex-col rounded-3xl border p-6 ${
                p.featured
                  ? "border-primary/40 bg-primary text-primary-foreground shadow-[0_30px_60px_-40px_rgba(107,63,111,0.8)]"
                  : "border-border/70 bg-white"
              }`}
            >
              {p.featured && (
                <span className="absolute -top-3 right-6 rounded-full bg-gold px-3 py-1 text-[0.62rem] font-bold text-plum">
                  الأكثر طلبًا
                </span>
              )}
              <h3 className={`font-display text-xl font-bold ${p.featured ? "text-white" : "text-plum"}`}>{p.label}</h3>
              <p className={`mt-1 text-[0.75rem] ${p.featured ? "text-white/70" : "text-muted-foreground"}`}>{p.desc}</p>
              <p className={`mt-4 font-display text-2xl font-bold ${p.featured ? "text-white" : "text-primary"}`}>{p.price}</p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {p.items.map(i => (
                  <li key={i} className={`flex items-start gap-2 text-[0.8rem] ${p.featured ? "text-white/85" : "text-foreground/70"}`}>
                    <Sparkles className={`mt-0.5 size-3.5 shrink-0 ${p.featured ? "text-[#F0D6A8]" : "text-gold"}`} />
                    {i}
                  </li>
                ))}
              </ul>
              <a
                href="#design"
                className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition ${
                  p.featured
                    ? "bg-white text-primary hover:brightness-95"
                    : "border border-primary/25 bg-primary/5 text-primary hover:bg-primary/10"
                }`}
              >
                جرّبيها في التخصيص
                <ArrowLeft className="size-4" />
              </a>
            </article>
          ))}
        </div>

        <div className="mt-6 rounded-3xl border border-primary/15 bg-white/70 p-5">
          <h3 className="text-center text-sm font-bold text-plum">3 طرق للاستفادة من التصميم</h3>
          <p className="mx-auto mt-1 max-w-lg text-center text-[0.72rem] text-muted-foreground">
            مش لازم تنفيذ كامل — تقدري تاخدي التصميم بس وتنفذيه بنفسك، أو نجهزه ونشرف عليه.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {deliveryModes.map(d => (
              <div key={d.id} className="rounded-2xl border border-border/70 bg-white px-4 py-3.5 text-center">
                <p className="text-xs font-bold text-plum">{d.label}</p>
                <p className="mt-1 text-[0.68rem] leading-relaxed text-muted-foreground">{d.desc}</p>
                <p className="mt-2 text-[0.68rem] font-bold text-primary">
                  {d.id === "full" ? "السعر الأساسي" : d.id === "supervision" ? "حوالي 45% من سعر التنفيذ" : "حوالي 25% من سعر التنفيذ"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Steps() {
  return (
    <section className="section-pad bg-white/50">
      <div className="container">
        <SectionHead eyebrow="بنشتغل إزاي" title="4 خطوات من الفكرة للحفلة" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="relative rounded-3xl border border-border/70 bg-white p-5">
              <span className="absolute -top-3 left-4 rounded-full bg-primary px-2.5 py-0.5 text-[0.62rem] font-bold text-primary-foreground">
                0{i + 1}
              </span>
              <Icon className="size-5 text-primary" />
              <h3 className="mt-3 text-sm font-bold text-plum">{title}</h3>
              <p className="mt-1.5 text-[0.78rem] leading-relaxed text-foreground/65">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="section-pad">
      <div className="container">
        <SectionHead eyebrow="آراء العملاء" title="ناس احتفلت معانا" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {testimonials.map(t => (
            <figure key={t.name} className="card-soft p-5">
              <Quote className="size-5 text-gold" />
              <blockquote className="mt-3 text-[0.85rem] leading-relaxed text-foreground/75">“{t.text}”</blockquote>
              <figcaption className="mt-4 flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {t.name.slice(0, 1)}
                </span>
                <div>
                  <p className="text-xs font-bold text-plum">{t.name}</p>
                  <p className="text-[0.68rem] text-muted-foreground">{t.event}</p>
                </div>
                <span className="ms-auto flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-3 fill-[#C9A46A] text-[#C9A46A]" />
                  ))}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="section-pad bg-white/50">
      <div className="container grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <SectionHead eyebrow="أسئلة شائعة" title="كل اللي محتاجة تعرفيه" center={false} />
          <div className="mt-5 rounded-3xl border border-primary/15 bg-primary/5 p-5">
            <p className="text-sm font-bold text-plum">سؤالك مش موجود؟</p>
            <p className="mt-1 text-[0.78rem] text-foreground/65">ابعتي لنا على واتساب وهنرد عليك بسرعة.</p>
            <a
              href={waLink("مرحبًا Land of Balloons، عندي سؤال عن تنظيم مناسبة.")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground"
            >
              <MessageCircle className="size-3.5" /> اسألي على واتساب
            </a>
          </div>
        </div>

        <div className="space-y-2.5">
          {faqs.map((f, i) => (
            <details
              key={f.q}
              className="group rounded-2xl border border-border/70 bg-white px-4 py-3.5 open:border-primary/25 open:bg-white"
              open={i === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[0.85rem] font-bold text-plum">
                {f.q}
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2.5 text-[0.8rem] leading-relaxed text-foreground/65">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    event: eventTypes[0].label,
    date: "",
    place: "",
    guests: "40",
    notes: "",
  });
  const [sent, setSent] = useState(false);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.date) {
      toast.error("محتاجين الاسم والرقم والتاريخ");
      return;
    }
    const msg = [
      "طلب حجز جديد — Land of Balloons 🎈",
      `الاسم: ${form.name}`,
      `الموبايل: ${form.phone}`,
      `نوع المناسبة: ${form.event}`,
      `التاريخ: ${form.date}`,
      `المكان: ${form.place || "لسه مش محدد"}`,
      `عدد الضيوف: ${form.guests}`,
      form.notes ? `ملاحظات: ${form.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    window.open(waLink(msg), "_blank", "noopener,noreferrer");
    setSent(true);
    toast.success("تم تجهيز الطلب — كمّلي الإرسال على واتساب");
  };

  return (
    <section id="contact" className="section-pad">
      <div className="container">
        <div className="overflow-hidden rounded-[2rem] border border-border/70 bg-white shadow-[0_30px_70px_-50px_rgba(44,22,48,0.5)]">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative bg-plum p-6 text-cream sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-[#8E5E93]/50 blur-3xl" aria-hidden="true" />
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[0.68rem] font-semibold text-cream">
                <CalendarCheck className="size-3.5" /> احجزي تاريخك
              </span>
              <h2 className="mt-4 font-display text-2xl leading-snug text-white sm:text-3xl">
                ابعتيلنا تفاصيل مناسبتك
              </h2>
              <p className="mt-2.5 text-[0.82rem] leading-relaxed text-cream/75">
                اكتبي البيانات وهنفتح لك واتساب برسالة جاهزة فيها كل التفاصيل — بنرد في نفس اليوم.
              </p>

              <ul className="mt-6 space-y-3.5 text-[0.82rem]">
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 size-4 text-[#E4C89A]" />
                  <a href={`tel:${site.phoneIntl}`} dir="ltr" className="hover:text-white">{site.phoneDisplay}</a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MessageCircle className="mt-0.5 size-4 text-[#E4C89A]" />
                  <a
                    href={`https://wa.me/${site.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white"
                  >
                    واتساب: <span dir="ltr">{site.whatsappDisplay}</span>
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 text-[#E4C89A]" />
                  <span className="text-cream/80">{site.address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 size-4 text-[#E4C89A]" />
                  <span className="text-cream/80">{site.workingHours}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CalendarCheck className="mt-0.5 size-4 text-[#E4C89A]" />
                  <span className="text-cream/80">{site.leadTime}</span>
                </li>
              </ul>

              <div className="mt-6 flex flex-wrap gap-2">
                <a
                  href={site.social.facebookPage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-white/10 px-3.5 py-2 text-[0.7rem] font-semibold hover:bg-white/20"
                >
                  صفحة الفيسبوك
                </a>
                <a
                  href={site.social.facebookGroup}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-white/10 px-3.5 py-2 text-[0.7rem] font-semibold hover:bg-white/20"
                >
                  جروب الفيسبوك
                </a>
                <a
                  href={site.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-white/10 px-3.5 py-2 text-[0.7rem] font-semibold hover:bg-white/20"
                >
                  انستجرام
                </a>
              </div>
            </div>

            <form onSubmit={submit} className="p-6 sm:p-8">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field label="الاسم">
                  <input value={form.name} onChange={update("name")} placeholder="اسمك الكريم" className="input" />
                </Field>
                <Field label="رقم الموبايل">
                  <input value={form.phone} onChange={update("phone")} placeholder="01xxxxxxxxx" inputMode="tel" dir="ltr" className="input text-start" />
                </Field>
                <Field label="نوع المناسبة">
                  <select value={form.event} onChange={update("event")} className="input">
                    {eventTypes.map(e => (
                      <option key={e.id} value={e.label}>{e.label}</option>
                    ))}
                  </select>
                </Field>
                <Field label="تاريخ المناسبة">
                  <input type="date" value={form.date} onChange={update("date")} className="input" />
                </Field>
                <Field label="المكان">
                  <input value={form.place} onChange={update("place")} placeholder="المنطقة / القاعة في إسكندرية" className="input" />
                </Field>
                <Field label="عدد الضيوف">
                  <input value={form.guests} onChange={update("guests")} inputMode="numeric" className="input" />
                </Field>
              </div>
              <div className="mt-3.5">
                <Field label="تفاصيل إضافية (اختياري)">
                  <textarea
                    value={form.notes}
                    onChange={update("notes")}
                    rows={3}
                    placeholder="مثال: عايزة ألوان ليلكي وذهبي، وفيه تورتة وحوطة ورود..."
                    className="input resize-none"
                  />
                </Field>
              </div>

              <button
                type="submit"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground transition hover:brightness-110"
              >
                <Send className="size-4" />
                ابعت الطلب على واتساب
              </button>
              <p className="mt-2.5 text-center text-[0.68rem] text-muted-foreground">
                {sent ? "تم فتح واتساب — لو مش اتفتح، ابعتي على الرقم مباشرة." : "بالضغط على الزر هيتم فتح واتساب برسالة جاهزة."}
              </p>
              <p className="mt-2 flex items-start justify-center gap-1.5 rounded-xl bg-primary/5 px-3 py-2 text-center text-[0.7rem] font-semibold text-primary">
                <CalendarCheck className="mt-0.5 size-3.5 shrink-0" />
                {site.leadTime}
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.72rem] font-bold text-foreground/70">{label}</span>
      {children}
    </label>
  );
}

function FloatingWhatsApp() {
  return (
    <a
      href={waLink("مرحبًا Land of Balloons 👋 عايزة أستفسر عن تنظيم مناسبة.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل على واتساب"
      className="fixed bottom-5 left-5 z-40 grid place-items-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105"
      style={{ width: "3.25rem", height: "3.25rem" }}
    >
      <MessageCircle className="size-6" />
    </a>
  );
}
function Offers() {
  const list = activeOffers();
  if (!list.length) return null;
  return (
    <section id="offers" className="section-pad">
      <div className="container">
        <SectionHead eyebrow="وفّري أكتر" title="العروض والخصومات الحالية" />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {list.map(o => (
            <div
              key={o.id}
              className="flex flex-col gap-2 rounded-3xl border border-gold/40 bg-gradient-to-br from-white to-lilac/40 p-6"
            >
              {o.badge && (
                <span className="w-fit rounded-full bg-gold/20 px-3 py-1 text-[0.68rem] font-bold text-plum">
                  {o.badge}
                </span>
              )}
              <h3 className="text-lg font-bold text-plum">{o.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{o.desc}</p>
              <a
                href="#design"
                className="mt-2 w-fit rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
              >
                احسبي سعرك بالعرض
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
