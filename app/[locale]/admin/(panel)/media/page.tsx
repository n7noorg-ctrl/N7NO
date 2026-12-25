"use client";

import { FileText, Trash2, Upload } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { btn, Card, Empty, ErrorNote, PageTitle, Pill, SearchBox } from "@/components/admin/ui";
import { uploadFile } from "@/components/admin/upload";
import { useStore } from "@/lib/admin-store";
import { useLocale } from "@/lib/i18n";
import { FILE_ACCEPT, formatBytes, imageUrl } from "@/lib/media";
import type { Media } from "@/lib/types";

function MediaCard({ item, inUse }: { item: Media; inUse: boolean }) {
  const { t } = useLocale();
  const { updateMedia, deleteMedia } = useStore();
  const [name, setName] = useState(item.name);
  const [alt, setAlt] = useState(item.alt);
  const [error, setError] = useState("");
  const m = t.a.media;
  const dirty = name !== item.name || alt.ar !== item.alt.ar || alt.en !== item.alt.en;

  return (
    <Card className="anim-rise overflow-hidden">
      <div className="grid aspect-[4/3] place-items-center bg-mist">
        {item.kind === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl(item, 600)} alt={alt.ar || alt.en || item.name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="grid place-items-center gap-2 text-brand">
            <FileText className="h-12 w-12" strokeWidth={1.3} />
            <span className="text-xs font-semibold uppercase">{item.name.split(".").pop()}</span>
          </a>
        )}
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted" dir="ltr">
            {formatBytes(item.bytes)}
          </span>
          <Pill tone={inUse ? "green" : "gray"}>{inUse ? m.inUse : m.unused}</Pill>
        </div>
        <input className="field !py-2 text-sm" dir="ltr" aria-label={m.name} placeholder={m.name} value={name} onChange={(e) => setName(e.target.value)} />
        {item.kind === "image" && (
          <>
            <input
              className="field !py-2 text-sm"
              dir="rtl"
              placeholder={`${m.alt} (ar)`}
              aria-label={`${m.alt} (ar)`}
              value={alt.ar}
              onChange={(e) => setAlt({ ...alt, ar: e.target.value })}
            />
            <input
              className="field !py-2 text-sm"
              dir="ltr"
              placeholder={`${m.alt} (en)`}
              aria-label={`${m.alt} (en)`}
              value={alt.en}
              onChange={(e) => setAlt({ ...alt, en: e.target.value })}
            />
          </>
        )}
        {error && <ErrorNote>{error}</ErrorNote>}
        <div className="flex gap-2">
          {dirty && (
            <button type="button" className={`${btn.primary} flex-1 !py-2`} onClick={() => updateMedia(item.id, { name, alt })}>
              {t.common.save}
            </button>
          )}
          <button
            type="button"
            className={`${btn.danger} flex-1 !py-2`}
            onClick={async () => {
              if (inUse) return setError(m.deleteBlocked);
              if (!window.confirm(t.a.content.deleteConfirm)) return;
              const res = await deleteMedia(item.id);
              if (!res.ok) setError(m.deleteBlocked);
            }}
          >
            <Trash2 className="h-4 w-4" />
            {t.common.delete}
          </button>
        </div>
      </div>
    </Card>
  );
}

export default function MediaPage() {
  const { t } = useLocale();
  const { db, refresh } = useStore();
  const imageInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [tab, setTab] = useState<"image" | "file">("image");
  const [query, setQuery] = useState("");
  const m = t.a.media;

  const used = useMemo(() => new Set(db.items.flatMap((i) => [i.image, i.file ?? ""]).filter(Boolean)), [db.items]);
  const shown = db.media.filter((x) => x.kind === tab && (!query.trim() || x.name.toLowerCase().includes(query.trim().toLowerCase())));

  async function onFiles(files: FileList | null, kind: "image" | "file") {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    const failed: string[] = [];
    for (const file of Array.from(files)) {
      const res = await uploadFile(file, kind);
      if (!res.ok) failed.push(`${file.name}: ${m.errors[res.error]}`);
    }
    setUploading(false);
    if (failed.length) setError(failed.join(" · "));
    setTab(kind);
    refresh();
    if (imageInput.current) imageInput.current.value = "";
    if (fileInput.current) fileInput.current.value = "";
  }

  return (
    <>
      <PageTitle title={m.title} intro={m.hint}>
        <input ref={imageInput} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={(e) => onFiles(e.target.files, "image")} />
        <input ref={fileInput} type="file" accept={FILE_ACCEPT} multiple hidden onChange={(e) => onFiles(e.target.files, "file")} />
        <button type="button" className={btn.outline} disabled={uploading} onClick={() => fileInput.current?.click()}>
          <Upload className="h-4 w-4" />
          {m.uploadFile}
        </button>
        <button type="button" className={btn.primary} disabled={uploading} onClick={() => imageInput.current?.click()}>
          <Upload className="h-4 w-4" />
          {uploading ? m.uploading : m.upload}
        </button>
      </PageTitle>

      {error && (
        <div className="mb-4">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {(["image", "file"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${tab === k ? "bg-brand text-white" : "bg-white text-ink hover:bg-sky"}`}
            >
              {k === "image" ? m.images : m.files}{" "}
              <span className="opacity-70" dir="ltr">
                {db.media.filter((x) => x.kind === k).length}
              </span>
            </button>
          ))}
        </div>
        <SearchBox value={query} onChange={setQuery} />
      </div>

      {shown.length === 0 ? (
        <Card>
          <Empty title={m.empty} text={m.hint} />
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((item) => (
            <MediaCard key={`${item.id}-${item.name}-${item.alt.ar}-${item.alt.en}`} item={item} inUse={used.has(item.id)} />
          ))}
        </div>
      )}
    </>
  );
}
