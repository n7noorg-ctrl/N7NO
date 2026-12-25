import "server-only";
import { makeHref } from "@/lib/utils";
import { adminPath } from "./admin-path";
import { asLocale } from "./meta";

/** Server-side link into the admin panel, at its private address. */
export function adminUrl(locale: string, path: string) {
  return makeHref(asLocale(locale), adminPath())(`/admin${path}`);
}
