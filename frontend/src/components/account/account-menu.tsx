"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, LogOut, User, UserCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";

/** Sign-in button or the signed-in learner's menu. Renders nothing when this build has no accounts configured. */
export function AccountMenu() {
  const { status, me, error, signOut } = useAccount();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (status === "disabled") return null;
  if (status === "loading") return <div className="size-8 animate-pulse rounded-full bg-bg-2" aria-hidden />;
  if (status === "signed-out") {
    return (
      <div className="flex items-center gap-1">
        <Button asChild variant="ghost" size="sm"><Link href="/login">Sign in</Link></Button>
        <Button asChild size="sm" className="hidden sm:inline-flex"><Link href="/register">Create account</Link></Button>
      </div>
    );
  }
  const initial = (me?.display_name ?? "?").slice(0, 1).toUpperCase();
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Account menu"
        className="relative grid size-8 place-items-center rounded-full border border-line bg-bg-2 text-sm font-medium text-fg-hi hover:border-accent/60">
        {initial}
        {error && <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-amber-400" aria-label="Sync problem" />}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-lg border border-line bg-bg-1 p-1.5 shadow-2xl">
          <div className="px-2.5 py-2">
            <div className="truncate text-sm font-medium text-fg-hi">{me?.display_name}</div>
            <div className="truncate font-mono text-xs text-fg-lo">@{me?.username}</div>
          </div>
          {error && (
            <p className="mx-1 mb-1 flex gap-2 rounded-md bg-amber-400/10 px-2 py-1.5 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" /> Couldn&apos;t reach your account ({error}). Progress is kept on this device.
            </p>
          )}
          <MenuLink href="/account" onClick={() => setOpen(false)}><User /> Profile & settings</MenuLink>
          {me && <MenuLink href={`/u/${me.username}`} onClick={() => setOpen(false)}><UserCircle2 /> Public profile</MenuLink>}
          <button onClick={() => { setOpen(false); signOut(); }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-fg-mid hover:bg-bg-2 hover:text-fg-hi [&_svg]:size-4">
            <LogOut /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function MenuLink({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Link href={href} onClick={onClick}
      className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-fg-mid hover:bg-bg-2 hover:text-fg-hi [&_svg]:size-4">
      {children}
    </Link>
  );
}
