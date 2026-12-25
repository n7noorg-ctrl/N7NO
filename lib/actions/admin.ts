"use server";

// Every function here is reachable by anyone who can send an HTTP request,
// so each one starts by checking for a signed-in staff member.

import { revalidatePath } from "next/cache";
import type { Prisma } from "@/lib/generated/prisma/client";
import { sanitizeDoc } from "@/lib/richtext";
import { audit } from "@/lib/server/audit";
import { db } from "@/lib/server/db";
import { checkPasswordPolicy, hashPassword } from "@/lib/server/password";
import { registerFor, removeOrphan, updateRegistration as updateReg, type RegisterResult } from "@/lib/server/registrations";
import { destroyUserSessions, requireUser } from "@/lib/server/session";
import { checkCloudinaryResult, removeStored, saveLocal, signUpload, storageMode } from "@/lib/server/storage";
import { zEmail, zItem, zL, zSettings, type ItemInput } from "@/lib/server/validate";
import { FILE_TYPES, IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/media";
import type { Status } from "@/lib/types";
import { slugify } from "@/lib/utils";

/** Public pages are cached; any change in the admin panel refreshes them. */
function refreshSite() {
  revalidatePath("/", "layout");
}

const titleOf = (t: unknown) => {
  const o = (t ?? {}) as { ar?: string; en?: string };
  return o.ar || o.en || "—";
};

// ---- Content -----------------------------------------------------------------

async function uniqueSlug(kind: ItemInput["kind"], wanted: string, exceptId?: string) {
  const base = slugify(wanted);
  const taken = new Set(
    (await db.item.findMany({ where: { kind, slug: { startsWith: base }, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { slug: true } })).map(
      (r) => r.slug,
    ),
  );
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

const date = (s: string | null | undefined) => (s ? new Date(s) : null);

export async function saveItem(raw: unknown): Promise<{ ok: true; id: string } | { ok: false; error: "invalid" | "missing" | "media" }> {
  const user = await requireUser();
  const parsed = zItem.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const it = parsed.data;
  if (!it.title.ar && !it.title.en) return { ok: false, error: "missing" };

  const existing = it.id ? await db.item.findUnique({ where: { id: it.id } }) : null;
  if (it.id && !existing) return { ok: false, error: "invalid" };

  // Referenced media must exist and be of the right kind.
  if (it.image && !(await db.media.findFirst({ where: { id: it.image, kind: "image" } }))) return { ok: false, error: "media" };
  if (it.file && !(await db.media.findFirst({ where: { id: it.file, kind: "file" } }))) return { ok: false, error: "media" };

  let publishAt = date(it.publishAt);
  if (it.status === "scheduled" && !publishAt) publishAt = new Date(Date.now() + 3600_000);
  if (it.status === "published" && !publishAt) publishAt = new Date();

  const isEvent = it.kind === "events";
  const data = {
    slug: await uniqueSlug(it.kind, it.slug || it.title.en || it.title.ar, existing?.id),
    title: it.title,
    summary: it.summary,
    body: { ar: sanitizeDoc(it.body.ar), en: sanitizeDoc(it.body.en) } as Prisma.InputJsonValue,
    category: it.category,
    imageId: it.image || null,
    status: it.status,
    featured: it.featured ?? false,
    publishAt,
    ...(isEvent
      ? {
          startsAt: date(it.startsAt),
          endsAt: date(it.endsAt),
          venue: it.venue ?? { ar: "", en: "" },
          onlineUrl: it.onlineUrl || null,
          capacity: it.capacity ?? null,
          deadline: date(it.deadline),
          registrationOpen: it.registrationOpen ?? true,
          fields: (it.fields ?? []) as Prisma.InputJsonValue,
        }
      : {}),
    ...(it.kind === "publications" ? { fileId: it.file || null } : {}),
  };

  const saved = existing
    ? await db.item.update({ where: { id: existing.id }, data })
    : await db.item.create({ data: { ...data, kind: it.kind } });

  const action = !existing ? "create" : it.status === "published" && existing.status !== "published" ? "publish" : "update";
  await audit(action, titleOf(it.title), user);
  refreshSite();
  return { ok: true, id: saved.id };
}

/** Saves only the custom registration fields of an event. */
export async function saveEventFields(eventId: string, fields: unknown) {
  const user = await requireUser();
  const parsed = zItem.shape.fields.safeParse(fields);
  if (!parsed.success || !parsed.data) return { ok: false as const };
  const ev = await db.item.update({ where: { id: eventId, kind: "events" }, data: { fields: parsed.data as Prisma.InputJsonValue } });
  await audit("form", titleOf(ev.title), user);
  refreshSite();
  return { ok: true as const };
}

export async function setStatus(id: string, status: Status) {
  const user = await requireUser();
  const target = await db.item.findUnique({ where: { id } });
  if (!target || !["draft", "scheduled", "published", "archived"].includes(status)) return;

  let next: Status = status;
  let archivedFrom: Status | null = target.archivedFrom;
  if (status === "archived") archivedFrom = target.status === "archived" ? target.archivedFrom : target.status;
  else if (target.status === "archived") archivedFrom = null;

  // Restoring something whose scheduled time has passed would publish it unexpectedly: restore as draft instead.
  if (next === "scheduled" && (!target.publishAt || target.publishAt <= new Date())) next = "draft";

  await db.item.update({
    where: { id },
    data: { status: next, archivedFrom, publishAt: next === "published" && !target.publishAt ? new Date() : target.publishAt },
  });
  const action = status === "archived" ? "archive" : target.status === "archived" ? "restore" : status === "published" ? "publish" : "update";
  await audit(action, titleOf(target.title), user);
  refreshSite();
}

export async function deleteItem(id: string) {
  const user = await requireUser();
  const target = await db.item.findUnique({ where: { id } });
  if (!target) return;
  await db.$transaction(async (tx) => {
    const people = await tx.registration.findMany({ where: { eventId: id }, select: { participantId: true } });
    await tx.item.delete({ where: { id } });
    for (const p of new Set(people.map((r) => r.participantId))) await removeOrphan(tx, p);
  });
  await audit("delete", titleOf(target.title), user);
  refreshSite();
}

// ---- Registrations -------------------------------------------------------------

export async function addRegistration(eventId: string, input: { name: string; phone: string; answers: unknown }): Promise<RegisterResult> {
  const user = await requireUser();
  const result = await registerFor(eventId, input, "admin");
  if (result.ok) {
    const ev = await db.item.findUnique({ where: { id: eventId }, select: { title: true } });
    await audit("register", `${input.name.trim()} · ${titleOf(ev?.title)}`, user);
    refreshSite();
  }
  return result;
}

export async function editRegistration(id: string, input: { name: string; phone: string; answers: unknown }) {
  const user = await requireUser();
  const result = await updateReg(id, input);
  if (result === "ok") {
    await audit("update", input.name.trim(), user);
    refreshSite();
  }
  return result;
}

export async function setRegistrationStatus(id: string, status: "confirmed" | "cancelled") {
  const user = await requireUser();
  const reg = await db.registration.findUnique({ where: { id }, include: { participant: true, event: true } });
  if (!reg) return "ok" as const;
  if (status === "confirmed") {
    const clash = await db.registration.findFirst({
      where: { eventId: reg.eventId, participantId: reg.participantId, status: "confirmed", id: { not: id } },
    });
    if (clash) return "duplicate" as const;
    const confirmed = await db.registration.count({ where: { eventId: reg.eventId, status: "confirmed" } });
    if (reg.event.capacity && confirmed >= reg.event.capacity) return "full" as const;
  }
  await db.registration.update({ where: { id }, data: { status } });
  await audit(status === "cancelled" ? "cancel" : "update", reg.participant.name, user);
  refreshSite();
  return "ok" as const;
}

export async function deleteRegistration(id: string) {
  const user = await requireUser();
  const reg = await db.registration.findUnique({ where: { id }, include: { participant: true } });
  if (!reg) return;
  await db.$transaction(async (tx) => {
    await tx.registration.delete({ where: { id } });
    await removeOrphan(tx, reg.participantId);
  });
  await audit("delete", reg.participant.name, user);
  refreshSite();
}

/** Erases a person and all their registrations. The name is left out of the log: they asked to be erased. */
export async function eraseParticipant(id: string) {
  const user = await requireUser();
  await db.participant.deleteMany({ where: { id } });
  await audit("erase", "—", user);
  refreshSite();
}

export async function logExport(eventId: string) {
  const user = await requireUser();
  const ev = await db.item.findUnique({ where: { id: eventId }, select: { title: true } });
  await audit("export", titleOf(ev?.title), user);
}

export async function logParticipantsExport() {
  const user = await requireUser();
  await audit("export", "participants", user);
}

// ---- Staff accounts --------------------------------------------------------------

export async function saveUser(input: { id?: string; name: string; email: string; password?: string }) {
  const me = await requireUser();
  const name = String(input.name ?? "").trim().slice(0, 120);
  const email = zEmail.safeParse(input.email);
  if (!name || !email.success) return { ok: false as const, error: "required" as const };
  const password = String(input.password ?? "");
  const existing = input.id ? await db.user.findUnique({ where: { id: input.id } }) : null;
  if (input.id && !existing) return { ok: false as const, error: "required" as const };
  if (!existing || password) {
    const policy = checkPasswordPolicy(password, email.data);
    if (policy) return { ok: false as const, error: policy };
  }
  const clash = await db.user.findFirst({ where: { email: email.data, ...(existing ? { id: { not: existing.id } } : {}) } });
  if (clash) return { ok: false as const, error: "email" as const };

  if (existing) {
    await db.user.update({
      where: { id: existing.id },
      data: { name, email: email.data, ...(password ? { passwordHash: await hashPassword(password), passwordChangedAt: new Date() } : {}) },
    });
    // A new password signs the account out everywhere else.
    if (password) await destroyUserSessions(existing.id, existing.id === me.id ? me.sessionId : undefined);
  } else {
    await db.user.create({ data: { name, email: email.data, passwordHash: await hashPassword(password) } });
  }
  await audit(existing ? "update" : "create", email.data, me);
  return { ok: true as const };
}

export async function setUserActive(id: string, active: boolean) {
  const me = await requireUser();
  if (id === me.id) return { ok: false as const, error: "self" as const };
  const target = await db.user.update({ where: { id }, data: { active } });
  if (!active) await destroyUserSessions(id);
  await audit(active ? "activate" : "deactivate", target.email, me);
  return { ok: true as const };
}

// ---- Media -------------------------------------------------------------------------

/** Signed parameters for uploading straight from the browser to Cloudinary; null in local development. */
export async function getUploadTicket(kind: "image" | "file") {
  await requireUser();
  return storageMode() === "cloudinary" ? signUpload(kind === "file" ? "file" : "image") : null;
}

export async function addCloudinaryMedia(kind: "image" | "file", r: {
  public_id: string;
  secure_url: string;
  resource_type: string;
  bytes: number;
  width?: number;
  height?: number;
  format?: string;
  original_filename?: string;
  name?: string;
  mime?: string;
}) {
  const user = await requireUser();
  if (!checkCloudinaryResult(String(r.public_id), String(r.secure_url), String(r.resource_type))) return { ok: false as const };
  const media = await db.media.create({
    data: {
      kind: kind === "file" ? "file" : "image",
      name: String(r.name || r.original_filename || r.public_id).slice(0, 200),
      storageId: `${r.resource_type}:${r.public_id}`,
      url: r.secure_url,
      mime: String(r.mime ?? "").slice(0, 120),
      bytes: Number(r.bytes) || 0,
      width: r.width ? Number(r.width) : null,
      height: r.height ? Number(r.height) : null,
    },
  });
  await audit("upload", media.name, user);
  return { ok: true as const, id: media.id };
}

/** Development only: the file is posted to the server and stored on disk. */
export async function addLocalMedia(form: FormData) {
  const user = await requireUser();
  const file = form.get("file");
  const kind = form.get("kind") === "file" ? "file" : "image";
  if (!(file instanceof File) || file.size > MAX_UPLOAD_BYTES) return { ok: false as const };
  if (!(kind === "image" ? IMAGE_TYPES : FILE_TYPES).includes(file.type)) return { ok: false as const };
  const stored = await saveLocal(file);
  const media = await db.media.create({
    data: { kind, name: file.name.slice(0, 200), storageId: stored.storageId, url: stored.url, mime: file.type, bytes: file.size },
  });
  await audit("upload", media.name, user);
  return { ok: true as const, id: media.id };
}

export async function updateMedia(id: string, input: { name: string; alt: unknown }) {
  await requireUser();
  const alt = zL(300).safeParse(input.alt);
  if (!alt.success) return;
  await db.media.update({ where: { id }, data: { name: String(input.name ?? "").trim().slice(0, 200) || undefined, alt: alt.data } });
  refreshSite();
}

export async function deleteMedia(id: string) {
  const user = await requireUser();
  const media = await db.media.findUnique({ where: { id }, include: { _count: { select: { images: true, files: true } } } });
  if (!media) return { ok: true as const };
  if (media._count.images || media._count.files) return { ok: false as const, error: "inUse" as const };
  await db.media.delete({ where: { id } });
  await removeStored(media.storageId);
  await audit("delete", media.name, user);
  return { ok: true as const };
}

// ---- Settings ------------------------------------------------------------------------

export async function saveSettings(raw: unknown) {
  const user = await requireUser();
  const parsed = zSettings.safeParse(raw);
  if (!parsed.success) return { ok: false as const };
  const data = parsed.data as Prisma.InputJsonValue;
  await db.setting.upsert({ where: { id: 1 }, create: { id: 1, data }, update: { data } });
  await audit("settings", "—", user);
  refreshSite();
  return { ok: true as const };
}
