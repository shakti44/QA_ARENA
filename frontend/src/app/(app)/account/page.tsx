import type { Metadata } from "next";
import { AccountSettings } from "@/components/account/account-settings";

export const metadata: Metadata = { title: "Profile & settings" };

export default function Page() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight text-fg-hi">Profile & settings</h1>
      <p className="mt-1 text-sm text-fg-mid">What other testers see on your public skill profile.</p>
      <div className="mt-8"><AccountSettings /></div>
    </div>
  );
}
