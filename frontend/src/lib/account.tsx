"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { api, type Me, type SyncedState } from "./api";
import { readStore, replaceSynced, resetStore, setRemote, type Remote } from "./local-store";
import { accountsEnabled, supabase } from "./supabase";

type Status = "disabled" | "loading" | "signed-out" | "signed-in";
type Account = {
  status: Status;
  me: Me | null;
  /** Last sync problem, shown in the account menu (e.g. the API is down). */
  error: string | null;
  setMe: (me: Me) => void;
  signOut: () => Promise<void>;
};

const Ctx = createContext<Account>({ status: "disabled", me: null, error: null, setMe: () => {}, signOut: async () => {} });
export const useAccount = () => useContext(Ctx);

function apiRemote(onError: (e: unknown) => void): Remote {
  const run = (p: Promise<unknown>) => { p.catch(onError); };
  return {
    answer: (id, choice, mode) => run(api(`/me/answers/${encodeURIComponent(id)}`, { method: "POST", body: { choice, mode } })),
    clear: (id) => run(api(`/me/answers/${encodeURIComponent(id)}`, { method: "DELETE" })),
    bookmark: (id, on) => run(api(`/me/bookmarks/${encodeURIComponent(id)}`, { method: on ? "PUT" : "DELETE" })),
    complete: (key, on) => run(api(`/me/lessons/${key}`, { method: on ? "PUT" : "DELETE" })),
    mock: (category, answers, seconds) =>
      run(api("/me/mock-interviews", { method: "POST", body: { category, answers, duration_seconds: seconds } })),
  };
}

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>(accountsEnabled ? "loading" : "disabled");
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    const onError = (e: unknown) => setError(e instanceof Error ? e.message : "Couldn't save to your account");
    let current: string | null = null;
    let active = true; // React dev mode mounts effects twice; the discarded copy must not sync or set state

    async function signedIn(session: Session) {
      if (!active || current === session.user.id) return;
      current = session.user.id;
      setRemote(apiRemote(onError));
      try {
        // Bring anything done on this device before signing in into the account, then show the account's state.
        const { completed, answers, bookmarks } = readStore();
        replaceSynced(await api<SyncedState>("/me/sync", { method: "POST", body: { completed, answers, bookmarks } }));
        setMe(await api<Me>("/me"));
        setError(null);
      } catch (e) { if (active) onError(e); }
      if (active) setStatus("signed-in");
    }
    function signedOut() {
      if (!active) return;
      if (current) resetStore(); // the next person on this device starts clean
      current = null;
      setRemote(null);
      setMe(null);
      setStatus("signed-out");
    }

    // onAuthStateChange fires INITIAL_SESSION first, so it covers both the restored session and later sign-ins.
    // Supabase advises not awaiting its own calls inside this callback, so the work is deferred.
    const { data } = sb.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => (session ? signedIn(session) : signedOut()), 0);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);

  const signOut = useCallback(async () => { await supabase()?.auth.signOut(); }, []);
  const value = useMemo(() => ({ status, me, error, setMe, signOut }), [status, me, error, signOut]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
