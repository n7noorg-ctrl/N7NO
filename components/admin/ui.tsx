"use client";

import { Search, X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useLocale } from "@/lib/i18n";
import type { L, Status } from "@/lib/types";

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-50",
  soft: "inline-flex items-center justify-center gap-2 rounded-xl bg-sky px-4 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white",
  outline:
    "inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand",
  danger:
    "inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50",
  icon: "grid h-9 w-9 place-items-center rounded-lg text-muted transition-colors hover:bg-sky hover:text-brand",
  iconDanger: "grid h-9 w-9 place-items-center rounded-lg text-muted transition-colors hover:bg-red-50 hover:text-red-700",
};

export function PageTitle({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-ink md:text-3xl">{title}</h1>
        {intro && <p className="mt-1.5 max-w-2xl text-sm text-muted">{intro}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-white ${className}`}>{children}</div>;
}

export function CardHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
      <h2 className="text-base font-bold text-ink">{title}</h2>
      {children}
    </div>
  );
}

export function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <span className="mb-1.5 block text-sm font-semibold text-ink">
      {children}
      {hint && <span className="mt-0.5 block text-xs font-normal text-muted">{hint}</span>}
    </span>
  );
}

/** A pair of inputs for the Arabic and English versions of one value. */
export function BiField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 4,
}: {
  label: string;
  value: L;
  onChange: (value: L) => void;
  multiline?: boolean;
  rows?: number;
}) {
  const { t } = useLocale();
  const langs = [
    { key: "ar" as const, name: t.a.content.arabic, dir: "rtl" as const },
    { key: "en" as const, name: t.a.content.english, dir: "ltr" as const },
  ];
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-ink">{label}</legend>
      <div className="grid gap-3 md:grid-cols-2">
        {langs.map((lang) => (
          <label key={lang.key} className="relative block">
            <span className={`absolute top-2.5 rounded bg-mist px-1.5 text-[10px] font-semibold uppercase text-muted ${lang.key === "ar" ? "left-3" : "right-3"}`}>{lang.key}</span>
            {multiline ? (
              <textarea
                className={`field ${lang.key === "ar" ? "!pl-11" : "!pr-11"}`}
                dir={lang.dir}
                rows={rows}
                aria-label={`${label} (${lang.name})`}
                value={value[lang.key]}
                onChange={(e) => onChange({ ...value, [lang.key]: e.target.value })}
              />
            ) : (
              <input
                className={`field ${lang.key === "ar" ? "!pl-11" : "!pr-11"}`}
                dir={lang.dir}
                aria-label={`${label} (${lang.name})`}
                value={value[lang.key]}
                onChange={(e) => onChange({ ...value, [lang.key]: e.target.value })}
              />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const statusStyle: Record<Status, string> = {
  draft: "bg-slate-100 text-slate-700",
  scheduled: "bg-amber-100 text-amber-800",
  published: "bg-emerald-100 text-emerald-800",
  archived: "bg-violet-100 text-violet-800",
};

export function StatusPill({ status }: { status: Status }) {
  const { t } = useLocale();
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[status]}`}>{t.a.status[status]}</span>;
}

export function Pill({ tone, children }: { tone: "green" | "gray" | "amber" | "blue"; children: ReactNode }) {
  const tones = {
    green: "bg-emerald-100 text-emerald-800",
    gray: "bg-slate-100 text-slate-700",
    amber: "bg-amber-100 text-amber-800",
    blue: "bg-sky text-brand",
  };
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const { t } = useLocale();
  return (
    <label className="relative block w-full max-w-xs">
      <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        className="field !py-2.5 ps-9"
        type="search"
        value={value}
        placeholder={placeholder ?? t.common.search}
        aria-label={placeholder ?? t.common.search}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export function Empty({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="px-6 py-14 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {text && <p className="mt-1 text-sm text-muted">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

/** Scrolls sideways on narrow screens instead of breaking the page. */
export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto">{children}</div>;
}

export const th = "whitespace-nowrap px-4 py-3 text-start text-xs font-semibold text-muted";
export const td = "px-4 py-3.5 align-middle text-sm";

export function Modal({
  title,
  onClose,
  children,
  footer,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  const { t } = useLocale();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="anim-fade fixed inset-0 z-[70] flex justify-end bg-night/50 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="absolute inset-0 cursor-default" aria-label={t.common.close} onClick={onClose} />
      <div className={`relative flex h-full w-full flex-col bg-white shadow-2xl ${wide ? "max-w-4xl" : "max-w-xl"}`}>
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
          <h2 className="text-lg font-bold text-ink">{title}</h2>
          <button type="button" onClick={onClose} className={btn.icon} aria-label={t.common.close}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-mist px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{children}</p>;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-brand" : "bg-slate-300"}`}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "start-6" : "start-1"}`} />
    </button>
  );
}
