"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useLocale } from "@/lib/i18n";

/** Dark blue band at the top of every inner page. */
export function PageHero({
  title,
  intro,
  kicker,
  crumbs = [],
  children,
}: {
  title: string;
  intro?: string;
  kicker?: string;
  crumbs?: { label: string; path?: string }[];
  children?: ReactNode;
}) {
  const { t, href, dir } = useLocale();
  const Sep = dir === "rtl" ? ChevronLeft : ChevronRight;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-deep via-brand to-night pb-20 pt-36 text-white md:pb-24 md:pt-44">
      <div className="grid-pattern absolute inset-0" aria-hidden />
      <div className="anim-drift absolute -top-24 end-[-6rem] h-80 w-80 rounded-full bg-white/10 blur-3xl" aria-hidden />
      <div
        className="anim-drift absolute bottom-[-8rem] start-[-4rem] h-72 w-72 rounded-full bg-brand-600/60 blur-3xl"
        style={{ animationDelay: "-6s" }}
        aria-hidden
      />
      <div className="container-x relative">
        <nav className="anim-rise flex flex-wrap items-center gap-1.5 text-sm text-white/70" aria-label="breadcrumb">
          <Link href={href()} className="hover:text-white">
            {t.nav.home}
          </Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1.5">
              <Sep className="h-3.5 w-3.5" />
              {c.path ? (
                <Link href={href(c.path)} className="hover:text-white">
                  {c.label}
                </Link>
              ) : (
                <span className="text-white/90">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
        {kicker && (
          <p className="anim-rise mt-6 inline-block rounded-full bg-white/12 px-4 py-1 text-sm" style={{ ["--delay" as string]: "80ms" }}>
            {kicker}
          </p>
        )}
        <h1
          className="anim-rise mt-4 max-w-4xl text-4xl font-bold md:text-5xl lg:text-[3.4rem]"
          style={{ ["--delay" as string]: "140ms" }}
        >
          {title}
        </h1>
        {intro && (
          <p className="anim-rise mt-5 max-w-2xl text-lg text-white/80" style={{ ["--delay" as string]: "220ms" }}>
            {intro}
          </p>
        )}
        {children && (
          <div className="anim-rise mt-8" style={{ ["--delay" as string]: "300ms" }}>
            {children}
          </div>
        )}
      </div>
      <svg className="absolute inset-x-0 bottom-[-1px] h-12 w-full text-white md:h-16" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden>
        <path fill="currentColor" d="M0 80V46c180-34 360-46 540-30s330 46 520 40 260-34 380-46v70Z" />
      </svg>
    </section>
  );
}

export function SectionHead({
  kicker,
  title,
  text,
  action,
  center = false,
  light = false,
}: {
  kicker: string;
  title: string;
  text?: string;
  action?: ReactNode;
  center?: boolean;
  light?: boolean;
}) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-6 ${center ? "flex-col items-center text-center" : ""}`}>
      <div className={center ? "max-w-2xl" : "max-w-2xl"}>
        <p className={`flex items-center gap-3 text-sm font-semibold ${center ? "justify-center" : ""} ${light ? "text-white/75" : "text-brand"}`}>
          <span className={`h-[2px] w-8 rounded ${light ? "bg-white/60" : "bg-brand"}`} />
          {kicker}
        </p>
        <h2 className={`mt-3 text-3xl font-bold md:text-[2.6rem] ${light ? "text-white" : "text-ink"}`}>{title}</h2>
        {text && <p className={`mt-4 text-lg ${light ? "text-white/75" : "text-muted"}`}>{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function Missing() {
  const { t, href } = useLocale();
  return (
    <>
      <PageHero title={t.common.notFound} intro={t.common.notFoundText} />
      <div className="container-x py-20 text-center">
        <Link href={href()} className="btn btn-primary">
          {t.common.backHome}
        </Link>
      </div>
    </>
  );
}
