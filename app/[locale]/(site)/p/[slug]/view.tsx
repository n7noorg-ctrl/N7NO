"use client";

import { useParams } from "next/navigation";
import { Missing, PageHero } from "@/components/site/PageHero";
import { Body } from "@/components/site/Body";
import { Reveal } from "@/components/site/Reveal";
import { useLocale } from "@/lib/i18n";
import { useLiveBySlug } from "@/lib/site-store";

export function ExtraPageView() {
  const { slug } = useParams<{ slug: string }>();
  const { tr } = useLocale();
  const item = useLiveBySlug("pages", slug);
  if (!item) return <Missing />;
  return (
    <>
      <PageHero title={tr(item.title)} intro={tr(item.summary)} crumbs={[{ label: tr(item.title) }]} />
      <article className="container-x max-w-3xl py-16">
        <Reveal>
          <Body value={item.body} />
        </Reveal>
      </article>
    </>
  );
}
