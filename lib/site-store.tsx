"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Item, Kind, L, Media, Settings } from "./types";

// Public pages get their data from the server: the layout provides the site settings,
// and each page provides only the content it shows.

interface SiteBase {
  settings: Settings;
  pages: { slug: string; title: L }[];
  /** Server time when the page was rendered (keeps server and browser output identical). */
  now: number;
}
interface SiteItems {
  items: Item[];
  media: Media[];
  counts: Record<string, number>;
}

const BaseCtx = createContext<SiteBase | null>(null);
const ItemsCtx = createContext<SiteItems>({ items: [], media: [], counts: {} });

export function SiteProvider({ children, ...value }: SiteBase & { children: ReactNode }) {
  const memo = useMemo(() => value, [value.settings, value.pages, value.now]); // eslint-disable-line react-hooks/exhaustive-deps
  return <BaseCtx.Provider value={memo}>{children}</BaseCtx.Provider>;
}

export function SiteData({ items = [], media = [], counts = {}, children }: Partial<SiteItems> & { children: ReactNode }) {
  const parent = useContext(ItemsCtx);
  const value = useMemo(
    () => ({
      items: [...parent.items, ...items.filter((i) => !parent.items.some((p) => p.id === i.id))],
      media: [...parent.media, ...media],
      counts: { ...parent.counts, ...counts },
    }),
    [parent, items, media, counts],
  );
  return <ItemsCtx.Provider value={value}>{children}</ItemsCtx.Provider>;
}

export function useSite() {
  const base = useContext(BaseCtx);
  const data = useContext(ItemsCtx);
  if (!base) throw new Error("useSite must be used inside SiteProvider");
  return { ...base, ...data };
}

/** Live items of one kind, in the order the server sent them. */
export function useLive(kind: Kind): Item[] {
  const { items } = useSite();
  return useMemo(() => items.filter((i) => i.kind === kind), [items, kind]);
}

export function useEvents() {
  const { now } = useSite();
  const all = useLive("events");
  return useMemo(() => {
    const ended = (e: Item) => new Date(e.endsAt || e.startsAt || 0).getTime() < now;
    return { upcoming: all.filter((e) => !ended(e)), past: all.filter(ended).reverse() };
  }, [all, now]);
}

export function useMediaById(id: string | undefined) {
  const { media } = useSite();
  return id ? media.find((m) => m.id === id) : undefined;
}

export function useLiveBySlug(kind: Kind, slug: string): Item | undefined {
  const list = useLive(kind);
  const decoded = decodeURIComponent(slug);
  return list.find((i) => i.slug === decoded);
}
