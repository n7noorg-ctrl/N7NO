"use client";

import { CalendarDays, CircleAlert, Info, MapPin } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Arrow } from "@/components/site/Cards";
import { Missing, PageHero } from "@/components/site/PageHero";
import { FieldInput, isMissing } from "@/components/shared/FieldInput";
import { Turnstile, type TurnstileHandle } from "@/components/shared/Turnstile";
import { registerForEvent } from "@/lib/actions/register";
import { useLocale } from "@/lib/i18n";
import { useLiveBySlug } from "@/lib/site-store";
import { useSite } from "@/lib/site-store";
import { digitsOnly, formatDate, formatTime, normalizePhone, PHONE_MAX, regState, type RegState } from "@/lib/utils";

type Outcome = { kind: "success" } | { kind: "duplicate" } | { kind: "closed"; reason: Exclude<RegState, "open"> } | null;

export function RegisterView() {
  const { slug } = useParams<{ slug: string }>();
  const { t, tr, locale, href } = useLocale();
  const { counts, now } = useSite();
  const event = useLiveBySlug("events", slug);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [token, setToken] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const captcha = useRef<TurnstileHandle>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [outcome, setOutcome] = useState<Outcome>(null);

  if (!event) return <Missing />;
  const fields = event.fields ?? [];
  const state = regState(event, counts[event.id] ?? 0, now);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!event) return;
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = t.reg.errRequired;
    if (!phone.trim()) next.phone = t.reg.errRequired;
    else if (!normalizePhone(phone)) next.phone = t.reg.errPhone;
    for (const f of fields) if (isMissing(f, answers[f.id])) next[f.id] = t.reg.errRequired;
    if (!token) next.human = t.reg.errCaptcha;
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById("reg-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setBusy(true);
    setFailure("");
    try {
      const result = await registerForEvent({ eventId: event.id, name, phone, answers, token, website });
      // A spam-check token works once; get a fresh one for any further attempt.
      captcha.current?.reset();
      if (result.ok) setOutcome({ kind: "success" });
      else if (result.reason === "duplicate") setOutcome({ kind: "duplicate" });
      else if (result.reason === "phone") return setErrors({ phone: t.reg.errPhone });
      else if (result.reason === "name") return setErrors({ name: t.reg.errRequired });
      else if (result.reason === "captcha") return setErrors({ human: t.reg.errCaptcha });
      else if (result.reason === "tooMany") return setFailure(t.reg.errTooMany);
      else if (result.reason === "fields" || result.reason === "notFound") return setFailure(t.reg.errFailed);
      else setOutcome({ kind: "closed", reason: result.reason });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      captcha.current?.reset();
      setFailure(t.reg.errFailed);
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setName("");
    setPhone("");
    setAnswers({});
    captcha.current?.reset();
    setErrors({});
    setOutcome(null);
  }

  const summary = (
    <div className="rounded-2xl bg-mist p-5 text-sm">
      <p className="font-bold text-ink">{tr(event.title)}</p>
      <p className="mt-2 flex items-center gap-2 text-muted">
        <CalendarDays className="h-4 w-4 text-brand" />
        {formatDate(event.startsAt, locale)} · <span dir="ltr">{formatTime(event.startsAt, locale)}</span>
      </p>
      <p className="mt-1 flex items-center gap-2 text-muted">
        <MapPin className="h-4 w-4 text-brand" />
        {tr(event.venue)}
      </p>
    </div>
  );

  const backLink = (
    <Link href={href(`/events/${event.slug}`)} className="btn btn-outline">
      {t.reg.backToEvent}
    </Link>
  );

  let content;
  if (outcome?.kind === "success") {
    content = (
      <div className="anim-rise text-center" role="status">
        <span className="anim-pop mx-auto grid h-24 w-24 place-items-center rounded-full bg-leaf text-white shadow-[0_18px_40px_-14px_rgba(42,157,104,.8)]">
          <svg viewBox="0 0 24 24" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path className="draw-path" pathLength={1} d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h2 className="mt-7 text-3xl font-bold text-ink">{t.reg.successTitle}</h2>
        <p className="mx-auto mt-3 max-w-md text-lg text-muted">{t.reg.successText}</p>
        <div className="mx-auto mt-7 max-w-md text-start">{summary}</div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {backLink}
          <button type="button" onClick={reset} className="btn btn-primary">
            {t.reg.another}
          </button>
        </div>
      </div>
    );
  } else if (outcome?.kind === "duplicate") {
    content = (
      <div className="anim-rise text-center" role="alert">
        <span className="anim-pop mx-auto grid h-24 w-24 place-items-center rounded-full bg-amber-100 text-amber-600">
          <Info className="h-12 w-12" />
        </span>
        <h2 className="mt-7 text-3xl font-bold text-ink">{t.reg.duplicateTitle}</h2>
        <p className="mx-auto mt-3 max-w-md text-lg text-muted">{t.reg.duplicateText}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {backLink}
          <button type="button" onClick={reset} className="btn btn-primary">
            {t.reg.another}
          </button>
        </div>
      </div>
    );
  } else if (outcome?.kind === "closed" || state !== "open") {
    const reason = outcome?.kind === "closed" ? outcome.reason : (state as Exclude<RegState, "open">);
    content = (
      <div className="anim-rise text-center" role="alert">
        <span className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-slate-100 text-slate-500">
          <CircleAlert className="h-12 w-12" />
        </span>
        <h2 className="mt-7 text-3xl font-bold text-ink">{t.reg.closedTitle}</h2>
        <p className="mx-auto mt-3 max-w-md text-lg text-muted">{t.reg.closedText[reason]}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {backLink}
          <Link href={href("/events")} className="btn btn-primary">
            {t.home.primaryCta}
            <Arrow />
          </Link>
        </div>
      </div>
    );
  } else {
    const err = (key: string) => errors[key] && <p className="mt-1.5 text-sm text-red-600">{errors[key]}</p>;
    content = (
      <form id="reg-form" onSubmit={submit} noValidate className="relative scroll-mt-28 space-y-5">
        {summary}
        <p className="text-muted">{t.reg.intro}</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-name" className="mb-1.5 block text-sm font-semibold">
              {t.reg.name} <span className="text-red-600">*</span>
            </label>
            <input id="reg-name" className="field" autoComplete="name" value={name} aria-invalid={!!errors.name} onChange={(e) => setName(e.target.value)} />
            {err("name")}
          </div>
          <div>
            <label htmlFor="reg-phone" className="mb-1.5 block text-sm font-semibold">
              {t.reg.phone} <span className="text-red-600">*</span>
            </label>
            <input
              id="reg-phone"
              className="field"
              type="text"
              dir="ltr"
              inputMode="numeric"
              autoComplete="tel"
              maxLength={PHONE_MAX}
              placeholder="0912345678"
              value={phone}
              aria-invalid={!!errors.phone}
              onChange={(e) => setPhone(digitsOnly(e.target.value).slice(0, PHONE_MAX))}
            />
            {errors.phone ? err("phone") : <p className="mt-1.5 text-xs text-muted">{t.reg.phoneHint}</p>}
          </div>
        </div>

        {fields.map((f) => (
          <div key={f.id}>
            <FieldInput field={f} value={answers[f.id]} invalid={!!errors[f.id]} onChange={(v) => setAnswers((a) => ({ ...a, [f.id]: v }))} />
            {err(f.id)}
          </div>
        ))}

        {/* Hidden from people; simple bots fill it in. */}
        <div aria-hidden className="absolute -start-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>
        <div>
          <Turnstile ref={captcha} locale={locale} onToken={setToken} />
          {err("human")}
        </div>
        {failure && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {failure}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn btn-primary w-full !py-4 text-base disabled:opacity-60">
          {t.reg.submit}
          <Arrow />
        </button>
      </form>
    );
  }

  return (
    <>
      <PageHero
        title={t.reg.title}
        kicker={tr(event.title)}
        crumbs={[{ label: t.nav.events, path: "/events" }, { label: tr(event.title), path: `/events/${event.slug}` }, { label: t.events.registration }]}
      />
      <section className="container-x py-16">
        <div className="mx-auto max-w-2xl rounded-[2rem] border border-line bg-white p-6 shadow-[0_40px_80px_-50px_rgba(6,50,107,.6)] md:p-10">{content}</div>
      </section>
    </>
  );
}
