# QA Arena: Architecture

## System overview

```
                ┌───────────────────────────── Supabase ─────────────────────────────┐
                │  Auth (JWT)      Postgres (primary DB)      Storage (PDFs, avatars) │
                └──────▲───────────────────▲──────────────────────────▲──────────────┘
                       │ session/JWT       │ SQLAlchemy (asyncpg)     │ signed uploads
┌──────────────┐  HTTPS│  ┌────────────────┴───────────┐              │
│  frontend    │───────┴─▶│  backend (FastAPI)         │──────────────┘
│  Next.js 15  │  REST    │  auth · content · practice │
│  App Router  │◀─────────│  scoring · admin · ingest  │
└──────────────┘          └───────┬──────────▲─────────┘
                                  │ enqueue  │ results
                            ┌─────▼──────────┴─────┐
                            │  Redis (job queue)   │
                            └─────▲──────────┬─────┘
                                  │ pull     │
                       ┌──────────┴──────────▼──────────┐
                       │ execution-service (worker)      │
                       │ one throwaway container per run │
                       │ --network none, cpu/mem caps,   │
                       │ read-only rootfs, timeout, uid  │
                       └─────────────────────────────────┘
```

## Key decisions

1. **One Postgres, owned by Supabase. The FastAPI backend is the only writer of app data.** The frontend
   uses Supabase only to sign in and get a JWT. Every app call goes to FastAPI, which verifies the JWT
   (Supabase JWKS) and enforces authorization. This keeps business rules, scoring and anti-cheat logic on the
   server instead of in Row Level Security policies.
2. **The execution service is a separate process on a separate host in production.** The API never runs
   user code. Jobs travel through Redis. The worker starts a fresh container per submission:
   `--network none`, `--cpus 1`, `--memory 512m`, `--pids-limit 128`, read-only rootfs plus a tmpfs workdir,
   a non-root user, dropped capabilities, and a 10s wall timeout (30s for browser challenges). Hidden test
   cases are mounted into the container. They are never sent to the client. The API returns only a
   pass/fail summary per hidden case.
3. **Browser challenges (Selenium, Playwright) run fully offline** (built; see "Code execution and challenges"). Each challenge ships its own static
   "app under test" (HTML/JS fixtures) served inside the container. Headless Chromium is baked into the
   runner image, so no network is needed and results are reproducible.
4. **Appium is not executable in milestone 1.** It needs emulators or device farms. Appium challenges are
   marked `executable = false`, and the UI says so. Execution is never faked.
5. **Content provenance is a first-class field.** `questions.source_type` is `pdf` or `original`. PDF items
   carry `question_sources (file, page, sha256)`. Status flow: `extracted → in_review → approved/rejected →
   published`. Only `published` items are visible to users.
6. **Ingestion is reusable.** The pipeline runs extract → segment (one parser per document layout, plus a
   generic fallback) → classify → dedupe (exact hash, then fuzzy) → verify (runs code samples in the
   sandbox) → stage for review. New PDFs uploaded through admin go to Supabase Storage and are ingested as a
   background job.
7. **Monetization-ready, no payments yet.** `plans`, `subscriptions` and `entitlements` tables plus a
   `require_entitlement("advanced_challenges")` dependency in FastAPI. In milestone 1 everyone is on `free`,
   and premium gates are visible but unlockable only by seed data.
8. **Scores are derived, never typed in.** XP, leaderboards and badges are computed from
   `submissions`/`execution_results` rows. Leaderboard snapshots are materialized per period (weekly,
   monthly, all-time, per category).

## Local environment (checked 2026-12-22)

| Tool | Status |
|---|---|
| Node 26 / npm 11 | ✅ installed |
| Python 3.14 | ✅ installed |
| Java 26 (javac) | ✅ installed |
| Docker | ❌ **not installed**. Needed for the execution sandbox and local Postgres/Redis |
| psql / Postgres | ❌ not installed. Use Docker or a Supabase project |

## Learning hub vs interview practice

* **Learning hub** (`/learn`): a career roadmap in 6 levels: 1 Manual testing → 2 Programming (Java or
  Python, plus SQL) → 3 Automation (web, API, mobile, BDD, performance) → 4 Git → 5 CI/CD →
  6 SDET & AI quality. Each level has tracks; each track has modules and from-scratch lessons
  (explanation, examples, key points, practice exercises with solutions, quick-check quiz). Levels are
  recommended, not locked, so experienced testers can jump ahead.
  The roadmap numbers every course as a step (Required / Choose one / Optional) and offers four
  "where should I start?" entry points. Each course home shows who it's for, prerequisites and
  outcomes (`Track.intro`), then numbered contents with a resume button. Lesson pages work like a
  tutorial site: the app sidebar shrinks to an icon rail, a numbered course outline sits on the left
  (a drawer on phones), and every lesson shows "Lesson X of Y" with Previous/Next at top and bottom.
  Lessons teach **one concept each** (e.g. Python operators are five lessons, one per family) so a
  complete beginner can follow from lesson 1.
  Bundled lessons are divided with `src/content/split.ts`: a spec in `src/content/splits/<course>.ts` names
  the sections (by heading) each new lesson takes, plus its objectives, key points and which quiz
  questions/exercises it keeps. `split` throws if a section is lost or used twice. Lessons removed from
  the outline are unpublished (not deleted) by the seed, so old progress rows stay valid and track
  totals/certificates only count current lessons.
  Content lives in `frontend/src/content/` (typed TS) until the `tracks/modules/lessons` tables exist.
  Every code sample and solution is executed before publishing.
