"use client";

import { Download, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { ItemEditor } from "@/components/admin/ItemEditor";
import { btn, Card, Empty, PageTitle, Pill, TableWrap, td, th } from "@/components/admin/ui";
import { useLocale } from "@/lib/i18n";
import { useStore } from "@/lib/admin-store";
import type { Item } from "@/lib/types";
import { docToText } from "@/lib/richtext";
import { formatDate } from "@/lib/utils";

function downloadItem(item: Item) {
  const text = [
    item.title.ar,
    item.summary.ar,
    docToText(item.body.ar),
    "",
    "────────────",
    "",
    item.title.en,
    item.summary.en,
    docToText(item.body.en),
  ].join("\n\n");
  const url = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${item.slug || item.id}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ArchivePage() {
  const { t, tr, locale } = useLocale();
  const { db, setStatus, deleteItem } = useStore();
  const [editing, setEditing] = useState<Item | null>(null);
  const a = t.a.archive;
  const items = db.items.filter((i) => i.status === "archived").sort((x, y) => y.updatedAt.localeCompare(x.updatedAt));

  return (
    <>
      <PageTitle title={a.title} intro={a.intro} />
      <Card>
        {items.length === 0 ? (
          <Empty title={a.empty} />
        ) : (
          <TableWrap>
            <table className="w-full min-w-[40rem]">
              <thead className="border-b border-line bg-mist/60">
                <tr>
                  <th className={th}>{t.a.content.title}</th>
                  <th className={th}>{a.type}</th>
                  <th className={th}>{a.archivedOn}</th>
                  <th className={`${th} text-end`}>{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((i) => (
                  <tr key={i.id} className="transition-colors hover:bg-mist/50">
                    <td className={`${td} font-semibold`}>{tr(i.title)}</td>
                    <td className={td}>
                      <Pill tone="blue">{t.a.kinds[i.kind]}</Pill>
                    </td>
                    <td className={`${td} whitespace-nowrap text-muted`}>{formatDate(i.updatedAt, locale)}</td>
                    <td className={td}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" className={`${btn.soft} !px-3 !py-1.5`} onClick={() => setStatus(i.id, i.archivedFrom || "draft")}>
                          <RotateCcw className="h-4 w-4" />
                          {t.a.content.restore}
                        </button>
                        <button type="button" className={btn.icon} title={t.common.edit} aria-label={t.common.edit} onClick={() => setEditing(i)}>
                          <Pencil className="h-[18px] w-[18px]" />
                        </button>
                        <button type="button" className={btn.icon} title={a.download} aria-label={a.download} onClick={() => downloadItem(i)}>
                          <Download className="h-[18px] w-[18px]" />
                        </button>
                        <button
                          type="button"
                          className={btn.iconDanger}
                          title={t.common.delete}
                          aria-label={t.common.delete}
                          onClick={() => window.confirm(t.a.content.deleteConfirm) && deleteItem(i.id)}
                        >
                          <Trash2 className="h-[18px] w-[18px]" />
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
      {editing && <ItemEditor item={editing} isNew={false} onClose={() => setEditing(null)} />}
    </>
  );
}
