import type { Metadata } from "next";
import { AuthForm } from "@/components/account/auth-form";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return (
    <>
      <h1 className="text-center text-2xl font-semibold tracking-tight text-fg-hi">Create your QA Arena account</h1>
      <p className="mt-2 mb-8 text-center text-sm text-fg-mid">Keep your progress across devices and get a public skill profile.</p>
      <AuthForm mode="register" />
    </>
  );
}
