import "server-only";
import type { Metadata } from "next";
import { dictionaries } from "@/lib/dict";
import { imageUrl } from "@/lib/media";
import { docToText } from "@/lib/richtext";
import type { Item, Locale, Media } from "@/lib/types";
import { pick } from "@/lib/utils";
import { db } from "./db";
import { toMedia } from "./data";

export function asLocale(value: string): Locale {
  return value === "en" ? "en" : "ar";
}

export const dict = (locale: string) => dictionaries[asLocale(locale)];

/** Title, description, language alternates and canonical address of a fixed page. */
export function pageMetadata(locale: string, path: string, title: string, description?: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: `/${locale}${path}`, languages: { ar: `/ar${path}`, en: `/en${path}` } },
    openGraph: { title, description, url: `/${locale}${path}` },
    twitter: { card: "summary", title, description },
  };
}

/** Metadata of one news article, programme, event or page, with its cover image for sharing. */
export async function itemMetadata(item: Item | null, localeParam: string, path: string): Promise<Metadata> {
  if (!item) return {};
  const locale = asLocale(localeParam);
  const title = pick(item.title, locale);
  const description = (pick(item.summary, locale) || docToText(item.body[locale]) || "").slice(0, 200);
  let image: Media | undefined;
  if (item.image) {
    const row = await db.media.findUnique({ where: { id: item.image } });
    if (row) image = toMedia(row);
  }
  const images = image ? [{ url: imageUrl(image, 1200), alt: pick(image.alt, locale) }] : undefined;
  return {
    ...pageMetadata(locale, path, title, description),
    openGraph: { title, description, url: `/${locale}${path}`, type: item.kind === "news" ? "article" : "website", images },
    twitter: { card: images ? "summary_large_image" : "summary", title, description },
  };
}
