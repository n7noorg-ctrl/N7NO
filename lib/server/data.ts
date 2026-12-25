import "server-only";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import type { Item as ItemRow, Media as MediaRow, Prisma } from "@/lib/generated/prisma/client";
import { sanitizeDoc } from "@/lib/richtext";
import type { AuditEntry, Db, FormField, Item, Kind, L, Media, Registration, RichL, Settings } from "@/lib/types";
import { db } from "./db";

const iso = (d: Date | null | undefined) => (d ? d.toISOString() : "");
const asL = (v: unknown): L => {
  const o = (v ?? {}) as Partial<L>;
  return { ar: typeof o.ar === "string" ? o.ar : "", en: typeof o.en === "string" ? o.en : "" };
};
const asRich = (v: unknown): RichL => {
  const o = (v ?? {}) as Record<string, unknown>;
  return { ar: sanitizeDoc(o.ar), en: sanitizeDoc(o.en) };
};

export function toItem(r: ItemRow): Item {
  const base: Item = {
    id: r.id,
    kind: r.kind,
    slug: r.slug,
    title: asL(r.title),
    summary: asL(r.summary),
    body: asRich(r.body),
    category: asL(r.category),
    image: r.imageId ?? "",
    status: r.status,
    featured: r.featured,
    publishAt: iso(r.publishAt),
    archivedFrom: r.archivedFrom,
    createdAt: iso(r.createdAt),
    updatedAt: iso(r.updatedAt),
  };
  if (r.kind === "events") {
    Object.assign(base, {
      startsAt: iso(r.startsAt),
      endsAt: iso(r.endsAt),
      venue: asL(r.venue),
      onlineUrl: r.onlineUrl ?? "",
      capacity: r.capacity,
      deadline: r.deadline ? iso(r.deadline) : null,
      registrationOpen: r.registrationOpen,
      fields: (Array.isArray(r.fields) ? r.fields : []) as unknown as FormField[],
    });
  }
  if (r.kind === "publications") base.file = r.fileId ?? "";
  return base;
}

export function toMedia(r: MediaRow): Media {
  return {
    id: r.id,
    kind: r.kind,
    name: r.name,
    url: r.url,
    mime: r.mime,
    bytes: r.bytes,
    width: r.width,
    height: r.height,
    alt: asL(r.alt),
    createdAt: iso(r.createdAt),
  };
}

export async function getSettings(): Promise<Settings> {
  const row = await db.setting.findUnique({ where: { id: 1 } });
  const stored = (row?.data ?? {}) as Partial<Settings>;
  return { ...DEFAULT_SETTINGS, ...stored };
}

/** Visible to visitors: published, or scheduled with a time that has passed. */
export function liveWhere(now = new Date()): Prisma.ItemWhereInput {
  return { OR: [{ status: "published" }, { status: "scheduled", publishAt: { lte: now } }] };
}

function orderFor(kind: Kind): Prisma.ItemOrderByWithRelationInput[] {
  if (kind === "events") return [{ startsAt: "asc" }];
  if (kind === "programs" || kind === "pages") return [{ createdAt: "asc" }];
  return [{ publishAt: "desc" }, { createdAt: "desc" }];
}

export async function listLive(kind: Kind, take?: number, featuredFirst = false) {
  const orderBy = featuredFirst ? [{ featured: "desc" as const }, ...orderFor(kind)] : orderFor(kind);
  const rows = await db.item.findMany({ where: { kind, ...liveWhere() }, orderBy, take });
  return rows.map(toItem);
}

export async function getLive(kind: Kind, slug: string) {
  const row = await db.item.findFirst({ where: { kind, slug: decodeURIComponent(slug), ...liveWhere() } });
  return row ? toItem(row) : null;
}

/** Upcoming and past live events. Past = ended (or started, when there is no end time). */
export async function liveEvents() {
  const all = await listLive("events");
  const now = Date.now();
  const ended = (e: Item) => new Date(e.endsAt || e.startsAt || 0).getTime() < now;
  return { upcoming: all.filter((e) => !ended(e)), past: all.filter(ended).reverse() };
}

/** Confirmed registrations per event. */
export async function confirmedCounts(eventIds: string[]): Promise<Record<string, number>> {
  if (!eventIds.length) return {};
  const groups = await db.registration.groupBy({
    by: ["eventId"],
    where: { eventId: { in: eventIds }, status: "confirmed" },
    _count: { _all: true },
  });
  return Object.fromEntries(groups.map((g) => [g.eventId, g._count._all]));
}

/** The media records the given items point to (cover images and publication files). */
export async function mediaFor(items: Item[]): Promise<Media[]> {
  const ids = [...new Set(items.flatMap((i) => [i.image, i.file ?? ""]).filter(Boolean))];
  if (!ids.length) return [];
  return (await db.media.findMany({ where: { id: { in: ids } } })).map(toMedia);
}

/** Titles and slugs of live extra pages, for the footer and menu. */
export async function livePagesLite() {
  const rows = await db.item.findMany({
    where: { kind: "pages", ...liveWhere() },
    orderBy: { createdAt: "asc" },
    select: { slug: true, title: true },
  });
  return rows.map((r) => ({ slug: r.slug, title: asL(r.title) }));
}

/** Everything the admin panel shows. The data set of a foundation website is small enough to load whole. */
export async function loadAdminData(): Promise<Db> {
  const [items, participants, registrations, users, media, settings, audit] = await Promise.all([
    db.item.findMany({ orderBy: { updatedAt: "desc" } }),
    db.participant.findMany({ orderBy: { createdAt: "desc" } }),
    db.registration.findMany({ orderBy: { createdAt: "asc" } }),
    db.user.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, active: true, createdAt: true } }),
    db.media.findMany({ orderBy: { createdAt: "desc" } }),
    getSettings(),
    db.auditLog.findMany({ orderBy: { at: "desc" }, take: 200 }),
  ]);
  return {
    items: items.map(toItem),
    participants: participants.map((p) => ({ id: p.id, name: p.name, phone: p.phone, createdAt: iso(p.createdAt) })),
    registrations: registrations.map(
      (r): Registration => ({
        id: r.id,
        eventId: r.eventId,
        participantId: r.participantId,
        answers: (r.answers ?? {}) as Registration["answers"],
        status: r.status,
        source: r.source,
        createdAt: iso(r.createdAt),
      }),
    ),
    users: users.map((u) => ({ ...u, createdAt: iso(u.createdAt) })),
    media: media.map(toMedia),
    settings,
    audit: audit.map((a): AuditEntry => ({ id: a.id, at: iso(a.at), user: a.userName || "—", action: a.action, target: a.target })),
  };
}

/** Items plus the media and registration counts their cards need. */
export async function bundle(items: Item[]) {
  const events = items.filter((i) => i.kind === "events").map((i) => i.id);
  const [media, counts] = await Promise.all([mediaFor(items), confirmedCounts(events)]);
  return { items, media, counts };
}

/** The time a page is rendered at; passed to the browser so both sides show the same state. */
export async function renderTime() {
  return Date.now();
}
