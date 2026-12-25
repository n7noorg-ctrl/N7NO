import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const FOLDER = "nahnu";
const IMAGE_FORMATS = "jpg,jpeg,png,webp";
const FILE_FORMATS = "pdf,doc,docx,xls,xlsx,ppt,pptx";

function cloud() {
  const name = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  return name && key && secret ? { name, key, secret } : null;
}

/** "cloudinary" in production; "local" (files in ./.local-uploads) only during development. */
export function storageMode(): "cloudinary" | "local" {
  if (cloud()) return "cloudinary";
  if (process.env.NODE_ENV === "production") throw new Error("Cloudinary is not configured");
  return "local";
}

function sign(params: Record<string, string>, secret: string) {
  const base = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(base + secret).digest("hex");
}

/** Parameters for one signed browser upload straight to Cloudinary. */
export function signUpload(kind: "image" | "file") {
  const c = cloud();
  if (!c) return null;
  const params = {
    folder: `${FOLDER}/${kind === "image" ? "images" : "files"}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
    allowed_formats: kind === "image" ? IMAGE_FORMATS : FILE_FORMATS,
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${c.name}/auto/upload`,
    fields: { ...params, api_key: c.key, signature: sign(params, c.secret) },
  };
}

/** Checks that an upload result really comes from Nahnu's Cloudinary folder. */
export function checkCloudinaryResult(publicId: string, secureUrl: string, resourceType: string) {
  const c = cloud();
  return (
    !!c &&
    publicId.startsWith(`${FOLDER}/`) &&
    secureUrl.startsWith(`https://res.cloudinary.com/${c.name}/`) &&
    ["image", "raw"].includes(resourceType)
  );
}

export async function removeStored(storageId: string) {
  const [type, id] = [storageId.slice(0, storageId.indexOf(":")), storageId.slice(storageId.indexOf(":") + 1)];
  if (type === "local") {
    await rm(path.join(LOCAL_DIR, path.basename(id)), { force: true });
    return;
  }
  const c = cloud();
  if (!c) return;
  const params = { public_id: id, timestamp: String(Math.floor(Date.now() / 1000)) };
  const body = new URLSearchParams({ ...params, api_key: c.key, signature: sign(params, c.secret) });
  const res = await fetch(`https://api.cloudinary.com/v1_1/${c.name}/${type}/destroy`, { method: "POST", body });
  if (!res.ok) console.error("[storage] Cloudinary delete failed", res.status);
}

// ---- Development only -------------------------------------------------------

export const LOCAL_DIR = path.join(process.cwd(), ".local-uploads");

export async function saveLocal(file: File) {
  if (process.env.NODE_ENV === "production") throw new Error("Local storage is for development only");
  await mkdir(LOCAL_DIR, { recursive: true });
  const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
  const name = `${randomBytes(12).toString("hex")}.${ext}`;
  await writeFile(path.join(LOCAL_DIR, name), Buffer.from(await file.arrayBuffer()));
  return { storageId: `local:${name}`, url: `/dev-media/${name}` };
}