* **In-browser Python runner (lessons):** Python code blocks and Python practice exercises are editable
  and runnable. Pyodide 314 (CPython 3.14 compiled to WebAssembly) is self-hosted from `public/pyodide`
  (copied from `node_modules` by `scripts/copy-pyodide.mjs`, no CDN) and runs in a dedicated Web Worker
  (`public/py-worker.mjs`) on the learner's own machine, so no server sandbox is involved. Each run gets a fresh
  namespace, stdin from an Input box, tracebacks trimmed to the learner's code, and an 8 s limit (the
  worker is terminated and replaced). Practice output is compared with the expected output.
  Lessons that need real files or pytest use read-only **project files** (`file` + `command` on a code
  block) that the learner runs locally; the browser runner is not used for them.
  `scripts/check-lessons.mjs` executes every example, solution and project command before content ships.
  This does **not** replace the Docker execution service: Java, hidden tests and scored challenges still
  run server-side (Phase 5).
* **Interview practice** (`/interview`): a **multiple-choice** question bank (`frontend/src/content/question-bank.ts`)
  built from (1) every lesson's quiz and (2) extra interview-style questions in `frontend/src/content/mcq/`,
  all written in our own words. 12 practice categories; each question has a topic, difficulty, explanation and
  a "Study this" link to the lesson that teaches it, so the learning hub is the knowledge base behind the bank.
  Every lesson has at least one interview question (not counting its own quiz) linked to it; when adding a
  lesson, add one to `mcq/lesson-linked.ts` or another mcq file.
  Modes: practice in order, Quick 10, and a 15-question / 15-minute mock interview whose results appear only at the end.
  Options are shuffled with a seed from the question id (`content/shuffle.ts`), so the right answer isn't always in
  the same position yet stays stable between visits. Answers and bookmarks are saved on the device and, when signed in, on the account. `/bookmarks` lists saved
  questions by skill (a compact index, not the full bank) with a "Practise these" link to `/interview/<skill>?show=saved`.
* **Reference-file extraction** (`frontend/src/data/content.json`, `lib/content.ts`): kept for the future admin review
  workflow only. It is no longer shown on learner pages, because the extracted answers are verbatim text from the
  reference files.

## Database (core tables)

| Domain | Tables |
|---|---|
| Identity | `users` (mirror of Supabase auth uid), `user_profiles`, `admin_users` |
| Taxonomy | `categories`, `topics` (FK category) |
| Learning | `stages`, `tracks`, `modules`, `lessons` (blocks JSONB), `lesson_practice`, `lesson_quiz`, `lesson_progress` |
| Content | `questions`, `answers` (1:N, so edits are versioned), `question_sources`, `question_tags` |
| Challenges | `challenges`, `challenge_test_cases` (`is_hidden`), `challenge_starter_code` (per language) |
| Activity | `submissions`, `execution_results`, `bookmarks`, `user_progress`, `mock_interviews`, `mock_interview_items` |
| Manual testing | `manual_missions`, `manual_test_submissions`, `bug_reports`, `rubric_scores` |
| Gamification | `achievements`, `user_achievements`, `xp_events`, `leaderboard_scores` |
| Ingestion | `ingestion_runs`, `ingestion_items` (staging + review state) |
| Billing-ready | `plans`, `subscriptions`, `entitlements` |

Key constraints and indexes:
* `questions(content_hash)` unique, for exact-duplicate detection.
* GIN `tsvector` index on question + answer, for search.
* `pg_trgm` index on question text, for near-duplicate detection.
* `submissions(user_id, challenge_id, created_at)`.
* `leaderboard_scores(period, period_start, category_id, score DESC)`.
* `bookmarks(user_id, question_id)` unique.
* Check constraints on `difficulty` (`beginner|intermediate|advanced|expert`) and on the `status` enums.

Migrations are managed with Alembic (`backend/alembic`). The full DDL arrives in Phase 3.

## Repository layout

```
qa-arena/
├── frontend/            Next.js + TS + Tailwind + shadcn/ui + Monaco + Framer Motion + Recharts
│   └── src/{app,components,features,lib,styles}
├── backend/             FastAPI + Pydantic + SQLAlchemy 2 + Alembic
│   └── app/{api,core,models,schemas,services,ingestion,scoring}
├── execution-service/   Redis worker + per-language runner images
│   └── {worker,runners/python,runners/java,runners/browser,fixtures}
├── database/            seed data, SQL helpers, migration notes
├── e2e/                 element playground checker (Playwright + Selenium, Python/TS/Java)
├── ingestion/           Phase-1 inventory prototype (moves into backend/app/ingestion in Phase 4)
├── docs/                ARCHITECTURE.md · CONTENT_INVENTORY.md · UI_DESIGN_PLAN.md
├── docker-compose.yml   postgres · redis · backend · worker (Phase 3)
├── .env.example
├── README.md
└── CLAUDE.md
```

