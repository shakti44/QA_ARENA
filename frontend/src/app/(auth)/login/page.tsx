import type { Metadata } from "next";
import { AuthForm } from "@/components/account/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <>
      <h1 className="text-center text-2xl font-semibold tracking-tight text-fg-hi">Welcome back</h1>
      <p className="mt-2 mb-8 text-center text-sm text-fg-mid">Pick up where you left off, on any device.</p>
      <AuthForm mode="login" />
    </>
  );
}
