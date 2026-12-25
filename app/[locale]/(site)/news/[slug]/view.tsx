"use client";

import { useParams } from "next/navigation";
import { NewsCard } from "@/components/site/Cards";
import { Cover } from "@/components/site/Cover";
import { Missing, PageHero, SectionHead } from "@/components/site/PageHero";
import { Body } from "@/components/site/Body";
import { Reveal } from "@/components/site/Reveal";
import { useLocale } from "@/lib/i18n";
import { useLive } from "@/lib/site-store";
import { formatDate } from "@/lib/utils";

export function ArticleView() {
  const { slug } = useParams<{ slug: string }>();
  const { t, tr, locale } = useLocale();
  const news = useLive("news");
  const item = news.find((n) => n.slug === decodeURIComponent(slug));
  if (!item) return <Missing />;
  const others = news.filter((n) => n.id !== item.id).slice(0, 3);

  return (
    <>
      <PageHero
        title={tr(item.title)}
        kicker={`${tr(item.category)}${tr(item.category) ? " · " : ""}${formatDate(item.publishAt || item.createdAt, locale)}`}
        crumbs={[{ label: t.nav.news, path: "/news" }, { label: tr(item.title) }]}
      />
      <article className="container-x max-w-4xl py-16">
        <Reveal>
          <div className="aspect-[16/8] overflow-hidden rounded-3xl">
            <Cover item={item} />
          </div>
          <p className="mt-10 text-xl font-medium leading-9 text-ink">{tr(item.summary)}</p>
          <Body value={item.body} className="mt-6" />
        </Reveal>
      </article>
      {others.length > 0 && (
        <section className="bg-mist py-16">
          <div className="container-x">
            <SectionHead kicker={t.nav.news} title={t.news.latest} />
            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {others.map((n, i) => (
                <Reveal key={n.id} delay={i * 110}>
                  <NewsCard item={n} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
