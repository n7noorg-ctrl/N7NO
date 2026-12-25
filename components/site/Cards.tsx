"use client";

import { ArrowLeft, ArrowRight, CalendarDays, Download, FileText, MapPin, Video } from "lucide-react";
import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { formatBytes } from "@/lib/media";
import { useMediaById, useSite } from "@/lib/site-store";
import type { Item } from "@/lib/types";
import { dateParts, formatDate, formatTime, regState, type RegState } from "@/lib/utils";
import { Cover } from "./Cover";

export function Arrow({ className = "h-4 w-4" }: { className?: string }) {
  const { dir } = useLocale();
  return dir === "rtl" ? <ArrowLeft className={className} /> : <ArrowRight className={className} />;
}

const stateStyle: Record<RegState, string> = {
  open: "bg-leaf/12 text-leaf ring-leaf/30",
  closed: "bg-slate-100 text-slate-600 ring-slate-300",
  full: "bg-amber-50 text-amber-700 ring-amber-300",
  deadline: "bg-amber-50 text-amber-700 ring-amber-300",
  ended: "bg-slate-100 text-slate-600 ring-slate-300",
};

export function StateBadge({ state, solid = false }: { state: RegState; solid?: boolean }) {
  const { t } = useLocale();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
        solid ? "bg-white text-ink ring-white" : stateStyle[state]
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${state === "open" ? "bg-leaf" : state === "full" || state === "deadline" ? "bg-amber-500" : "bg-slate-400"}`} />
      {t.events.state[state]}
    </span>
  );
}

export function EventCard({ event }: { event: Item }) {
  const { t, tr, locale, href } = useLocale();
  const { counts, now } = useSite();
  const count = counts[event.id] ?? 0;
  const state = regState(event, count, now);
  const d = dateParts(event.startsAt, locale);
  const left = event.capacity ? Math.max(0, event.capacity - count) : null;

  return (
    <Link href={href(`/events/${event.slug}`)} className="card-lift group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Cover item={event} className="cover-zoom" />
        <div className="absolute start-4 top-4 rounded-2xl bg-white px-3.5 py-2 text-center shadow-lg">
          <div className="font-display text-2xl font-bold leading-none text-brand">{d.day}</div>
          <div className="mt-1 text-xs font-medium text-muted">{d.month}</div>
        </div>
        <div className="absolute bottom-4 start-4">
          <StateBadge state={state} solid />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold text-brand">{tr(event.category)}</p>
        <h3 className="mt-2 text-xl font-bold text-ink transition-colors group-hover:text-brand">{tr(event.title)}</h3>
        <ul className="mt-4 space-y-2 text-sm text-muted">
          <li className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 shrink-0 text-brand" />
            {formatDate(event.startsAt, locale)} · <span dir="ltr">{formatTime(event.startsAt, locale)}</span>
          </li>
          <li className="flex items-center gap-2">
            {event.onlineUrl ? <Video className="h-4 w-4 shrink-0 text-brand" /> : <MapPin className="h-4 w-4 shrink-0 text-brand" />}
            {tr(event.venue)}
          </li>
        </ul>
        <div className="mt-auto flex items-center justify-between pt-6 text-sm">
          <span className="link-arrow inline-flex items-center gap-2 font-semibold text-brand">
            {state === "open" ? t.events.register : t.common.readMore}
            <Arrow />
          </span>
          {state === "open" && left !== null && (
            <span className="text-xs text-muted">
              <b className="text-ink">{left}</b> {t.events.seatsLeft}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function NewsCard({ item }: { item: Item }) {
  const { t, tr, locale, href } = useLocale();
  return (
    <Link href={href(`/news/${item.slug}`)} className="card-lift group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Cover item={item} className="cover-zoom" />
        {tr(item.category) && (
          <span className="absolute start-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand">{tr(item.category)}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <time className="text-xs text-muted">{formatDate(item.publishAt || item.createdAt, locale)}</time>
        <h3 className="mt-2 text-lg font-bold text-ink transition-colors group-hover:text-brand">{tr(item.title)}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{tr(item.summary)}</p>
        <span className="link-arrow mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-brand">
          {t.common.readMore}
          <Arrow />
        </span>
      </div>
    </Link>
  );
}

export function ProgramCard({ item, index }: { item: Item; index: number }) {
  const { t, tr, href } = useLocale();
  return (
    <Link
      href={href(`/our-work/${item.slug}`)}
      className="card-lift group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-7"
    >
      <span
        aria-hidden
        className="absolute -end-10 -top-10 h-32 w-32 rounded-full bg-sky transition-transform duration-700 group-hover:scale-[4.2]"
      />
      <span className="relative font-display text-5xl font-bold text-brand/20 transition-colors duration-500 group-hover:text-brand/30" dir="ltr">
        {String(index + 1).padStart(2, "0")}
      </span>
      <p className="relative mt-6 text-xs font-semibold text-brand">{tr(item.category)}</p>
      <h3 className="relative mt-2 text-xl font-bold text-ink">{tr(item.title)}</h3>
      <p className="relative mt-3 text-sm leading-7 text-muted">{tr(item.summary)}</p>
      <span className="link-arrow relative mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-brand">
        {t.common.readMore}
        <Arrow />
      </span>
    </Link>
  );
}

export function PubCard({ item }: { item: Item }) {
  const { t, tr, locale } = useLocale();
  const file = useMediaById(item.file);
  const ext = file ? (file.name.split(".").pop() ?? "").toUpperCase().slice(0, 4) : "PDF";
  return (
    <article className="card-lift group flex h-full gap-5 rounded-3xl border border-line bg-white p-6">
      <div className="relative grid h-28 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand to-night text-white shadow-lg transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105">
        <FileText className="h-8 w-8" strokeWidth={1.4} />
        <span className="absolute bottom-2 text-[10px] font-semibold tracking-wider">{ext}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-xs font-semibold text-brand">{tr(item.category)}</p>
        <h3 className="mt-1 text-lg font-bold text-ink">{tr(item.title)}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{tr(item.summary)}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4 text-xs text-muted">
          <span>
            {formatDate(item.publishAt || item.createdAt, locale)}
            {file?.bytes ? (
              <>
                {" · "}
                <span dir="ltr">{formatBytes(file.bytes)}</span>
              </>
            ) : null}
          </span>
          {file && (
            <a
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3.5 py-1.5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
            >
              <Download className="h-4 w-4" />
              {t.common.download}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