## Accounts and progress sync (Phase 3)

* **Sign-in** is Supabase Auth in the browser (email + password, email confirmation). The FastAPI backend verifies
  each access token against the project's public ES256 keys (JWKS) and creates `users` + `user_profiles` on first
  sight, safely when several first requests arrive together.
* **Progress** (completed lessons, current answers, bookmarks) is kept in the browser for instant UI. When signed in,
  every change is also sent to the API (`lib/account.tsx` → `lib/local-store.ts` `setRemote`). On sign-in the browser's
  progress is merged into the account (`POST /me/sync`, the account wins on conflicts) and the account's state is loaded
  back, so a new device shows the same progress. Signing out clears the browser copy.
* **Scoring** happens on the server: the client sends only the chosen option. Every answer is also kept in
  `question_attempts` (history for analytics and Phase 6 XP); `question_states` is what the UI shows.
* **Public profiles** (`/u/<username>`) show real counts from the database and can be made private.

## Reference ingestion and review (Phase 4)

* **Pipeline** (`backend/app/ingest/`): text layer (pypdf), OCR fallback for scanned files, numbering-style
  detection, keyword classification, quality and duplicate flags. Reusable from the CLI
  (`python -m app.ingest`) and from admin uploads, which run as a background task after the upload returns.
* **Tables:** `source_documents` (file, SHA-256, pages, parser, status, error) and `extracted_items`
  (page, extracted question and answer, guessed category/topic/difficulty, flags, duplicate links,
  review status, reviewer edits, published question). Extracted text is never edited in place; reviewer
  corrections go in `edited_question` / `edited_answer`.
* **Review workflow:** `pending` → `approved` or `rejected` (and back with *reset*). Approving needs a category,
  difficulty and answer text. Bulk actions can only reject or reset, so nothing is approved unread.
* **Publishing:** an approved item becomes a learner question only through a reviewer-written MCQ. The server
  rejects a run of 8+ words copied from the extracted answer, or an explanation too close to it, checks the
  lesson link, and shuffles options (stable per item) so the right answer isn't always first. The question is
  stored as `questions` id `ref-<item id>`, `source_type = 'pdf'` for internal provenance only.
  `GET /questions/published` serves it without any source fields; the interview pages merge it with the
  built-in bank at runtime. Unpublishing deactivates it (answers keep their reference).
* **Access:** `admin_users` (role `admin` or `reviewer`) gates every `/admin` endpoint; the frontend shows the
  Admin link and pages only when `/me` reports `is_admin`. Grant with `python -m app.admin_cli`.
* **Current import (2026-12-22):** 37 unique PDFs (5 identical copies skipped), 3,501 items pending review.
  Four files yielded no questions (cheat-sheet style, no Q&A numbering).

## Code execution and challenges (Phase 5)

* **Execution service** (`execution-service/`, port 8100): a separate FastAPI process. The backend sends it a job
  (files, kind, limits) with a shared token; it never receives expected answers. Two runners behind one
  interface:
  - `docker` for production: no network, read-only root, CPU, memory, process and time caps,
    unprivileged user.
  - `macos-sandbox` for local development: `sandbox-exec` profile plus rlimits and a memory watchdog.

  Each run gets a fresh temporary folder that is deleted afterwards.
* **Tables:**
  - `challenges` and `challenge_test_cases` (`io`, `reference` or `mutant`, with a `hidden` flag);
  - `submissions` and `execution_results` (per case; actual output stored only for visible cases);
  - `completions` (best score and XP per learner per challenge or mission; XP is paid only for
    improvement). Phase 6 leaderboards read `completions`.
* **Run vs submit:** Run uses visible examples and shows inputs, expected and actual values, and printed output.
  Submit uses every case; hidden cases report only pass/fail and their category.
* **Browser challenges (Selenium, Playwright) run for real** (`app/challenges/browser_challenges.py`, job kind
  `browser`). The learner writes pytest tests that drive headless Chromium through the `driver` (Selenium) or
  `page` (Playwright) fixture. Next to their file the run gets:
  - `pages.py`: one version of the practice site;
  - `serve.py`: a separate process that loads `pages.py`, deletes it, and serves the site on 127.0.0.1 (so the
    test process never holds the HTML);
  - `conftest.py`: maps `shop.example.test` to that server inside Chromium (`--host-resolver-rules`) and
    provides the fixtures.

  Scoring is the same as for pytest challenges: the tests must pass on the correct site, and each version with
  a planted bug is a hidden case, caught if any test fails. Pages answer after a short delay, so tests without
  proper waits fail on the correct site. Still no internet:
  - **Docker:** `docker/browser.Dockerfile` (Playwright's Chrome Headless Shell for both libraries; Selenium
    uses the chromedriver published for exactly that version); `--network none`; 1 GB memory; 256 processes.
  - **macOS dev runner:** `sandbox/macos-browser.sb`. It allows processes, but only loopback on three ports
    reserved per run, no DNS, and no reads under `/Users` except the runtime, browser and run folders.

  `tests/test_sandbox.py` checks escapes (internet, DNS, other local services, home folder, writing outside).
