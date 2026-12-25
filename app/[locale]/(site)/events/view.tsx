"use client";

import { useState } from "react";
import { EventCard } from "@/components/site/Cards";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { useLocale } from "@/lib/i18n";
import { useEvents } from "@/lib/site-store";

export function EventsView() {
  const { t } = useLocale();
  const { upcoming, past } = useEvents();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const list = tab === "upcoming" ? upcoming : past;

  return (
    <>
      <PageHero title={t.events.title} intro={t.events.intro} crumbs={[{ label: t.nav.events }]} />
      <section className="container-x py-16">
        <div className="inline-flex rounded-full bg-mist p-1.5" role="tablist">
          {(["upcoming", "past"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${
                tab === k ? "bg-brand text-white shadow-md" : "text-ink hover:text-brand"
              }`}
            >
              {t.events[k]} <span className="opacity-70" dir="ltr">({(k === "upcoming" ? upcoming : past).length})</span>
            </button>
          ))}
        </div>
        {list.length ? (
          <div key={tab} className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {list.map((e, i) => (
              <Reveal key={e.id} delay={(i % 3) * 110}>
                <EventCard event={e} />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-2xl bg-mist p-8 text-center text-muted">{tab === "upcoming" ? t.events.noUpcoming : t.events.noPast}</p>
        )}
      </section>
    </>
  );
}
