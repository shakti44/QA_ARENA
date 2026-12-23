import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Database, Globe, Layers, Smartphone, Waypoints, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Virtual QA Lab" };

const LABS = [
  {
    href: "/lab/api", icon: Waypoints, title: "API Testing Lab", ready: true,
    summary: "A Postman-style request builder against ShopLite, your own private practice API, and well-known public practice APIs. GET to DELETE, headers, Bearer, Basic and API-key auth, JSON bodies, assertions and response times. Then automate it all with Python requests and pytest.",
    points: ["12 guided tasks, checked against what you really sent", "A bug hunt on ShopLite v2: 9 planted API bugs", "Python automation that runs in a sandbox, plus 3 scored challenges"],
  },
  {
    href: "/lab/web", icon: Globe, title: "Web Testing Lab", ready: true,
    summary: "Working web apps with planted bugs: a sign-up form, an online store and a bank. Hunt the bugs and file real bug reports, or design boundary and partition test data.",
    points: ["3 bug hunts, 20 planted bugs, scored reports", "2 test-design missions (BVA, partitions)", "An element playground with Selenium and Playwright snippets"],
  },
  {
    href: "/lab/mobile", icon: Smartphone, title: "Mobile Testing Lab", ready: true,
    summary: "QuickBite on a simulated Android or iOS phone: rotation, offline, permissions, background and resume. Inspect the page source, write locators and run Appium tests in Python.",
    points: ["A mobile bug hunt with 8 device-specific bugs", "2 locator missions checked against real page source", "5 Appium tasks that really run, plus a playground"],
  },
  {
    href: "/lab/sql", icon: Database, title: "SQL Testing Lab", ready: true,
    summary: "A messy online-shop database you query right in your browser. Find orphan orders, duplicate customers, impossible quantities and totals that don't add up, then write the data fixes.",
    points: ["12 data-quality tasks, Beginner to Advanced", "Graded on your copy and a hidden copy with different data", "Runs on real SQLite, in your browser"],
  },
];

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-accent">Virtual QA Lab</p>
        <h1 className="text-3xl font-semibold tracking-tight text-fg-hi">Practise on real systems, not slides</h1>
        <p className="max-w-2xl text-fg-mid">Hands-on testing environments. Everything you send and run is real: real HTTP semantics, real assertions, real test runs in an isolated sandbox.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {LABS.map((l) => {
          const body = (
            <div className="flex h-full flex-col gap-3 rounded-xl border border-line bg-bg-1 p-5 transition-colors group-hover:border-accent/50">
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-lg border border-line bg-bg-2"><l.icon className="size-4.5 text-accent" /></span>
                {l.ready ? <Badge tone="accent">Available</Badge> : <Badge>In development</Badge>}
              </div>
              <h2 className="text-lg font-semibold text-fg-hi">{l.title}</h2>
              <p className="text-[13.5px] leading-6 text-fg-mid">{l.summary}</p>
              <ul className="mt-auto space-y-1 text-[12.5px] text-fg-lo">{l.points.map((p) => <li key={p}>· {p}</li>)}</ul>
              {l.ready && <span className="inline-flex items-center gap-1 text-[13px] font-medium text-accent-hi">Open the lab <ArrowRight className="size-3.5" /></span>}
            </div>
          );
          return l.href
            ? <Link key={l.title} href={l.href} className="group">{body}</Link>
            : <div key={l.title} aria-disabled="true" className="opacity-75">{body}</div>;
        })}
      </div>
      <Link href="/lab/capstone" className="group block">
        <div className="flex flex-col gap-3 rounded-xl border border-accent/30 bg-gradient-to-br from-accent/10 to-bg-1 p-5 transition-colors group-hover:border-accent/60 md:flex-row md:items-center">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-accent/30 bg-bg-2"><Layers className="size-5 text-accent" /></span>
          <div className="space-y-1">
            <div className="flex items-center gap-2"><h2 className="text-lg font-semibold text-fg-hi">Capstone: make the UI, API and database agree</h2><Badge tone="warn">Advanced</Badge></div>
            <p className="text-[13.5px] leading-6 text-fg-mid">One shop, three views. Compare the store pages, the JSON API and the database, and find the six places where one layer is wrong. Your copy is unique to you.</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-accent-hi md:ml-auto">Start the capstone <ArrowRight className="size-3.5" /></span>
        </div>
      </Link>
      <Link href="/tools" className="group flex items-center gap-3 rounded-xl border border-line bg-bg-1 px-5 py-4 transition-colors hover:border-accent/50">
        <Wrench className="size-4.5 shrink-0 text-accent" />
        <p className="min-w-0 text-[13.5px] text-fg-mid"><span className="font-medium text-fg-hi">QA tools:</span> boundary values, pairwise, locator tester, cURL to test code, JSON schema, JWT, regex and test data.</p>
        <ArrowRight className="ml-auto size-4 shrink-0 text-accent-hi" />
      </Link>
    </div>
  );
}
