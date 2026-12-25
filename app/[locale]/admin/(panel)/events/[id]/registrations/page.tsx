"use client";

import { Ban, Download, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { btn, Card, Empty, ErrorNote, Label, Modal, PageTitle, Pill, SearchBox, TableWrap, td, th } from "@/components/admin/ui";
import { StateBadge } from "@/components/site/Cards";
import { FieldInput, isMissing } from "@/components/shared/FieldInput";
import { useLocale } from "@/lib/i18n";
import { useStore } from "@/lib/admin-store";
import type { FormField, Registration } from "@/lib/types";
import { activeCount, digitsOnly, displayPhone, downloadCsv, formatDate, normalizePhone, PHONE_MAX, regState } from "@/lib/utils";

type Draft = { id: string | null; name: string; phone: string; answers: Record<string, string | boolean> };

export default function RegistrationsPage() {
  const { id } = useParams<{ id: string }>();
  const { t, tr, locale, href } = useLocale();
  const { db, now, busy, register, updateRegistration, setRegistrationStatus, deleteRegistration, logExport } = useStore();
  const event = db.items.find((i) => i.id === id && i.kind === "events");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const r = t.a.regs;

  if (!event) return <Empty title={t.common.notFound} />;
  const fields = event.fields ?? [];
  const person = (reg: Registration) => db.participants.find((p) => p.id === reg.participantId);
  const regs = db.registrations
    .filter((x) => x.eventId === event.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const q = query.trim().toLowerCase();
  const shown = regs.filter((x) => {
    const p = person(x);
    return !q || `${p?.name ?? ""} ${p?.phone ?? ""} ${p ? displayPhone(p.phone).replace(/\s/g, "") : ""}`.toLowerCase().includes(q.replace(/\s/g, ""));
  });
  const count = activeCount(event.id, db.registrations);
  const state = regState(event, count, now);

  const show = (field: FormField, value: string | boolean | undefined) => {
    if (field.type === "checkbox") return value === true ? t.common.yes : t.common.no;
    if (typeof value !== "string" || !value) return "—";
    if (field.type === "select") {
      const option = field.options.find((o) => (o.ar || o.en) === value);
      return option ? tr(option) : value;
    }
    return value;
  };

  function exportCsv() {
    if (!event) return;
    const head = [r.name, r.phone, ...fields.map((f) => tr(f.label)), r.date, r.source, r.status];
    const rows = regs.map((x) => {
      const p = person(x);
      return [
        p?.name ?? "",
        p ? displayPhone(p.phone) : "",
        ...fields.map((f) => show(f, x.answers[f.id])),
        formatDate(x.createdAt, locale, true),
        x.source === "web" ? r.web : r.admin,
        x.status === "confirmed" ? r.confirmed : r.cancelled,
      ];
    });
    downloadCsv(`${event.slug}-registrations.csv`, [head, ...rows]);
    void logExport(event.id);
  }

  async function save() {
    if (!draft || !event || busy) return;
    if (!draft.name.trim() || fields.some((f) => isMissing(f, draft.answers[f.id]))) return setError(t.reg.errRequired);
    if (!normalizePhone(draft.phone)) return setError(t.reg.errPhone);
    if (draft.id) {
      const result = await updateRegistration(draft.id, draft);
      if (result === "duplicate") return setError(r.duplicate);
      if (result === "phone") return setError(t.reg.errPhone);
      if (result !== "ok") return setError(t.reg.errRequired);
    } else {
      const result = await register(event.id, draft);
      if (!result.ok)
        return setError(
          result.reason === "duplicate" ? r.duplicate : result.reason === "full" ? r.full : result.reason === "phone" ? t.reg.errPhone : t.reg.errRequired,
        );
    }
    setDraft(null);
  }

  return (
    <>
      <PageTitle title={r.title} intro={tr(event.title)}>
        <Link href={href("/admin/events")} className={btn.outline}>
          {t.common.back}
        </Link>
        <button type="button" className={btn.outline} onClick={exportCsv} disabled={regs.length === 0}>
          <Download className="h-4 w-4" />
          {r.export}
        </button>
        <button
          type="button"
          className={btn.primary}
          onClick={() => {
            setError("");
            setDraft({ id: null, name: "", phone: "", answers: {} });
          }}
        >
          <Plus className="h-4 w-4" />
          {r.add}
        </button>
      </PageTitle>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-muted">{r.confirmed}</p>
          <p className="mt-1 font-display text-3xl font-bold" dir="ltr">
            {count}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted">{r.capacity}</p>
          <p className="mt-1 font-display text-3xl font-bold">{event.capacity ? <span dir="ltr">{event.capacity}</span> : t.events.unlimited}</p>
          {event.capacity ? (
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-sky">
              <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (count / event.capacity) * 100)}%` }} />
            </div>
          ) : null}
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted">{t.events.registration}</p>
          <div className="mt-2">
            <StateBadge state={state} />
          </div>
          {event.deadline && (
            <p className="mt-2 text-xs text-muted">
              {t.events.deadline}: {formatDate(event.deadline, locale, true)}
            </p>
          )}
        </Card>
      </div>

      {notice && (
        <div className="mb-4">
          <ErrorNote>{notice}</ErrorNote>
        </div>
      )}

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <SearchBox value={query} onChange={setQuery} placeholder={r.searchPh} />
          <p className="text-xs text-muted">{r.staffNote}</p>
        </div>
        {shown.length === 0 ? (
          <Empty title={r.empty} />
        ) : (
          <TableWrap>
            <table className="w-full">
              <thead className="border-b border-line bg-mist/60">
                <tr>
                  <th className={th}>{r.name}</th>
                  <th className={th}>{r.phone}</th>
                  {fields.map((f) => (
                    <th key={f.id} className={`${th} max-w-[9rem] !whitespace-normal`}>
                      {tr(f.label)}
                    </th>
                  ))}
                  <th className={th}>{r.date}</th>
                  <th className={th}>{r.source}</th>
                  <th className={th}>{r.status}</th>
                  <th className={`${th} text-end`}>{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((x) => {
                  const p = person(x);
                  return (
                    <tr key={x.id} className={`transition-colors hover:bg-mist/50 ${x.status === "cancelled" ? "opacity-60" : ""}`}>
                      <td className={`${td} whitespace-nowrap font-semibold`}>{p?.name}</td>
                      <td className={`${td} whitespace-nowrap`}>
                        <span dir="ltr">{p ? displayPhone(p.phone) : ""}</span>
                      </td>
                      {fields.map((f) => (
                        <td key={f.id} className={`${td} text-muted`}>
                          {show(f, x.answers[f.id])}
                        </td>
                      ))}
                      <td className={`${td} whitespace-nowrap text-muted`}>{formatDate(x.createdAt, locale)}</td>
                      <td className={td}>
                        <Pill tone={x.source === "web" ? "blue" : "gray"}>{x.source === "web" ? r.web : r.admin}</Pill>
                      </td>
                      <td className={td}>
                        <Pill tone={x.status === "confirmed" ? "green" : "amber"}>{x.status === "confirmed" ? r.confirmed : r.cancelled}</Pill>
                      </td>
                      <td className={td}>
                        <div className="flex items-center justify-end gap-0.5">
                          <button
                            type="button"
                            className={btn.icon}
                            title={r.edit}
                            aria-label={r.edit}
                            onClick={() => {
                              setError("");
                              setDraft({ id: x.id, name: p?.name ?? "", phone: p ? displayPhone(p.phone) : "", answers: { ...x.answers } });
                            }}
                          >
                            <Pencil className="h-[18px] w-[18px]" />
                          </button>
                          {x.status === "confirmed" ? (
                            <button type="button" className={btn.icon} title={r.cancel} aria-label={r.cancel} onClick={() => setRegistrationStatus(x.id, "cancelled")}>
                              <Ban className="h-[18px] w-[18px]" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              className={btn.icon}
                              title={r.reactivate}
                              aria-label={r.reactivate}
                              onClick={async () => {
                                const res = await setRegistrationStatus(x.id, "confirmed");
                                setNotice(res === "duplicate" ? r.duplicate : res === "full" ? r.full : "");
                              }}
                            >
                              <RotateCcw className="h-[18px] w-[18px]" />
                            </button>
                          )}
                          <button
                            type="button"
                            className={btn.iconDanger}
                            title={t.common.delete}
                            aria-label={t.common.delete}
                            onClick={() => window.confirm(r.deleteConfirm) && deleteRegistration(x.id)}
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

      {draft && (
        <Modal
          title={draft.id ? r.edit : r.add}
          onClose={() => setDraft(null)}
          footer={
            <>
              <button type="button" className={btn.outline} onClick={() => setDraft(null)}>
                {t.common.cancel}
              </button>
              <button type="button" className={btn.primary} onClick={save}>
                {t.common.save}
              </button>
            </>
          }
        >
          {error && <ErrorNote>{error}</ErrorNote>}
          <label className="block">
            <Label>{t.reg.name} *</Label>
            <input className="field" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </label>
          <label className="block">
            <Label hint={t.reg.phoneHint}>{t.reg.phone} *</Label>
            <input
              className="field"
              type="text"
              inputMode="numeric"
              dir="ltr"
              maxLength={PHONE_MAX}
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: digitsOnly(e.target.value).slice(0, PHONE_MAX) })}
            />
          </label>
          {fields.map((f) => (
            <FieldInput key={f.id} field={f} value={draft.answers[f.id]} onChange={(v) => setDraft({ ...draft, answers: { ...draft.answers, [f.id]: v } })} />
          ))}
        </Modal>
      )}
    </>
  );
}
