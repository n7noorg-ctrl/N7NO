import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "./db";

const SECURE = process.env.NODE_ENV === "production";
// "__Host-" makes the browser refuse the cookie unless it is Secure, host-only and Path=/.
export const SESSION_COOKIE = SECURE ? "__Host-nahnu_session" : "nahnu_session";

/** Signed out after 30 minutes without activity, and after 12 hours in any case. */
export const IDLE_MS = 30 * 60 * 1000;
export const MAX_AGE_MS = 12 * 60 * 60 * 1000;

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

export async function createSession(userId: string, ip: string, userAgent: string) {
  const token = newToken();
  const now = Date.now();
  await db.session.create({
    data: { tokenHash: sha256(token), userId, ip, userAgent, expiresAt: new Date(now + MAX_AGE_MS) },
  });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: SECURE,
    sameSite: "strict",
    path: "/",
    maxAge: MAX_AGE_MS / 1000,
  });
}

export type SessionUser = { id: string; name: string; email: string; sessionId: string };

/** The signed-in staff member, or null. Cached for the duration of one request. */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: { select: { id: true, name: true, email: true, active: true } } },
  });
  if (!session) return null;
  const now = Date.now();
  if (!session.user.active || session.expiresAt.getTime() <= now || session.lastSeenAt.getTime() + IDLE_MS <= now) {
    await db.session.deleteMany({ where: { id: session.id } });
    return null;
  }
  // Refresh the idle timer at most once a minute.
  if (now - session.lastSeenAt.getTime() > 60_000) {
    await db.session.update({ where: { id: session.id }, data: { lastSeenAt: new Date(now) } });
  }
  const { id, name, email } = session.user;
  return { id, name, email, sessionId: session.id };
});

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
  jar.delete(SESSION_COOKIE);
}

export async function destroyUserSessions(userId: string, exceptSessionId?: string) {
  await db.session.deleteMany({ where: { userId, ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}) } });
}

/** Throws when nobody is signed in. Every admin server action starts with this. */
export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}
