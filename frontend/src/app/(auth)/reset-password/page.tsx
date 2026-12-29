import type { Metadata } from "next";
import { ResetForm } from "@/components/account/reset-form";

export const metadata: Metadata = { title: "Set a new password", robots: { index: false } };

export default function Page() {
  return (
    <>
      <h1 className="text-center text-2xl font-semibold tracking-tight text-fg-hi">Set a new password</h1>
      <p className="mt-2 mb-8 text-center text-sm text-fg-mid">Choose a password you haven&apos;t used here before.</p>
      <ResetForm />
    </>
  );
}
