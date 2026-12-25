"use client";

import { Download, UserX } from "lucide-react";
import { useState } from "react";
import { btn, Card, Empty, PageTitle, SearchBox, TableWrap, td, th } from "@/components/admin/ui";
import { useLocale } from "@/lib/i18n";
import { useStore } from "@/lib/admin-store";
import { displayPhone, downloadCsv, formatDate } from "@/lib/utils";

export default function ParticipantsPage() {
  const { t, tr, locale } = useLocale();
  const { db, eraseParticipant, logParticipantsExport } = useStore();
  const [query, setQuery] = useState("");
  const p = t.a.parts;

  const rows = db.participants
    .map((person) => {
      const regs = db.registrations.filter((r) => r.participantId === person.id && r.status === "confirmed");
      const events = regs.map((r) => db.items.find((i) => i.id === r.eventId)).filter((e) => !!e);
      return { person, events };
    })
    .sort((a, b) => b.person.createdAt.localeCompare(a.person.createdAt));
  const q = query.trim().toLowerCase().replace(/\s/g, "");
  const shown = rows.filter(({ person }) => !q || `${person.name}${person.phone}${displayPhone(person.phone)}`.toLowerCase().replace(/\s/g, "").includes(q));

  function exportCsv() {
    downloadCsv("participants.csv", [
      [t.a.regs.name, t.a.regs.phone, p.events, p.first],
      ...rows.map(({ person, events }) => [person.name, displayPhone(person.phone), events.map((e) => tr(e!.title)).join(" | "), formatDate(person.createdAt, locale)]),
    ]);
    void logParticipantsExport();
  }

  return (
    <>
      <PageTitle title={p.title} intro={p.intro}>
        <button type="button" className={btn.outline} onClick={exportCsv} disabled={rows.length === 0}>
          <Download className="h-4 w-4" />
          {p.export}
        </button>
      </PageTitle>
      <Card>
        <div className="border-b border-line p-4">
          <SearchBox value={query} onChange={setQuery} placeholder={t.a.regs.searchPh} />
        </div>
        {shown.length === 0 ? (
          <Empty title={p.empty} />
        ) : (
          <TableWrap>
            <table className="w-full min-w-[42rem]">
              <thead className="border-b border-line bg-mist/60">
                <tr>
                  <th className={th}>{t.a.regs.name}</th>
                  <th className={th}>{t.a.regs.phone}</th>
                  <th className={th}>{p.events}</th>
                  <th className={th}>{p.first}</th>
                  <th className={`${th} text-end`}>{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map(({ person, events }) => (
                  <tr key={person.id} className="transition-colors hover:bg-mist/50">
                    <td className={`${td} font-semibold`}>{person.name}</td>
                    <td className={`${td} whitespace-nowrap`}>
                      <span dir="ltr">{displayPhone(person.phone)}</span>
                    </td>
                    <td className={td}>
                      <div className="flex flex-wrap gap-1.5">
                        {events.map((e) => (
                          <span key={e!.id} className="rounded-full bg-sky px-2.5 py-1 text-xs font-medium text-brand">
                            {tr(e!.title)}
                          </span>
                        ))}
                        {events.length === 0 && <span className="text-muted">—</span>}
                      </div>
                    </td>
                    <td className={`${td} whitespace-nowrap text-muted`}>{formatDate(person.createdAt, locale)}</td>
                    <td className={td}>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          className={`${btn.danger} !px-3 !py-1.5`}
                          onClick={() => window.confirm(p.eraseConfirm) && eraseParticipant(person.id)}
                        >
                          <UserX className="h-4 w-4" />
                          {p.erase}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Card>
    </>
  );
}
