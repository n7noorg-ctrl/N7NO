"use client";

import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { BiField, btn, Card, CardHead, Label, PageTitle } from "@/components/admin/ui";
import { useLocale } from "@/lib/i18n";
import { useStore } from "@/lib/admin-store";
import type { Settings } from "@/lib/types";
import { uid } from "@/lib/utils";

function swap<T>(list: T[], a: number, b: number) {
  const next = [...list];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

export default function WebsitePage() {
  const { t, tr } = useLocale();
  const { db, ready, saveSettings } = useStore();
  const [s, setS] = useState<Settings>(db.settings);
  const [saved, setSaved] = useState(false);
  const w = t.a.website;

  useEffect(() => {
    if (ready) setS(db.settings);
    // Loaded once; edits stay local until saved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const set = (patch: Partial<Settings>) => {
    setSaved(false);
    setS((cur) => ({ ...cur, ...patch }));
  };

  return (
    <>
      <PageTitle title={w.title} intro={w.intro}>
        <button
          type="button"
          className={btn.primary}
          onClick={async () => {
            const res = await saveSettings(s);
            setSaved(res.ok);
            if (!res.ok) window.alert(t.a.content.saveFailed);
          }}
        >
          {saved && <Check className="h-4 w-4" />}
          {saved ? t.a.content.saved : t.common.save}
        </button>
      </PageTitle>

      <div className="space-y-6">
        <Card>
          <CardHead title={w.hero} />
          <div className="space-y-5 p-5">
            <BiField label={w.heroTitle} value={s.heroTitle} onChange={(heroTitle) => set({ heroTitle })} />
            <BiField label={w.heroSubtitle} value={s.heroSubtitle} onChange={(heroSubtitle) => set({ heroSubtitle })} multiline rows={3} />
          </div>
        </Card>

        <Card>
          <CardHead title={w.org} />
          <div className="space-y-5 p-5">
            <BiField label={w.orgName} value={s.orgName} onChange={(orgName) => set({ orgName })} />
            <BiField label={w.tagline} value={s.tagline} onChange={(tagline) => set({ tagline })} />
            <BiField label={w.aboutIntro} value={s.aboutIntro} onChange={(aboutIntro) => set({ aboutIntro })} multiline rows={2} />
            <BiField label={w.aboutBody} value={s.aboutBody} onChange={(aboutBody) => set({ aboutBody })} multiline rows={7} />
            <BiField label={w.mission} value={s.mission} onChange={(mission) => set({ mission })} multiline rows={3} />
            <BiField label={w.vision} value={s.vision} onChange={(vision) => set({ vision })} multiline rows={3} />
          </div>
        </Card>

        <Card>
          <CardHead title={w.stats} />
          <div className="space-y-4 p-5">
            {s.stats.map((st, i) => (
              <div key={st.id} className="grid items-end gap-3 md:grid-cols-[7rem_5rem_1fr]">
                <label className="block">
                  <Label>{w.statValue}</Label>
                  <input
                    className="field"
                    type="number"
                    min={0}
                    value={st.value}
                    onChange={(e) => set({ stats: s.stats.map((x, j) => (j === i ? { ...x, value: Number(e.target.value) || 0 } : x)) })}
                  />
                </label>
                <label className="block">
                  <Label>{w.statSuffix}</Label>
                  <input className="field" dir="ltr" value={st.suffix} onChange={(e) => set({ stats: s.stats.map((x, j) => (j === i ? { ...x, suffix: e.target.value } : x)) })} />
                </label>
                <BiField label={w.statLabel} value={st.label} onChange={(label) => set({ stats: s.stats.map((x, j) => (j === i ? { ...x, label } : x)) })} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHead title={w.menu} />
          <div className="space-y-4 p-5">
            <p className="text-sm text-muted">{w.menuHint}</p>
            {s.nav.map((n, i) => (
              <div key={n.id} className="grid items-end gap-3 rounded-2xl bg-mist p-4 md:grid-cols-[1fr_14rem_auto]">
                <BiField label={w.menuLabel} value={n.label} onChange={(label) => set({ nav: s.nav.map((x, j) => (j === i ? { ...x, label } : x)) })} />
                <label className="block">
                  <Label>{w.menuHref}</Label>
                  <input
                    className="field"
                    dir="ltr"
                    list="nav-targets"
                    value={n.href}
                    onChange={(e) => set({ nav: s.nav.map((x, j) => (j === i ? { ...x, href: e.target.value } : x)) })}
                  />
                </label>
                <div className="flex gap-1 pb-1">
                  <button type="button" className={btn.icon} aria-label={w.up} title={w.up} disabled={i === 0} onClick={() => set({ nav: swap(s.nav, i, i - 1) })}>
                    <ArrowUp className="h-[18px] w-[18px]" />
                  </button>
                  <button
                    type="button"
                    className={btn.icon}
                    aria-label={w.down}
                    title={w.down}
                    disabled={i === s.nav.length - 1}
                    onClick={() => set({ nav: swap(s.nav, i, i + 1) })}
                  >
                    <ArrowDown className="h-[18px] w-[18px]" />
                  </button>
                  <button type="button" className={btn.iconDanger} aria-label={t.common.delete} title={t.common.delete} onClick={() => set({ nav: s.nav.filter((_, j) => j !== i) })}>
                    <Trash2 className="h-[18px] w-[18px]" />
                  </button>
                </div>
              </div>
            ))}
            <datalist id="nav-targets">
              {["/", "/about", "/our-work", "/events", "/news", "/publications", "/contact"].map((p) => (
                <option key={p} value={p} />
              ))}
              {db.items
                .filter((i) => i.kind === "pages" && i.status !== "archived")
                .map((i) => (
                  <option key={i.id} value={`/p/${i.slug}`}>
                    {tr(i.title)}
                  </option>
                ))}
            </datalist>
            {s.nav.length < 12 && (
              <button
                type="button"
                className={btn.soft}
                onClick={() => set({ nav: [...s.nav, { id: uid("n"), label: { ar: "", en: "" }, href: "/" }] })}
              >
                <Plus className="h-4 w-4" />
                {w.menuAdd}
              </button>
            )}
          </div>
        </Card>

        <Card>
          <CardHead title={w.contact} />
          <div className="space-y-5 p-5">
            <BiField label={w.address} value={s.address} onChange={(address) => set({ address })} />
            <BiField label={w.hours} value={s.hours} onChange={(hours) => set({ hours })} />
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <Label>{w.phone}</Label>
                <input className="field" dir="ltr" value={s.phone} onChange={(e) => set({ phone: e.target.value })} />
              </label>
              <label className="block">
                <Label>{w.email}</Label>
                <input className="field" dir="ltr" type="email" value={s.email} onChange={(e) => set({ email: e.target.value })} />
              </label>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {(["facebook", "x", "instagram"] as const).map((k) => (
                <label key={k} className="block">
                  <Label>{k === "x" ? "X" : k[0].toUpperCase() + k.slice(1)}</Label>
                  <input className="field" dir="ltr" type="url" value={s[k]} onChange={(e) => set({ [k]: e.target.value } as Partial<Settings>)} />
                </label>
              ))}
            </div>
            <BiField label={w.footerNote} value={s.footerNote} onChange={(footerNote) => set({ footerNote })} multiline rows={2} />
          </div>
        </Card>
      </div>
    </>
  );
}
