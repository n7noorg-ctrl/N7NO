"use client";

import {
  Archive,
  BookOpen,
  CalendarDays,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  PanelsTopLeft,
  Settings,
  Sprout,
  UserCog,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useLocale } from "@/lib/i18n";
import { useStore } from "@/lib/admin-store";

export function AdminShell({ children }: { children: ReactNode }) {
  const { t, locale, href } = useLocale();
  const { user, logout, busy } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const groups: { title: string; links: { path: string; label: string; icon: LucideIcon }[] }[] = [
    {
      title: "",
      links: [{ path: "/admin/dashboard", label: t.a.nav.dashboard, icon: LayoutDashboard }],
    },
    {
      title: t.a.nav.content,
      links: [
        { path: "/admin/website", label: t.a.nav.website, icon: PanelsTopLeft },
        { path: "/admin/pages", label: t.a.nav.pages, icon: FileText },
        { path: "/admin/news", label: t.a.nav.news, icon: Megaphone },
        { path: "/admin/programs", label: t.a.nav.programs, icon: Sprout },
        { path: "/admin/publications", label: t.a.nav.publications, icon: BookOpen },
        { path: "/admin/media", label: t.a.nav.media, icon: ImageIcon },
        { path: "/admin/archive", label: t.a.nav.archive, icon: Archive },
      ],
    },
    {
      title: t.a.nav.people,
      links: [
        { path: "/admin/events", label: t.a.nav.events, icon: CalendarDays },
        { path: "/admin/participants", label: t.a.nav.participants, icon: Users },
      ],
    },
    {
      title: t.a.nav.system,
      links: [
        { path: "/admin/users", label: t.a.nav.users, icon: UserCog },
        { path: "/admin/settings", label: t.a.nav.settings, icon: Settings },
      ],
    },
  ];

  const other = locale === "ar" ? "en" : "ar";
  const otherHref = pathname.replace(/^\/(ar|en)/, `/${other}`);

  const sidebar = (
    <div className="flex h-full flex-col bg-night text-white/75">
      <div className="flex h-16 items-center justify-between px-5">
        <Link href={href("/admin/dashboard")}>
          <Image src="/brand/logo-white.png" alt="Nahnu" width={605} height={220} className="h-10 w-auto" />
        </Link>
        <button type="button" className="lg:hidden" onClick={() => setOpen(false)} aria-label={t.common.close}>
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {groups.map((g, gi) => (
          <div key={gi}>
            {g.title && <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/40">{g.title}</p>}
            <ul className="space-y-0.5">
              {g.links.map((l) => {
                const active = pathname.startsWith(href(l.path));
                return (
                  <li key={l.path}>
                    <Link
                      href={href(l.path)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active ? "bg-brand text-white shadow-lg" : "hover:bg-white/8 hover:text-white"
                      }`}
                    >
                      <l.icon className="h-[18px] w-[18px] shrink-0" />
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-xl px-3 py-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-white">{user.name.slice(0, 1)}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-white/50" dir="ltr">
              {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.replace(href("/admin/login"));
              router.refresh();
            }}
            aria-label={t.a.nav.logout}
            title={t.a.nav.logout}
            className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10 hover:text-white"
          >
            <LogOut className="flip-rtl h-[18px] w-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-mist">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="anim-fade fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-night/60" aria-label={t.common.close} onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 start-0 w-72 max-w-[85vw]">{sidebar}</aside>
        </div>
      )}

      <div className="lg:ps-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-white/90 px-4 backdrop-blur md:px-8">
          <button type="button" className="grid h-10 w-10 place-items-center rounded-lg text-ink lg:hidden" onClick={() => setOpen(true)} aria-label={t.nav.menu}>
            <Menu className="h-6 w-6" />
          </button>
          {busy && <span className="h-5 w-5 animate-spin rounded-full border-2 border-sky border-t-brand" aria-hidden />}
          <div className="ms-auto flex items-center gap-2">
            <Link href={otherHref} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-sm font-medium text-brand hover:border-brand">
              <Globe className="h-4 w-4" />
              {t.nav.other}
            </Link>
            <Link
              href={href()}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-sm font-medium text-white hover:bg-brand-600"
            >
              <ExternalLink className="h-4 w-4" />
              {t.a.nav.viewSite}
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
