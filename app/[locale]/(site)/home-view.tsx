"use client";

import { CalendarDays, ChevronDown, Eye, MapPin, Target } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Arrow, EventCard, NewsCard, ProgramCard, PubCard } from "@/components/site/Cards";
import { Counter } from "@/components/site/Counter";
import { SectionHead } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { useLocale } from "@/lib/i18n";
import { useEvents, useLive, useSite } from "@/lib/site-store";
import { formatDate, formatTime, regState } from "@/lib/utils";

export function HomeView() {
  const { t, tr, locale, href } = useLocale();
  const { settings: s, counts, now } = useSite();
  const programs = useLive("programs");
  const news = useLive("news");
  const pubs = useLive("publications");
  const { upcoming } = useEvents();
  // Prefer an event visitors can still register for.
  const next = upcoming.find((e) => regState(e, counts[e.id] ?? 0, now) === "open") ?? upcoming[0];
  const words = tr(s.heroTitle).split(" ");

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-gradient-to-br from-deep via-brand to-night text-white">
        <div className="grid-pattern absolute inset-0" aria-hidden />
        <div className="anim-drift absolute -top-32 end-[-8rem] h-[28rem] w-[28rem] rounded-full bg-white/10 blur-3xl" aria-hidden />
        <div
          className="anim-drift absolute bottom-[-10rem] start-[-6rem] h-[26rem] w-[26rem] rounded-full bg-brand-600/70 blur-3xl"
          style={{ animationDelay: "-7s" }}
          aria-hidden
        />

        <div className="container-x relative grid items-center gap-14 pb-28 pt-32 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <p className="anim-rise inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-1.5 text-sm backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-sun" />
              {tr(s.tagline)}
            </p>
            <h1 className="mt-6 text-[2.6rem] font-bold leading-[1.2] sm:text-6xl lg:text-[4.2rem]">
              {words.map((w, i) => (
                <span key={i} className="anim-rise inline-block" style={{ ["--delay" as string]: `${150 + i * 110}ms` }}>
                  {w}
                  {i < words.length - 1 ? " " : ""}
                </span>
              ))}
            </h1>
            <p className="anim-rise mt-6 max-w-xl text-lg text-white/80" style={{ ["--delay" as string]: "650ms" }}>
              {tr(s.heroSubtitle)}
            </p>
            <div className="anim-rise mt-9 flex flex-wrap gap-3" style={{ ["--delay" as string]: "780ms" }}>
              <Link href={href("/events")} className="btn btn-light">
                {t.home.primaryCta}
                <Arrow />
              </Link>
              <Link href={href("/about")} className="btn btn-ghost">
                {t.home.secondaryCta}
              </Link>
            </div>
          </div>

          <div className="anim-rise relative mx-auto hidden aspect-square w-full max-w-md place-items-center lg:grid" style={{ ["--delay" as string]: "400ms" }}>
            {[0, 1500, 3000].map((d) => (
              <span key={d} className="anim-ring absolute inset-10 rounded-full border border-white/40" style={{ ["--delay" as string]: `${d}ms` }} />
            ))}
            <span className="anim-spin-slow absolute inset-4 rounded-full border border-dashed border-white/25" />
            <span className="absolute inset-16 rounded-full bg-white/10 backdrop-blur-sm" />
            <Image src="/brand/mark-white.png" alt="" width={302} height={320} priority className="anim-float relative h-auto w-[46%] drop-shadow-2xl" />
            {next && (
              <Link
                href={href(`/events/${next.slug}`)}
                className="anim-float absolute -bottom-2 start-0 w-64 rounded-2xl bg-white p-4 text-ink shadow-2xl transition-transform hover:scale-[1.03]"
                style={{ animationDelay: "-3s" }}
              >
                <p className="text-xs font-semibold text-brand">{t.home.nextEvent}</p>
                <p className="mt-1 line-clamp-2 text-sm font-bold">{tr(next.title)}</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                  <CalendarDays className="h-3.5 w-3.5 text-brand" />
                  {formatDate(next.startsAt, locale)}
                </p>
              </Link>
            )}
          </div>
        </div>

        <a href="#about" className="absolute bottom-20 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs text-white/70 md:flex">
          {t.home.scroll}
          <ChevronDown className="anim-bob h-5 w-5" />
        </a>
        <svg className="absolute inset-x-0 bottom-[-1px] h-14 w-full text-white md:h-20" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden>
          <path fill="currentColor" d="M0 80V46c180-34 360-46 540-30s330 46 520 40 260-34 380-46v70Z" />
        </svg>
      </section>

      {/* About */}
      <section id="about" className="container-x scroll-mt-24 py-20 md:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <SectionHead kicker={t.home.aboutKicker} title={tr(s.aboutIntro)} />
            <p className="mt-6 text-lg leading-8 text-muted">{tr(s.aboutBody).split("\n\n")[0]}</p>
            <Link href={href("/about")} className="link-arrow mt-7 inline-flex items-center gap-2 font-semibold text-brand">
              {t.common.readMore}
              <Arrow />
            </Link>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              { icon: Target, title: t.home.mission, text: tr(s.mission) },
              { icon: Eye, title: t.home.vision, text: tr(s.vision) },
            ].map((c, i) => (
              <Reveal key={c.title} delay={i * 140} className={i === 1 ? "sm:mt-10" : ""}>
                <div className="card-lift h-full rounded-3xl border border-line bg-mist p-7">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand text-white">
                    <c.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{c.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted">{c.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Programmes */}
      <section className="bg-mist py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <SectionHead
              kicker={t.home.programsKicker}
              title={t.home.programsTitle}
              text={t.home.programsText}
              action={
                <Link href={href("/our-work")} className="btn btn-outline">
                  {t.common.viewAll}
                  <Arrow />
                </Link>
              }
            />
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {programs.slice(0, 4).map((p, i) => (
              <Reveal key={p.id} delay={i * 110}>
                <ProgramCard item={p} index={i} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Impact */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand to-night py-20 text-white">
        <div className="grid-pattern absolute inset-0" aria-hidden />
        <Image src="/brand/mark-white.png" alt="" width={302} height={320} aria-hidden className="absolute -end-10 top-1/2 h-[130%] w-auto -translate-y-1/2 opacity-[0.06]" />
        <div className="container-x relative">
          <Reveal>
            <p className="text-center text-sm font-semibold text-white/75">{t.home.impactKicker}</p>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-y-10 lg:grid-cols-4">
            {s.stats.map((st, i) => (
              <Reveal key={st.id} delay={i * 120} kind="zoom" className="text-center">
                <div className="font-display text-5xl font-bold md:text-6xl">
                  <Counter value={st.value} suffix={st.suffix} />
                </div>
                <p className="mx-auto mt-3 max-w-[12rem] text-sm text-white/75">{tr(st.label)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Events */}
      <section className="container-x py-20 md:py-28">
        <Reveal>
          <SectionHead
            kicker={t.home.eventsKicker}
            title={t.home.eventsTitle}
            action={
              <Link href={href("/events")} className="btn btn-outline">
                {t.common.viewAll}
                <Arrow />
              </Link>
            }
          />
        </Reveal>
        {upcoming.length ? (
          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.slice(0, 3).map((e, i) => (
              <Reveal key={e.id} delay={i * 120}>
                <EventCard event={e} />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-2xl bg-mist p-8 text-center text-muted">{t.events.noUpcoming}</p>
        )}
      </section>

      {/* News */}
      <section className="bg-mist py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <SectionHead
              kicker={t.home.newsKicker}
              title={t.home.newsTitle}
              action={
                <Link href={href("/news")} className="btn btn-outline">
                  {t.common.viewAll}
                  <Arrow />
                </Link>
              }
            />
          </Reveal>
          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {news.slice(0, 3).map((n, i) => (
              <Reveal key={n.id} delay={i * 120}>
                <NewsCard item={n} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Publications */}
      {pubs.length > 0 && (
        <section className="container-x py-20 md:py-28">
          <Reveal>
            <SectionHead
              kicker={t.home.pubsKicker}
              title={t.home.pubsTitle}
              action={
                <Link href={href("/publications")} className="btn btn-outline">
                  {t.common.viewAll}
                  <Arrow />
                </Link>
              }
            />
          </Reveal>
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {pubs.slice(0, 2).map((p, i) => (
              <Reveal key={p.id} delay={i * 120}>
                <PubCard item={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Call to action */}
      <section className="container-x pb-24">
        <Reveal kind="zoom">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand via-deep to-night px-8 py-14 text-center text-white md:px-16 md:py-20">
            <div className="grid-pattern absolute inset-0" aria-hidden />
            <div className="anim-drift absolute -top-20 start-10 h-60 w-60 rounded-full bg-white/10 blur-3xl" aria-hidden />
            <div className="relative">
              <h2 className="text-3xl font-bold md:text-5xl">{t.home.ctaTitle}</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">{t.home.ctaText}</p>
              <Link href={href("/events")} className="btn btn-light mt-8">
                {t.home.ctaButton}
                <Arrow />
              </Link>
              {next && (
                <p className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-white/70">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" />
                    {formatDate(next.startsAt, locale)} · <span dir="ltr">{formatTime(next.startsAt, locale)}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {tr(next.venue)}
                  </span>
                </p>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
