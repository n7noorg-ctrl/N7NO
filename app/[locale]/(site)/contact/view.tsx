"use client";

import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { useLocale } from "@/lib/i18n";
import { useSite } from "@/lib/site-store";

export function ContactView() {
  const { t, tr } = useLocale();
  const { settings: s } = useSite();

  const cards = [
    { icon: MapPin, label: t.contact.address, value: tr(s.address) },
    { icon: Phone, label: t.contact.phone, value: s.phone, link: `tel:${s.phone.replace(/\s/g, "")}`, ltr: true },
    { icon: Mail, label: t.contact.email, value: s.email, link: `mailto:${s.email}`, ltr: true },
    { icon: Clock, label: t.contact.hours, value: tr(s.hours) },
  ];
  const social = [
    { label: "Facebook", url: s.facebook },
    { label: "X", url: s.x },
    { label: "Instagram", url: s.instagram },
  ].filter((x) => x.url);

  return (
    <>
      <PageHero title={t.contact.title} intro={t.contact.intro} crumbs={[{ label: t.nav.contact }]} />
      <section className="container-x py-20">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c, i) => (
            <Reveal key={c.label} delay={i * 110}>
              <div className="card-lift h-full rounded-3xl border border-line bg-white p-7">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky text-brand">
                  <c.icon className="h-6 w-6" />
                </span>
                <h2 className="mt-5 text-sm font-semibold text-muted">{c.label}</h2>
                {c.link ? (
                  <a href={c.link} dir="ltr" className="mt-1 block text-lg font-bold text-ink hover:text-brand rtl:text-right">
                    {c.value}
                  </a>
                ) : (
                  <p className="mt-1 text-lg font-bold text-ink">{c.value}</p>
                )}
              </div>
            </Reveal>
          ))}
        </div>

        {social.length > 0 && (
          <Reveal className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-mist p-8">
              <h2 className="text-xl font-bold">{t.contact.follow}</h2>
              <div className="flex flex-wrap gap-3">
                {social.map((x) => (
                  <a key={x.label} href={x.url} target="_blank" rel="noreferrer" className="btn btn-outline">
                    {x.label}
                  </a>
                ))}
              </div>
            </div>
          </Reveal>
        )}
      </section>
    </>
  );
}
