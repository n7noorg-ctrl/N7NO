"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import * as actions from "./actions/admin";
import { logout as logoutAction } from "./actions/auth";
import type { Db, FormField, Item, Settings, Status } from "./types";

// The admin panel's data comes from the server on every page load; each change is sent to a
// server action, after which the page data is reloaded.

type RegInput = { name: string; phone: string; answers: Record<string, string | boolean> };

interface AdminStore {
  db: Db;
  ready: true;
  now: number;
  user: { id: string; name: string; email: string };
  busy: boolean;

  saveItem: (item: Item) => ReturnType<typeof actions.saveItem>;
  saveEventFields: (eventId: string, fields: FormField[]) => Promise<{ ok: boolean }>;
  setStatus: (id: string, status: Status) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;

  register: (eventId: string, input: RegInput) => ReturnType<typeof actions.addRegistration>;
  updateRegistration: (id: string, input: RegInput) => ReturnType<typeof actions.editRegistration>;
  setRegistrationStatus: (id: string, status: "confirmed" | "cancelled") => ReturnType<typeof actions.setRegistrationStatus>;
  deleteRegistration: (id: string) => Promise<void>;
  eraseParticipant: (id: string) => Promise<void>;
  logExport: (eventId: string) => Promise<void>;
  logParticipantsExport: () => Promise<void>;

  saveUser: (input: { id?: string; name: string; email: string; password?: string }) => ReturnType<typeof actions.saveUser>;
  setUserActive: (id: string, active: boolean) => ReturnType<typeof actions.setUserActive>;

  updateMedia: (id: string, input: { name: string; alt: { ar: string; en: string } }) => Promise<void>;
  deleteMedia: (id: string) => ReturnType<typeof actions.deleteMedia>;
  refresh: () => void;

  saveSettings: (settings: Settings) => Promise<{ ok: boolean }>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AdminStore | null>(null);

export function AdminStoreProvider({ db, user, children }: { db: Db; user: AdminStore["user"]; children: ReactNode }) {
  const router = useRouter();
  const [busy, setBusy] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(tick);
  }, []);

  const api = useMemo(() => {
    /** Runs a server action, then reloads the page data. A lost session sends the user to sign in. */
    async function run<T>(fn: () => Promise<T>): Promise<T> {
      setBusy((b) => b + 1);
      try {
        const out = await fn();
        router.refresh();
        return out;
      } catch (e) {
        if (e instanceof Error && e.message.includes("UNAUTHORIZED")) window.location.reload();
        throw e;
      } finally {
        setBusy((b) => b - 1);
      }
    }
    return {
      saveItem: (item: Item) => run(() => actions.saveItem(item)),
      saveEventFields: (eventId: string, fields: FormField[]) => run(() => actions.saveEventFields(eventId, fields)),
      setStatus: (id: string, status: Status) => run(() => actions.setStatus(id, status)),
      deleteItem: (id: string) => run(() => actions.deleteItem(id)),
      register: (eventId: string, input: RegInput) => run(() => actions.addRegistration(eventId, input)),
      updateRegistration: (id: string, input: RegInput) => run(() => actions.editRegistration(id, input)),
      setRegistrationStatus: (id: string, status: "confirmed" | "cancelled") => run(() => actions.setRegistrationStatus(id, status)),
      deleteRegistration: (id: string) => run(() => actions.deleteRegistration(id)),
      eraseParticipant: (id: string) => run(() => actions.eraseParticipant(id)),
      logExport: (eventId: string) => run(() => actions.logExport(eventId)),
      logParticipantsExport: () => run(() => actions.logParticipantsExport()),
      saveUser: (input: { id?: string; name: string; email: string; password?: string }) => run(() => actions.saveUser(input)),
      setUserActive: (id: string, active: boolean) => run(() => actions.setUserActive(id, active)),
      updateMedia: (id: string, input: { name: string; alt: { ar: string; en: string } }) => run(() => actions.updateMedia(id, input)),
      deleteMedia: (id: string) => run(() => actions.deleteMedia(id)),
      refresh: () => router.refresh(),
      saveSettings: (settings: Settings) => run(() => actions.saveSettings(settings)),
      logout: async () => {
        await logoutAction();
      },
    };
  }, [router]);

  const value = useMemo<AdminStore>(() => ({ db, ready: true, now, user, busy: busy > 0, ...api }), [db, now, user, busy, api]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside AdminStoreProvider");
  return ctx;
}
