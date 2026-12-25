"use client";

import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useLocale } from "@/lib/i18n";
import { useStore } from "@/lib/admin-store";
import { FILE_ACCEPT } from "@/lib/media";
import type { Item, Kind, Status } from "@/lib/types";
import { fromLocalInput, slugify, toLocalInput } from "@/lib/utils";
import { BiRich } from "./RichEditor";
import { BiField, btn, ErrorNote, Label, Modal, Toggle } from "./ui";
import { uploadFile } from "./upload";

export function blankItem(kind: Kind): Item {
  const now = new Date().toISOString();
  const empty = { ar: "", en: "" };
  const base: Item = {
    id: "",
    kind,
    slug: "",
    title: { ...empty },
    summary: { ...empty },
    body: { ar: null, en: null },
    category: { ...empty },
    image: "",
    status: "draft",
    featured: false,
    publishAt: "",
    createdAt: now,
    updatedAt: now,
  };
  if (kind === "events") {
    const start = new Date(Date.now() + 14 * 86400000);
    start.setUTCHours(8, 0, 0, 0);
    return {
      ...base,
      startsAt: start.toISOString(),
      endsAt: new Date(start.getTime() + 3 * 3600000).toISOString(),
      venue: { ...empty },
      onlineUrl: "",
      capacity: null,
      deadline: null,
      registrationOpen: true,
      fields: [],
    };
  }
  if (kind === "publications") return { ...base, file: "" };
  return base;
}

