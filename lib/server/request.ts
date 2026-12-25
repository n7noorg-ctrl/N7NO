import "server-only";
import { headers } from "next/headers";
import { CLIENT_IP_HEADER } from "@/lib/client-ip";

/**
 * The visitor's IP address: set by proxy.ts at Netlify's edge (see lib/client-ip.ts),
 * otherwise as reported by Netlify or the first proxy hop.
 */
export async function clientIp() {
  const h = await headers();
  return (
    h.get(CLIENT_IP_HEADER) ??
    h.get("x-nf-client-connection-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "unknown"
  );
}

export async function userAgent() {
  return ((await headers()).get("user-agent") ?? "").slice(0, 300);
}
