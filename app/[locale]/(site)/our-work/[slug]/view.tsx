"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Arrow } from "@/components/site/Cards";
import { Cover } from "@/components/site/Cover";
import { Missing, PageHero } from "@/components/site/PageHero";
import { Body } from "@/components/site/Body";
import { Reveal } from "@/components/site/Reveal";
import { useLocale } from "@/lib/i18n";
import { useLive } from "@/lib/site-store";

export function ProgramView() {
  const { slug } = useParams<{ slug: string }>();
  const { t, tr, href } = useLocale();
  const programs = useLive("programs");
  const item = programs.find((p) => p.slug === decodeURIComponent(slug));
  if (!item) return <Missing />;
  const others = programs.filter((p) => p.id !== item.id);

  return (
    <>
      <PageHero
        title={tr(item.title)}
        intro={tr(item.summary)}
        kicker={tr(item.category)}
        crumbs={[{ label: t.nav.work, path: "/our-work" }, { label: tr(item.title) }]}
      />
      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1fr_20rem]">
        <Reveal>
          <div className="aspect-[16/8] overflow-hidden rounded-3xl">
            <Cover item={item} />
          </div>
          <Body value={item.body} className="mt-10" />
        </Reveal>
        <aside>
          <Reveal delay={150}>
            <div className="sticky top-24 rounded-3xl border border-line bg-mist p-6">
              <h2 className="text-lg font-bold">{t.work.related}</h2>
              <ul className="mt-4 space-y-1">
                {others.map((o) => (
                  <li key={o.id}>
                    <Link
                      href={href(`/our-work/${o.slug}`)}
                      className="link-arrow flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-sm font-medium text-ink transition-colors hover:bg-white hover:text-brand"
                    >
                      {tr(o.title)}
                      <Arrow />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={href("/events")} className="btn btn-primary mt-5 w-full">
                {t.home.primaryCta}
              </Link>
            </div>
          </Reveal>
        </aside>
      </section>
    </>
  );
}