* **Not executable yet:** Appium challenges (no device in the sandbox), marked `executable = false` with a
  model answer.
* **Frontend:** `/challenges` (catalogue with filters and best scores) and `/challenges/[slug]` (problem, Monaco
  editor self-hosted from `monaco-editor`, console with results and output, submission history, drafts in
  `localStorage`).

## Virtual QA Lab: API Testing Lab

* **Practice API, not the internet.**
  - **Request builder:** `/lab/api/send` only accepts URLs on `https://api.qa-arena.test` (anything else is a
    422), so the backend never fetches arbitrary URLs and can't be used to reach other servers. Requests are
    handled in-process by ShopLite (`backend/app/lab/practice_api.py`), with real methods, status codes,
    headers, auth schemes and JSON validation.
  - **Automation:** runs in the execution sandbox. `conftest.py` mounts a `requests` adapter that calls ShopLite
    in-process, and every other URL fails. The sandbox itself has no network.
* **Workspaces:** each signed-in user, or each anonymous browser (`X-Lab-Workspace` uuid), gets a private copy in
  memory. It is lost on restart, which is acceptable for a playground. If the API ever runs on several servers,
  this needs sticky sessions or Redis.
* **Tasks** are checked against the workspace's request log, never against what the browser says it did.
  Assertions in the builder are evaluated in the browser on the real response the API returned.
* **Scored automation** uses the existing pytest-challenge engine. `lab = "shoplite"` adds the conftest, and
  planted bugs are edits of ShopLite's source.
* **Frontend:** `/lab` (hub) and `/lab/api` (task list, API reference, history, request builder with params,
  headers, auth, body and assertions, response viewer with a "save token" helper, request-to-Python export,
  and a Monaco automation editor).
* **Mobile Testing Lab:** see the section below.

## API lab: public practice APIs

The request builder can also call a fixed allow-list of public practice APIs (reqres.in, jsonplaceholder,
dummyjson, restful-booker, httpbin, Swagger Petstore; `backend/app/lab/public_apis.py`). The server makes these
calls, so they are guarded against server-side request forgery:
* **Address:** HTTPS on port 443 only, allow-listed host names only.
* **Resolution:** every resolved IP must be public, and the connection is pinned to the checked IP (with the real
  host name kept for TLS), so a changed DNS answer can't redirect it.
* **Response handling:** redirects are never followed, with a 10 s timeout and a 1 MB response cap. Cookies are
  neither forwarded nor returned.
* **Rate limit:** the same 120-a-minute limit as the practice API applies.

Tasks still count only requests to ShopLite, and Python automation stays offline.

### API bug hunt (ShopLite v2)

* `backend/app/lab/buggy_api.py`: `BuggyAPI` is `PracticeAPI` with 9 planted bugs, served at
  `https://v2.api.qa-arena.test` (`{{v2Url}}` in the request builder) through the same `/lab/api/send`. One
  instance per learner, made on first use. Each bug calls `trip(key)` only when a response really shows it (a second
  page that skips an item, `sort=-price` ascending, a 500 with a stack trace, a negative price accepted, create
  answering 200, a customer deleting, a deleted product still listed, reading someone else's order, a coupon on the
  first line only). Trips go into the learner's web-lab workspace under app `shoplite-v2`, so the hunt reuses the web
  hunts' scoring (`score_hunt`) and storage (`submit_mission`). v2 requests aren't logged for the guided v1 tasks.
* `backend/app/lab/api_hunt.py` defines the mission (contract, areas, bugs); routes are `/lab/api/missions/…`.
  Mission XP goes to the API testing skill area. `/lab/api/reset` also forgets reproduced v2 bugs.
* `tests/test_api_hunt.py` reproduces every bug through the send endpoint, checks nothing matches before it's
  reproduced, and checks v1 still keeps the contract for the same requests.

## Weekly contests

* `backend/app/contests.py`, routes in `routers/contests.py`, tables `contests`, `contest_entries`, `contest_scores`.
* A contest per ISO week (Monday 00:00 UTC to the next Monday), made the first time anyone asks for it, with its five
  problems stored as JSON: one Beginner, Intermediate and Advanced coding challenge (executable, free, built-in), one
  non-Beginner SQL lab task and one non-Beginner API lab task, picked with the week as the random seed.
  Points: 100/200/300 for the challenges, 200 for SQL, 150 for API, times the best score.
