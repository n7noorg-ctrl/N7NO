import "server-only";
import { Prisma } from "@/lib/generated/prisma/client";
import type { FormField, Item } from "@/lib/types";
import { normalizePhone, regState, type RegState } from "@/lib/utils";
import { liveWhere, toItem } from "./data";
import { db } from "./db";

export type Answers = Record<string, string | boolean>;
export type RegisterFailure = "duplicate" | "phone" | "name" | "fields" | "notFound" | Exclude<RegState, "open">;
export type RegisterResult = { ok: true; id: string } | { ok: false; reason: RegisterFailure };

const MAX_TEXT = 500;

/** Keeps only answers to the event's own fields, checked against each field's type and options. */
export function cleanAnswers(fields: FormField[], raw: unknown): Answers | null {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: Answers = {};
  for (const f of fields) {
    const v = input[f.id];
    if (f.type === "checkbox") {
      const checked = v === true;
      if (f.required && !checked) return null;
      out[f.id] = checked;
      continue;
    }
    const s = typeof v === "string" ? v.trim().slice(0, MAX_TEXT) : "";
    if (!s) {
      if (f.required) return null;
      continue;
    }
    if (f.type === "number" && !/^-?\d+(\.\d+)?$/.test(s)) return null;
    if (f.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    if (f.type === "select" && !f.options.some((o) => o.ar === s || o.en === s)) return null;
    out[f.id] = s;
  }
  return out;
}

function isUniqueViolation(e: unknown) {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

/**
 * Registers a person for an event. The event row is locked for the duration so two people
 * cannot take the last seat at the same moment.
 * Visitors need registration to be open; staff may add someone while it is closed, but never beyond capacity.
 */
export async function registerFor(
  eventId: string,
  input: { name: string; phone: string; answers: unknown },
  source: "web" | "admin",
): Promise<RegisterResult> {
  const name = input.name.trim().replace(/\s+/g, " ").slice(0, 120);
  if (!name) return { ok: false, reason: "name" };
  const phone = normalizePhone(input.phone);
  if (!phone) return { ok: false, reason: "phone" };

  try {
    return await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "Item" WHERE "id" = ${eventId} FOR UPDATE`;
      const row = await tx.item.findFirst({
        where: { id: eventId, kind: "events", ...(source === "web" ? liveWhere() : {}) },
      });
      if (!row) return { ok: false, reason: "notFound" } as const;
      const event: Item = toItem(row);

      const answers = cleanAnswers(event.fields ?? [], input.answers);
      if (!answers) return { ok: false, reason: "fields" } as const;

      const known = await tx.participant.findUnique({ where: { phone } });
      if (known) {
        const dup = await tx.registration.findFirst({ where: { eventId, participantId: known.id, status: "confirmed" } });
        if (dup) return { ok: false, reason: "duplicate" } as const;
      }

      const confirmed = await tx.registration.count({ where: { eventId, status: "confirmed" } });
      const state = regState(event, confirmed);
      if (source === "web" && state !== "open") return { ok: false, reason: state } as const;
      if (source === "admin" && state === "full") return { ok: false, reason: "full" } as const;

      const person = await tx.participant.upsert({ where: { phone }, create: { name, phone }, update: { name } });
      const reg = await tx.registration.create({ data: { eventId, participantId: person.id, answers, source } });
      return { ok: true, id: reg.id } as const;
    });
  } catch (e) {
    // The partial unique index caught a simultaneous duplicate submission.
    if (isUniqueViolation(e)) return { ok: false, reason: "duplicate" };
    throw e;
  }
}

/** Staff edit of a registration: name, phone and answers. A changed phone may move it to another participant. */
export async function updateRegistration(id: string, input: { name: string; phone: string; answers: unknown }) {
  const name = input.name.trim().replace(/\s+/g, " ").slice(0, 120);
  if (!name) return "name" as const;
  const phone = normalizePhone(input.phone);
  if (!phone) return "phone" as const;

  try {
    return await db.$transaction(async (tx) => {
      const reg = await tx.registration.findUnique({ where: { id }, include: { participant: true, event: true } });
      if (!reg) return "notFound" as const;
      const answers = cleanAnswers(toItem(reg.event).fields ?? [], input.answers);
      if (!answers) return "fields" as const;

      let participantId = reg.participantId;
      if (reg.participant.phone === phone) {
        await tx.participant.update({ where: { id: participantId }, data: { name } });
      } else {
        const other = await tx.participant.findUnique({ where: { phone } });
        if (other && reg.status === "confirmed") {
          const clash = await tx.registration.findFirst({
            where: { eventId: reg.eventId, participantId: other.id, status: "confirmed", id: { not: id } },
          });
          if (clash) return "duplicate" as const;
        }
        participantId = (await tx.participant.upsert({ where: { phone }, create: { name, phone }, update: { name } })).id;
      }
      await tx.registration.update({ where: { id }, data: { participantId, answers } });
      await removeOrphan(tx, reg.participantId);
      return "ok" as const;
    });
  } catch (e) {
    if (isUniqueViolation(e)) return "duplicate" as const;
    throw e;
  }
}

/** A participant left with no registrations is removed. */
export async function removeOrphan(tx: Prisma.TransactionClient, participantId: string) {
  const left = await tx.registration.count({ where: { participantId } });
  if (!left) await tx.participant.deleteMany({ where: { id: participantId } });
}
