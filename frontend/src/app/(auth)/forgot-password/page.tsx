import type { Metadata } from "next";
import { ForgotForm } from "@/components/account/forgot-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function Page() {
  return (
    <>
      <h1 className="text-center text-2xl font-semibold tracking-tight text-fg-hi">Forgot your password?</h1>
      <p className="mt-2 mb-8 text-center text-sm text-fg-mid">Enter your email and we&apos;ll send you a link to set a new one.</p>
      <ForgotForm />
    </>
  );
}
