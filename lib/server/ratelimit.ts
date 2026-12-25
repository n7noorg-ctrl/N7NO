import "server-only";
import { db } from "./db";

/**
 * Fixed-window counter stored in the database (no extra service needed).
 * Returns true while the key is within `limit` hits per `windowSec`.
 */
export async function hit(key: string, limit: number, windowSec: number) {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSec * 1000);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count"   = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN ${resetAt} ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  return (rows[0]?.count ?? 1) <= limit;
}

/** Current count without adding to it. */
export async function peek(key: string, limit: number) {
  const row = await db.rateLimit.findUnique({ where: { key } });
  return !row || row.resetAt <= new Date() || row.count < limit;
}

export async function clear(key: string) {
  await db.rateLimit.deleteMany({ where: { key } });
}

/** Removes expired counters; called occasionally so the table stays small. */
export async function sweep() {
  await db.rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
}