/** Slide-over editor for every content type; events and publications get their extra fields. */
export function ItemEditor({ item, isNew, onClose }: { item: Item; isNew: boolean; onClose: () => void }) {
  const { t } = useLocale();
  const { db, saveItem, busy } = useStore();
  const [draft, setDraft] = useState<Item>(item);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const imageInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<Item>) => setDraft((d) => ({ ...d, ...patch }));
  const c = t.a.content;
  const e = t.a.event;

  async function save() {
    if (busy) return;
    if (!draft.title.ar.trim()) {
      setError(c.missing);
      return;
    }
    const result = await saveItem({ ...draft, id: isNew ? "" : draft.id });
    if (result.ok) onClose();
    else setError(result.error === "missing" ? c.missing : c.saveFailed);
  }

  async function upload(files: FileList | null, kind: "image" | "file") {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    const res = await uploadFile(file, kind);
    setUploading(false);
    if (res.ok) set(kind === "image" ? { image: res.id } : { file: res.id });
    else setError(t.a.media.errors[res.error]);
  }

  const statuses: Status[] = draft.status === "archived" ? ["archived", "draft", "published", "scheduled"] : ["draft", "published", "scheduled"];

  return (
    <Modal
      wide
      title={`${isNew ? t.common.add : t.common.edit} · ${t.a.kinds[draft.kind]}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className={btn.outline} onClick={onClose}>
            {t.common.cancel}
          </button>
          <button type="button" className={btn.primary} disabled={busy || uploading} onClick={save}>
            {t.common.save}
          </button>
        </>
      }
    >
      {error && <ErrorNote>{error}</ErrorNote>}
      <BiField label={c.title} value={draft.title} onChange={(title) => set({ title })} />
      {draft.kind !== "pages" && <BiField label={c.category} value={draft.category} onChange={(category) => set({ category })} />}
      <BiField label={c.summary} value={draft.summary} onChange={(summary) => set({ summary })} multiline rows={2} />
      {draft.kind !== "publications" && <BiRich label={c.body} value={draft.body} onChange={(body) => set({ body })} />}

      {draft.kind === "events" && (
        <section className="space-y-4 rounded-2xl bg-mist p-5">
          <h3 className="font-bold">{e.section}</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <Label hint={t.events.libyaTime}>{e.startsAt}</Label>
              <input className="field" type="datetime-local" value={toLocalInput(draft.startsAt)} onChange={(ev) => set({ startsAt: fromLocalInput(ev.target.value) })} />
            </label>
            <label className="block">
              <Label hint={t.events.libyaTime}>{e.endsAt}</Label>
              <input className="field" type="datetime-local" value={toLocalInput(draft.endsAt)} onChange={(ev) => set({ endsAt: fromLocalInput(ev.target.value) })} />
            </label>
          </div>
          <BiField label={e.venue} value={draft.venue ?? { ar: "", en: "" }} onChange={(venue) => set({ venue })} />
          <label className="block">
            <Label>{e.onlineUrl}</Label>
            <input className="field" type="url" dir="ltr" placeholder="https://" value={draft.onlineUrl ?? ""} onChange={(ev) => set({ onlineUrl: ev.target.value })} />
          </label>

          <h3 className="pt-2 font-bold">{e.regSection}</h3>
          <div className="flex items-center justify-between gap-4 rounded-xl bg-white p-4">
            <div>
              <p className="text-sm font-semibold">{e.regOpen}</p>
              <p className="text-xs text-muted">{e.regOpenHint}</p>
            </div>
            <Toggle checked={!!draft.registrationOpen} onChange={(registrationOpen) => set({ registrationOpen })} label={e.regOpen} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <Label hint={e.capacityHint}>{e.capacity}</Label>
              <input
                className="field"
                type="number"
                min={1}
                value={draft.capacity ?? ""}
                onChange={(ev) => set({ capacity: ev.target.value ? Math.max(1, Number(ev.target.value)) : null })}
              />
            </label>
            <label className="block">
              <Label hint={e.deadlineHint}>{e.deadline}</Label>
              <input
                className="field"
                type="datetime-local"
                value={toLocalInput(draft.deadline)}
                onChange={(ev) => set({ deadline: ev.target.value ? fromLocalInput(ev.target.value) : null })}
              />
            </label>
          </div>
        </section>
      )}

      {draft.kind === "publications" && (
        <div className="block">
          <Label>{c.file}</Label>
          <div className="flex gap-2">
            <select className="field" value={draft.file ?? ""} onChange={(ev) => set({ file: ev.target.value })}>
              <option value="">{c.noFile}</option>
              {db.media
                .filter((m) => m.kind === "file")
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
            </select>
            <input ref={fileInput} type="file" hidden accept={FILE_ACCEPT} onChange={(ev) => upload(ev.target.files, "file")} />
            <button type="button" className={`${btn.soft} shrink-0`} disabled={uploading} onClick={() => fileInput.current?.click()}>
              <Upload className="h-4 w-4" />
              {uploading ? t.a.media.uploading : t.a.media.uploadFile}
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <Label hint={c.slugHint}>{c.slug}</Label>
          <input className="field" dir="ltr" value={draft.slug} placeholder={slugify(draft.title.en || draft.title.ar || "")} onChange={(ev) => set({ slug: ev.target.value })} />
        </label>
        {draft.kind !== "pages" && draft.kind !== "publications" && (
          <label className="block">
            <Label>{c.image}</Label>
            <div className="flex gap-2">
              <select className="field" value={draft.image} onChange={(ev) => set({ image: ev.target.value })}>
                <option value="">{c.noImage}</option>
                {db.media
                  .filter((m) => m.kind === "image")
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
              </select>
              <input ref={imageInput} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={(ev) => upload(ev.target.files, "image")} />
              <button type="button" className={`${btn.soft} shrink-0`} disabled={uploading} aria-label={t.a.media.upload} title={t.a.media.upload} onClick={() => imageInput.current?.click()}>
                <Upload className="h-4 w-4" />
              </button>
            </div>
          </label>
        )}
      </div>

      {draft.kind !== "pages" && (
        <div className="flex items-center justify-between gap-4 rounded-xl bg-mist p-4">
          <div>
            <p className="text-sm font-semibold">{c.featured}</p>
            <p className="text-xs text-muted">{c.featuredHint}</p>
          </div>
          <Toggle checked={draft.featured} onChange={(featured) => set({ featured })} label={c.featured} />
        </div>
      )}

      <div className="grid gap-4 rounded-2xl border border-line p-5 md:grid-cols-2">
        <label className="block">
          <Label>{c.status}</Label>
          <select className="field" value={draft.status} onChange={(ev) => set({ status: ev.target.value as Status })}>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {t.a.status[s]}
              </option>
            ))}
          </select>
        </label>
        {draft.status === "scheduled" && (
          <label className="block">
            <Label hint={c.publishAtHint}>{c.publishAt}</Label>
            <input className="field" type="datetime-local" value={toLocalInput(draft.publishAt)} onChange={(ev) => set({ publishAt: fromLocalInput(ev.target.value) })} />
          </label>
        )}
      </div>
    </Modal>
  );
}
