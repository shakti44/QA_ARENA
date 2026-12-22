"use client";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";

/** Renders children only for admins. The API enforces this too; this just avoids showing a broken page. */
export function AdminGate({ children }: { children: React.ReactNode }) {
  const { status, me } = useAccount();
  if (status === "loading" || (status === "signed-in" && !me)) return <div className="h-64 animate-pulse rounded-xl bg-bg-1" />;
  if (status === "signed-in" && me?.is_admin) return <>{children}</>;
  return (
    <div className="mx-auto max-w-md rounded-xl border border-line bg-bg-1 p-6 text-center">
      <ShieldAlert className="mx-auto size-6 text-fg-lo" />
      <p className="mt-3 font-medium text-fg-hi">Admins only</p>
      <p className="mt-1 text-sm text-fg-mid">{status === "signed-in" ? "Your account doesn't have admin access." : "Sign in with an admin account to continue."}</p>
      {status === "signed-out" && <Button asChild className="mt-4" size="sm"><Link href="/login">Sign in</Link></Button>}
    </div>
  );
}
