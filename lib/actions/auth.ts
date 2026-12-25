"use server";

import { adminPath } from "@/lib/server/admin-path";
import { audit } from "@/lib/server/audit";
import { db } from "@/lib/server/db";
import { mailConfigured, sendMail } from "@/lib/server/mail";
import { checkPasswordPolicy, dummyHash, hashPassword, verifyPassword } from "@/lib/server/password";
import { clear, hit, peek, sweep } from "@/lib/server/ratelimit";
import { clientIp, userAgent } from "@/lib/server/request";
import { createSession, currentUser, destroySession, destroyUserSessions, newToken, sha256 } from "@/lib/server/session";
import { verifyTurnstile } from "@/lib/server/turnstile";
import { zEmail } from "@/lib/server/validate";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Limits: 5 wrong passwords per email in 15 minutes, 30 attempts per IP address in 15 minutes.
const EMAIL_LIMIT = 5;
const IP_LIMIT = 30;
const WINDOW = 15 * 60;

export type LoginResult = { ok: true } | { ok: false; error: "invalid" | "tooMany" | "captcha" };

export async function login(input: { email: string; password: string; token: string }): Promise<LoginResult> {
  const ip = await clientIp();
  if (!(await hit(`login-ip:${ip}`, IP_LIMIT, WINDOW))) return { ok: false, error: "tooMany" };

  const parsed = zEmail.safeParse(input.email);
  const email = parsed.success ? parsed.data : "";
  const password = typeof input.password === "string" ? input.password.slice(0, 200) : "";
  const emailKey = `login-email:${sha256(email)}`;
  if (!(await peek(emailKey, EMAIL_LIMIT))) return { ok: false, error: "tooMany" };

  if (!(await verifyTurnstile(input.token, ip))) return { ok: false, error: "captcha" };

  const user = email ? await db.user.findUnique({ where: { email } }) : null;
  // Always run one hash check so the response time does not reveal whether the email exists.
  const valid = await verifyPassword(password, user?.passwordHash ?? (await dummyHash()));

  if (!user || !valid || !user.active) {
    // The failure that reaches the limit locks the email for the rest of the window.
    const locked = !(await hit(emailKey, EMAIL_LIMIT - 1, WINDOW));
    if (locked) await audit("lockout", email || "—");
    await sleep(600 + Math.floor(Math.random() * 400));
    return { ok: false, error: "invalid" };
  }

  await clear(emailKey);
  await createSession(user.id, ip, await userAgent());
  await audit("login", user.email, user);
  // Housekeeping, done on sign-in so no scheduled job is needed.
  await Promise.all([
    sweep(),
    db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } }),
    db.passwordReset.deleteMany({ where: { expiresAt: { lt: new Date() } } }),
  ]);
  return { ok: true };
}

export async function logout() {
  const user = await currentUser();
  await destroySession();
  if (user) await audit("logout", user.email, user);
}

const RESET_TTL = 30 * 60 * 1000;

export async function requestPasswordReset(input: { email: string; token: string; locale: "ar" | "en" }) {
  const ip = await clientIp();
  if (!(await hit(`reset-ip:${ip}`, 5, 3600))) return { ok: false as const, error: "tooMany" as const };
  if (!(await verifyTurnstile(input.token, ip))) return { ok: false as const, error: "captcha" as const };

  const parsed = zEmail.safeParse(input.email);
  // The answer is the same whether or not the email belongs to a staff account.
  const done = { ok: true as const, mail: mailConfigured() };
  if (!parsed.success) return done;
  const email = parsed.data;
  if (!(await hit(`reset-email:${sha256(email)}`, 3, 3600))) return done;

  const user = await db.user.findUnique({ where: { email } });
  if (!user || !user.active) return done;

  const token = newToken();
  await db.passwordReset.create({ data: { tokenHash: sha256(token), userId: user.id, expiresAt: new Date(Date.now() + RESET_TTL) } });
  const base = (process.env.SITE_URL ?? "").replace(/\/$/, "");
  const link = `${base}/${input.locale}/${adminPath()}/reset?token=${token}`;
  await sendMail(
    user.email,
    "Nahnu website: password reset · إعادة تعيين كلمة المرور",
    `مرحبًا ${user.name}،\n\nلتعيين كلمة مرور جديدة افتح الرابط التالي خلال 30 دقيقة:\n${link}\n\nإذا لم تطلب ذلك فتجاهل هذه الرسالة.\n\n---\n\nHello ${user.name},\n\nTo set a new password, open this link within 30 minutes:\n${link}\n\nIf you did not ask for this, ignore this email.`,
    `<div dir="rtl" style="font-family:Arial,sans-serif"><p>مرحبًا ${escapeHtml(user.name)}،</p><p>لتعيين كلمة مرور جديدة اضغط الرابط خلال 30 دقيقة:</p><p><a href="${link}">تعيين كلمة مرور جديدة</a></p><p>إذا لم تطلب ذلك فتجاهل هذه الرسالة.</p></div><hr><div dir="ltr" style="font-family:Arial,sans-serif"><p>Hello ${escapeHtml(user.name)},</p><p>To set a new password, use this link within 30 minutes:</p><p><a href="${link}">Set a new password</a></p><p>If you did not ask for this, ignore this email.</p></div>`,
  );
  await audit("reset_requested", user.email, user);
  return done;
}

export async function completePasswordReset(input: { token: string; password: string }) {
  const ip = await clientIp();
  if (!(await hit(`reset-done-ip:${ip}`, 10, 3600))) return { ok: false as const, error: "tooMany" as const };
  const reset = await db.passwordReset.findUnique({ where: { tokenHash: sha256(String(input.token ?? "")) }, include: { user: true } });
  if (!reset || reset.usedAt || reset.expiresAt < new Date() || !reset.user.active) {
    return { ok: false as const, error: "expired" as const };
  }
  const password = String(input.password ?? "").slice(0, 200);
  const policy = checkPasswordPolicy(password, reset.user.email);
  if (policy) return { ok: false as const, error: policy };

  await db.$transaction([
    db.user.update({ where: { id: reset.userId }, data: { passwordHash: await hashPassword(password), passwordChangedAt: new Date() } }),
    db.passwordReset.updateMany({ where: { userId: reset.userId, usedAt: null }, data: { usedAt: new Date() } }),
  ]);
  await destroyUserSessions(reset.userId);
  await audit("password_reset", reset.user.email, reset.user);
  return { ok: true as const };
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
