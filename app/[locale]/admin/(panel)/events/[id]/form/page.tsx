"use client";

import { ArrowDown, ArrowUp, Check, Lock, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { btn, Card, CardHead, Empty, Label, PageTitle, Toggle } from "@/components/admin/ui";
import { FieldInput } from "@/components/shared/FieldInput";
import { useLocale } from "@/lib/i18n";
import { useStore } from "@/lib/admin-store";
import type { FieldType, FormField, L } from "@/lib/types";
import { uid } from "@/lib/utils";

const types: FieldType[] = ["text", "number", "select", "checkbox", "date"];

const optionsToText = (options: L[]) => options.map((o) => (o.en && o.en !== o.ar ? `${o.ar} | ${o.en}` : o.ar)).join("\n");
const textToOptions = (text: string): L[] =>
  text
    .split("\n")
    .map((line) => line.split("|").map((x) => x.trim()))
    .filter(([a]) => a)
    .map(([ar, en]) => ({ ar, en: en || ar }));

export default function EventFormPage() {
  const { id } = useParams<{ id: string }>();
  const { t, tr, href } = useLocale();
  const { db, ready, saveEventFields } = useStore();
  const event = db.items.find((i) => i.id === id && i.kind === "events");
  const [fields, setFields] = useState<FormField[]>([]);
  const [optionText, setOptionText] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [preview, setPreview] = useState<Record<string, string | boolean>>({});
  const f = t.a.form;

  useEffect(() => {
    if (ready && event) {
      setFields(event.fields ?? []);
      setOptionText(Object.fromEntries((event.fields ?? []).map((x) => [x.id, optionsToText(x.options)])));
    }
    // Loaded once per event; later edits live in local state until saved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, id]);

  if (!event) return <Empty title={t.common.notFound} />;

  const update = (fid: string, patch: Partial<FormField>) => {
    setSaved(false);
    setFields((list) => list.map((x) => (x.id === fid ? { ...x, ...patch } : x)));
  };
  const move = (index: number, by: number) => {
    setSaved(false);
    setFields((list) => {
      const next = [...list];
      const target = index + by;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };
  const add = () => {
    setSaved(false);
    setFields((list) => [...list, { id: uid("f"), label: { ar: "", en: "" }, type: "text", required: false, options: [] }]);
  };
  const save = async () => {
    const clean = fields
      .filter((x) => x.label.ar.trim() || x.label.en.trim())
      .map((x) => ({ ...x, options: x.type === "select" ? textToOptions(optionText[x.id] ?? "") : [] }));
    const res = await saveEventFields(event.id, clean);
    setFields(clean);
    setSaved(res.ok);
  };

  const previewFields = fields.map((x) => ({ ...x, options: x.type === "select" ? textToOptions(optionText[x.id] ?? "") : [] }));

  return (
    <>
      <PageTitle title={f.title} intro={`${tr(event.title)} · ${f.intro}`}>
        <Link href={href("/admin/events")} className={btn.outline}>
          {t.common.back}
        </Link>
        <button type="button" className={btn.primary} onClick={save}>
          {saved && <Check className="h-4 w-4" />}
          {saved ? t.a.content.saved : t.common.save}
        </button>
      </PageTitle>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <div className="space-y-3">
          {[t.reg.name, t.reg.phone].map((name) => (
            <div key={name} className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-white/60 px-5 py-4">
              <div className="flex items-center gap-3">
                <Lock className="h-4 w-4 text-muted" />
                <span className="font-semibold">{name}</span>
              </div>
              <span className="text-xs text-muted">
                {f.fixed} · {f.required}
              </span>
            </div>
          ))}

          {fields.map((field, index) => (
            <Card key={field.id} className="anim-rise p-5">
              <div className="grid gap-3 md:grid-cols-2">
                {(["ar", "en"] as const).map((lang) => (
                  <label key={lang} className="block">
                    <Label>
                      {f.label} <span className="font-normal uppercase text-muted">({lang})</span>
                    </Label>
                    <input
                      className="field"
                      dir={lang === "ar" ? "rtl" : "ltr"}
                      value={field.label[lang]}
                      onChange={(e) => update(field.id, { label: { ...field.label, [lang]: e.target.value } })}
                    />
                  </label>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-end gap-4">
                <label className="block min-w-40 flex-1">
                  <Label>{f.type}</Label>
                  <select className="field" value={field.type} onChange={(e) => update(field.id, { type: e.target.value as FieldType })}>
                    {types.map((x) => (
                      <option key={x} value={x}>
                        {f.types[x]}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="flex items-center gap-2.5 pb-2.5">
                  <Toggle checked={field.required} onChange={(required) => update(field.id, { required })} label={f.required} />
                  <span className="text-sm font-medium">{f.required}</span>
                </div>
                <div className="ms-auto flex items-center gap-0.5 pb-1">
                  <button type="button" className={btn.icon} disabled={index === 0} onClick={() => move(index, -1)} aria-label={f.moveUp} title={f.moveUp}>
                    <ArrowUp className="h-[18px] w-[18px]" />
                  </button>
                  <button type="button" className={btn.icon} disabled={index === fields.length - 1} onClick={() => move(index, 1)} aria-label={f.moveDown} title={f.moveDown}>
                    <ArrowDown className="h-[18px] w-[18px]" />
                  </button>
                  <button
                    type="button"
                    className={btn.iconDanger}
                    onClick={() => {
                      setSaved(false);
                      setFields((list) => list.filter((x) => x.id !== field.id));
                    }}
                    aria-label={t.common.delete}
                    title={t.common.delete}
                  >
                    <Trash2 className="h-[18px] w-[18px]" />
                  </button>
                </div>
              </div>
              {field.type === "select" && (
                <label className="mt-4 block">
                  <Label hint={f.optionsHint}>{f.options}</Label>
                  <textarea
                    className="field"
                    rows={4}
                    value={optionText[field.id] ?? ""}
                    onChange={(e) => {
                      setSaved(false);
                      setOptionText((o) => ({ ...o, [field.id]: e.target.value }));
                    }}
                  />
                </label>
              )}
            </Card>
          ))}

          <button type="button" onClick={add} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand/40 bg-white py-4 font-semibold text-brand transition-colors hover:bg-sky">
            <Plus className="h-5 w-5" />
            {f.addField}
          </button>
        </div>

        <Card className="h-fit xl:sticky xl:top-24">
          <CardHead title={f.preview} />
          <div className="space-y-4 p-5">
            <div>
              <Label>{t.reg.name} *</Label>
              <input className="field" disabled />
            </div>
            <div>
              <Label>{t.reg.phone} *</Label>
              <input className="field" disabled placeholder="0912345678" dir="ltr" />
            </div>
            {previewFields
              .filter((x) => x.label.ar || x.label.en)
              .map((x) => (
                <FieldInput key={x.id} field={x} value={preview[x.id]} onChange={(v) => setPreview((p) => ({ ...p, [x.id]: v }))} />
              ))}
            {fields.length === 0 && <p className="text-sm text-muted">{f.noFields}</p>}
          </div>
        </Card>
      </div>
    </>
  );
}
