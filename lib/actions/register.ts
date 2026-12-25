"use server";

import { hit } from "@/lib/server/ratelimit";
import { registerFor, type RegisterResult } from "@/lib/server/registrations";
import { clientIp } from "@/lib/server/request";
import { verifyTurnstile } from "@/lib/server/turnstile";

export type PublicRegisterResult = RegisterResult | { ok: false; reason: "captcha" | "tooMany" };

/** Public event registration: spam check, rate limit, then the shared registration rules. */
export async function registerForEvent(input: {
  eventId: string;
  name: string;
  phone: string;
  answers: Record<string, string | boolean>;
  token: string;
  /** Hidden field; people never fill it in, simple bots do. */
  website?: string;
}): Promise<PublicRegisterResult> {
  if (input.website) return { ok: false, reason: "captcha" };
  const ip = await clientIp();
  if (!(await hit(`register-ip:${ip}`, 10, 600))) return { ok: false, reason: "tooMany" };
  if (!(await verifyTurnstile(String(input.token ?? ""), ip))) return { ok: false, reason: "captcha" };
  return registerFor(
    String(input.eventId ?? ""),
    { name: String(input.name ?? ""), phone: String(input.phone ?? ""), answers: input.answers },
    "web",
  );
}
