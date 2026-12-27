import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Baby,
  Building2,
  CalendarCheck,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Gem,
  GraduationCap,
  Heart,
  Instagram,
  Layers,
  MapPin,
  MessageCircle,
  Palette,
  PartyPopper,
  Phone,
  Play,
  Quote,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Customizer, { type ExternalPreset } from "@/components/site/Customizer";
import { Footer, Header } from "@/components/site/Chrome";
import {
  activeOffers,
  asset,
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
  { icon: PartyPopper, title: "أعياد ميلاد", text: "جارلاند عضوي وخلفيات بخامات فخمة واسطوانات كيك وأرقام مضيئة بألوان البطل أو البطلة." },
  { icon: Heart, title: "أفراح", text: "كوشة فاخرة ومدخل عروسة وكنبة أو كراسي عرايس وإضاءة مسرحية من التصميم لآخر شمعة." },
  { icon: Gem, title: "خطوبة وكتب كتاب", text: "خلفية قطيفة أو شيفون مع نيون مخصص وورود طبيعية وفوانيس بإضاءة رومانسية دافية." },
  { icon: Baby, title: "سبوع وبيبي شاور", text: "بالونات باستيل ولؤلؤي واسطوانات حلويات وتفاصيل ناعمة جاهزة للتصوير." },
  { icon: GraduationCap, title: "حفلات تخرج", text: "ديكور مودرن بخلفية شيمر أو أكريليك وأرقام السنة وإكسسوارات التخرج." },
  { icon: Building2, title: "إيفنتات شركات", text: "خلفيات براندنج فخمة وأعمدة بالونات وإضاءة احترافية للافتتاحات والمؤتمرات." },
];

const steps = [
  { icon: Palette, title: "صمّمي بالخامات والألوان", text: "اختاري المكان، خامة الخلفية، خامة البالونات والألوان والنيون وشوفي معاينة واقعية فورًا." },
  { icon: MessageCircle, title: "ابعتيلنا التصميم", text: "بضغطة واحدة كل تفاصيل الخامات والسعر التقديري وصورة التصميم توصلنا على واتساب." },
  { icon: CalendarCheck, title: "نثبّت الموعد والخامات", text: "بنراجع المكان والتاريخ في إسكندرية وبنبعتلك عرض سعر نهائي واضح ومكتوب." },
  { icon: Truck, title: "تنفيذ نظيف بنفس اليوم", text: "فريقنا بيركّب الديكور قبل الموعد بوقت كافي وبيسلمك المكان جاهز للتصوير." },
];

const paletteByCat: Record<string, string[]> = {
  wedding: ["#F7F1EB", "#C9A46A", "#E9DCEF", "#6B3F6F"],
  engagement: ["#C9748A", "#E9D3C3", "#C9A46A", "#FFFFFF"],
  birthday: ["#6B3F6F", "#D9A3B0", "#C9A46A", "#EFE4F1"],
  babyshower: ["#9B7FB8", "#E6D6F0", "#FBF6F1", "#C9A46A"],
  corporate: ["#1F2A4A", "#C9A46A", "#E4E7F0"],
};