* `POST /contests/{slug}/enter` starts a personal 90-minute run (capped at the week's end), once per learner per contest.
  Contests never grade anything: `_record_best` (every scored submission) calls `contests.record`, which counts the score
  if the learner's run is live and the problem is in the contest. Standings: points, then seconds from start to the last
  improvement. Private profiles show as "Private learner"; no user ids leave the API.
* `/contests` page: problems (links appear once the run starts, open in a new tab), live timer, standings refreshed every
  20 s while running, past contests with podiums. `/lab/sql?task=<slug>` opens a SQL task directly.

## Skill certificates

* `routers/certificates.py`, tables `certificate_attempts` and `certificates`.
* Eligibility: every published lesson in the track completed (`lesson_progress`). The final assessment is 15 questions
  drawn at random from the track's active questions (`questions.learn_track`), 25 minutes, 70% to pass. Questions go to
  the browser without answers; answers are scored on submit; after submitting the learner sees which questions were wrong
  and their topics, not the right options. Submissions more than 60 s past the deadline score 0. A failed attempt can be
  retaken after 24 hours; an unfinished one is resumed.
* Passing issues a certificate: a random 12-character code, the holder's name at the time, the score. `GET
  /certificates/{code}` is public (no user id or email). The page `/certificate/{code}` is server-rendered (title and
  Open Graph text for link previews), with an "Add to LinkedIn" link (LinkedIn's add-certification form, pre-filled),
  copy link and a print layout. It reads the API from the Next.js server via `API_INTERNAL_URL` or
  `NEXT_PUBLIC_API_BASE_URL` (`lib/certificates-server.ts`). Public profiles list certificates.

## Skill check (placement)

`/skill-check` cuts each course's written lessons into up to six equal parts in teaching order. At build time
`content/skill-check.ts` picks three candidate questions per part from the interview questions linked to those lessons
(`learn`), so the page ships about 100 KB instead of the whole bank. The browser draws one question per part
(`lib/skill-check.ts`), and the learner's starting lesson is the first lesson of the first part they miss. Answers aren't
scored, give no XP and never leave the browser; the result is stored in localStorage (`lib/skill-check-store.ts`).

## Challenge write-ups

`backend/app/challenges/writeups.py` (plus `_writeups_b/c/d.py`) holds one entry per challenge: approach, time and
space cost, written in our own words. `GET /challenges/{slug}/writeup` returns it with the reference solutions
(Python and Java), or for test-writing challenges with the model suite and the list of planted bugs. It needs sign-in
and a completion with `completed_at` set (a 100% submit); otherwise it returns 403. `tests/test_writeups.py` checks that every
challenge has a write-up and that none quotes a hidden test input.

## Smart revision (spaced repetition)

* `/revision`. Every interview question a learner has answered (any mode) or bookmarked joins revision. Leitner boxes
  with waits of 0, 1, 3, 7, 16, 35 and 90 days (`backend/app/revision.py`, mirrored in `frontend/src/lib/revision.ts`;
  `tests/test_revision.py` checks they match). A wrong answer goes back to box 0 (again today); a right answer *when the
  card is due* moves it one box along; right answers before it's due don't. "I know this" jumps to the top box.
* Signed in: `review_cards` table, enrolled lazily on `GET /me/revision` from the latest non-review attempt per question
  plus bookmarks; `POST /me/revision/{id}` scores on the server and records a `review` attempt (counts as activity for
  streaks; no XP, so it can't be farmed). Signed out: the same schedule in the browser's local store.
* Full questions for the due ids come from `POST /api/mcq` (a Next route over the built-in bank) plus admin-published
  questions, so the page doesn't ship all 1,106 questions.

## Virtual QA Lab: capstone (UI, API and database agree)

* `/lab/capstone`. One shop (LedgerLane: 10 products, 8 orders) shown three ways: store pages served like the web lab
  apps (`/lab/web/apps/{token}/agree/…`), a JSON API (`/lab/capstone/api/…`) and its database as SQL that the browser
  loads into SQLite (`/lab/capstone/db`). Each learner's copy comes from a random seed kept in their lab workspace;
  "New shop" makes a new one.
* `backend/app/lab/capstone.py`: `truth(seed)` is the real data; `plants(seed)` picks six fields (two per layer) where
  that one layer shows a different value; `view(seed, layer)` applies them. Learners submit record, id, field and the
  wrong layer. Full credit for each right finding, half for the right field with the wrong layer, the first finding
  about a field that agrees is free and each one after costs 5 points. XP goes to Database testing.
* The plants never leave the server: the only way to find them is to compare the layers.
  `tests/test_capstone.py` checks, over 40 seeds, that every planted field differs in exactly its one layer and
  nothing else differs.

## Virtual QA Lab: Web Testing Lab

* **Sample apps are real, server-rendered web apps** (`backend/app/lab/web/`) with planted bugs. The bugs live
  only on the server, so they can't be found by reading browser code. A bug counts as reproduced only when its
  faulty code path actually runs and shows the wrong behaviour (`ws.trip`).
* **Isolation:**
  - **Separate origin:** the apps are served from the API's origin and framed by the site. That origin
    boundary keeps any script in an app away from the site's page, storage and Supabase session.
  - **No `sandbox` attribute:** the iframe doesn't use one, because some embedded browsers refuse sandboxed
    frames. In production the API must keep its own origin.
  - **Headers:** app responses send a strict CSP (`default-src 'none'`, inline styles and one inline script,
    `form-action 'self'`, `frame-ancestors` limited to the site), `no-store` and `no-referrer`. Every value a
    learner types is HTML-escaped.
* **Workspaces:** like the API lab, each learner has a private copy in memory, addressed by a random token in
  the app URL. Resetting an app also forgets the bugs reproduced in it.
* **Scoring:** see `backend/README.md`. Mission definitions and planted bugs are code (`missions.py`), copied
  into the `missions` table's `rubric` for admins, and never returned by the public API.
* **Frontend:** `/lab/web` (mission list with best scores) and `/lab/web/[slug]`:
  - a browser frame whose address bar follows the app through `postMessage`;
  - Brief, Report a bug and My reports tabs for bug hunts, with drafts in `localStorage`;
  - a value table with accept/reject for test design;
  - scored results per report or row.
* **Not yet:** Playwright automation of these apps (needs browsers in the sandbox, so Docker).

### Element playground

* **What:** `/lab/web/playground` and `/lab/web/playground/[slug]`, 24 static pages, one per kind of element,
  inside the Web Testing Lab (not a separate lab). Each has a live widget, tasks, tips and a working test in four
  flavours. Content lives in `frontend/src/content/playground/`, widgets in `components/lab/playground/widgets/`.
* **Stable hooks:** widgets use fixed ids and texts that the snippets rely on (except the dynamic-ids page, on
  purpose). They render only after hydration (`#playground[data-ready]`), so no test can click a dead button.
  `/playground-status/[code]` returns fixed 200/301/404/500 responses for the broken-links page.
* **Runs on the learner's machine:** browser tests can't run in our sandbox yet, so the snippets are for
  learners to run locally against the site. Nothing here is scored or earns XP. A “Mark as automated” tick is
  kept in the learner's browser only.
* **Every snippet is executed:** `e2e/check_playground.sh` exports the snippets and the setup files shown on the
  page (`frontend/scripts/export-playground.mjs`), then runs Playwright for Python (pytest-playwright),
  Playwright Test for TypeScript (typechecked first), Selenium for Python (pytest) and Selenium for Java
  (JUnit 5 via the console launcher, no Maven) against the running app. All 96 pass. Breaking a widget makes
  each flavour fail.


## QA tools

* **What:** `/tools` and `/tools/[tool]`: test case writer, bug report builder, exploratory session notes, link
  checker, boundary values, pairwise, locator tester (HTML and XML), cURL to test code, JSON toolkit, JWT decoder,
  regex tester and test data generator. Registry and logic in `frontend/src/lib/tools/` (plain
  TypeScript, no React), screens in `components/tools/`. Each tool links to the lessons that teach the idea.
* **Browser only (except the link checker):** nothing typed into a tool is sent anywhere (`e2e/tests/test_tools.py`
  checks no request carries it). Drafts of test cases, bug reports and exploratory sessions are kept in
  `localStorage` (`useDraft`), never on the server. Results that need the DOM or today's date (locator matches, JWT expiry,
  generated dates) are computed after hydration so server HTML and the first client render agree.
