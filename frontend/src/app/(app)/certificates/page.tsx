import type { Metadata } from "next";
import { CertificateHub } from "@/components/certificates/certificate-hub";

export const metadata: Metadata = { title: "Skill certificates" };

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Skill certificates</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg-hi">Prove what you&apos;ve learned</h1>
      <p className="mt-2 max-w-2xl text-fg-mid">Finish a track, pass its timed final assessment, and get a certificate with a public page that anyone can verify.</p>
      <div className="mt-8"><CertificateHub /></div>
    </div>
  );
}
