"use client";
import Link from "next/link";
import { useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { accountsEnabled, supabase } from "@/lib/supabase";

/** Asks Supabase to email a password reset link that opens /reset-password. */
export function ForgotForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (!accountsEnabled) {
    return <p className="rounded-lg border border-line bg-bg-1 p-5 text-sm text-fg-mid">Accounts aren&apos;t switched on for this site yet.</p>;
  }
  if (sentTo) {
    return (
      <div className="rounded-lg border border-accent/30 bg-accent/5 p-5 text-sm text-fg-mid" role="status">
        <MailCheck className="size-5 text-accent" />
        <p className="mt-3 font-medium text-fg-hi">Check your inbox</p>
        <p className="mt-1">
          If an account exists for <span className="text-fg-hi">{sentTo}</span>, we&apos;ve sent a link to set a new password.
          It can take a few minutes, so check your spam folder too.
        </p>
        <Link className="mt-4 inline-block text-accent hover:text-accent-hi" href="/login">Back to sign in</Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    setBusy(true);
    setError(null);
    const { error } = await supabase()!.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    setBusy(false);
    if (error) {
      return setError(/rate limit/i.test(error.message)
        ? "Too many emails have been sent recently. Please wait a while and try again."
        : error.message);
    }
    setSentTo(email);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-fg-hi">Email</span>
        <Input name="email" type="email" autoComplete="email" required />
      </label>
      {error && <p role="alert" className="rounded-md bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy && <Loader2 className="animate-spin" />} Send reset link
      </Button>
      <p className="text-center text-sm text-fg-mid">
        Remembered it? <Link className="text-accent hover:text-accent-hi" href="/login">Sign in</Link>
      </p>
    </form>
  );
}
