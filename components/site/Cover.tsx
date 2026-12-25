"use client";

import { BookOpen, CalendarDays, FileText, Megaphone, Sprout, type LucideIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { imageUrl } from "@/lib/media";
import { useMediaById } from "@/lib/site-store";
import type { Item, Kind } from "@/lib/types";

const icons: Record<Kind, LucideIcon> = {
  news: Megaphone,
  programs: Sprout,
  events: CalendarDays,
  publications: BookOpen,
  pages: FileText,
};

const palettes = [
  ["#0a4a9a", "#041e42"],
  ["#0d58b5", "#06326b"],
  ["#06326b", "#0a4a9a"],
  ["#1565c0", "#083d80"],
];

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

/** The item's uploaded image, or a generated brand cover when it has none. */
export function Cover({ item, className = "", width = 1200, eager = false }: { item: Item; className?: string; width?: number; eager?: boolean }) {
  const { tr } = useLocale();
  const media = useMediaById(item.image);

  if (media) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl(media, width)}
        alt={tr(media.alt)}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const h = hash(item.id);
  const [from, to] = palettes[h % palettes.length];
  const Icon = icons[item.kind];
  const variant = h % 3;

  return (
    <div
      aria-hidden
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">
        {variant === 0 && (
          <g fill="none" stroke="#fff" strokeOpacity=".13" strokeWidth="1.5">
            {[40, 80, 120, 160, 200, 240].map((r) => (
              <circle key={r} cx="330" cy="40" r={r} />
            ))}
          </g>
        )}
        {variant === 1 && (
          <g fill="#fff" fillOpacity=".09">
            <path d="M0 260 L140 110 L230 200 L300 130 L400 240 L400 260 Z" />
            <path d="M0 260 L90 190 L170 240 L260 170 L400 260 Z" fillOpacity=".08" />
            <circle cx="320" cy="60" r="26" fillOpacity=".14" />
          </g>
        )}
        {variant === 2 && (
          <g fill="#fff" fillOpacity=".1">
            {Array.from({ length: 6 }).map((_, row) =>
              Array.from({ length: 9 }).map((_, col) => (
                <circle key={`${row}-${col}`} cx={30 + col * 44} cy={26 + row * 44} r={(row + col) % 3 === 0 ? 5 : 2.5} />
              )),
            )}
          </g>
        )}
      </svg>
      <Icon className="absolute bottom-4 end-4 h-16 w-16 text-white/25" strokeWidth={1.2} />
    </div>
  );
}
