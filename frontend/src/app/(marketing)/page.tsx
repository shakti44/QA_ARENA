import Link from "next/link";
import { ArrowRight, BookOpen, Code2, Crown, FlaskConical, Layers, Mic, Trophy, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CategoryIcon } from "@/components/category-icon";
import { Reveal } from "@/components/marketing/reveal";
import { tracks } from "@/content/curriculum";
import { mcqCategories, mcqs, mcqsIn } from "@/content/question-bank";
import { cn } from "@/lib/utils";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Stats />
      <Categories />
      <FeaturedChallenges />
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

// Output verified by compiling and running it (prints "noitamotuA").
const HERO_CODE = `public class ReverseString {
    static String reverse(String text) {
        StringBuilder out = new StringBuilder();
        for (int i = text.length() - 1; i >= 0; i--) {
            out.append(text.charAt(i));
        }
        return out.toString();
    }

    public static void main(String[] args) {
        String word = "Automation";
        System.out.println(reverse(word));
    }
}`;

function Hero() {
  const code = HERO_CODE;
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className="glow-accent pointer-events-none absolute inset-x-0 top-0 h-[520px]" />
      <div className="relative mx-auto grid max-w-[1200px] items-center gap-14 px-6 pt-20 pb-24 lg:grid-cols-[1.05fr_1fr] lg:pt-28">
        <Reveal>
          <Badge tone="accent" className="mb-6">
            <span className="size-1.5 rounded-full bg-accent-hi" /> Built only for software testers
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
          <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-bg-1 shadow-[0_30px_80px_-30px_rgba(0,0,0,.8),0_0_0_1px_rgba(16,185,129,.06)]">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <span className="size-2.5 rounded-full bg-[#3f3f46]" />
              <span className="size-2.5 rounded-full bg-[#3f3f46]" />
              <span className="size-2.5 rounded-full bg-[#3f3f46]" />
              <span className="ml-3 font-mono text-xs text-fg-lo">ReverseString.java</span>
              <Badge tone="accent" className="ml-auto">Java · Coding round</Badge>
            </div>
            <pre className="max-h-[300px] overflow-hidden px-0 py-4 font-mono text-[13px] leading-6">
              {code.split("\n").map((line, i) => (
                <div key={i} className="flex">
                  <span className="w-10 shrink-0 select-none pr-4 text-right text-fg-lo/60">{i + 1}</span>
                  <span className="whitespace-pre text-fg-mid">{highlight(line)}</span>
                </div>
              ))}
            </pre>
            <div className="flex items-center justify-between border-t border-line bg-bg-0/60 px-4 py-3 font-mono text-xs">
              <span className="text-fg-lo">expected stdout</span>
              <span className="text-accent-hi">noitamotuA</span>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-fg-lo">
            From the Java coding-round lessons. Every expected output in QA Arena is checked by running the code.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/** Tiny keyword tint for the hero snippet (Monaco handles real highlighting in the IDE). */
function highlight(line: string) {
  const parts = line.split(/(\b(?:public|static|void|class|for|int|String|new)\b|"[^"]*")/g);
  return parts.map((p, i) =>
    /^"/.test(p) ? <span key={i} className="text-amber-200/90">{p}</span>
      : /^(public|static|void|class|for|int|String|new)$/.test(p) ? <span key={i} className="text-accent-hi">{p}</span>
      : <span key={i}>{p}</span>,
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
            <div className="font-mono text-3xl font-semibold tracking-tight">{t.k}</div>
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
              className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-bg-1 p-5 transition-colors hover:border-accent/40 hover:bg-bg-2">
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-lg border border-line bg-bg-2 text-accent-hi transition-colors group-hover:border-accent/40">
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
  // Lessons with the most hands-on coding exercises in the two programming tracks.
  const rows = tracks
    .filter((t) => t.slug === "python-for-testers" || t.slug === "java-for-testers")
    .flatMap((t) => t.modules.flatMap((m) => m.lessons.map((l) => ({ t, l }))))
    .filter(({ l }) => (l.lesson?.practice?.length ?? 0) >= 4)
    .sort((a, b) => (b.l.lesson!.practice!.length) - (a.l.lesson!.practice!.length))
    .slice(0, 6);
  return (
    <Section id="challenges" eyebrow="Coding practice" title="Write code. Check it against the expected output."
      sub="Python exercises run right in your browser. Java exercises run in your IDE until the sandboxed coding arena ships.">
      <Card className="overflow-hidden">
        <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-line px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-fg-lo md:grid-cols-[1fr_140px_120px_170px]">
          <span>Exercise set</span><span className="hidden md:block">Track</span><span>Exercises</span><span>Runs</span>
        </div>
        {rows.map(({ t, l }) => (
          <Link key={t.slug + l.slug} href={`/learn/${t.slug}/${l.slug}`}
            className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-line/60 px-5 py-3.5 text-sm transition-colors last:border-0 hover:bg-bg-2 md:grid-cols-[1fr_140px_120px_170px]">
            <span className="flex items-center gap-3 font-medium">
              <Code2 className="size-4 text-fg-lo" /> {l.title}
            </span>
            <span className="hidden text-fg-mid md:block">{t.title}</span>
            <span className="font-mono text-xs text-fg-mid">{l.lesson!.practice!.length}</span>
            <span>
              {t.slug === "python-for-testers" ? <Badge tone="accent">In your browser</Badge> : <Badge>In your IDE</Badge>}
            </span>
          </Link>
        ))}
      </Card>
    </Section>
  );
}

/* ---------- Platform features (with honest build status) ---------- */

const FEATURES = [
  { icon: BookOpen, title: "Learning hub", body: "Step-by-step tracks from fundamentals to framework design, with examples and quick checks.", status: "Live" },
  { icon: Mic, title: "Interview practice", body: "Multiple-choice drills by topic with instant explanations, plus timed 15-question mock interviews.", status: "Live" },
  { icon: Code2, title: "Coding arena", body: "Monaco IDE, Python and Java, sandboxed runs with hidden test cases and logs.", status: "In build" },
  { icon: FlaskConical, title: "Manual testing playground", body: "Deliberately buggy apps. Write test cases and bug reports, then get rubric scoring.", status: "In build" },
  { icon: Trophy, title: "Leaderboards & XP", body: "Global, weekly, monthly and per-category rankings from real scored work only.", status: "In build" },
  { icon: UserRound, title: "Public skill profile", body: "Category scores, badges and activity in one shareable profile.", status: "In build" },
];

function Features() {
  return (
    <Section eyebrow="Platform" title="Not another list of interview questions"
      sub="QA Arena is built around doing: writing tests, filing bugs, automating flows, and having that work scored.">
      <div className="grid gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={i * 0.04} className="bg-bg-1 p-6">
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

/* ---------- Leaderboard preview: real data only, so this is an empty state today ---------- */

function LeaderboardPreview() {
  return (
    <Section id="leaderboard" eyebrow="Leaderboard" title="Rankings you earn, not rankings we invent"
      sub="Scores come only from completed, evaluated challenges. The first season opens when scoring goes live.">
      <Card className="relative overflow-hidden p-8 md:p-12">
        <div className="mx-auto flex max-w-md items-end justify-center gap-4">
          {[{ h: "h-24", r: 2 }, { h: "h-32", r: 1 }, { h: "h-20", r: 3 }].map((p) => (
            <div key={p.r} className="flex flex-1 flex-col items-center gap-3">
              <div className="grid size-11 place-items-center rounded-full border border-dashed border-line-strong text-fg-lo">
                {p.r === 1 ? <Crown className="size-4" /> : <Layers className="size-4" />}
              </div>
              <div className={cn("w-full rounded-t-lg border border-b-0 border-dashed border-line-strong bg-bg-2/40", p.h)}>
                <div className="pt-3 text-center font-mono text-sm text-fg-lo">#{p.r}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <p className="font-medium">No one is ranked yet</p>
          <p className="mt-1 text-sm text-fg-lo">Be among the first to solve a challenge when the arena opens.</p>
        </div>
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
