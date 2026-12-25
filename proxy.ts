import { NextResponse, type NextRequest } from "next/server";
import { CLIENT_IP_HEADER } from "@/lib/client-ip";

/**
 * Runs before every page and server action.
 *
 * 1. Passes the visitor's IP address to the server in CLIENT_IP_HEADER (see lib/client-ip.ts).
 *    Rate limits depend on it: without it every visitor would share one counter.
 * 2. The admin panel lives at a private address: /{locale}/{ADMIN_PATH}/…
 *    Requests to that address are served by the app's internal /{locale}/admin routes,
 *    and the internal address itself answers "not found", so /admin reveals nothing.
 */
export function proxy(req: NextRequest) {
  const request = { headers: forwardedHeaders(req) };
  const match = req.nextUrl.pathname.match(/^\/(ar|en)\/([^/]+)(\/.*)?$/);
  if (!match) return NextResponse.next({ request });
  const [, locale, segment, rest = ""] = match;
  const secret = process.env.ADMIN_PATH;

  if (segment === "admin") {
    const url = req.nextUrl.clone();
    url.pathname = `/${locale}/not-found`;
    return NextResponse.rewrite(url, { request });
  }

  if (secret && segment === secret) {
    const url = req.nextUrl.clone();
    url.pathname = `/${locale}/admin${rest}`;
    const res = NextResponse.rewrite(url, { request });
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "private, no-store");
    res.headers.set("Referrer-Policy", "no-referrer");
    return res;
  }
  return NextResponse.next({ request });
}

/** The request's headers, with CLIENT_IP_HEADER set from what the edge saw, never from the visitor. */
function forwardedHeaders(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.delete(CLIENT_IP_HEADER);
  const ip =
    req.headers.get("x-nf-client-connection-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (ip) headers.set(CLIENT_IP_HEADER, ip);
  return headers;
}

export const config = {
  // Everything except build assets and static files: no page or server action can be
  // reached without this proxy overwriting CLIENT_IP_HEADER.
  matcher: ["/((?!_next/static/|_next/image|favicon\\.ico$|brand/).*)"],
};
