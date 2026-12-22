"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError, type Experience, type Me } from "@/lib/api";
import { useAccount } from "@/lib/account";

const EXPERIENCE: Experience[] = ["0-2", "3-5", "6-9", "10+"];

export function AccountSettings() {
  const { status, me } = useAccount();
  if (status === "disabled" || status === "signed-out") {
    return (
      <div className="rounded-lg border border-line bg-bg-1 p-5 text-sm text-fg-mid">
        {status === "disabled" ? "Accounts aren't switched on for this site yet." : "Sign in to edit your profile."}
        {status === "signed-out" && <Button asChild className="ml-3" size="sm"><Link href="/login">Sign in</Link></Button>}
      </div>
    );
  }
  if (!me) return <div className="h-64 animate-pulse rounded-lg bg-bg-1" />;
  return <SettingsForm me={me} />;
}

function SettingsForm({ me }: { me: Me }) {
  const { setMe } = useAccount();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "").trim() || null;
    setBusy(true); setError(null); setSaved(false);
    try {
      const next = await api<Me>("/me", { method: "PATCH", body: {
        username: String(f.get("username")).trim().toLowerCase(), display_name: String(f.get("display_name")).trim(),
        headline: text("headline"), location: text("location"), bio: text("bio"),
        experience: (f.get("experience") as Experience) || null,
        skills: String(f.get("skills") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
        is_public: f.get("is_public") === "on",
      } });
      setMe(next);
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 422 ? "Check the fields: usernames use 3–30 lowercase letters, digits or _." : (err as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-xl border border-line bg-bg-1 p-5 md:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Display name"><Input name="display_name" defaultValue={me.display_name} required maxLength={80} /></Field>
        <Field label="Username" hint="Your profile link: /u/username">
          <Input name="username" defaultValue={me.username} required pattern="[a-z0-9_]{3,30}" maxLength={30} />
        </Field>
        <Field label="Headline"><Input name="headline" defaultValue={me.headline ?? ""} maxLength={120} placeholder="SDET · API automation" /></Field>
        <Field label="Location"><Input name="location" defaultValue={me.location ?? ""} maxLength={80} /></Field>
      </div>
      <Field label="Experience">
        <select name="experience" defaultValue={me.experience ?? ""}
          className="h-9 w-full rounded-[var(--radius-control)] border border-line bg-bg-2 px-3 text-sm text-fg-hi">
          <option value="">Prefer not to say</option>
          {EXPERIENCE.map((x) => <option key={x} value={x}>{x} years</option>)}
        </select>
      </Field>
      <Field label="Skills" hint="Comma separated, e.g. Selenium, Java, Postman">
        <Input name="skills" defaultValue={me.skills.join(", ")} />
      </Field>
      <Field label="About">
        <textarea name="bio" defaultValue={me.bio ?? ""} maxLength={2000} rows={4}
          className="w-full rounded-[var(--radius-control)] border border-line bg-bg-2 px-3 py-2 text-sm text-fg-hi outline-none focus:border-accent/60" />
      </Field>
      <label className="flex items-center gap-2 text-sm text-fg-mid">
        <input type="checkbox" name="is_public" defaultChecked={me.is_public} className="accent-emerald-500" />
        Show my public skill profile
      </label>
      {error && <p role="alert" className="rounded-md bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Save changes</Button>
        {saved && <span className="flex items-center gap-1 text-sm text-accent"><Check className="size-4" /> Saved</span>}
        <span className="ml-auto text-xs text-fg-lo">{me.email}</span>
      </div>
    </form>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-fg-hi">{label}</span>
      {children}
      {hint && <span className="block text-xs text-fg-lo">{hint}</span>}
    </label>
  );
}
