"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { dictionaries, type Dict } from "./dict";
import type { L, Locale } from "./types";
import { makeHref, pick } from "./utils";

interface LocaleCtx {
  locale: Locale;
  dir: "rtl" | "ltr";
  t: Dict;
  /** Picks the current language from a bilingual value. */
  tr: (value: L | undefined) => string;
  /** Prefixes a path with the current locale; "/admin/…" paths go to the private admin address. */
  href: (path?: string) => string;
}

const Ctx = createContext<LocaleCtx | null>(null);

export function LocaleProvider({ locale, adminPath, children }: { locale: Locale; adminPath?: string; children: ReactNode }) {
  const value = useMemo<LocaleCtx>(
    () => ({
      locale,
      dir: locale === "ar" ? "rtl" : "ltr",
      t: dictionaries[locale],
      tr: (v) => pick(v, locale),
      href: makeHref(locale, adminPath),
    }),
    [locale, adminPath],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLocale() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLocale must be used inside LocaleProvider");
  return ctx;
}
