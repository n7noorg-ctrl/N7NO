import { NextResponse, type NextRequest } from "next/server";

/**
 * The admin panel lives at a private address: /{locale}/{ADMIN_PATH}/…
 * Requests to that address are served by the app's internal /{locale}/admin routes,
 * and the internal address itself answers "not found", so /admin reveals nothing.
 */
export function proxy(req: NextRequest) {
  const match = req.nextUrl.pathname.match(/^\/(ar|en)\/([^/]+)(\/.*)?$/);
  if (!match) return NextResponse.next();
  const [, locale, segment, rest = ""] = match;
  const secret = process.env.ADMIN_PATH;

  if (segment === "admin") {
    const url = req.nextUrl.clone();
    url.pathname = `/${locale}/not-found`;
    return NextResponse.rewrite(url);
  }

  if (secret && segment === secret) {
    const url = req.nextUrl.clone();
    url.pathname = `/${locale}/admin${rest}`;
    const res = NextResponse.rewrite(url);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "private, no-store");
    res.headers.set("Referrer-Policy", "no-referrer");
    return res;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/(ar|en)/:path+"],
};
