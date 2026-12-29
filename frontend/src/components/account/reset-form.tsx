"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { accountsEnabled, supabase } from "@/lib/supabase";

type State = "checking" | "ready" | "invalid" | "done";

/**
 * Opened from the reset email. Supabase signs the person in from the link (a recovery session),
 * then this form sets the new password on that session.
 */
export function ResetForm() {
  const router = useRouter();
  const [state, setState] = useState<State>("checking");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    // An expired or reused link comes back with the error in the URL hash.
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const desc = hash.get("error_description");
    if (desc) {
      Promise.resolve().then(() => { setLinkError(desc.replace(/\+/g, " ")); setState("invalid"); });
      return;
    }
    let settled = false;
    const ready = () => { if (!settled) { settled = true; setState("ready"); } };
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      if (session && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN" || event === "INITIAL_SESSION")) ready();
    });
    sb.auth.getSession().then(({ data }) => { if (data.session) ready(); });
    const timer = setTimeout(() => { if (!settled) { settled = true; setState("invalid"); } }, 4000);
    return () => { sub.subscription.unsubscribe(); clearTimeout(timer); };
  }, []);

  if (!accountsEnabled) {
    return <p className="rounded-lg border border-line bg-bg-1 p-5 text-sm text-fg-mid">Accounts aren&apos;t switched on for this site yet.</p>;
  }
  if (state === "checking") {
    return <p className="flex items-center justify-center gap-2 text-sm text-fg-mid"><Loader2 className="size-4 animate-spin" /> Checking your reset link…</p>;
  }
  if (state === "invalid") {
    return (
      <div className="rounded-lg border border-line bg-bg-1 p-5 text-sm text-fg-mid" role="alert">
        <p className="font-medium text-fg-hi">This reset link doesn&apos;t work</p>
        <p className="mt-1">{linkError ?? "It may have expired or already been used."} Ask for a new one and use the newest email.</p>
        <Button asChild variant="secondary" className="mt-4"><Link href="/forgot-password">Send a new link</Link></Button>
      </div>
    );
  }
  if (state === "done") {
    return (
      <div className="rounded-lg border border-accent/30 bg-accent/5 p-5 text-sm text-fg-mid" role="status">
        <CheckCircle2 className="size-5 text-accent" />
        <p className="mt-3 font-medium text-fg-hi">Password updated</p>
        <p className="mt-1">You&apos;re signed in. Taking you to the learning hub…</p>
      </div>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password !== String(form.get("confirm"))) return setError("The two passwords don't match.");
    setBusy(true);
    setError(null);
    const { error } = await supabase()!.auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(error.message);
    setState("done");
    window.history.replaceState(null, "", "/reset-password");
    setTimeout(() => router.push("/learn"), 1500);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-fg-hi">New password</span>
        <Input name="password" type="password" autoComplete="new-password" required minLength={8} />
        <span className="block text-xs text-fg-lo">At least 8 characters.</span>
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-fg-hi">Confirm new password</span>
        <Input name="confirm" type="password" autoComplete="new-password" required minLength={8} />
      </label>
      {error && <p role="alert" className="rounded-md bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy && <Loader2 className="animate-spin" />} Set new password
      </Button>
    </form>
  );
}
