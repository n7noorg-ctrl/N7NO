"use client";

import { ProgramCard } from "@/components/site/Cards";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { useLocale } from "@/lib/i18n";
import { useLive } from "@/lib/site-store";

export function OurWorkView() {
  const { t } = useLocale();
  const programs = useLive("programs");
  return (
    <>
      <PageHero title={t.work.title} intro={t.work.intro} crumbs={[{ label: t.nav.work }]} />
      <section className="container-x py-20">
        {programs.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {programs.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 110}>
                <ProgramCard item={p} index={i} />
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