* **Locator tester safety:** pasted HTML is parsed with `DOMParser` (scripts never run) and previewed in an
  `<iframe sandbox="" srcdoc>` with scripts, frames and stylesheets stripped; the inherited CSP blocks remote
  images. An e2e test pastes a script and an `onerror` handler and checks neither runs.
* **Algorithms:** pairwise is AETG-style (40 seeded candidate runs per step, the one covering the most missing pairs
  wins), capped at 5,000 pairs so it stays under a second; recomputed with `useDeferredValue`. JSON error
  positions come from our own scanner because browsers word `JSON.parse` errors differently. Our JSON Schema
  validator covers the keywords API tests use and names any it skipped; `multipleOf` divides like `jsonschema`
  and Ajv do, and explains the floating-point cases. Test data uses a seeded PRNG (mulberry32), example.com
  emails, 555-01xx phones and published test card numbers.
* **Link checker (`/me/tools/links/check`, `/me/tools/links/page`, `backend/app/tools/links.py`):** the only tool
  that needs the server, so it needs sign-in. Pasted HTML is parsed in the browser and only the URLs are sent. The
  server checks http/https on ports 80/443 only, refuses IP literals, internal names and any name resolving to a
  non-public address, pins the connection to the checked address (SNI and Host keep the real name), follows
  redirects by hand re-checking each hop (max 5), never reads response bodies (HEAD, GET only if HEAD is refused),
  times out after 8 s, takes at most 100 URLs a request and 600 a learner an hour. Page mode returns only the
  links found, never the page. `backend/tests/test_link_checker.py` covers every refusal, including a redirect to
  a private address.
* **XML mode of the locator tester:** `document.evaluate` with a resolver built from the document's `xmlns:`
  declarations; exports for lxml and the JDK's `javax.xml.xpath` register the same prefixes.
* **Checked by running the exports:** `npm run check-tools` (see README) runs pytest, JUnit 5, requests,
  Playwright, Java HttpClient, Selenium, jsonschema, SQLite, lxml, the official Gherkin parser and a Markdown
  parser on the generated code, and the link-checker pytest export against a local server.

## Virtual QA Lab: SQL Testing Lab

