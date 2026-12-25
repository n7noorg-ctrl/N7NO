"use client";

import { CalendarDays, ClipboardList, FileCheck2, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Card, CardHead, PageTitle, StatusPill } from "@/components/admin/ui";
import { useLocale } from "@/lib/i18n";
import { useStore } from "@/lib/admin-store";
import { activeCount, displayPhone, formatDate, isLive } from "@/lib/utils";

export default function DashboardPage() {
  const { t, tr, locale, href } = useLocale();
  const { db, now, user } = useStore();
  const d = t.a.dash;

  const events = db.items.filter((i) => i.kind === "events" && i.status !== "archived");
  const upcoming = events.filter((e) => new Date(e.endsAt || e.startsAt || 0).getTime() >= now);
  const confirmed = db.registrations.filter((r) => r.status === "confirmed");
  const published = db.items.filter((i) => isLive(i, now)).length;
  const scheduled = db.items.filter((i) => i.status === "scheduled" && !isLive(i, now));
  const recent = [...confirmed].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
  const audit = t.a.audit as Record<string, string>;

  const stats: { label: string; value: number; icon: LucideIcon; path: string }[] = [
    { label: d.upcoming, value: upcoming.length, icon: CalendarDays, path: "/admin/events" },
    { label: d.regs, value: confirmed.length, icon: ClipboardList, path: "/admin/events" },
    { label: d.participants, value: db.participants.length, icon: Users, path: "/admin/participants" },
    { label: d.published, value: published, icon: FileCheck2, path: "/admin/news" },
  ];

  return (
    <>
      <PageTitle title={`${d.hello}، ${user?.name ?? ""}`.replace("،", locale === "ar" ? "،" : ",")} intro={d.title} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <Link
            key={s.label}
            href={href(s.path)}
            className="anim-rise card-lift flex items-center gap-4 rounded-2xl border border-line bg-white p-5"
            style={{ ["--delay" as string]: `${i * 70}ms` }}
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-sky text-brand">
              <s.icon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-display text-3xl font-bold leading-none text-ink" dir="ltr">
                {s.value}
              </p>
              <p className="mt-1.5 text-sm text-muted">{s.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHead title={d.regsByEvent} />
          <ul className="space-y-5 p-5">
            {events.map((e) => {
              const count = activeCount(e.id, db.registrations);
              const max = e.capacity || Math.max(10, ...events.map((x) => activeCount(x.id, db.registrations)));
              const pct = Math.min(100, Math.round((count / max) * 100));
              return (
                <li key={e.id}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <Link href={href(`/admin/events/${e.id}/registrations`)} className="truncate font-semibold text-ink hover:text-brand">
                      {tr(e.title)}
                    </Link>
                    <span className="shrink-0 text-muted">
                      <b className="text-ink" dir="ltr">
                        {count}
                      </b>
                      {e.capacity ? (
                        <>
                          {" "}
                          {d.of} <span dir="ltr">{e.capacity}</span>
                        </>
                      ) : null}
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sky">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${e.capacity && count >= e.capacity ? "bg-amber-500" : "bg-brand"}`}
                      style={{ width: `${Math.max(pct, count ? 3 : 0)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <CardHead title={d.scheduled} />
          {scheduled.length ? (
            <ul className="divide-y divide-line">
              {scheduled.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{tr(i.title)}</p>
                    <p className="text-xs text-muted">
                      {t.a.kinds[i.kind]} · {formatDate(i.publishAt, locale, true)}
                    </p>
                  </div>
                  <StatusPill status="scheduled" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-sm text-muted">{d.noScheduled}</p>
          )}
        </Card>

        <Card>
          <CardHead title={d.recentRegs} />
          <ul className="divide-y divide-line">
            {recent.map((r) => {
              const p = db.participants.find((x) => x.id === r.participantId);
              const e = db.items.find((x) => x.id === r.eventId);
              return (
                <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{p?.name}</p>
                    <p className="truncate text-xs text-muted">{e ? tr(e.title) : ""}</p>
                  </div>
                  <div className="shrink-0 text-end text-xs text-muted">
                    <p dir="ltr">{p ? displayPhone(p.phone) : ""}</p>
                    <p>{formatDate(r.createdAt, locale)}</p>
                  </div>
                </li>
              );
            })}
            {recent.length === 0 && <li className="p-5 text-sm text-muted">{t.a.regs.empty}</li>}
          </ul>
        </Card>

        <Card>
          <CardHead title={d.activity} />
          <ul className="divide-y divide-line">
            {db.audit.slice(0, 7).map((a) => (
              <li key={a.id} className="px-5 py-3.5 text-sm">
                <p>
                  <b>{a.user}</b> · {audit[a.action] ?? a.action}
                  {a.target && a.target !== "—" ? ` · ${a.target}` : ""}
                </p>
                <p className="text-xs text-muted">{formatDate(a.at, locale, true)}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
