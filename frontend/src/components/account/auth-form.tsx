"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { accountsEnabled, supabase } from "@/lib/supabase";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);
  const register = mode === "register";

  if (!accountsEnabled) {
    return (
      <div className="rounded-lg border border-line bg-bg-1 p-5 text-sm text-fg-mid">
        <p className="font-medium text-fg-hi">Accounts aren&apos;t switched on for this site yet.</p>
        <p className="mt-2">Everything still works without one: your lesson progress, answers and bookmarks are saved on this device.</p>
        <Button asChild variant="secondary" className="mt-4"><Link href="/learn">Go to the learning hub</Link></Button>
      </div>
    );
  }
  if (checkEmail) {
    return (
      <div className="rounded-lg border border-accent/30 bg-accent/5 p-5 text-sm text-fg-mid">
        <MailCheck className="size-5 text-accent" />
        <p className="mt-3 font-medium text-fg-hi">Check your inbox</p>
        <p className="mt-1">We sent a confirmation link. Open it to finish creating your account, then sign in.</p>
      </div>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    setBusy(true);
    setError(null);
    const sb = supabase()!;
    const res = register
      ? await sb.auth.signUp({ email, password, options: { data: { full_name: String(form.get("name") ?? "").trim() }, emailRedirectTo: `${window.location.origin}/learn` } })
      : await sb.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (res.error) return setError(res.error.message);
    if (register && !res.data.session) return setCheckEmail(true);
    router.push(safeNext());
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {register && <Field label="Name"><Input name="name" autoComplete="name" required maxLength={80} /></Field>}
      <Field label="Email"><Input name="email" type="email" autoComplete="email" required /></Field>
      <Field label="Password" hint={register ? "At least 8 characters." : undefined}
        action={register ? undefined : <Link className="text-xs text-accent hover:text-accent-hi" href="/forgot-password">Forgot password?</Link>}>
        <Input name="password" type="password" autoComplete={register ? "new-password" : "current-password"} required minLength={register ? 8 : undefined} />
      </Field>
      {error && <p role="alert" className="rounded-md bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy && <Loader2 className="animate-spin" />} {register ? "Create account" : "Sign in"}
      </Button>
      <p className="text-center text-sm text-fg-mid">
        {register ? "Already have an account? " : "New to QA Arena? "}
        <Link className="text-accent hover:text-accent-hi" href={register ? "/login" : "/register"}>{register ? "Sign in" : "Create an account"}</Link>
      </p>
    </form>
  );
}

function Field({ label, hint, action, children }: { label: string; hint?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-fg-hi">{label}</span>
        {children}
      </label>
      {hint && <span className="block text-xs text-fg-lo">{hint}</span>}
      {action && <div className="text-right">{action}</div>}
    </div>
  );
}

/** Where to go after signing in: a same-site path from ?next=, otherwise the learning hub. */
function safeNext(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/learn";
}