* **Data:** `backend/app/lab/sql/data.py` builds the shop database (customers, products, orders, order_items,
  payments) as one SQL script from a seed. Every copy plants each kind of problem at least twice: missing emails,
  duplicate customers (email differs only in case or spaces), a free product and negative stock, orphan orders,
  orders without items, impossible quantities, shipped orders with missing or earlier ship dates, stored totals
  that don't match their items, and overpaid orders. The **practice** copy is sent to the browser
  (`GET /lab/sql/info`); the **hidden** copy (another seed) never leaves the server.
* **In the browser:** sql.js (SQLite in WebAssembly) is copied to `public/sqljs` by `scripts/copy-sqljs.mjs` and runs
  in `public/sql-worker.js`. Each run loads a fresh copy; the page terminates the worker after 5 seconds.
* **Grading:** `backend/app/lab/sql/tasks.py` holds 12 tasks with our reference SQL. Reference answers run in the API
  process with the stdlib `sqlite3`, on our own data only. Learner SQL runs only in the execution sandbox, as a
  `python` job (`grade.py`) that loads both copies and runs the SQL with a progress-handler time limit and an
  authorizer: query tasks may only read; ATTACH, DETACH and PRAGMA are always refused. Query results are compared
  as unordered rows (numbers to 2 decimals); data-fix tasks compare the `checks` queries' results. Score: 50 for
  the practice copy, 50 for the hidden copy. Only the practice copy's rows are returned to the learner.
* **XP:** `lab_task` completions with slug `sql:<task>`, in the **Database testing** skill area; badges "Data
  detective" (one task) and "Data doctor" (all tasks). `tests/test_sqllab.py` runs every reference answer and a
  typical wrong answer per task through the real sandbox, and checks that answers listing the practice copy's ids
  fail on the hidden copy.
* **macOS dev sandbox:** Python's own modules link to Homebrew libraries (SQLite, OpenSSL, xz, zstd, mpdecimal).
  The runner finds their folders with `otool` and allows reading them, so `sqlite3`, `ssl`, `lzma` and `decimal`
  load inside the sandbox (`test_standard_library_modules_load`).

## Virtual QA Lab: Mobile Testing Lab

* **One model, two views:** each QuickBite screen is an element tree. It renders to HTML for the phone frame
  and to Appium page source for the inspector, locator missions and Appium scripts. What learners see and
  what their locators query can't drift apart.
* **Device state is on the server:**
  - platform, orientation, network, background and permissions all live there;
  - the phone frame's controls are API calls;
  - mobile-specific bugs (rotation, offline, permissions, resume) are recorded only when they really happen.
* **Appium without an emulator:**
  - learners' tests run in the code sandbox, with no network, against an in-process `Device`;
  - a `conftest.py` provides `appium` and `selenium` modules that implement the common client API;
  - no execution result is invented: the tests really run, pass and fail.
  - Screenshots aren't available on the simulated phone, and the API says so.
* **Real devices later:** `providers.py` defines the provider interface (simulated now; Android emulator,
  iOS simulator and device cloud later). Learner code is ordinary Appium Python, so moving to a real Appium
  server changes the provider, not the tests.
* **Isolation:** like the web lab, the phone's HTML is served from the API's origin into an iframe, with a
  strict CSP and escaped input.

### Mobile element playground (TouchKit)

* **A second app on the same phone:** `Device(app=...)` runs QuickBite or TouchKit (`touchkit.py`). Both
  implement the same small interface (`State`, `screen`, `dialog`, `act`, `go`, `device`); TouchKit adds
  `gesture()`. Routes are registered per app: `/lab/mobile/device/<token>/…` (QuickBite) and
  `/lab/mobile/kit/<token>/…` (TouchKit), sharing one workspace token. An Appium session gets TouchKit when its
  capabilities name `com.qaarena.touchkit` (`appPackage`, `bundleId` or `app`); QuickBite stays the default.
* **Gestures are app actions:** swipe, longpress and drag go through `Device.gesture`, which offers them to the
  touched element and then its ancestors. Swipe directions are the finger's. The phone frame posts them to
  `/act/gesture` from one inline script (pointer events). The Appium client maps `mobile:` commands (Android
  `scrollGesture`, `swipeGesture`, `longClickGesture`, `dragGesture`, `clickGesture`; iOS `scroll`, `swipe`,
  `touchAndHold`, `dragFromToForDuration`, `alert`), `driver.swipe/tap/drag_and_drop/scroll`, and W3C pointer
  actions onto the same call. Coordinates are hit-tested against page-source bounds.
* **Modelled phone behaviour:** long lists only build on-screen rows (so finding an off-screen row needs a
  scroll); the keyboard opens on typing and marks elements under it as not displayed; Android toasts appear as
  `android.widget.Toast`; app alerts and OS permission prompts block the app until answered; iOS picker wheels
  and sliders take `send_keys`.
* **Content and checks:** `playground.py` holds tasks, tips and an Android and iOS test per screen, served by
  `GET /lab/mobile/playground`. `tests/test_mobile_playground.py` runs all 22 in the sandbox and checks one
  fails when its expectation is wrong. The frontend (`/lab/mobile/elements`) shows the phone, the inspector and
  the test in the editor; runs are unscored.

## Lab and challenge admin

