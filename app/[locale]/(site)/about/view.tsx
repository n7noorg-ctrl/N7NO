"use client";

import { Eye, Target } from "lucide-react";
import Image from "next/image";
import { PageHero, SectionHead } from "@/components/site/PageHero";
import { Prose } from "@/components/site/Prose";
import { Reveal } from "@/components/site/Reveal";
import { Counter } from "@/components/site/Counter";
import { useLocale } from "@/lib/i18n";
import { useSite } from "@/lib/site-store";

export function AboutView() {
  const { t, tr } = useLocale();
  const { settings: s } = useSite();

  return (
    <>
      <PageHero title={t.about.title} intro={tr(s.aboutIntro)} crumbs={[{ label: t.nav.about }]} />

      <section className="container-x grid items-center gap-14 py-20 lg:grid-cols-[1.1fr_.9fr]">
        <Reveal>
          <SectionHead kicker={t.about.who} title={`${tr(s.orgName)} ${tr(s.tagline)}`} />
          <Prose text={tr(s.aboutBody)} className="mt-6" />
        </Reveal>
        <Reveal kind="zoom" delay={150}>
          <div className="relative mx-auto grid aspect-square w-full max-w-sm place-items-center rounded-[2.5rem] bg-gradient-to-br from-sky to-white ring-1 ring-line">
            <span className="anim-spin-slow absolute inset-6 rounded-full border border-dashed border-brand/25" />
            <Image src="/brand/mark-blue.png" alt="" width={302} height={320} className="anim-float relative h-auto w-1/2" />
            <div className="absolute inset-x-6 -bottom-8 rounded-2xl bg-white p-5 shadow-xl ring-1 ring-line">
              <p className="text-sm font-bold text-brand">{t.about.logoTitle}</p>
              <p className="mt-1 text-sm text-muted">{t.about.logoText}</p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="bg-mist py-20">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {[
            { icon: Target, title: t.home.mission, text: tr(s.mission) },
            { icon: Eye, title: t.home.vision, text: tr(s.vision) },
          ].map((c, i) => (
            <Reveal key={c.title} delay={i * 140}>
              <div className="card-lift h-full rounded-3xl border border-line bg-white p-9">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-white">
                  <c.icon className="h-7 w-7" />
                </span>
                <h2 className="mt-6 text-2xl font-bold">{c.title}</h2>
                <p className="mt-3 text-lg leading-8 text-muted">{c.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x py-20">
        <Reveal>
          <SectionHead kicker={t.about.values} title={t.about.values} center />
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {s.values.map((v, i) => (
            <Reveal key={v.id} delay={i * 110}>
              <div className="card-lift h-full rounded-3xl border border-line bg-white p-7 text-center">
                <span className="font-display text-4xl font-bold text-brand/25" dir="ltr">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-xl font-bold">{tr(v.title)}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{tr(v.text)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-gradient-to-br from-brand to-night py-16 text-white">
        <div className="grid-pattern absolute inset-0" aria-hidden />
        <div className="container-x relative grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {s.stats.map((st, i) => (
            <Reveal key={st.id} delay={i * 120} kind="zoom" className="text-center">
              <div className="font-display text-5xl font-bold">
                <Counter value={st.value} suffix={st.suffix} />
              </div>
              <p className="mx-auto mt-3 max-w-[12rem] text-sm text-white/75">{tr(st.label)}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
