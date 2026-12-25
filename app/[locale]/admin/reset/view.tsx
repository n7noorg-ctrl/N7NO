"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { completePasswordReset } from "@/lib/actions/auth";
import { useLocale } from "@/lib/i18n";

export function ResetView({ token }: { token: string }) {
  const { t, href } = useLocale();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const l = t.a.login;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (password !== confirm) return setError(l.mismatch);
    setBusy(true);
    setError("");
    try {
      const res = await completePasswordReset({ token, password });
      if (res.ok) {
        setDone(true);
        setTimeout(() => router.replace(href("/admin/login")), 2500);
      } else {
        setError(
          res.error === "short" ? t.a.users.errPassword : res.error === "weak" ? t.a.users.errWeak : res.error === "tooMany" ? l.tooMany : l.linkExpired,
        );
      }
    } catch {
      setError(l.linkExpired);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-mist px-6">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-sm">
        <Image src="/brand/logo-blue.png" alt="Nahnu" width={605} height={220} className="h-12 w-auto" priority />
        <h1 className="mt-6 text-2xl font-bold text-ink">{l.newPasswordTitle}</h1>
        {done ? (
          <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {l.passwordChanged}
          </p>
        ) : !token ? (
          <p className="mt-4 text-sm text-muted">{l.linkExpired}</p>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4">
            <p className="text-sm text-muted">{t.a.users.passwordHint}</p>
            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </p>
            )}
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">{l.newPassword}</span>
              <input className="field" type="password" dir="ltr" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">{l.confirmPassword}</span>
              <input className="field" type="password" dir="ltr" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </label>
            <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
              {t.common.save}
            </button>
          </form>
        )}
        <Link href={href("/admin/login")} className="mt-5 block text-center text-sm font-medium text-brand hover:underline">
          {l.backToLogin}
        </Link>
      </div>
    </div>
  );
}
