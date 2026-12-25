"use client";

import { Archive, ClipboardList, Eye, EyeOff, ListChecks, Pencil, Plus, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useLocale } from "@/lib/i18n";
import { useStore } from "@/lib/admin-store";
import type { Item, Kind, Status } from "@/lib/types";
import { activeCount, formatDate, isLive } from "@/lib/utils";
import { blankItem, ItemEditor } from "./ItemEditor";
import { btn, Card, Empty, PageTitle, SearchBox, StatusPill, TableWrap, td, th } from "./ui";

const publicPath: Record<Kind, string> = {
  news: "/news",
  programs: "/our-work",
  events: "/events",
  publications: "/publications",
  pages: "/p",
};

export function ContentManager({ kind }: { kind: Kind }) {
  const { t, tr, locale, href } = useLocale();
  const { db, now, setStatus, deleteItem } = useStore();
  const [filter, setFilter] = useState<Status | "all">("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<{ item: Item; isNew: boolean } | null>(null);
  const c = t.a.content;

  const all = useMemo(() => db.items.filter((i) => i.kind === kind && i.status !== "archived"), [db.items, kind]);
  const shown = all.filter((i) => {
    if (filter !== "all" && i.status !== filter) return false;
    const q = query.trim().toLowerCase();
    return !q || `${i.title.ar} ${i.title.en}`.toLowerCase().includes(q);
  });
  const counts = (s: Status) => all.filter((i) => i.status === s).length;

  return (
    <>
      <PageTitle title={t.a.nav[kind]}>
        <button type="button" className={btn.primary} onClick={() => setEditing({ item: blankItem(kind), isNew: true })}>
          <Plus className="h-4 w-4" />
          {c.new}
        </button>
      </PageTitle>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "published", "scheduled", "draft"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  filter === s ? "bg-brand text-white" : "bg-mist text-ink hover:bg-sky"
                }`}
              >
                {s === "all" ? t.common.all : t.a.status[s]}{" "}
                <span className="opacity-70" dir="ltr">
                  {s === "all" ? all.length : counts(s)}
                </span>
              </button>
            ))}
          </div>
          <SearchBox value={query} onChange={setQuery} />
        </div>

        {shown.length === 0 ? (
          <Empty title={c.emptyTitle} text={c.emptyText} />
        ) : (
          <TableWrap>
            <table className="w-full min-w-[46rem]">
              <thead className="border-b border-line bg-mist/60">
                <tr>
                  <th className={th}>{c.title}</th>
                  {kind === "events" && <th className={th}>{t.a.event.date}</th>}
                  {kind === "events" && <th className={th}>{t.a.event.regs}</th>}
                  <th className={th}>{c.status}</th>
                  <th className={th}>{c.updated}</th>
                  <th className={`${th} text-end`}>{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((i) => {
                  const live = isLive(i, now);
                  const count = kind === "events" ? activeCount(i.id, db.registrations) : 0;
                  return (
                    <tr key={i.id} className="transition-colors hover:bg-mist/50">
                      <td className={td}>
                        <button type="button" className="text-start font-semibold text-ink hover:text-brand" onClick={() => setEditing({ item: i, isNew: false })}>
                          {tr(i.title) || "—"}
                        </button>
                        {tr(i.category) && <p className="text-xs text-muted">{tr(i.category)}</p>}
                      </td>
                      {kind === "events" && <td className={`${td} whitespace-nowrap text-muted`}>{formatDate(i.startsAt, locale)}</td>}
                      {kind === "events" && (
                        <td className={td}>
                          <Link href={href(`/admin/events/${i.id}/registrations`)} className="font-semibold text-brand hover:underline" dir="ltr">
                            {count}
                            {i.capacity ? ` / ${i.capacity}` : ""}
                          </Link>
                        </td>
                      )}
                      <td className={td}>
                        <StatusPill status={i.status} />
                        {i.status === "scheduled" && (
                          <p className="mt-1 text-xs text-muted">
                            {c.goesLive} {formatDate(i.publishAt, locale, true)}
                          </p>
                        )}
                      </td>
                      <td className={`${td} whitespace-nowrap text-muted`}>{formatDate(i.updatedAt, locale)}</td>
                      <td className={td}>
                        <div className="flex items-center justify-end gap-0.5">
                          {kind === "events" && (
                            <>
                              <Link href={href(`/admin/events/${i.id}/form`)} className={btn.icon} title={t.a.event.form} aria-label={t.a.event.form}>
                                <ListChecks className="h-[18px] w-[18px]" />
                              </Link>
                              <Link href={href(`/admin/events/${i.id}/registrations`)} className={btn.icon} title={t.a.event.regs} aria-label={t.a.event.regs}>
                                <ClipboardList className="h-[18px] w-[18px]" />
                              </Link>
                            </>
                          )}
                          {live && (
                            <Link
                              href={href(kind === "publications" ? publicPath[kind] : `${publicPath[kind]}/${i.slug}`)}
                              target="_blank"
                              className={btn.icon}
                              title={c.preview}
                              aria-label={c.preview}
                            >
                              <Eye className="h-[18px] w-[18px]" />
                            </Link>
                          )}
                          <button type="button" className={btn.icon} title={t.common.edit} aria-label={t.common.edit} onClick={() => setEditing({ item: i, isNew: false })}>
                            <Pencil className="h-[18px] w-[18px]" />
                          </button>
                          {i.status === "published" ? (
                            <button type="button" className={btn.icon} title={c.unpublish} aria-label={c.unpublish} onClick={() => setStatus(i.id, "draft")}>
                              <EyeOff className="h-[18px] w-[18px]" />
                            </button>
                          ) : (
                            <button type="button" className={btn.icon} title={c.publish} aria-label={c.publish} onClick={() => setStatus(i.id, "published")}>
                              <Send className="flip-rtl h-[18px] w-[18px]" />
                            </button>
                          )}
                          <button type="button" className={btn.icon} title={c.archive} aria-label={c.archive} onClick={() => setStatus(i.id, "archived")}>
                            <Archive className="h-[18px] w-[18px]" />
                          </button>
                          <button
                            type="button"
                            className={btn.iconDanger}
                            title={t.common.delete}
                            aria-label={t.common.delete}
                            onClick={() => window.confirm(c.deleteConfirm) && deleteItem(i.id)}
                          >
                            <Trash2 className="h-[18px] w-[18px]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Card>

      {editing && <ItemEditor item={editing.item} isNew={editing.isNew} onClose={() => setEditing(null)} />}
    </>
  );
}
