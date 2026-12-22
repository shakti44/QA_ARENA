"use client";
import { useAccount } from "@/lib/account";

/** Tells learners where their progress lives: their account when signed in, otherwise this browser. */
export function SavedWhere({ className }: { className?: string }) {
  const { status } = useAccount();
  return <p className={className}>{status === "signed-in" ? "Saved to your account." : "Saved on this device."}</p>;
}
