"use client";

import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { btn, Card, ErrorNote, Label, Modal, PageTitle, Pill, TableWrap, td, th } from "@/components/admin/ui";
import { useLocale } from "@/lib/i18n";
import { useStore } from "@/lib/admin-store";
import type { User } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function UsersPage() {
  const { t, locale } = useLocale();
  const { db, user: me, saveUser, setUserActive, busy } = useStore();
  const [draft, setDraft] = useState<{ user: User; isNew: boolean; password: string } | null>(null);
  const [error, setError] = useState("");
  const u = t.a.users;

  async function save() {
    if (!draft || busy) return;
    const { user, isNew, password } = draft;
    const email = user.email.trim().toLowerCase();
    if (!user.name.trim() || !/^\S+@\S+\.\S+$/.test(email)) return setError(t.reg.errRequired);
    if (db.users.some((x) => x.email.toLowerCase() === email && x.id !== user.id)) return setError(u.errEmail);
    if ((isNew || password) && password.length < 12) return setError(u.errPassword);
    const res = await saveUser({ id: isNew ? undefined : user.id, name: user.name, email, password: password || undefined });
    if (!res.ok) return setError(res.error === "email" ? u.errEmail : res.error === "weak" ? u.errWeak : res.error === "short" ? u.errPassword : t.reg.errRequired);
    setDraft(null);
  }

  return (
    <>
      <PageTitle title={u.title} intro={u.intro}>
        <button
          type="button"
          className={btn.primary}
          onClick={() => {
            setError("");
            setDraft({ user: { id: "", name: "", email: "", active: true, createdAt: new Date().toISOString() }, isNew: true, password: "" });
          }}
        >
          <Plus className="h-4 w-4" />
          {u.add}
        </button>
      </PageTitle>
      <Card>
        <TableWrap>
          <table className="w-full min-w-[38rem]">
            <thead className="border-b border-line bg-mist/60">
              <tr>
                <th className={th}>{u.name}</th>
                <th className={th}>{u.email}</th>
                <th className={th}>{u.status}</th>
                <th className={th}>{t.a.regs.date}</th>
                <th className={`${th} text-end`}>{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {db.users.map((x) => (
                <tr key={x.id} className="transition-colors hover:bg-mist/50">
                  <td className={`${td} font-semibold`}>
                    {x.name} {x.id === me?.id && <span className="font-normal text-muted">({u.you})</span>}
                  </td>
                  <td className={td}>
                    <span dir="ltr">{x.email}</span>
                  </td>
                  <td className={td}>
                    <Pill tone={x.active ? "green" : "gray"}>{x.active ? u.active : u.inactive}</Pill>
                  </td>
                  <td className={`${td} whitespace-nowrap text-muted`}>{formatDate(x.createdAt, locale)}</td>
                  <td className={td}>
                    <div className="flex items-center justify-end gap-1.5">
                      {x.id !== me?.id && (
                        <button type="button" className={`${btn.outline} !px-3 !py-1.5`} onClick={() => setUserActive(x.id, !x.active)}>
                          {x.active ? u.deactivate : u.activate}
                        </button>
                      )}
                      <button
                        type="button"
                        className={btn.icon}
                        title={t.common.edit}
                        aria-label={t.common.edit}
                        onClick={() => {
                          setError("");
                          setDraft({ user: x, isNew: false, password: "" });
                        }}
                      >
                        <Pencil className="h-[18px] w-[18px]" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </Card>

      {draft && (
        <Modal
          title={draft.isNew ? u.add : t.common.edit}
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
            <Label>{u.name}</Label>
            <input className="field" value={draft.user.name} onChange={(e) => setDraft({ ...draft, user: { ...draft.user, name: e.target.value } })} />
          </label>
          <label className="block">
            <Label>{u.email}</Label>
            <input className="field" type="email" dir="ltr" value={draft.user.email} onChange={(e) => setDraft({ ...draft, user: { ...draft.user, email: e.target.value } })} />
          </label>
          <label className="block">
            <Label hint={u.passwordHint}>{u.password}</Label>
            <input className="field" type="password" dir="ltr" autoComplete="new-password" value={draft.password} onChange={(e) => setDraft({ ...draft, password: e.target.value })} />
          </label>
        </Modal>
      )}
    </>
  );
}
