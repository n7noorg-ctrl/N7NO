"use client";

import { useLocale } from "@/lib/i18n";
import { RichText } from "@/lib/richtext";
import type { RichL } from "@/lib/types";

/** An item's rich-text body in the current language, falling back to the other one. */
export function Body({ value, className = "" }: { value: RichL; className?: string }) {
  const { locale } = useLocale();
  const doc = value[locale]?.content?.length ? value[locale] : value[locale === "ar" ? "en" : "ar"];
  return <RichText doc={doc} className={className} />;
}
