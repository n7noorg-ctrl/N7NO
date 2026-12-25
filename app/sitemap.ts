import type { MetadataRoute } from "next";
import { db } from "@/lib/server/db";
import { liveWhere } from "@/lib/server/data";

export const revalidate = 3600;

const base = () => (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const section = { news: "/news", programs: "/our-work", events: "/events", pages: "/p" } as const;

/** Every public page in both languages. The admin panel is never listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = base();
  const entry = (path: string, lastModified?: Date): MetadataRoute.Sitemap[number] => ({
    url: `${url}/ar${path}`,
    lastModified,
    alternates: { languages: { ar: `${url}/ar${path}`, en: `${url}/en${path}` } },
  });
  const fixed = ["", "/about", "/our-work", "/events", "/news", "/publications", "/contact"].map((p) => entry(p));
  const items = await db.item.findMany({
    where: { kind: { in: ["news", "programs", "events", "pages"] }, ...liveWhere() },
    select: { kind: true, slug: true, updatedAt: true },
  });
  return [...fixed, ...items.map((i) => entry(`${section[i.kind as keyof typeof section]}/${i.slug}`, i.updatedAt))];
}