* **What stays in code:** lab apps, planted bugs, mission rubrics and built-in challenges live in
  `backend/app/lab/` and `backend/app/challenges/`, with tests that reproduce every bug and run every
  reference solution. Admins don't edit them in the browser: a planted bug is code, and untested code
  shouldn't reach learners.
* **What admins control:** the `active` flag on missions and challenges. Seeds set it only on first insert
  and never overwrite it, so an admin's choice survives a re-seed. Switched-off missions disappear from the
  lab lists, and their detail and submit endpoints return 404 (`app/lab/availability.py`).
* **Stats are real:** counts come from `manual_test_submissions`, `bug_reports.matched_bug`, `submissions`
  and `completions`. Nothing is estimated.
* **Custom challenges** (`challenges.origin = 'custom'`, `app/challenges/custom.py`): function challenges
  written in `/admin/challenges/new`.
  - **Checks first:** names must be valid in both Python and Java; every argument must fit its declared type;
    there must be at least one visible and one hidden case.
  - **Expected outputs** come from running the admin's Python reference in the sandbox, never from typed
    values. An optional Java reference must agree on every case, and adds Java for learners.
  - **Lifecycle:** new challenges start hidden. Saving recomputes the expected outputs. Once learners have
    submitted, deleting is refused (switch it off instead).
  - **Privacy:** reference solutions are stored in `author_solution` and returned only by admin endpoints.

## Scoring, leaderboards and achievements (Phase 6)

* **XP ledger:** `xp_events` gets one row per XP grant, holding the amount, source (challenge, mission,
  lab_task or daily), slug, skill category and time.
  - **Single writer:** rows are written in `_record_best` (`routers/challenges.py`), which every scored
    endpoint already uses, so XP is still paid only for improving a best score.
  - **Backfill:** the migration backfilled XP from existing `completions`.
* **Skill categories** (`app/scoring.py`):
  - **coding:** coding challenges, including classic interview problems (`category = 'classic'`).
    Classic problems live in `app/challenges/classic.py` and `interview_{beginner,intermediate,advanced}.py` (189 in all),
    defined with the compact `P(...)` helper in `_spec.py`. The first two cases of each are shown as examples; the rest are hidden.
    Types include `long` (Java `long`) and `list[float]`. `tests/test_challenges.py` runs every reference solution in both languages.
  - **automation:** pytest, Selenium and Playwright challenges.
  - **api:** API lab tasks and API automation challenges.
  - **manual:** web lab missions.
  - **mobile:** QuickBite missions, Appium tasks and Appium challenges.
* **Leaderboards:** each is a sum over the ledger, for all time, since the 1st of the month, or since
  Monday 00:00 UTC, optionally for one category.
  - **Ranking:** `rank()` over XP, so ties share a place.
  - **Privacy:** private profiles are ranked but shown as "Private learner", with no link.
* **Daily challenge:** an active, executable challenge picked by hashing the UTC date, so everyone gets the
  same one.
  - **Bonus:** fully solving it on its day adds a +10 `daily` event.
  - **Once per day:** a partial unique index on `(user_id, slug) where source = 'daily'` makes that one
    bonus per learner per day.
* **Streaks:** a day counts as active if it has a graded submission, mission submission, answer, completed
  lesson or lab task. A streak survives until the end of the next day.
* **Achievements** (`app/achievements.py`): 23 rules, each with a metric and a target, computed from stored
  records.
  - **When they're awarded:** `check()` runs after every scored action (submits, lab tasks, answers,
    lessons, mocks) and when stats are read.
  - **In responses:** submit responses carry `new_achievements` so the UI can announce them; the browser
    never decides.

## Security and release checks (Phase 7)

* **Headers.** The website sends a Content Security Policy (scripts only from itself, `wasm-unsafe-eval` for the
  in-browser Python runner, frames only from the API, `frame-ancestors 'none'`), HSTS in production,
  `nosniff`, a strict referrer policy and a restrictive permissions policy, and no `X-Powered-By`. The API adds
  `nosniff`, `no-referrer` and `default-src 'none'; frame-ancestors 'none'` to every response that doesn't set its
  own policy; lab pages shown in iframes keep their own CSP, which allows only the site as a parent.
* **Production mode** (`ENVIRONMENT=production`): no `/docs` or OpenAPI schema, and the API won't start with
  missing sign-in settings, a short `EXEC_TOKEN`, open or plain-http CORS origins, or a localhost database.
* **Input.** Text PostgreSQL can't store (NUL bytes) gets a 400, not a 500. Request bodies have size limits;
  code runs are capped at 60 KB and 15 a minute per user.
* **Tests.** `backend/tests/test_security.py` reads every route from the API schema: private routes must answer
  401 without a token, admin routes 403 for learners, so a new route can't ship unprotected. It also covers
  headers, the API lab's outbound allow-list (internal, metadata and look-alike hosts, a listed host that resolves
  privately) and the production settings check. `e2e/tests/` holds the browser journeys and fails on any
  CSP violation or uncaught page error.
* **Deployment.** See [DEPLOYMENT.md](DEPLOYMENT.md): Dockerfiles for the three services, `deploy/` with Compose and
  Caddy, and CI that runs the sandbox tests and the backend suite on the real Docker runner.
