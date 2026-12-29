# QA Arena

**Practice. Test. Automate. Prove Your Skills.** A practical skills, coding-challenge and
competition platform for QA engineers.

## Status

| Phase | Scope | State |
|---|---|---|
| 1 | PDF inventory, architecture, DB design, UI plan | ✅ done (see `docs/`) |
| 2 | Frontend pages and components | 🚧 in progress: landing, learning hub (389 one-concept lessons across 16 tracks, including Framework Development from Scratch in Java and Python, tutorial-style navigation), multiple-choice interview practice (1,223 questions; every lesson has at least one) done |
| 3 | FastAPI backend, PostgreSQL, auth, profiles | ✅ done: Supabase sign-in, synced progress, profile settings, public skill profiles; 23 API tests; checked end to end in the browser |
| 4 | Ingestion pipeline + admin review | ✅ done: reusable PDF ingestion (37 documents, 3,501 items extracted with duplicate and quality flags), admin upload and review queue, publishing reviewed items as original questions; 30 API tests; checked in the browser |
| 5 | Code execution engine + coding challenges | ✅ engine and challenges done: sandboxed execution service (Python, pytest, Java), 209 challenges (including 189 classic interview problems: 69 Beginner, 78 Intermediate and 42 Advanced, each with Python and Java reference solutions; and Selenium/Playwright challenges that run in a real headless browser), coding workspace with Monaco, scoring and XP; 52 API + 15 sandbox tests. Docker runner tested in CI. Manual testing moves into the Virtual QA Lab |
| Lab 1 | Virtual QA Lab: API Testing Lab | ✅ Postman-style request builder against ShopLite (a private practice API per learner), auth types, assertions, 12 checked tasks with XP, a bug hunt on ShopLite v2 (9 planted API bugs: paging, sorting, a 500 with a stack trace, validation, status codes, permissions, IDOR, coupon maths) scored like the web hunts, Python requests automation in the sandbox, 3 scored API automation challenges |
| Lab 2 | Virtual QA Lab: Web Testing Lab | ✅ Element playground: 24 automation practice pages with Playwright and Selenium tests (Python, TypeScript, Java), all run by `e2e/`. 3 server-rendered sample apps (sign-up form, store, bank) with 20 planted bugs, bug-hunt missions scored on reproduced bugs and report quality, 2 test-design missions (BVA, partitions), XP. Selenium and Playwright coding challenges run against a practice shop in a real headless browser |
| Lab 4 | Virtual QA Lab: SQL Testing Lab | ✅ A messy shop database (customers, products, orders, items, payments) queried with real SQLite in the browser; 12 data-quality tasks in three levels (missing data, orphans, duplicates, bad dates, totals that don't add up, overpayments, and two data fixes), graded in the sandbox against the practice copy and a hidden copy with different data; XP in a new Database testing skill area |
| Contests | Weekly contest | ✅ Five problems each ISO week (three coding challenges by level, a SQL task, an API task), picked from the existing pools and stored; one 90-minute run per learner; every normal submission inside the run counts (scores reach contests through `_record_best`); standings by points then time; past contests with podiums; 2 badges |
| Certificates | Skill certificates | ✅ For each of the 15 tracks: finish every lesson, then a timed final assessment (15 questions, 25 minutes, 70% to pass, 24-hour retake cooldown) scored on the server; passing issues a certificate with a public, verifiable page (`/certificate/{code}`), LinkedIn "add certification" link, print layout; shown on public profiles; 2 badges |
| Revision | Smart revision | ✅ Spaced repetition over interview questions: answered and bookmarked questions come back at growing gaps (today, 1, 3, 7, 16, 35, 90 days); wrong answers restart; saved to the account when signed in, in the browser otherwise; dashboard nudge |
| Placement | Skill check | ✅ Pick up to 3 courses; one question from each part of each course, easiest first; the first miss sets the lesson to start from. Saved on this device only, no XP; dashboard and learning hub point to it |
| Challenges | Write-ups after solving | ✅ Every challenge (209) has our approach, time and space cost, and the reference code in Python and Java (or the model test suite plus the planted bugs). The API sends it only after a full solve |
| Lab 5 | Virtual QA Lab: capstone | ✅ One shop shown as store pages, a JSON API and a SQLite database; six planted fields where one layer disagrees, unique per learner; learners name the record, field and wrong layer; scored, 150 XP |
| Lab 3 | Virtual QA Lab: Mobile Testing Lab | ✅ QuickBite on a simulated Android/iOS phone (rotation, offline, permissions, background/resume), 8 planted mobile bugs, an inspector with UiAutomator2/XCUITest page source, 2 locator missions, 5 Appium tasks and a playground whose Appium Python tests really run in the sandbox. Element playground: TouchKit, 11 gesture and element screens with Android/iOS Appium tests, all run by the backend tests. Real emulators/devices plug in through a provider interface later |
| Tools | QA tools (`/tools`) | ✅ 12 utilities: test case writer (review + CSV/Markdown/Gherkin), bug report builder (review + Markdown/Jira/text), exploratory session notes (charter, timer, report), link checker (needs an account; the server checks public URLs only), boundary value calculator, pairwise generator, locator tester (HTML with sandboxed preview, fragility hints, sturdier suggestions; XML with namespaces), cURL to test code, JSON toolkit (exact error positions, diff, JSON Schema), JWT decoder, regex tester, seeded test data generator. Each links to its lessons; exported code (pytest, JUnit 5, requests, Playwright, Java HttpClient, Selenium, jsonschema, CSV/JSON/SQL) is run by `npm run check-tools` |
| Lab admin | Admin panel for labs and challenges | ✅ `/admin/labs`: switch missions on/off, real submission stats, which planted bugs learners find, every report. `/admin/challenges`: switch any challenge on/off, create and edit custom function challenges whose expected outputs come from the admin's reference solution run in the sandbox (Java reference optional, must agree) |
| 6 | Scoring, XP, leaderboards, achievements | ✅ XP ledger (`xp_events`) written whenever scored work earns XP; weekly, monthly, all-time and per-skill leaderboards; a daily challenge with a +10 bonus; streaks; 29 badges awarded from real records; dashboard, progress analytics (weekly XP, skill areas, activity heatmap) and richer public profiles; 104 API tests; checked in the browser |
| 7 | Security/E2E testing, deployment prep | ✅ security suite (sign-in and admin checks on every private route, headers, SSRF, bad input; 82 tests), CSP and security headers on site and API, dependency audits clean, 32 end-to-end browser journeys (dev and production builds), Dockerfiles, compose + HTTPS, CI on GitHub Actions running the sandbox for real on Docker. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |

## Layout

- `frontend/`: Next.js app (Phase 2)
- `backend/`: FastAPI service (Phase 3)
- `execution-service/`: sandboxed code runners (Phase 5)
- `database/`: seeds and migration notes
- `ingestion/`: PDF inventory prototype
- `e2e/`: runs every element playground snippet against the app ([e2e/README.md](e2e/README.md))
- `docs/`: [Architecture](docs/ARCHITECTURE.md) · [Content inventory](docs/CONTENT_INVENTORY.md) · [UI plan](docs/UI_DESIGN_PLAN.md)

## Run the frontend

```bash
cd frontend && npm install && npm run dev
```

## Check lesson content

```bash
cd frontend && npm run check-lessons
```
Runs every Python example and practice solution with your local `python3` and fails if any raises an error
or prints something different from the output the lesson states. Java examples are compiled and run with the
local JDK, and SQL examples run against the sample shop database (`src/content/sql-shop.ts`). It also checks quiz
answer indexes and that every written lesson is attached to the curriculum.

It also checks the interview question bank: unique ids, valid answers, known categories, working "Study this"
lesson links, no duplicate questions, and for every "What does this print?" question (`checkOutput: true`) it runs
the code and requires the output to equal the marked answer.

Code marked `needs` (Selenium, Playwright, Rest Assured, Appium, JMeter, Jenkins, Cucumber…) needs tools learners
install themselves; it is shown read-only and counted as "not run" in the summary. Run the checker after editing
anything in `src/content/`.

Lessons that need real files or pytest (modules, packages, the Pytest module) use **project files**: code
blocks with a `file` name and optional `command`. The checker writes them to a temporary folder and runs the
command with a project-local virtual environment, comparing pytest output with the lesson (timings and
memory addresses ignored). Create that environment once:

```bash
cd qa-arena
python3 -m venv .venv-content
.venv-content/bin/pip install pytest pytest-xdist pytest-rerunfailures pytest-html requests jsonschema lxml gherkin-official markdown-it-py
```

## Check the QA tools

The tools in `/tools` run in the browser (the link checker alone asks the API to visit URLs); their logic lives in `frontend/src/lib/tools/`. The checker tests
that logic and then really runs every kind of code the tools export, for dozens of sample inputs:

```bash
cd frontend && npm run check-tools
```

- boundary-value tests in pytest and JUnit 5 pass against a correct implementation, and the pytest ones fail
  against the classic `<` instead of `<=` bug;
- regex tests in Python and Java find exactly what JavaScript found;
- our JSON Schema validator agrees with the `jsonschema` library on every sample;
- every cURL sample, exported as requests, Playwright and Java HttpClient code, is sent to a local echo server
  and must arrive with the same method, URL, headers, auth and body;
- locator snippets for Selenium (Python, Java) and Playwright (Python, JS) match the expected elements in Chromium;
- test data parses back from CSV and loads into SQLite unchanged.

It needs `.venv-content` with `pytest requests jsonschema`, the `e2e/` environment (Selenium, Playwright with
Chromium, `e2e/node_modules`), a JDK, and `e2e/.java-libs/{junit-console,selenium-server}.jar`. It is a local
check; CI doesn't run it yet.

## Reference documents and admin review

```bash
cd backend
.venv/bin/python -m app.ingest ../..              # import every PDF in the folder (re-runs skip known files)
.venv/bin/python -m app.ingest some.pdf --reprocess
.venv/bin/python -m app.admin_cli grant <username>  # give an account access to /admin
```

Admins can also upload PDFs at `/admin`. Every extracted item waits in the review queue
(`/admin/review`) until someone approves it. Approved items reach learners only as a **new multiple-choice
question written by the reviewer**; publishing is refused if the wording copies the reference text.
Extracted text, file names and pages are shown only in the admin area. Uploads are stored in
`backend/storage/` (git-ignored).

The reference PDFs live in the parent folder and are opened read-only.

## Prerequisites

Node 20+, Python 3.11+, Java 17+, Docker (for Postgres, Redis and the execution sandbox), and a Supabase project.
Copy `.env.example` to `.env` and fill it in. Secrets are never committed.

## Local PostgreSQL without Homebrew

Homebrew has no prebuilt PostgreSQL for this Mac, so development uses the prebuilt binaries from the
`@embedded-postgres/darwin-x64` npm package, unpacked into `qa-arena/.local/` (git-ignored):

```bash
.local/pgsql/bin/pg_ctl -D .local/pgdata -l .local/pg.log -o "-c listen_addresses=localhost" start
```
Stop it with the same command and `stop`. Any PostgreSQL 15+ works: point `DATABASE_URL` at it.

## Accounts (Supabase)

Put the project URL and publishable key in `frontend/.env.local` (`NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY`) and the URL in `backend/.env` (`SUPABASE_URL`). Both files are git-ignored.
In Supabase, set Authentication → URL Configuration → Site URL to the site's address and add `<site>/**` to
Redirect URLs, so confirmation emails link back. Without these values the site runs without accounts and keeps
progress in the browser.

## Coding challenges (Phase 5)

Three processes in development:

```bash
cd execution-service && .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8100   # sandboxed runner
cd backend && .venv/bin/uvicorn app.main:app --port 8000                               # API
cd frontend && npm run dev                                                             # site
```

`backend/.env` and `execution-service/.env` need the same `EXEC_TOKEN`. See `execution-service/README.md`.
Without the execution service, challenges still load, and Run/Submit say the runner is offline.

The challenge list groups challenges by level (Beginner, Intermediate, Advanced) and filters by category and level.
**Classic interview problems** (`backend/app/challenges/classic.py`) are the common coding-round questions
(palindrome, FizzBuzz, anagram, two sum, balanced brackets, sliding window, merge intervals, top-K and more), each
solvable in Python or Java. `tests/test_challenges.py` runs both reference solutions through the sandbox and checks
that a typical wrong answer to each problem fails the hidden cases.

## Virtual QA Lab: API Testing Lab

`/lab/api`. Learners send real HTTP requests to **ShopLite** (`https://api.qa-arena.test`), a practice shop API
defined in `backend/app/lab/practice_api.py`. Every signed-in learner, and every anonymous browser, gets a
private copy in memory that resets on request, after 6 idle hours or when the API restarts. The lab refuses any
URL that isn't ShopLite, so it can't be used to reach other servers. Python automation runs in the execution
sandbox, where a `requests` adapter answers ShopLite in-process and every other URL fails.

## Virtual QA Lab: Web Testing Lab

`/lab/web`. Missions run against sample apps served by the API at `/lab/web/apps/<token>/<app>/…`, shown in an
iframe on the lab page. The apps are a **CodeCamp** sign-up form, a **ShopLite** store and **PayEasy** banking.
Each learner gets a private copy in memory. **Deploy the API on a different origin from the site**: that origin
boundary is what stops a sample app reaching the QA Arena page or its session.

**Element playground** (`/lab/web/playground`): 24 practice pages for automation (form controls, tables,
iframes, shadow DOM, windows, alerts, drag and drop, hover, keyboard, toasts, waits, infinite scroll, dynamic ids,
uploads, downloads, broken links). Each page shows a working test in Playwright (Python, TypeScript) and Selenium
(Python, Java). Learners run these from their own machine; they earn no XP. Every snippet is run against the real
pages with `e2e/check_playground.sh` (setup in [e2e/README.md](e2e/README.md)); run it after any playground change.

## Virtual QA Lab: SQL Testing Lab

`/lab/sql`. A small online-shop database with planted data problems. Learners query it with SQLite compiled to
WebAssembly (sql.js, self-hosted in `public/sqljs`, run in a Web Worker that is stopped after 5 seconds); every run
starts from a fresh copy. Tasks are graded on the server: the learner's SQL runs in the execution sandbox against
the practice copy and a hidden copy built by the same generator with another seed, so an answer has to find the
problem rather than list known ids. Query tasks are read-only; data-fix tasks are checked by comparing tables
afterwards.

## Virtual QA Lab: Mobile Testing Lab

`/lab/mobile`. **QuickBite**, a food-delivery app, runs on a simulated phone served by the API
(`/lab/mobile/device/<token>/…`).
* **Device controls:** Back, rotate, network, Home/Resume, revoke permissions, reinstall, Android/iOS.
* **What it offers:**
  - a bug hunt (8 device-specific bugs, scored like the web hunts);
  - two locator missions (Android, iOS), checked against the real page source;
  - five Appium tasks and a playground.
* **Appium tests:** these run in the code sandbox against an in-process copy of the phone, through small
  `appium` / `selenium` client modules that implement the common Appium commands. They are the same Python
  you'd run against a real Appium server.

**Element playground** (`/lab/mobile/elements`): **TouchKit**, a second practice app on the same simulated phone
(`/lab/mobile/kit/<token>/…`), with 11 screens: scrolling, swipe carousel, long press, pull to refresh, alerts,
toasts, switches and checkboxes, pickers, slider, keyboard, drag and drop. Gestures work on the phone frame (drag to
swipe, hold for a long press) and in Appium (`mobile:` gestures, `driver.swipe`, W3C actions, ActionChains,
`UiScrollable`, `switch_to.alert`, `hide_keyboard`). Each screen has an Android and an iOS Appium Python test, and
`backend/tests/test_mobile_playground.py` runs all 22 in the sandbox. Unscored: no XP.
* **Real devices:** real emulators and device clouds are listed as providers but not available yet
  (`backend/app/lab/mobile/providers.py`).
