"use client";

import { Globe, LogIn } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Turnstile, type TurnstileHandle } from "@/components/shared/Turnstile";
import { login, requestPasswordReset } from "@/lib/actions/auth";
import { useLocale } from "@/lib/i18n";

export function LoginView({ mailReady }: { mailReady: boolean }) {
  const { t, locale, href } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [mode, setMode] = useState<"login" | "reset" | "sent">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const captcha = useRef<TurnstileHandle>(null);
  const l = t.a.login;

  const errorText = (e: "invalid" | "tooMany" | "captcha") => (e === "tooMany" ? l.tooMany : e === "captcha" ? l.captcha : l.invalid);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!token) return setError(l.captcha);
    setBusy(true);
    setError("");
    try {
      const result = await login({ email, password, token });
      if (result.ok) {
        router.replace(href("/admin/dashboard"));
        router.refresh();
        return;
      }
      setError(errorText(result.error));
      setPassword("");
    } catch {
      setError(l.invalid);
    } finally {
      captcha.current?.reset();
      setBusy(false);
    }
  }

  async function sendReset(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!token) return setError(l.captcha);
    setBusy(true);
    setError("");
    try {
      const result = await requestPasswordReset({ email, token, locale });
      if (result.ok) setMode("sent");
      else setError(errorText(result.error));
    } catch {
      setError(l.invalid);
    } finally {
      captcha.current?.reset();
      setBusy(false);
    }
  }

  const other = locale === "ar" ? "en" : "ar";
  const alert = error && (
    <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
      {error}
    </p>
  );

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-deep via-brand to-night lg:block">
        <div className="grid-pattern absolute inset-0" />
        <div className="anim-drift absolute -top-24 end-[-6rem] h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative grid h-full place-items-center">
          <div className="relative grid aspect-square w-80 place-items-center">
            {[0, 1500, 3000].map((d) => (
              <span key={d} className="anim-ring absolute inset-6 rounded-full border border-white/40" style={{ ["--delay" as string]: `${d}ms` }} />
            ))}
            <Image src="/brand/mark-white.png" alt="" width={302} height={320} className="anim-float relative h-auto w-1/2" priority />
          </div>
        </div>
      </div>

      <div className="flex flex-col bg-white px-6 py-8">
        <div className="flex items-center justify-between">
          <Link href={href()}>
            <Image src="/brand/logo-blue.png" alt="Nahnu" width={605} height={220} className="h-12 w-auto" priority />
          </Link>
          <Link href={pathname.replace(/^\/(ar|en)/, `/${other}`)} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-sm font-medium text-brand">
            <Globe className="h-4 w-4" />
            {t.nav.other}
          </Link>
        </div>

        <div className="m-auto w-full max-w-sm py-10">
          {mode === "login" ? (
            <form onSubmit={submit} className="anim-rise space-y-5">
              <div>
                <h1 className="text-3xl font-bold text-ink">{l.title}</h1>
                <p className="mt-2 text-muted">{l.sub}</p>
              </div>
              {alert}
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">{l.email}</span>
                <input className="field" type="email" dir="ltr" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">{l.password}</span>
                <input
                  className="field"
                  type="password"
                  dir="ltr"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <Turnstile key="login" ref={captcha} locale={locale} onToken={setToken} />
              <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
                <LogIn className="flip-rtl h-4 w-4" />
                {l.signIn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMode("reset");
                }}
                className="block w-full text-center text-sm font-medium text-brand hover:underline"
              >
                {l.forgot}
              </button>
            </form>
          ) : (
            <div className="anim-rise space-y-5">
              <div>
                <h1 className="text-3xl font-bold text-ink">{l.resetTitle}</h1>
                <p className="mt-2 text-muted">{mode === "sent" ? l.resetSent : mailReady ? l.resetText : l.resetNoMail}</p>
              </div>
              {mode === "reset" && mailReady && (
                <form onSubmit={sendReset} className="space-y-5">
                  {alert}
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold">{l.email}</span>
                    <input className="field" type="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} />
                  </label>
                  <Turnstile key="reset" ref={captcha} locale={locale} onToken={setToken} />
                  <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
                    {l.resetSend}
                  </button>
                </form>
              )}
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMode("login");
                }}
                className="block w-full text-center text-sm font-medium text-brand hover:underline"
              >
                {l.backToLogin}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
