"use client";

import { CalendarDays, Clock, Hourglass, MapPin, Users, Video } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Arrow, StateBadge } from "@/components/site/Cards";
import { Cover } from "@/components/site/Cover";
import { Missing, PageHero } from "@/components/site/PageHero";
import { Body } from "@/components/site/Body";
import { Reveal } from "@/components/site/Reveal";
import { useLocale } from "@/lib/i18n";
import { useLiveBySlug } from "@/lib/site-store";
import { useSite } from "@/lib/site-store";
import { formatDate, formatTime, regState } from "@/lib/utils";

export function EventView() {
  const { slug } = useParams<{ slug: string }>();
  const { t, tr, locale, href } = useLocale();
  const { counts, now } = useSite();
  const event = useLiveBySlug("events", slug);
  if (!event) return <Missing />;

  const count = counts[event.id] ?? 0;
  const state = regState(event, count, now);
  const left = event.capacity ? Math.max(0, event.capacity - count) : null;
  const pct = event.capacity ? Math.min(100, Math.round((count / event.capacity) * 100)) : 0;

  const rows = [
    { icon: CalendarDays, label: t.events.when, value: formatDate(event.startsAt, locale) },
    {
      icon: Clock,
      label: t.events.libyaTime,
      value: `${formatTime(event.startsAt, locale)}${event.endsAt ? ` – ${formatTime(event.endsAt, locale)}` : ""}`,
      ltr: true,
    },
    { icon: event.onlineUrl ? Video : MapPin, label: t.events.where, value: tr(event.venue) },
    ...(event.deadline ? [{ icon: Hourglass, label: t.events.deadline, value: formatDate(event.deadline, locale, true) }] : []),
  ];

  return (
    <>
      <PageHero
        title={tr(event.title)}
        intro={tr(event.summary)}
        kicker={tr(event.category)}
        crumbs={[{ label: t.nav.events, path: "/events" }, { label: tr(event.title) }]}
      >
        <StateBadge state={state} solid />
      </PageHero>

      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1fr_22rem]">
        <Reveal>
          <div className="aspect-[16/8] overflow-hidden rounded-3xl">
            <Cover item={event} eager />
          </div>
          <Body value={event.body} className="mt-10" />
        </Reveal>

        <aside>
          <Reveal delay={150}>
            <div className="sticky top-24 overflow-hidden rounded-3xl border border-line bg-white shadow-[0_30px_60px_-40px_rgba(6,50,107,.6)]">
              <div className="bg-mist px-6 py-5">
                <StateBadge state={state} />
              </div>
              <ul className="space-y-5 px-6 py-6">
                {rows.map((r) => (
                  <li key={r.label} className="flex items-start gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky text-brand">
                      <r.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs text-muted">{r.label}</p>
                      <p className="font-semibold text-ink">
                        {r.ltr ? <span dir="ltr">{r.value}</span> : r.value}
                      </p>
                    </div>
                  </li>
                ))}
                <li className="flex items-start gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky text-brand">
                    <Users className="h-5 w-5" />
                  </span>
                  <div className="flex-1">
                    <p className="text-xs text-muted">{t.events.seats}</p>
                    {event.capacity ? (
                      <>
                        <p className="font-semibold text-ink">
                          <span dir="ltr">{left}</span> {t.events.seatsLeft}
                        </p>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-sky">
                          <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${pct}%` }} />
                        </div>
                      </>
                    ) : (
                      <p className="font-semibold text-ink">{t.events.unlimited}</p>
                    )}
                  </div>
                </li>
              </ul>
              <div className="border-t border-line p-6">
                {state === "open" ? (
                  <Link href={href(`/events/${event.slug}/register`)} className="btn btn-primary w-full">
                    {t.events.register}
                    <Arrow />
                  </Link>
                ) : (
                  <p className="rounded-xl bg-mist px-4 py-3 text-center text-sm text-muted">{t.reg.closedText[state]}</p>
                )}
                {event.onlineUrl && (
                  <a href={event.onlineUrl} target="_blank" rel="noreferrer" className="btn btn-outline mt-3 w-full">
                    <Video className="h-4 w-4" />
                    {t.events.joinLink}
                  </a>
                )}
              </div>
            </div>
          </Reveal>
        </aside>
      </section>
    </>
  );
}
