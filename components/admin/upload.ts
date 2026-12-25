"use client";

import { addCloudinaryMedia, addLocalMedia, getUploadTicket } from "@/lib/actions/admin";
import { FILE_TYPES, IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/media";

export type UploadError = "type" | "size" | "failed";

/** Large JPEG photos are scaled down in the browser first, to save storage and upload time. */
async function shrink(file: File, max = 2000): Promise<File> {
  if (file.type !== "image/jpeg") return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap || Math.max(bitmap.width, bitmap.height) <= max) return file;
  const scale = max / Math.max(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
  return blob ? new File([blob], file.name, { type: "image/jpeg" }) : file;
}

/** Uploads one file: straight to Cloudinary in production, to the dev server locally. Returns the new media id. */
export async function uploadFile(original: File, kind: "image" | "file"): Promise<{ ok: true; id: string } | { ok: false; error: UploadError }> {
  if (!(kind === "image" ? IMAGE_TYPES : FILE_TYPES).includes(original.type)) return { ok: false, error: "type" };
  const file = kind === "image" ? await shrink(original) : original;
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: "size" };
  try {
    const ticket = await getUploadTicket(kind);
    if (!ticket) {
      const form = new FormData();
      form.set("file", file);
      form.set("kind", kind);
      const res = await addLocalMedia(form);
      return res.ok ? { ok: true, id: res.id } : { ok: false, error: "failed" };
    }
    const form = new FormData();
    for (const [k, v] of Object.entries(ticket.fields)) form.set(k, v);
    form.set("file", file);
    const res = await fetch(ticket.url, { method: "POST", body: form });
    if (!res.ok) return { ok: false, error: "failed" };
    const json = await res.json();
    const saved = await addCloudinaryMedia(kind, { ...json, name: original.name, mime: file.type });
    return saved.ok ? { ok: true, id: saved.id } : { ok: false, error: "failed" };
  } catch {
    return { ok: false, error: "failed" };
  }
}
