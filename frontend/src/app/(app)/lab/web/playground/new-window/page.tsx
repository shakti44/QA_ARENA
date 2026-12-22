import type { Metadata } from "next";

export const metadata: Metadata = { title: "New window · Element playground" };

export default function Page() {
  return (
    <div className="mx-auto max-w-xl space-y-3 py-10 text-center">
      <h1 id="window-heading" className="text-2xl font-semibold text-fg-hi">You are in the new window</h1>
      <p className="text-fg-mid">Read this heading from your test, then close this window and switch back to the original one.</p>
    </div>
  );
}
