"use client";

import { useMemo, useState } from "react";
import { NewsCard } from "@/components/site/Cards";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { useLocale } from "@/lib/i18n";
import { useLive } from "@/lib/site-store";

export function NewsView() {
  const { t, tr } = useLocale();
  const news = useLive("news");
  const [cat, setCat] = useState("");
  const cats = useMemo(() => Array.from(new Set(news.map((n) => tr(n.category)).filter(Boolean))), [news, tr]);
  const shown = cat ? news.filter((n) => tr(n.category) === cat) : news;

  return (
    <>
      <PageHero title={t.news.title} intro={t.news.intro} crumbs={[{ label: t.nav.news }]} />
      <section className="container-x py-16">
        <div className="flex flex-wrap gap-2">
          {["", ...cats].map((c) => (
            <button
              key={c || "all"}
              type="button"
              onClick={() => setCat(c)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                cat === c ? "bg-brand text-white" : "bg-mist text-ink hover:bg-sky"
              }`}
            >
              {c || t.common.all}
            </button>
          ))}
        </div>
        {shown.length ? (
          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((n, i) => (
              <Reveal key={n.id} delay={(i % 3) * 110}>
                <NewsCard item={n} />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-2xl bg-mist p-8 text-center text-muted">{t.common.none}</p>
        )}
      </section>
    </>
  );
}
