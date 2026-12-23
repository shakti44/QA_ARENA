# QA Arena: Phase 1 UI/UX Design Plan

## Design language

| Token | Value | Use |
|---|---|---|
| `bg/0` | `#09090B` | app canvas |
| `bg/1` | `#111113` | cards, sidebars |
| `bg/2` | `#18181B` | inputs, hovered rows |
| `border` | `#27272A` (1px), `#3F3F46` on hover | all separation is borders, not shadows |
| `text/hi · mid · lo` | `#FAFAFA · #A1A1AA · #71717A` | 3 levels only |
| `accent` | Emerald `#10B981`; hover `#34D399`; tint `#10B981/10%` | primary actions, pass states, progress |
| status | fail `#F43F5E` · warn `#F59E0B` · info `#38BDF8` | test results, severity |
| difficulty | Beginner emerald · Intermediate sky · Advanced amber · Expert rose | chips |
| radius | 6px controls · 10px cards · 14px hero panels | |
| spacing | 4px grid; page gutter 24/32px; card padding 20px | |
| type | **Geist Sans** (UI), **Geist Mono** (code, stats, IDs); 13/14/16/20/28/48/64 scale | |
| motion | 150–200ms ease-out hovers; 250ms layout (Motion `layout`); no motion on data tables. Home page: the hero demo (`hero-demo.tsx`, a timeline of three real scenes, ~12 renders/s, holds a scene on hover, stops off-screen), CSS loops on the platform cards (`feature-preview.tsx`, paused off-screen by `PlayInView`), count-up stats. In the app, `components/motion` holds the shared pieces: `Counter` (stats count up), `XpGain` (server-awarded XP pops with a spark burst), `Stagger` (test results and lists appear in order, capped at 0.5 s), `FillBar` (progress fills on first view), `PopIn` (done checks), `ActivePill` (sliding tab background). New badges pop in; a live streak flickers; certificates burst on a pass; every app page fades in over 220 ms (`(app)/template.tsx`). Lessons, questions and the code editor never move. `MotionProvider` applies the visitor's reduce-motion setting app-wide; reduced motion shows finished states and nothing advances by itself | |

Gradient use is limited to the hero glow and the XP progress ring (an emerald→teal radial gradient
at low opacity). Light mode is not in milestone 1, but tokens are CSS variables, so it can be added later.

## App shell

* **Marketing shell** (landing, auth): top nav, centered content, max width 1200px.
* **App shell**: a collapsible 240px left rail (Dashboard, Learn, Practice, Challenges, Playground,
  Leaderboard, Bookmarks, Progress, and Admin if the user is an admin). The top bar holds global search
  (⌘K command palette, Raycast style), streak flame, XP and avatar.
* **IDE shell**: full-bleed with no rail. Problem │ Editor │ Console in resizable panes.

## Pages and their key components

| # | Page | Purpose | Key components |
|---|---|---|---|
| 1 | Landing | Position the product, convert | Hero with an animated mini IDE running a Playwright test; category grid (10); featured challenges; "how it works" in 3 steps; live leaderboard preview (real data, empty state until there are users); skill stats; CTA band |
| 2 | Login | | Email/password plus GitHub/Google via Supabase; split layout with a code-themed side panel |
| 3 | Register | | Same, plus experience-level picker (0–2 / 3–5 / 6–9 / 10+) and focus areas |
| 4 | Dashboard | Daily home | Today's challenge card, streak, XP ring, continue-learning, weekly activity heatmap, recommended next topics, rank delta |
| 5 | Learning hub | Browse library | Category cards with progress bars, search, difficulty filters, item counts per category (from the DB) |
| 6 | Category detail | Topic list | Topic sidebar; question list with difficulty chip, bookmark; progress |
| 7 | Question practice | One question | Question, "Think first" timer, reveal answer, self-assessment (Knew it / Partially / Didn't), related questions |
| 8 | Interview practice | Mock interviews | Configure (level, topics, count, timed); run mode with timer and progress dots; summary report with weak areas |
| 9 | Coding challenges | Catalog | Table-first (LeetCode style): status, title, category, difficulty, acceptance %, XP; filters; "not executable yet" badge where it applies |
| 10 | Coding IDE | Solve | Monaco (custom QA Arena dark theme), language switch Python/Java, Run (sample tests) / Submit (hidden tests), console tabs: Tests · Logs · Output; per-test pass/fail; score and XP toast |
| 11 | Manual testing playground | Practical missions | Embedded sandboxed "app under test" (deliberately buggy login, checkout, banking apps); side panel to write scenarios, test cases and bug reports (severity, priority, steps); rubric feedback |
| 12 | Leaderboard | Compete | Tabs: Global · Weekly · Monthly · per category; top-3 podium; your-rank sticky row |
| 13 | Public profile | Shareable proof | Header (avatar, level, badges), skill radar (Recharts), category scores, contribution heatmap, solved challenges, OG image for sharing |
| 14 | Bookmarks | Revisit | Filterable list across questions and challenges |
| 15 | Progress analytics | Self-insight | Accuracy by topic, time series of XP, weak topics, interview score trend |
| 16 | Admin dashboard | Operate | Ingestion runs; review queue (side-by-side PDF page snippet ↔ parsed record, approve/edit/reject/merge-duplicate); challenge editor; users; analytics |

## Responsive rules

* ≥1280: full layouts. 768–1279: the rail collapses to icons, and the IDE stacks console under the editor.
* <768: bottom tab bar. The IDE becomes tabbed (Problem / Code / Results), and Monaco stays usable but with a
  "best on desktop" note. Tables become card lists.

## Honesty rules in the UI

* Never show fake counts, users or leaderboard rows. Use designed empty states instead.
* Learner pages never show source files, page numbers or review status. That metadata lives only in the admin review queue (user decision, 2026-12-22).
* Challenges that cannot run show a "Not executable yet" state, and the Run/Submit buttons are disabled.

## Build order for Phase 2

1. Tokens + Tailwind config + shadcn theme → app shell + ⌘K.
2. Landing → auth screens.
3. Learning hub → category → question practice (wired to `inventory.json` through a static adapter
   until the API exists).
4. Challenges list → IDE (Monaco, run wiring stubbed and visibly labelled until Phase 5).
5. Dashboard, leaderboard, profile, bookmarks, analytics, admin shells with empty states.
