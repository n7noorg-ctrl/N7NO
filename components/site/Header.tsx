"use client";

import { Globe, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n";
import { useSite } from "@/lib/site-store";

export function Header() {
  const { t, tr, locale, href } = useLocale();
  const { settings } = useSite();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // The menu is edited by staff under Website → Menu.
  const links = settings.nav.map((n) => {
    const external = /^https?:\/\//i.test(n.href);
    return { id: n.id, path: n.href, url: external ? n.href : href(n.href), external, label: tr(n.label) };
  });

  const other = locale === "ar" ? "en" : "ar";
  const otherHref = pathname.replace(/^\/(ar|en)/, `/${other}`);
  const isActive = (path: string) => (path === "/" || path === "" ? pathname === href() : pathname.startsWith(href(path)));
  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid ? "bg-white/95 shadow-[0_10px_30px_-18px_rgba(6,50,107,.45)] backdrop-blur" : "bg-transparent"
      }`}
    >
      <div className={`container-x flex items-center justify-between gap-4 transition-all duration-500 ${solid ? "h-16" : "h-20"}`}>
        <Link href={href()} className="relative flex shrink-0 items-center" aria-label={t.nav.home}>
          <Image
            src={solid ? "/brand/logo-blue.png" : "/brand/logo-white.png"}
            alt="نحن للتحول الديمقراطي والتنمية المستدامة"
            width={605}
            height={220}
            priority
            className={`w-auto transition-all duration-500 ${solid ? "h-10" : "h-12"}`}
          />
        </Link>

        <nav className={`hidden items-center gap-7 text-[0.95rem] font-medium lg:flex ${solid ? "text-ink" : "text-white"}`}>
          {links.map((l) => (
            <Link
              key={l.id}
              href={l.url}
              {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              aria-current={!l.external && isActive(l.path) ? "page" : undefined}
              className="nav-link"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={otherHref}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              solid ? "border-line text-brand hover:border-brand" : "border-white/40 text-white hover:bg-white/10"
            }`}
          >
            <Globe className="h-4 w-4" />
            {t.nav.other}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={t.nav.menu}
            aria-expanded={open}
            className={`grid h-10 w-10 place-items-center rounded-full lg:hidden ${solid ? "text-brand" : "text-white"}`}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <div
        aria-hidden
        className="absolute bottom-0 start-0 h-[3px] w-full origin-left bg-brand transition-opacity rtl:origin-right"
        style={{ transform: `scaleX(${progress})`, opacity: scrolled ? 1 : 0 }}
      />

      {open && (
        <nav className="anim-fade h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-white px-5 py-6 lg:hidden">
          <ul className="space-y-1">
            {links.map((l, i) => (
              <li key={l.id} className="anim-rise" style={{ ["--delay" as string]: `${i * 45}ms` }}>
                <Link
                  href={l.url}
                  {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={`block rounded-xl px-4 py-3 text-lg font-medium ${
                    !l.external && isActive(l.path) ? "bg-sky text-brand" : "text-ink hover:bg-mist"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
