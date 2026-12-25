import type { Item, L, Locale, Registration } from "./types";

/** Prefixes a path with the locale; "/admin/…" paths go to the private admin address when it is given. */
export function makeHref(locale: Locale, adminPath?: string) {
  return (path = "") => {
    let p = path.startsWith("/") || path === "" ? path : `/${path}`;
    if (adminPath && (p === "/admin" || p.startsWith("/admin/"))) p = `/${adminPath}${p.slice(6)}`;
    return `/${locale}${p === "/" ? "" : p}`;
  };
}


export const TZ = "Africa/Tripoli";

export const uid = (prefix = "id") =>
  `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;

export const pick = (value: L | undefined, locale: Locale) =>
  value ? value[locale] || value[locale === "ar" ? "en" : "ar"] || "" : "";

const intlLocale = (locale: Locale) => (locale === "ar" ? "ar-LY-u-nu-latn" : "en-GB");

export function formatDate(iso: string | undefined | null, locale: Locale, withTime = false) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: TZ,
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(d);
}

export function dateParts(iso: string | undefined, locale: Locale) {
  const d = new Date(iso || Date.now());
  const f = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(intlLocale(locale), { timeZone: TZ, ...o }).format(d);
  return { day: f({ day: "2-digit" }), month: f({ month: "short" }), year: f({ year: "numeric" }) };
}

export function formatTime(iso: string | undefined, locale: Locale) {
  if (!iso) return "";
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** ISO string -> value for <input type="datetime-local"> shown in Libya time. */
export function toLocalInput(iso: string | undefined | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}`;
}

/** Value of <input type="datetime-local">, read as Libya time (UTC+2, no daylight saving). */
export function fromLocalInput(value: string) {
  if (!value) return "";
  const d = new Date(`${value}:00+02:00`);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

export function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9؀-ۿ]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 70) || "item"
  );
}

/** Published now, or scheduled with a publication time that has passed. */
export function isLive(item: Item, now = Date.now()) {
  if (item.status === "published") return true;
  return item.status === "scheduled" && !!item.publishAt && new Date(item.publishAt).getTime() <= now;
}

export type RegState = "open" | "closed" | "full" | "deadline" | "ended";

export function activeCount(eventId: string, regs: Registration[]) {
  return regs.filter((r) => r.eventId === eventId && r.status === "confirmed").length;
}

/** Registration state of an event, given its number of confirmed registrations. */
export function regState(event: Item, confirmed: number, now = Date.now()): RegState {
  const end = new Date(event.endsAt || event.startsAt || 0).getTime();
  if (end && end < now) return "ended";
  if (!event.registrationOpen) return "closed";
  if (event.deadline && new Date(event.deadline).getTime() < now) return "deadline";
  if (event.capacity && confirmed >= event.capacity) return "full";
  return "open";
}

export const PHONE_MAX = 15;

/** Converts Arabic-Indic and Persian digits to 0-9 and drops everything that is not a digit. */
export function digitsOnly(raw: string) {
  return raw
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, "");
}

/** A phone number is 1 to 15 digits. Returns "" when the input is not valid. */
export function normalizePhone(raw: string) {
  const ascii = raw
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .trim();
  return /^\d{1,15}$/.test(ascii) ? ascii : "";
}

export function displayPhone(phone: string) {
  return phone;
}

export function downloadCsv(filename: string, rows: (string | number | boolean)[][]) {
  const esc = (v: string | number | boolean) => {
    const s = String(v ?? "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  // The leading BOM makes Excel read Arabic text correctly.
  const csv = "﻿" + rows.map((r) => r.map(esc).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");
