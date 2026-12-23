import Link from "next/link";
import { ArrowRight, BookOpen, Code2, FlaskConical, Mic, Trophy, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CategoryIcon } from "@/components/category-icon";
import { LeaderboardPodium } from "@/components/marketing/leaderboard-podium";
import { Reveal } from "@/components/marketing/reveal";
import { FeaturePreview } from "@/components/marketing/feature-preview";
import { CountUp } from "@/components/marketing/count-up";
import { HeroDemo, type DemoQuestion } from "@/components/marketing/hero-demo";
import { FeaturedChallenges as ArenaPicks } from "@/components/marketing/featured-challenges";
import { tracks } from "@/content/curriculum";
import { mcqCategories, mcqs, mcqsIn } from "@/content/question-bank";
import { TOOL_ICONS } from "@/components/tools/icons";
import { TOOLS } from "@/lib/tools/registry";
import { cn } from "@/lib/utils";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Stats />
      <Categories />
      <FeaturedChallenges />
      <Tools />
      <Features />
      <LeaderboardPreview />
      <FinalCta />
    </>
  );
}

function Section({ id, eyebrow, title, sub, children, className }: {
  id?: string; eyebrow: string; title: string; sub?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <section id={id} className={cn("mx-auto max-w-[1200px] scroll-mt-20 px-6 py-24", className)}>
      <Reveal className="mb-10 max-w-2xl">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-accent">{eyebrow}</p>
        <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h2>
        {sub && <p className="mt-3 text-fg-mid text-pretty">{sub}</p>}
      </Reveal>
      {children}
    </section>
  );
}

/* ---------- Hero ---------- */

