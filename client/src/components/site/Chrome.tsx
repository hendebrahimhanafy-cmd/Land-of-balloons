import { useEffect, useState } from "react";
import { Facebook, Instagram, Menu, MessageCircle, Phone, Users, X } from "lucide-react";
import { site } from "@/data/site";

export function Logo({ compact = false, large = false }: { compact?: boolean; large?: boolean }) {
  const box = large ? "h-[4.5rem] w-[4.5rem]" : "h-12 w-12";
  return (
    <a href="#top" className="flex items-center gap-2.5" aria-label={`${site.brandEn} — الرئيسية`}>
      {site.logoUrl ? (
        <img
          src={site.logoUrl}
          alt={`${site.brandEn} — ${site.brandAr}`}
          className={`${box} shrink-0 rounded-full object-cover shadow-sm ring-1 ring-black/5`}
        />
      ) : (
        <span className={`relative grid ${box} shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#6B3F6F] via-[#8E5E93] to-[#C9A46A] shadow-sm`}>
          <svg viewBox="0 0 40 40" className="size-7" aria-hidden="true">
            <ellipse cx="15" cy="15" rx="6.4" ry="7.6" fill="#fff" opacity="0.95" />
            <ellipse cx="25" cy="12" rx="5.2" ry="6.2" fill="#F3E3F5" opacity="0.9" />
            <ellipse cx="21" cy="22" rx="5.8" ry="6.9" fill="#FBF6F1" opacity="0.85" />
            <path d="M15 22.8 L15 30 M25 18.4 L25 28 M21 29 L21 34" stroke="#3B1F3F" strokeWidth="1.3" opacity="0.55" />
          </svg>
        </span>
      )}
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.05rem] font-bold tracking-tight text-plum sm:text-lg">
          {site.brandEn}
        </span>
        {!compact && (
          <span className="mt-1 text-[0.62rem] font-semibold tracking-[0.18em] text-primary/70">
            {site.brandAr}
          </span>
        )}
      </span>
    </a>
  );
}

const navLinks = [
  { href: "#services", label: "خدماتنا" },
  { href: "#design", label: "صمّم ديكورك" },
  { href: "#mission", label: "هدفنا ورؤيتنا" },
  { href: "#gallery", label: "أعمالنا" },
  { href: "#packages", label: "الباقات" },
  { href: "#contact", label: "تواصل" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all ${
        scrolled ? "border-b border-border/70 bg-cream/90 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="container flex h-[4.5rem] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map(l => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-2 text-[0.82rem] font-semibold text-foreground/75 transition hover:bg-primary/8 hover:text-primary"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={`tel:${site.phoneIntl}`}
            className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/70 px-3.5 py-2 text-[0.8rem] font-bold text-primary transition hover:bg-white"
          >
            <Phone className="size-3.5" />
            <span dir="ltr">{site.phoneDisplay}</span>
          </a>
          <a
            href="#design"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[0.82rem] font-bold text-primary-foreground shadow-sm transition hover:brightness-110"
          >
            صمّم ديكورك
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          aria-label="القائمة"
          aria-expanded={open}
          className="grid size-10 place-items-center rounded-full border border-border bg-white/80 text-primary lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border/70 bg-cream/98 backdrop-blur-md lg:hidden">
          <div className="container flex flex-col gap-1 py-3">
            {navLinks.map(l => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground/80 hover:bg-primary/8 hover:text-primary"
              >
                {l.label}
              </a>
            ))}
            <a
              href="#design"
              onClick={() => setOpen(false)}
              className="mt-1 rounded-full bg-primary px-4 py-3 text-center text-sm font-bold text-primary-foreground"
            >
              ابدأي تصميم ديكورك
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-8 overflow-hidden bg-plum text-cream">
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
              {site.tagline}. بنصمم وننفذ ديكورات أعياد الميلاد والأفراح والخطوبة والبيبي شاور وإيفنتات الشركات —
              وأهم حاجة عندنا إنك تختاري الألوان والستايل بنفسك قبل التنفيذ.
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
            <h4 className="text-sm font-bold text-cream">روابط سريعة</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/70">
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
            <h4 className="text-sm font-bold text-cream">تواصل معانا</h4>
            <ul className="mt-4 space-y-3 text-sm text-cream/75">
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 size-4 shrink-0 text-[#E4C89A]" />
                <a href={`tel:${site.phoneIntl}`} dir="ltr" className="hover:text-white">
                  {site.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-[#E4C89A]" />
                <a
                  href={`https://wa.me/${site.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  واتساب: <span dir="ltr">{site.whatsappDisplay}</span>
                </a>
              </li>
              <li className="leading-relaxed">{site.address}</li>
              <li className="leading-relaxed text-cream/60">{site.workingHours}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-cream/55 sm:flex-row">
          <p>© {new Date().getFullYear()} {site.brandEn} — كل الحقوق محفوظة.</p>
          <p>صُنع بحب في مصر 🇪🇬</p>
        </div>
      </div>
    </footer>
  );
}
