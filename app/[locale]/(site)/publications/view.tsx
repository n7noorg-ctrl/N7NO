"use client";

import { PubCard } from "@/components/site/Cards";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { useLocale } from "@/lib/i18n";
import { useLive } from "@/lib/site-store";

export function PublicationsView() {
  const { t } = useLocale();
  const pubs = useLive("publications");
  return (
    <>
      <PageHero title={t.pubs.title} intro={t.pubs.intro} crumbs={[{ label: t.nav.publications }]} />
      <section className="container-x py-20">
        {pubs.length ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {pubs.map((p, i) => (
              <Reveal key={p.id} delay={(i % 2) * 120}>
                <PubCard item={p} />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-mist p-8 text-center text-muted">{t.common.none}</p>
        )}
      </section>
    </>
  );
}