function demoQuestion(): DemoQuestion {
  const m = mcqs.find((x) => x.id === "mt-02")!;
  return { q: m.q, options: m.options, answer: m.answer, explanation: m.why, category: mcqCategories.find((c) => c.slug === m.category)?.name ?? m.category };
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className="glow-accent pointer-events-none absolute inset-x-0 top-0 h-[520px]" />
      <div className="relative mx-auto grid [&>*]:min-w-0 max-w-[1200px] items-center gap-14 px-6 pt-20 pb-24 lg:grid-cols-[1.05fr_1fr] lg:pt-28">
        <Reveal>
          <Badge tone="accent" className="mb-6">
            <span className="relative flex size-1.5"><span className="absolute inset-0 animate-ping rounded-full bg-accent-hi/70 [animation-duration:2.4s]" /><span className="relative size-1.5 rounded-full bg-accent-hi" /></span> Built only for software testers
          </Badge>
          <h1 className="text-[44px] leading-[1.04] font-semibold tracking-[-0.035em] text-balance md:text-[64px]">
            Practice. Test. Automate.{" "}
            <span className="bg-gradient-to-r from-accent-hi to-teal-300 bg-clip-text text-transparent">Prove your skills.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-fg-mid text-pretty">
            Solve real testing challenges, write Selenium, Playwright and API automation, rehearse interviews,
            and build a public profile that shows what you can actually do.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/interview">Start practising <ArrowRight /></Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="#categories">Explore categories</Link>
            </Button>
          </div>
          <p className="mt-6 font-mono text-xs text-fg-lo">
            Manual · Selenium · Playwright · Appium · API · Performance · Python · Java · AI testing
          </p>
        </Reveal>

        <Reveal delay={0.12}>
          <HeroDemo question={demoQuestion()} />
          <p className="mt-3 text-center text-xs text-fg-lo">
            A real challenge, the practice API and a question from the interview bank. Hover to stay on a scene.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Stats (all computed from the current content) ---------- */

function Stats() {
  const lessons = tracks.flatMap((t) => t.modules.flatMap((m) => m.lessons)).filter((l) => l.lesson).length;
  const tiles = [
    { k: lessons.toString(), v: "step-by-step lessons" },
    { k: tracks.length.toString(), v: "learning tracks, manual to AI testing" },
    { k: mcqs.length.toString(), v: "interview questions with explanations" },
    { k: mcqCategories.length.toString(), v: "practice disciplines" },
  ];
  return (
    <section className="border-b border-line bg-bg-1/40">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 divide-line px-6 md:grid-cols-4 md:divide-x">
        {tiles.map((t) => (
          <div key={t.v} className="px-2 py-8 md:px-8">
            <div className="font-mono text-3xl font-semibold tracking-tight tabular-nums"><CountUp value={Number(t.k)} /></div>
            <div className="mt-1 text-sm text-fg-lo">{t.v}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Categories ---------- */

function Categories() {
  return (
    <Section id="categories" eyebrow="Testing categories" title="Every discipline a modern QA engineer is hired for"
      sub="Pick a discipline and start practising. New disciplines are added as their content is written.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {mcqCategories.map((c, i) => (
          <Reveal key={c.slug} delay={i * 0.03}>
            <Link href={`/interview/${c.slug}`}
              className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-bg-1 p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-bg-2 hover:shadow-[0_12px_30px_-18px_rgba(16,185,129,.45)]">
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-lg border border-line bg-bg-2 text-accent-hi transition-[border-color,transform] duration-200 group-hover:scale-105 group-hover:border-accent/40">
                  <CategoryIcon name={c.icon} className="size-5" />
                </span>
                <span className="font-mono text-xs text-fg-mid">{mcqsIn(c.slug).length} questions</span>
              </div>
              <h3 className="mt-4 font-medium">{c.name}</h3>
              <p className="mt-1 text-sm text-fg-lo">{c.blurb}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Featured challenges ---------- */

function FeaturedChallenges() {
  return (
    <Section id="challenges" eyebrow="Coding challenges" title="Write code. Run it. Get scored."
      sub="Python and Java problems, classic interview questions, and Selenium, Playwright, API and pytest tasks. Every run executes in an isolated sandbox and is checked against hidden test cases.">
      <ArenaPicks />
    </Section>
  );
}

/* ---------- QA tools ---------- */

function Tools() {
  return (
    <Section id="tools" eyebrow="QA tools" title="Free tools for everyday testing work"
      sub="Test cases, bug reports, exploratory sessions, link checks, boundary values, pairwise combinations, locators, cURL, JSON, JWTs, regex and test data. They run in your browser and turn their results into test code or ready-to-paste reports.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t, i) => {
          const Icon = TOOL_ICONS[t.slug];
          return (
            <Reveal key={t.slug} delay={i * 0.03} className="min-w-0">
              <Link href={`/tools/${t.slug}`} className="group flex h-full flex-col gap-2 rounded-[var(--radius-card)] border border-line bg-bg-1 p-4 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_12px_30px_-18px_rgba(16,185,129,.45)]">
                <Icon className="size-5 text-accent-hi transition-transform duration-200 group-hover:scale-110" strokeWidth={1.75} />
                <h3 className="font-medium text-fg-hi">{t.title}</h3>
                <p className="line-clamp-3 text-[13px] leading-5 text-fg-lo">{t.summary}</p>
                {t.exports.length > 0 && <p className="mt-auto pt-1 font-mono text-[11px] text-fg-lo">{t.exports.join(" · ")}</p>}
              </Link>
            </Reveal>
          );
        })}
      </div>
      <div className="mt-6">
        <Button asChild variant="secondary"><Link href="/tools">See all tools <ArrowRight className="size-4" /></Link></Button>
      </div>
    </Section>
  );
}

/* ---------- Platform features (with honest build status) ---------- */

const FEATURES = [
  { icon: BookOpen, kind: "learn" as const, title: "Learning hub", body: "Step-by-step tracks from fundamentals to framework design, with examples and quick checks.", status: "Live" },
  { icon: Mic, kind: "interview" as const, title: "Interview practice", body: "Multiple-choice drills by topic with instant explanations, plus timed 15-question mock interviews.", status: "Live" },
  { icon: Code2, kind: "code" as const, title: "Coding arena", body: "Monaco IDE, Python and Java, sandboxed runs with hidden test cases and logs.", status: "Live" },
  { icon: FlaskConical, kind: "lab" as const, title: "Virtual QA Lab", body: "Buggy web and mobile apps plus a practice API. Hunt planted bugs, design tests and automate, all scored.", status: "Live" },
  { icon: Trophy, kind: "leaderboard" as const, title: "Leaderboards & XP", body: "Global, weekly, monthly and per-category rankings from real scored work only.", status: "Live" },
  { icon: UserRound, kind: "profile" as const, title: "Public skill profile", body: "Category scores, badges and activity in one shareable profile.", status: "Live" },
];

function Features() {
  return (
    <Section eyebrow="Platform" title="Not another list of interview questions"
      sub="QA Arena is built around doing: writing tests, filing bugs, automating flows, and having that work scored.">
      <div className="grid gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={i * 0.04} className="group bg-bg-1 p-6 transition-colors hover:bg-bg-2/60">
            <FeaturePreview kind={f.kind} />
            <div className="flex items-center justify-between">
              <f.icon className="size-5 text-accent-hi" strokeWidth={1.75} />
              <Badge tone={f.status === "In build" ? "neutral" : "accent"}>{f.status}</Badge>
            </div>
            <h3 className="mt-5 font-medium">{f.title}</h3>
            <p className="mt-1.5 text-sm text-fg-lo">{f.body}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Leaderboard preview: real top three from the API, or an empty podium ---------- */

function LeaderboardPreview() {
  return (
    <Section id="leaderboard" eyebrow="Leaderboard" title="Rankings you earn, not rankings we invent"
      sub="XP comes only from server-scored work: coding challenges, lab missions, lab tasks and daily challenges.">
      <Card className="relative overflow-hidden p-8 md:p-12">
        <LeaderboardPodium />
      </Card>
    </Section>
  );
}

/* ---------- CTA ---------- */

function FinalCta() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pb-24">
      <div className="relative overflow-hidden rounded-[var(--radius-panel)] border border-accent/25 bg-bg-1 px-8 py-14 text-center">
        <div className="glow-accent pointer-events-none absolute inset-0" />
        <h2 className="relative text-3xl font-semibold tracking-tight md:text-4xl">Your next QA interview starts here.</h2>
        <p className="relative mx-auto mt-3 max-w-lg text-fg-mid">
          {tracks.length} learning tracks and {mcqs.length} interview questions, from manual testing to AI quality engineering, ready today.
        </p>
        <div className="relative mt-8 flex justify-center gap-3">
          <Button asChild size="lg"><Link href="/learn">Open the learning hub <ArrowRight /></Link></Button>
        </div>
      </div>
    </section>
  );
}
