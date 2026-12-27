import { useEffect, useState } from "react";
import { Facebook, Instagram, Menu, MessageCircle, Palette, Phone, Users, X } from "lucide-react";
import { site, waLink } from "@/data/site";

export function Logo({ compact = false, large = false }: { compact?: boolean; large?: boolean }) {
  const box = large ? "h-[4.5rem] w-[4.5rem]" : "h-12 w-12";
  return (
    <a href="#top" className="flex items-center gap-2.5" aria-label={`${site.brandEn} — الرئيسية`}>
      {site.logoUrl ? (
        <img
          src={site.logoUrl}
          alt={site.brandEn}
          className={`${box} shrink-0 rounded-full object-cover shadow-sm ring-2 ring-gold/30`}
        />
      ) : (
        <span className={`relative grid ${box} shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#6B3F6F] via-[#8E5E93] to-[#C9A46A] shadow-sm`}>
          <Palette className="size-6 text-white" />
        </span>
      )}
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.08rem] font-bold tracking-tight text-plum sm:text-lg">
          {site.brandEn}
        </span>
        {!compact && (
          <span className="mt-1 text-[0.56rem] font-semibold tracking-[0.22em] text-primary/75">
            PARTY DECORE & MORE
          </span>
        )}
      </span>
    </a>
  );
}

const navLinks = [
  { href: "#services", label: "خدماتنا" },
  { href: "#design", label: "صمّمي ديكورك" },
  { href: "#reel", label: "فيديو الشغل" },
  { href: "#gallery", label: "أعمالنا" },
  { href: "#packages", label: "الباقات" },
  { href: "#mission", label: "رؤيتنا" },
  { href: "#contact", label: "احجزي" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-border/80 bg-cream/92 shadow-[0_10px_30px_-24px_rgba(44,22,48,0.45)] backdrop-blur-md"
          : "bg-cream/60 backdrop-blur-sm"
      }`}
    >
      <div className="container flex h-[4.5rem] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="التنقل الرئيسي">
          {navLinks.map(l => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-2 text-[0.8rem] font-semibold text-foreground/75 transition hover:bg-primary/8 hover:text-primary"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={`tel:${site.phoneIntl}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-white/85 px-3.5 py-2 text-[0.78rem] font-bold text-primary transition hover:border-primary/40 hover:bg-white"
          >
            <Phone className="size-3.5" />
            <span dir="ltr">{site.phoneDisplay}</span>
          </a>
          <a
            href="#design"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-[0.8rem] font-bold text-primary-foreground shadow-sm shadow-primary/20 transition hover:brightness-110"
          >
            <Palette className="size-3.5" />
            استوديو الديكور
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          aria-label="القائمة"
          aria-expanded={open}
          className="grid size-10 place-items-center rounded-full border border-border bg-white/90 text-primary shadow-sm lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border/80 bg-cream/98 shadow-xl backdrop-blur-md lg:hidden">
          <div className="container flex flex-col gap-1 py-3.5">
            {navLinks.map(l => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-foreground/85 hover:bg-primary/8 hover:text-primary"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <a
                href={`tel:${site.phoneIntl}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/25 bg-white px-3 py-2.5 text-xs font-bold text-primary"
              >
                <Phone className="size-3.5" />
                <span dir="ltr">{site.phoneDisplay}</span>
              </a>
              <a
                href="#design"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2.5 text-xs font-bold text-primary-foreground"
              >
                <Palette className="size-3.5" />
                صمّمي ديكورك
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-8 overflow-hidden bg-plum pb-20 text-cream lg:pb-0">
      <div className="h-1 w-full bg-gradient-to-r from-transparent via-gold/70 to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 opacity-40" aria-hidden="true">
        <div className="absolute -right-24 -top-24 size-72 rounded-full bg-[#8E5E93] blur-3xl" />
        <div className="absolute -left-16 bottom-0 size-64 rounded-full bg-[#C9A46A]/40 blur-3xl" />
      </div>

      <div className="container relative py-14">
        <div className="grid gap-10 md:grid-cols-[1.3fr_0.8fr_1fr]">
          <div>
            <div className="w-fit rounded-3xl bg-cream/95 px-3.5 py-3 shadow-lg">
              <Logo large />
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/75">
              {site.tagline}. بنصمم وننفذ ديكورات أعياد الميلاد والأفراح والخطوبة والبيبي شاور وإيفنتات الشركات في
              الإسكندرية — بخامات فاخرة وتصميم تختاريه بنفسك قبل التنفيذ.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={site.social.facebookPage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-white/20"
              >
                <Facebook className="size-4" /> صفحة الفيسبوك
              </a>
              <a
                href={site.social.facebookGroup}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-white/20"
              >
                <Users className="size-4" /> الجروب
              </a>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-white/20"
              >
                <Instagram className="size-4" /> انستجرام
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-gold">روابط سريعة</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/75">
              {navLinks.map(l => (
                <li key={l.href}>
                  <a href={l.href} className="transition hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#faq" className="transition hover:text-white">
                  أسئلة شائعة
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-gold">تواصل وحجز — الإسكندرية</h4>
            <ul className="mt-4 space-y-3 text-sm text-cream/80">
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 size-4 shrink-0 text-[#E4C89A]" />
                <a href={`tel:${site.phoneIntl}`} dir="ltr" className="hover:text-white">
                  {site.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-[#E4C89A]" />
                <a
                  href={waLink("أهلًا Land of Balloons 👋 عايزة أستفسر عن تنظيم مناسبة.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  واتساب: <span dir="ltr">{site.whatsappDisplay}</span>
                </a>
              </li>
              <li className="leading-relaxed">{site.address}</li>
              <li className="leading-relaxed text-cream/65">{site.workingHours}</li>
              <li className="rounded-xl border border-gold/25 bg-white/5 px-3 py-2 text-xs text-gold">
                {site.leadTime}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-cream/55 sm:flex-row">
          <p>© {new Date().getFullYear()} {site.brandEn} — كل الحقوق محفوظة.</p>
          <p>الإسكندرية، مصر</p>
        </div>
      </div>
    </footer>
  );
}
