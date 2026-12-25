"use client";

import { ArrowUp, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n";
import { useSite } from "@/lib/site-store";

export function Footer() {
  const { t, tr, href } = useLocale();
  const { settings: s, pages: extraPages, now } = useSite();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { path: "/about", label: t.nav.about },
    { path: "/our-work", label: t.nav.work },
    { path: "/events", label: t.nav.events },
    { path: "/news", label: t.nav.news },
    { path: "/publications", label: t.nav.publications },
    { path: "/contact", label: t.nav.contact },
    ...extraPages.map((p) => ({ path: `/p/${p.slug}`, label: tr(p.title) })),
  ];

  return (
    <footer className="relative overflow-hidden bg-night text-white/80">
      <div className="grid-pattern absolute inset-0 opacity-60" aria-hidden />
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Image src="/brand/logo-white.png" alt={tr(s.orgName)} width={605} height={220} className="h-16 w-auto" />
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">{tr(s.footerNote)}</p>
        </div>

        <div>
          <h2 className="text-base font-semibold text-white">{t.footer.links}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
            {links.map((l) => (
              <li key={l.path}>
                <Link href={href(l.path)} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-base font-semibold text-white">{t.footer.contact}</h2>
          <ul className="mt-5 space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-white/50" />
              {tr(s.address)}
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-white/50" />
              <a href={`tel:${s.phone.replace(/\s/g, "")}`} dir="ltr" className="hover:text-white">
                {s.phone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-white/50" />
              <a href={`mailto:${s.email}`} dir="ltr" className="hover:text-white">
                {s.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/50 sm:flex-row">
          <p>
            © <span dir="ltr">{new Date(now).getFullYear()}</span> {tr(s.orgName)} · {t.footer.rights}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label={t.common.top}
        className={`fixed bottom-6 end-6 z-40 grid h-12 w-12 place-items-center rounded-full bg-brand text-white shadow-lg transition-all duration-500 hover:bg-brand-600 ${
          showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <ArrowUp className="h-5 w-5" />
      </button>
    </footer>
  );
}
