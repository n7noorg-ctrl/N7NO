import "server-only";
import { z } from "zod";

// Input checks for everything the admin panel sends. Sizes are generous but bounded.

const text = (max: number) => z.string().max(max).transform((s) => s.trim());
export const zL = (max = 300) => z.object({ ar: text(max), en: text(max) });
const isoOrEmpty = z
  .string()
  .max(40)
  .refine((s) => !s || !Number.isNaN(Date.parse(s)), "date");
const id = z.string().max(40);
const url = z
  .string()
  .max(500)
  .transform((s) => s.trim())
  .refine((s) => !s || /^https?:\/\//i.test(s), "url");

export const zField = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/),
  label: zL(200),
  type: z.enum(["text", "number", "select", "checkbox", "date"]),
  required: z.boolean(),
  options: z.array(zL(120)).max(50),
});

export const zItem = z.object({
  id: id.optional(),
  kind: z.enum(["news", "programs", "events", "publications", "pages"]),
  slug: z.string().max(120),
  title: zL(300),
  summary: zL(1000),
  body: z.object({ ar: z.unknown(), en: z.unknown() }),
  category: zL(120),
  image: id,
  status: z.enum(["draft", "scheduled", "published", "archived"]),
  featured: z.boolean().optional(),
  publishAt: isoOrEmpty,
  startsAt: isoOrEmpty.optional(),
  endsAt: isoOrEmpty.optional(),
  venue: zL(300).optional(),
  onlineUrl: url.optional(),
  capacity: z.number().int().min(1).max(100000).nullable().optional(),
  deadline: isoOrEmpty.nullable().optional(),
  registrationOpen: z.boolean().optional(),
  fields: z.array(zField).max(40).optional(),
  file: id.optional(),
});
export type ItemInput = z.infer<typeof zItem>;

const navHref = z
  .string()
  .max(500)
  .transform((s) => s.trim())
  .refine((s) => /^\/[A-Za-z0-9/_\-%.]*$/.test(s) || /^https?:\/\//i.test(s), "href");

export const zSettings = z.object({
  orgName: zL(200),
  tagline: zL(300),
  heroTitle: zL(300),
  heroSubtitle: zL(1000),
  aboutIntro: zL(1000),
  aboutBody: zL(10000),
  mission: zL(2000),
  vision: zL(2000),
  values: z.array(z.object({ id: z.string().max(40), title: zL(200), text: zL(1000) })).max(12),
  stats: z
    .array(z.object({ id: z.string().max(40), value: z.number().int().min(0).max(1e9), suffix: z.string().max(10), label: zL(200) }))
    .max(8),
  address: zL(500),
  hours: zL(300),
  phone: text(60),
  email: text(200),
  facebook: url,
  x: url,
  instagram: url,
  footerNote: zL(1000),
  defaultLocale: z.enum(["ar", "en"]),
  nav: z.array(z.object({ id: z.string().max(40), label: zL(80), href: navHref })).max(12),
});

export const zEmail = z
  .string()
  .max(200)
  .transform((s) => s.trim().toLowerCase())
  .pipe(z.email());