export default function Home() {
  const [externalPreset, setExternalPreset] = useState<ExternalPreset | null>(null);
  const [studioSummary, setStudioSummary] = useState("");
  const [galleryZoomId, setGalleryZoomId] = useState<number | null>(null);

  const handleDesignLikeThis = useCallback((item: (typeof galleryItems)[number]) => {
    setExternalPreset({
      eventId: item.cat,
      styleId: item.style,
      colors: paletteByCat[item.cat] ?? paletteByCat.birthday,
      nonce: Date.now(),
    });
    setGalleryZoomId(null);
    toast.success("جهزنا لك تصميم قريب في الاستوديو — عدّلي عليه براحتك");
    document.getElementById("design")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div id="top" className="min-h-screen bg-cream">
      <PromoBar />
      <Header />
      <main>
        <Hero onOpenPhoto={id => setGalleryZoomId(id)} />
        <TrustBar />
        <Services />
        <DesignSection externalPreset={externalPreset} onSummaryChange={setStudioSummary} />
        <VideoShowcase />
        <Gallery
          zoomId={galleryZoomId}
          setZoomId={setGalleryZoomId}
          onDesignLikeThis={handleDesignLikeThis}
        />
        <Packages />
        <Offers />
        <Mission />
        <Steps />
        <Testimonials />
        <Faq />
        <Contact studioSummary={studioSummary} />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <MobileActionBar />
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
        <a href="#design" className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[0.68rem] transition hover:bg-white/25">
          ابدأي التصميم
        </a>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="إغلاق العرض"
          className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-cream/70 hover:text-white"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function Hero({ onOpenPhoto }: { onOpenPhoto: (id: number) => void }) {
  return (
    <section className="relative overflow-hidden">
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container relative grid items-center gap-10 pb-12 pt-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:pb-16 lg:pt-12">
        <div className="reveal">
          <span className="eyebrow">
            <Sparkles className="size-3.5 text-gold" />
            تنظيم حفلات وديكور فاخر — الإسكندرية
          </span>

          <h1 className="mt-5 font-display text-[2.15rem] leading-[1.24] text-plum sm:text-5xl lg:text-[3.35rem]">
            صمّمي ديكور مناسبتك
            <span className="relative mx-2 inline-block text-primary">
              بخاماتك وألوانك
              <svg viewBox="0 0 180 12" className="absolute -bottom-1 right-0 h-2.5 w-full" aria-hidden="true">
                <path d="M2 8 C 45 2, 110 10, 178 4" stroke="#C9A46A" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
            </span>
            وشوفيه قبل التنفيذ
          </h1>

          <p className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-foreground/72 sm:text-base">
            أفراح، خطوبة، أعياد ميلاد، سبوع وإيفنتات شركات في الإسكندرية. اختاري القاعة، خامة الخلفية (قطيفة،
            شيفون، خشب، شيمر، زرع طبيعي، رخام)، خامة البالونات، والألوان الحرة — وشوفي معاينة واقعية وسعر
            تقديري في ثواني.
          </p>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <a
              href="#design"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition hover:brightness-110"
            >
              <Palette className="size-4" />
              افتحي استوديو التصميم
            </a>
            <a
              href="#gallery"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white/85 px-6 py-3.5 text-sm font-bold text-primary transition hover:bg-white"
            >
              شوفي {galleryItems.length} عمل حقيقي
              <ArrowLeft className="size-4" />
            </a>
          </div>

          <p className="mt-3.5 text-[0.78rem] font-semibold text-primary">
            باقات تبدأ من 1,500 ج.م — الحجز قبل المناسبة بأسبوعين على الأقل
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[0.74rem] font-semibold text-foreground/65">
            <span className="flex items-center gap-1.5">
              <Star className="size-3.5 fill-[#C9A46A] text-[#C9A46A]" /> تقييم 4.9/5
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarCheck className="size-3.5 text-primary" /> +850 حفلة اتنفذت
            </span>
            <span className="flex items-center gap-1.5">
              <Layers className="size-3.5 text-primary" /> 8 خامات خلفيات فاخرة
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5 text-primary" /> الإسكندرية والمناطق القريبة
            </span>
          </div>
        </div>

        <div className="relative">
          <div className="relative overflow-hidden rounded-[2rem] border border-gold/30 bg-plum/95 shadow-[0_32px_75px_-38px_rgba(44,22,48,0.65)]">
            <img
              src={heroImage}
              alt="كوشة أفراح من تنفيذ Land of Balloons في الإسكندرية"
              className="aspect-[4/3] w-full object-contain"
              loading="eager"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-plum/85 via-plum/30 to-transparent p-4 pt-14">
              <p className="text-[0.68rem] font-semibold text-gold">تنفيذ حقيقي في الإسكندرية</p>
              <p className="font-display text-lg text-white">{heroTitle}</p>
            </div>
          </div>

          <div className="float-slow absolute -start-4 top-6 hidden rounded-2xl border border-gold/25 bg-white/95 px-4 py-3 shadow-xl backdrop-blur sm:block">
            <p className="text-[0.62rem] font-bold text-muted-foreground">خامات وألوان حرة</p>
            <div className="mt-1.5 flex items-center gap-1.5">
              {["#6B3F6F", "#C9A46A", "#EFE4F1", "#D9A3B0", "#7E9478"].map(c => (
                <span key={c} className="size-4.5 rounded-full ring-2 ring-white" style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>

          <div className="float-slower absolute -bottom-4 -end-3 hidden rounded-2xl border border-gold/25 bg-white/95 px-4 py-3 shadow-xl backdrop-blur sm:block">
            <p className="text-[0.62rem] font-bold text-muted-foreground">استوديو التصميم الجديد</p>
            <p className="mt-0.5 font-display text-sm font-bold text-primary">معاينة واقعية بخامات حقيقية</p>
          </div>
        </div>
      </div>

      {/* شريط صور الشغل الحقيقي — يفتح اللايت بوكس عند الضغط */}
      <div className="container relative pb-8">
        <div className="flex items-end justify-between gap-3">
          <p className="text-[0.74rem] font-bold text-foreground/60">لمحة سريعة من شغلنا الحقيقي (دوسي لتكبير أي صورة)</p>
          <a href="#gallery" className="flex shrink-0 items-center gap-1 text-[0.74rem] font-bold text-primary hover:underline">
            كل الأعمال ({galleryItems.length})
            <ArrowLeft className="size-3.5" />
          </a>
        </div>
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {heroStrip.map(item => {
            const match = galleryItems.find(g => g.src === item.src);
            return (
              <button
                key={item.src}
                type="button"
                onClick={() => (match ? onOpenPhoto(match.id) : document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth" }))}
                className="group relative h-28 w-[5.75rem] shrink-0 overflow-hidden rounded-2xl border border-plum/15 bg-gradient-to-br from-[#3C2241] to-[#221224] shadow-sm transition hover:border-gold/50 sm:h-32 sm:w-24"
                aria-label={item.title}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  className="relative size-full object-contain p-1 transition duration-500 group-hover:scale-105"
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function TrustBar() {
  const items = [
    "خلفيات قطيفة وشيفون",
    "خشب مضلّع وشيمر لامع",
    "بالونات مات وكروم وكونفيتي",
    "كوش عرايس وورود طبيعية",
    "لافتات نيون وأرقام مضيئة",
    "اسطوانات عرض وتورتة",
    "تصوير وفيديو ريلز",
  ];
  return (
    <div className="border-y border-gold/30 bg-plum text-cream/90">
      <div className="container flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-3.5 text-[0.73rem] font-semibold">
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
  dark = false,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  center?: boolean;
  dark?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <span className={dark ? "eyebrow-dark" : "eyebrow"}>{eyebrow}</span>
      <h2 className={`mt-4 font-display text-[1.75rem] leading-snug sm:text-4xl ${dark ? "text-white" : "text-plum"}`}>
        {title}
      </h2>
      <div className={`mt-4 flex items-center gap-2 ${center ? "justify-center" : ""}`} aria-hidden="true">
        <span className="h-px w-10 bg-gradient-to-l from-gold/80 to-transparent" />
        <span className="size-1.5 rotate-45 bg-gold" />
        <span className="h-px w-10 bg-gradient-to-r from-gold/80 to-transparent" />
      </div>
      {text && (
        <p className={`mt-3 text-sm leading-relaxed sm:text-[0.95rem] ${dark ? "text-cream/78" : "text-foreground/68"}`}>
          {text}
        </p>
      )}
    </div>
  );
}

function Services() {
  return (
    <section id="services" className="section-pad">
      <div className="container">
        <SectionHead
          eyebrow="خدماتنا في الإسكندرية"
          title="كل مناسبة لها طابعها — وإحنا بنصممه وننفذه"
          text="من حفلة بيتية راقية لكوشة فرح كاملة في قاعة أو أوبن إير — بننفذ بنفس فريقنا وبأعلى جودة خامات."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {serviceCards.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="group card-soft p-6 transition duration-300 hover:-translate-y-1 hover:border-gold/40 hover:shadow-[0_26px_55px_-34px_rgba(44,22,48,0.5)]"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-plum">{title}</h3>
              <p className="mt-2 text-[0.82rem] leading-relaxed text-foreground/68">{text}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { icon: Camera, t: "تصوير وتوثيق", d: "فوتوغرافي وفيديو ريلز احترافي" },
            { icon: ShieldCheck, t: "خامات مطابقة للمعاينة", d: "بالونات أورجانيك وخلفيات فاخرة" },
            { icon: Truck, t: "تركيب وفك نفس اليوم", d: "فريق متخصص ملتزم بالمواعيد" },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex items-center gap-3 rounded-2xl border border-gold/25 bg-white/80 px-4 py-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold/15 text-plum">
                <Icon className="size-4" />
              </span>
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

function DesignSection({
  externalPreset,
  onSummaryChange,
}: {
  externalPreset: ExternalPreset | null;
  onSummaryChange: (summary: string) => void;
}) {
  return (
    <section id="design" className="relative section-pad">
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-secondary/55 via-cream to-secondary/45"
        aria-hidden="true"
      />
      <div className="container relative">
        <SectionHead
          eyebrow="استوديو التصميم التفاعلي"
          title="اعملي ديكورك بخامات حقيقية ومعاينة طبيعية"
          text="اختاري المكان، خامة الخلفية، خامة وألوان البالونات، كتابة النيون، اسطوانات التورتة أو كوشة العرايس والإضاءة — وشوفي النتيجة فورًا بصورة طبيعية قابلة للتحميل والمشاركة."
        />
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[0.7rem] font-bold text-plum/80">
          {[
            "5 قاعات وأماكن حقيقية",
            "8 خامات خلفيات",
            "5 خامات بالونات",
            "6 ألوان مفتوحة",
            "نيون وأكريليك وأرقام مضيئة",
            "حفظ التصميم ومقارنته",
          ].map(tag => (
            <span key={tag} className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-white/90 px-3 py-1 shadow-xs">
              <span className="size-1.5 rotate-45 bg-gold" aria-hidden="true" />
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-8">
          <Customizer externalPreset={externalPreset} onSummaryChange={onSummaryChange} />
        </div>
      </div>
    </section>
  );
}

function VideoShowcase() {
  const [playing, setPlaying] = useState(false);
  return (
    <section id="reel" className="band-plum section-pad overflow-hidden">
      <div className="container">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="eyebrow-dark">
              <Play className="size-3.5 fill-current" />
              فيديو من أرض الواقع
            </span>
            <h2 className="mt-4 font-display text-2xl leading-snug text-white sm:text-3xl lg:text-[2.35rem]">
              شوفي تفاصيل شغلنا الحقيقي على الطبيعة
            </h2>
            <div className="mt-4 flex items-center gap-2" aria-hidden="true">
              <span className="size-1.5 rotate-45 bg-gold" />
              <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold/80" />
            </div>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream/80 sm:text-[0.94rem]">
              قبل ما تحجزي، شوفي جودة الخامات وتناسق الألوان والإضاءة في حفلات حقيقية نفذناها في الإسكندرية —
              كل صورة وكل لقطة في الفيديو ده تنفيذنا الفعلي بدون أي فلاتر مبالغ فيها.
            </p>

            <ul className="mt-6 space-y-3 text-[0.84rem] font-semibold text-cream/90">
              {[
                "بالونات لاتكس وكروم عالية الجودة تحافظ على شكلها طول الحفلة",
                "تشطيب نظيف للخلفيات والاسطوانات والكوشة من غير أي تفاصيل مكشوفة",
                "تناسق دقيق بين الإضاءة والورود والنيون عشان صورك تطلع تحفة",
              ].map(point => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#design"
                className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-bold text-plum shadow-lg shadow-black/25 transition hover:brightness-105"
              >
                <Palette className="size-3.5" />
                صمّمي مناسبتك دلوقتي
              </a>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/8 px-5 py-3 text-xs font-bold text-cream backdrop-blur-sm transition hover:bg-white/15"
              >
                <Instagram className="size-3.5 text-gold" />
                فيديوهات أكتر على انستجرام
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[360px]">
            <div className="relative overflow-hidden rounded-[2rem] border border-gold/45 bg-black/40 p-1.5 shadow-[0_32px_75px_-28px_rgba(0,0,0,0.85)]">
              <div className="relative overflow-hidden rounded-[1.6rem] bg-plum">
                <video
                  src={asset("/video/reel-web.mp4")}
                  poster={asset("/video/reel-poster.jpg")}
                  controls
                  playsInline
                  preload="metadata"
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  className="aspect-[4/5] w-full bg-plum object-contain"
                />
                {!playing && (
                  <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
                    <span className="rounded-full border border-gold/30 bg-plum/80 px-3 py-1 text-[0.66rem] font-bold text-gold backdrop-blur">
                      Land of Balloons • Showreel
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Gallery({
  zoomId,
  setZoomId,
  onDesignLikeThis,
}: {
  zoomId: number | null;
  setZoomId: (id: number | null) => void;
  onDesignLikeThis: (item: (typeof galleryItems)[number]) => void;
}) {
  const [filter, setFilter] = useState("all");
  const [visible, setVisible] = useState(12);
  const all = useMemo(
    () => (filter === "all" ? galleryItems : galleryItems.filter(g => g.cat === filter)),
    [filter],
  );
  const items = all.slice(0, visible);
  const zoomedIdx = zoomId === null ? -1 : all.findIndex(g => g.id === zoomId);
  const zoomed = zoomedIdx >= 0 ? all[zoomedIdx] : zoomId !== null ? galleryItems.find(g => g.id === zoomId) ?? null : null;

  const stepLightbox = useCallback(
    (delta: number) => {
      if (!zoomed) return;
      const list = zoomedIdx >= 0 ? all : galleryItems;
      const idx = list.findIndex(g => g.id === zoomed.id);
      if (idx < 0) return;
      const next = list[(idx + delta + list.length) % list.length];
      setZoomId(next.id);
    },
    [zoomed, zoomedIdx, all, setZoomId],
  );

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomId(null);
      if (e.key === "ArrowLeft") stepLightbox(1);
      if (e.key === "ArrowRight") stepLightbox(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomed, setZoomId, stepLightbox]);

  return (
    <section id="gallery" className="section-pad bg-[#FDFBF8]">
      <div className="container">
        <div className="flex flex-col items-center gap-6">
          <SectionHead
            eyebrow="معرض أعمالنا الحقيقية"
            title="شغلنا الحقيقي في إسكندرية"
            text={`${galleryItems.length} صورة كاملة من ديكورات نفذناها فعليًا — دوسي على أي صورة للتكبير أو لتصميم ديكور قريب منها فورًا في الاستوديو.`}
          />
          <div className="flex flex-wrap justify-center gap-2">
            {galleryFilters.map(f => {
              const count = f.id === "all" ? galleryItems.length : galleryItems.filter(g => g.cat === f.id).length;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFilter(f.id);
                    setVisible(12);
                  }}
                  className={`rounded-full border px-3.5 py-1.5 text-[0.75rem] font-bold transition ${
                    filter === f.id
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-white text-foreground/75 hover:border-primary/40"
                  }`}
                >
                  {f.label} <span className="opacity-70">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* شبكة Masonry حقيقية بأبعاد كل صورة الطبيعية — بدون قص وبدون أي فراغات جانبية وبتسمية نظيفة تحت الصورة */}
        <div className="mt-9 columns-2 gap-3.5 sm:gap-4 md:columns-3 lg:columns-4">
          {items.map(g => (
            <figure
              key={g.id}
              className="group mb-3.5 break-inside-avoid cursor-zoom-in overflow-hidden rounded-2xl border border-gold/25 bg-white shadow-[0_14px_34px_-24px_rgba(44,22,48,0.42)] transition duration-300 hover:-translate-y-0.5 hover:border-gold/65 hover:shadow-[0_24px_48px_-26px_rgba(44,22,48,0.55)] sm:mb-4 sm:rounded-[1.35rem]"
              onClick={() => setZoomId(g.id)}
            >
              <div className="relative overflow-hidden bg-[#F7F1F6]">
                <img
                  src={g.src}
                  alt={g.title}
                  loading="lazy"
                  className="block h-auto w-full transition duration-500 group-hover:scale-[1.025]"
                />
                <span className="pointer-events-none absolute end-2.5 top-2.5 hidden items-center gap-1 rounded-full border border-gold/30 bg-plum/80 px-2.5 py-1 text-[0.62rem] font-bold text-gold opacity-0 backdrop-blur-sm transition duration-300 group-hover:opacity-100 sm:inline-flex">
                  <Palette className="size-3" />
                  تكبير وتصميم
                </span>
              </div>
              <figcaption className="border-t border-gold/15 bg-white px-3 py-2.5 sm:px-3.5 sm:py-3">
                <p className="text-[0.76rem] font-bold leading-snug text-plum sm:text-[0.82rem]">{g.title}</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="text-[0.64rem] font-semibold text-primary/75">
                    {galleryFilters.find(f => f.id === g.cat)?.label}
                  </span>
                  <span className="size-1.5 rotate-45 bg-gold/75" aria-hidden="true" />
                </div>
              </figcaption>
            </figure>
          ))}
        </div>

        {all.length > visible && (
          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={() => setVisible(v => v + 12)}
              className="rounded-full border border-primary/30 bg-white px-6 py-2.5 text-xs font-bold text-primary shadow-xs transition hover:bg-primary hover:text-primary-foreground"
            >
              شوفي المزيد من الصور ({all.length - visible} متبقية)
            </button>
          </div>
        )}

        {zoomed && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-plum/92 p-4 backdrop-blur-md"
            onClick={() => setZoomId(null)}
            role="dialog"
            aria-modal="true"
          >
            <div className="relative flex max-h-full w-full max-w-2xl flex-col items-center" onClick={e => e.stopPropagation()}>
              <div className="relative w-full">
                <img
                  src={zoomed.src}
                  alt={zoomed.title}
                  className="mx-auto max-h-[74vh] w-full rounded-3xl object-contain"
                />
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  aria-label="الصورة السابقة"
                  className="absolute start-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-plum shadow-lg transition hover:bg-white"
                >
                  <ChevronRight className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  aria-label="الصورة التالية"
                  className="absolute end-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-plum shadow-lg transition hover:bg-white"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomId(null)}
                  aria-label="إغلاق"
                  className="absolute -top-3 end-0 grid size-9 place-items-center rounded-full bg-white text-plum shadow-lg"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-center">
                <div>
                  <p className="text-sm font-bold text-white">{zoomed.title}</p>
                  {zoomedIdx >= 0 && (
                    <p className="text-[0.7rem] text-white/65">
                      {zoomedIdx + 1} من {all.length}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onDesignLikeThis(zoomed)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold text-plum shadow transition hover:brightness-105"
                >
                  <Palette className="size-3.5" />
                  صمّمي ديكور شبه ده
                  <ArrowLeft className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-gold/25 bg-white/85 px-6 py-5 text-center sm:flex-row sm:justify-between sm:text-start">
          <p className="text-sm font-bold text-plum">
            عايزة تشوفي أحدث الحفلات والريلز يوم بيوم؟
            <span className="mt-1 block text-[0.75rem] font-normal text-muted-foreground">
              تابعينا على انستجرام وصفحتنا وجروبنا على فيسبوك.
            </span>
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <a
              href={site.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-full bg-gold px-4 py-2.5 text-xs font-bold text-plum transition hover:brightness-105"
            >
              <Instagram className="size-3.5" />
              انستجرام
            </a>
            <a
              href={site.social.facebookPage}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground transition hover:brightness-110"
            >
              الصفحة
            </a>
            <a
              href={site.social.facebookGroup}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-primary/25 bg-white px-4 py-2.5 text-xs font-bold text-primary transition hover:bg-primary/5"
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
          eyebrow="الباقات والأسعار"
          title="باقات واضحة تبدئي منها"
          text="الأسعار تقديرية وبتتحدد نهائيًا حسب المكان والتاريخ والخامات. تقدري تضيفي أي خدمة على أي باقة."
        />
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {packages.map(p => (
            <article
              key={p.id}
              className={`relative flex flex-col rounded-[1.8rem] border p-6 transition hover:-translate-y-1 ${
                p.featured
                  ? "border-gold/50 bg-primary text-primary-foreground shadow-[0_30px_65px_-38px_rgba(107,63,111,0.85)]"
                  : "border-border/80 bg-white shadow-[0_18px_45px_-32px_rgba(44,22,48,0.35)]"
              }`}
            >
              {p.featured && (
                <span className="absolute -top-3 right-6 rounded-full bg-gold px-3.5 py-1 text-[0.65rem] font-bold text-plum shadow">
                  الأكثر طلبًا
                </span>
              )}
              <h3 className={`font-display text-xl font-bold ${p.featured ? "text-white" : "text-plum"}`}>{p.label}</h3>
              <p className={`mt-1 text-[0.76rem] ${p.featured ? "text-white/75" : "text-muted-foreground"}`}>{p.desc}</p>
              <p className={`mt-4 font-display text-2xl font-bold ${p.featured ? "text-gold" : "text-primary"}`}>{p.price}</p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {p.items.map(i => (
                  <li key={i} className={`flex items-start gap-2 text-[0.82rem] ${p.featured ? "text-white/90" : "text-foreground/75"}`}>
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
                    : "border border-primary/25 bg-primary/5 text-primary hover:bg-primary hover:text-primary-foreground"
                }`}
              >
                جرّبيها في الاستوديو
                <ArrowLeft className="size-4" />
              </a>
            </article>
          ))}
        </div>

        <div className="mt-7 rounded-3xl border border-gold/25 bg-white/80 p-5 sm:p-6">
          <h3 className="text-center font-display text-base font-bold text-plum">3 طرق للاستفادة من تصميمك</h3>
          <p className="mx-auto mt-1 max-w-lg text-center text-[0.74rem] text-muted-foreground">
            مش لازم تنفيذ كامل — تقدري تاخدي ملف التصميم بس وتنفذيه بنفسك، أو نجهزه ونشرف عليه، أو ننفذ كل حاجة بالكامل.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {deliveryModes.map(d => (
              <div key={d.id} className="rounded-2xl border border-border/75 bg-white px-4 py-4 text-center">
                <p className="text-xs font-bold text-plum">{d.label}</p>
                <p className="mt-1 text-[0.7rem] leading-relaxed text-muted-foreground">{d.desc}</p>
                <p className="mt-2.5 text-[0.7rem] font-bold text-primary">
                  {d.id === "full" ? "السعر الأساسي الكامل" : d.id === "supervision" ? "حوالي 45% من سعر التنفيذ" : "حوالي 25% من سعر التنفيذ"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Offers() {
  const list = activeOffers();
  if (!list.length) return null;
  return (
    <section id="offers" className="section-pad bg-white/45">
      <div className="container">
        <SectionHead eyebrow="وفّري أكتر" title="العروض والخصومات الحالية" />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {list.map(o => (
            <div
              key={o.id}
              className="flex flex-col gap-2.5 rounded-3xl border border-gold/45 bg-gradient-to-br from-white to-lilac/40 p-6 shadow-sm"
            >
              {o.badge && (
                <span className="w-fit rounded-full bg-gold/25 px-3 py-1 text-[0.68rem] font-bold text-plum">
                  {o.badge}
                </span>
              )}
              <h3 className="font-display text-lg font-bold text-plum">{o.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{o.desc}</p>
              <a
                href="#design"
                className="mt-2 w-fit rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground transition hover:brightness-110"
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

function Mission() {
  const cards = [
    {
      icon: Target,
      label: "هدفنا",
      title: "تشوفي ديكورك بخاماته قبل ما تدفعي",
      text: "هدفنا نخلي تنظيم الحفلة تجربة واضحة بدون مفاجآت: تختاري القاعة والخامات والألوان بنفسك، تشوفي معاينة واقعية وسعر تقديري، وتعرفي بالظبط هتستلمي إيه قبل أي مقدم حجز.",
    },
    {
      icon: Eye,
      label: "رؤيتنا",
      title: "أول استوديو تفاعلي لتنظيم الحفلات في إسكندرية",
      text: "نطمح إن «Land of Balloons» تبقى الوجهة الأولى لكل مناسبة، بأداة تخصيص واقعية تبقى مرجع، وبفريق تنفيذ يحوّل التصميم اللي على الشاشة لحقيقة مبهرة في مكانك.",
    },
    {
      icon: Heart,
      label: "وعدنا",
      title: "اللي تختاريه هو اللي بيتنفذ",
      text: "بنشتغل بشفافية في السعر، والتزام دقيق في المواعيد، ونظافة في التشطيب. ولو حصل أي ظرف، بنتفق معاكي على بديل يرضيكي قبل يوم المناسبة — مش بعده.",
    },
  ];

  return (
    <section id="mission" className="band-plum section-pad overflow-hidden">
      <div className="container">
        <SectionHead
          eyebrow="هدفنا ورؤيتنا"
          title="بنشتغل على حاجة واحدة: مناسبة تفتكريها بحلوها"
          dark
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {cards.map(({ icon: Icon, label, title, text }, i) => (
            <article
              key={label}
              className={`relative overflow-hidden rounded-3xl border p-6 backdrop-blur-md transition duration-300 hover:-translate-y-0.5 ${
                i === 1
                  ? "border-gold/55 bg-gradient-to-br from-gold/20 via-white/[0.09] to-white/[0.04] shadow-[0_26px_65px_-30px_rgba(0,0,0,0.7)]"
                  : "border-gold/22 bg-white/[0.05] hover:border-gold/40"
              }`}
            >
              <span
                className={`grid size-11 place-items-center rounded-2xl ${
                  i === 1 ? "bg-gold text-plum shadow-md" : "border border-gold/30 bg-white/10 text-gold"
                }`}
              >
                <Icon className="size-5" />
              </span>
              <p className="mt-4 text-[0.68rem] font-bold tracking-wider text-gold">
                {label}
              </p>
              <h3 className="mt-1 font-display text-lg font-bold leading-snug text-white">
                {title}
              </h3>
              <p className="mt-2.5 text-[0.82rem] leading-relaxed text-cream/80">
                {text}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map(s => (
            <div key={s.label} className="rounded-2xl border border-gold/25 bg-white/[0.06] px-4 py-5 text-center backdrop-blur-sm">
              <p className="font-display text-2xl font-bold text-gold sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-[0.72rem] font-semibold text-cream/75">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Steps() {
  return (
    <section className="section-pad bg-[#FDFBF8]">
      <div className="container">
        <SectionHead eyebrow="بنشتغل إزاي" title="4 خطوات من الفكرة للحفلة" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="relative rounded-3xl border border-gold/25 bg-white p-5 shadow-[0_14px_34px_-26px_rgba(44,22,48,0.4)] transition hover:-translate-y-0.5 hover:border-gold/55">
              <span className="absolute -top-3 left-4 rounded-full border border-gold/40 bg-plum px-2.5 py-0.5 text-[0.64rem] font-bold text-gold shadow-xs">
                0{i + 1}
              </span>
              <span className="grid size-10 place-items-center rounded-xl border border-gold/20 bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-3.5 text-sm font-bold text-plum">{title}</h3>
              <p className="mt-1.5 text-[0.78rem] leading-relaxed text-foreground/68">{text}</p>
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
        <SectionHead eyebrow="آراء العملاء" title="عائلات وعرايس احتفلوا معانا" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {testimonials.map(t => (
            <figure key={t.name} className="card-soft border-gold/25 p-6">
              <Quote className="size-5 text-gold" />
              <blockquote className="mt-3 text-[0.86rem] leading-relaxed text-foreground/80">“{t.text}”</blockquote>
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
                    <Star key={i} className="size-3.5 fill-[#C9A46A] text-[#C9A46A]" />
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
    <section id="faq" className="section-pad bg-white/55">
      <div className="container grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <SectionHead eyebrow="أسئلة شائعة" title="كل اللي محتاجة تعرفيه قبل الحجز" center={false} />
          <div className="mt-5 rounded-3xl border border-gold/30 bg-white p-5 shadow-xs">
            <p className="text-sm font-bold text-plum">سؤالك مش موجود؟</p>
            <p className="mt-1 text-[0.78rem] text-foreground/68">ابعتي لنا على واتساب وهنرد عليكي في نفس اليوم.</p>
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
              className="group rounded-2xl border border-border/80 bg-white px-4 py-3.5 open:border-primary/30"
              open={i === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[0.86rem] font-bold text-plum">
                {f.q}
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2.5 text-[0.8rem] leading-relaxed text-foreground/68">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact({ studioSummary }: { studioSummary: string }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    event: eventTypes[0].label,
    date: "",
    place: "",
    guests: "40",
    notes: "",
    includeDesign: true,
  });
  const [sent, setSent] = useState(false);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const isShortNotice = useMemo(() => {
    if (!form.date) return false;
    const chosen = new Date(form.date + "T00:00:00");
    const minDate = new Date();
    minDate.setHours(0, 0, 0, 0);
    minDate.setDate(minDate.getDate() + 14);
    return chosen < minDate;
  }, [form.date]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.date) {
      toast.error("محتاجين الاسم ورقم الموبايل وتاريخ المناسبة");
      return;
    }
    const msg = [
      "طلب حجز جديد — Land of Balloons",
      `الاسم: ${form.name}`,
      `الموبايل: ${form.phone}`,
      `نوع المناسبة: ${form.event}`,
      `التاريخ: ${form.date}`,
      `المكان في إسكندرية: ${form.place || "لسه مش محدد"}`,
      `عدد الضيوف: ${form.guests}`,
      form.notes ? `ملاحظات: ${form.notes}` : "",
      form.includeDesign && studioSummary ? `\n--- تفاصيل التصميم المختار من الاستوديو ---\n${studioSummary}` : "",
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
        <div className="overflow-hidden rounded-[2rem] border border-gold/25 bg-white shadow-[0_30px_70px_-50px_rgba(44,22,48,0.5)]">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative bg-plum p-6 text-cream sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-[#8E5E93]/50 blur-3xl" aria-hidden="true" />
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[0.68rem] font-semibold text-gold">
                <CalendarCheck className="size-3.5" /> احجزي تاريخك في إسكندرية
              </span>
              <h2 className="mt-4 font-display text-2xl leading-snug text-white sm:text-3xl">
                ابعتيلنا تفاصيل مناسبتك
              </h2>
              <p className="mt-2.5 text-[0.82rem] leading-relaxed text-cream/75">
                اكتبي البيانات وهنفتحلك واتساب برسالة منظمة جاهزة — وتقدري ترفقي معاها تصميمك من الاستوديو بضغطة واحدة.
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
                  <span className="text-cream/85">{site.address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 size-4 text-[#E4C89A]" />
                  <span className="text-cream/80">{site.workingHours}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CalendarCheck className="mt-0.5 size-4 text-[#E4C89A]" />
                  <span className="text-cream/85">{site.leadTime}</span>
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
                <Field label="المنطقة / القاعة في إسكندرية">
                  <input value={form.place} onChange={update("place")} placeholder="مثال: سموحة، سيدي جابر، كفر عبده..." className="input" />
                </Field>
                <Field label="عدد الضيوف">
                  <input value={form.guests} onChange={update("guests")} inputMode="numeric" className="input" />
                </Field>
              </div>

              {isShortNotice && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-[0.73rem] font-semibold text-amber-900">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  <span>
                    ملحوظة: التاريخ المختار أقل من أسبوعين — ابعتيلنا الطلب على واتساب برضه وهنشوف فورًا لو فيه إمكانية للتجهيز.
                  </span>
                </div>
              )}

              <div className="mt-3.5">
                <Field label="تفاصيل إضافية (اختياري)">
                  <textarea
                    value={form.notes}
                    onChange={update("notes")}
                    rows={3}
                    placeholder="مثال: عايزة خلفية قطيفة موف مع نيون باسم ليلى وتورتة..."
                    className="input resize-none"
                  />
                </Field>
              </div>

              {studioSummary && (
                <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-xl border border-primary/15 bg-primary/5 px-3.5 py-2.5 text-xs font-semibold text-plum">
                  <input
                    type="checkbox"
                    checked={form.includeDesign}
                    onChange={e => setForm(prev => ({ ...prev, includeDesign: e.target.checked }))}
                    className="size-4 accent-[#6B3F6F]"
                  />
                  إرفاق تفاصيل التصميم والخامات المختارة من استوديو التصميم تلقائيًا
                </label>
              )}

              <button
                type="submit"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:brightness-110"
              >
                <Send className="size-4" />
                ابعتي طلب الحجز على واتساب
              </button>
              <p className="mt-2.5 text-center text-[0.68rem] text-muted-foreground">
                {sent ? "تم فتح واتساب — لو مش اتفتح، ابعتي على الرقم مباشرة." : "بالضغط على الزر هيتم فتح واتساب برسالة جاهزة ومنظمة."}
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
      <span className="mb-1.5 block text-[0.72rem] font-bold text-foreground/75">{label}</span>
      {children}
    </label>
  );
}

function FloatingWhatsApp() {
  return (
    <a
      href={waLink("مرحبًا Land of Balloons، عايزة أستفسر عن تنظيم مناسبة.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل على واتساب"
      className="fixed bottom-5 left-5 z-40 hidden place-items-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105 lg:grid"
      style={{ width: "3.3rem", height: "3.3rem" }}
    >
      <MessageCircle className="size-6" />
    </a>
  );
}

function MobileActionBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-cream/95 px-3 py-2 shadow-[0_-8px_24px_-12px_rgba(44,22,48,0.35)] backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2">
        <a
          href="#design"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-sm"
        >
          <Palette className="size-3.5" />
          صمّمي ديكورك
        </a>
        <a
          href={waLink("مرحبًا Land of Balloons، عايزة أستفسر عن تنظيم مناسبة.")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-sm"
        >
          <MessageCircle className="size-3.5" />
          واتساب
        </a>
      </div>
    </div>
  );
}
