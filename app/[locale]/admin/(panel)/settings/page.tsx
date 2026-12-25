"use client";

import { Card, CardHead, Label, PageTitle, TableWrap, td, th } from "@/components/admin/ui";
import { useLocale } from "@/lib/i18n";
import { useStore } from "@/lib/admin-store";
import type { Locale } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function SettingsPage() {
  const { t, locale } = useLocale();
  const { db, saveSettings } = useStore();
  const s = t.a.settings;
  const audit = t.a.audit as Record<string, string>;

  return (
    <>
      <PageTitle title={s.title} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHead title={s.language} />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <label className="block">
              <Label>{s.defaultLocale}</Label>
              <select className="field" value={db.settings.defaultLocale} onChange={(e) => saveSettings({ ...db.settings, defaultLocale: e.target.value as Locale })}>
                <option value="ar">العربية</option>
                <option value="en">English</option>
              </select>
            </label>
            <div>
              <Label>{s.timezone}</Label>
              <p className="field bg-mist text-muted">{s.timezoneValue}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHead title={s.audit} />
        <TableWrap>
          <table className="w-full min-w-[36rem]">
            <thead className="border-b border-line bg-mist/60">
              <tr>
                <th className={th}>{t.a.regs.date}</th>
                <th className={th}>{t.a.users.name}</th>
                <th className={th}>{t.common.actions}</th>
                <th className={th}>{t.a.content.title}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {db.audit.map((a) => (
                <tr key={a.id}>
                  <td className={`${td} whitespace-nowrap text-muted`}>{formatDate(a.at, locale, true)}</td>
                  <td className={`${td} font-semibold`}>{a.user}</td>
                  <td className={td}>{audit[a.action] ?? a.action}</td>
                  <td className={`${td} text-muted`}>{a.target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </Card>
    </>
  );
}
