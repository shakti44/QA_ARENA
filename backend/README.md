# QA Arena API (FastAPI)

Python 3.12+, FastAPI, SQLAlchemy 2 (async) on PostgreSQL, Alembic migrations, Supabase Auth.

## Set up

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
cp .env.example .env            # set DATABASE_URL and SUPABASE_URL
createdb qa_arena
.venv/bin/alembic upgrade head
(cd ../frontend && npm run export-content)   # writes app/content/content.json
.venv/bin/python -m app.seed
.venv/bin/uvicorn app.main:app --reload --port 8000
```

Interactive docs: http://localhost:8000/docs

## Tests

```bash
createdb qa_arena_test
.venv/bin/pytest
```
Tests rebuild the `qa_arena_test` schema from the migrations, seed the real content and call the API in-process.
They sign tokens the way Supabase's legacy HS256 tokens look, so no Supabase project is needed to run them.

## How it fits together

* **Auth.** The browser signs in with Supabase. Each request carries `Authorization: Bearer <access token>`.
  `app/auth.py` checks the signature (the project's public JWKS from `SUPABASE_URL`, or `SUPABASE_JWT_SECRET` for
  legacy projects), audience, expiry and role, then creates the `users` + `user_profiles` row on first sight.
  Passwords never reach this service. With neither variable set, account endpoints answer 503.
* **Content** (tracks, lessons, categories, questions) comes from the frontend's typed content via
  `npm run export-content` and `python -m app.seed` (idempotent upsert; removed questions become inactive).
* **Scoring happens here.** The client sends only the chosen option; the server decides right or wrong.

| Endpoint | |
|---|---|
| `GET /health` | API and database check |
| `GET /profiles/{username}` | Public skill profile (404 if private) |
| `GET/PATCH /me` | Own profile |
| `GET /me/state` | Completed lessons, current answers, bookmarks |
| `POST /me/sync` | Merge progress made on the device before signing in (account wins on conflicts) |
| `PUT/DELETE /me/lessons/{track}/{lesson}` | Mark a lesson complete / not complete |
| `POST/DELETE /me/answers/{question_id}` | Answer (scored on the server) / clear for "Try again" |
| `PUT/DELETE /me/bookmarks/{question_id}` | Bookmark a question |
| `POST /me/mock-interviews` | Submit a finished mock interview; scored on the server |
| `GET /challenges`, `GET /challenges/{slug}` | Catalogue; detail with starter code and visible examples only |
| `POST /challenges/{slug}/run` | Run against the visible examples (signed in, 15 runs a minute) |
| `POST /challenges/{slug}/submit` | Run every case; score, store the submission, award XP for improvement only |
| `GET /challenges/{slug}/mine`, `GET /me/completions` | Own attempts and best scores |
| `GET /lab/api/info` | ShopLite endpoints, practice accounts, base URL |
| `POST /lab/api/send` | Send one request to your ShopLite copy (signed in, or `X-Lab-Workspace: <uuid>`); 120 a minute |
| `POST /lab/api/reset` | Restore your ShopLite copy's starting data |
| `GET /lab/api/tasks`, `POST /lab/api/tasks/{slug}/check` | Guided tasks, checked against your logged requests; XP when signed in |
| `POST /lab/api/automation/run` | Run pytest + requests code against a fresh ShopLite in the sandbox (signed in; not scored) |
| `GET /lab/web/missions`, `GET /lab/web/missions/{slug}` | Web lab missions (requirements and pages, never the bug list) |
| `POST /lab/web/session` | Token for this learner's sample apps (signed in, or `X-Lab-Workspace`) |
| `GET/POST /lab/web/apps/{token}/{app}/…` | The sample apps themselves (HTML, framed by the site) |
| `POST /lab/web/apps/{token}/{app}/reset` | Restore an app's starting data (also forgets reproduced bugs) |
| `POST /lab/web/missions/{slug}/submit`, `GET …/mine` | Score bug reports or test values; XP for improvement |
| `GET /questions/published` | Questions published from reviewed reference items (no source details) |
| `GET /admin/summary`, `GET /admin/documents` | Review counts; imported documents (admins only, for all `/admin`) |
| `POST /admin/documents` | Upload a PDF (50 MB max); extracted in the background |
| `POST /admin/documents/{id}/reprocess` | Extract again, keeping reviewed items |
| `GET /admin/items`, `GET/PATCH /admin/items/{id}` | Review queue with filters; item detail and edits |
| `POST /admin/items/{id}/decision`, `POST /admin/items/bulk` | Approve, reject or reset (bulk: reject or reset only) |
| `POST /admin/items/{id}/publish` / `unpublish` | Turn an approved item into an original MCQ / withdraw it |
| `GET /leaderboard?period=week\|month\|all&category=` | Ranked XP from the ledger (private profiles listed without a name); your own rank when signed in |
| `GET /daily` | Today's challenge (same for everyone, by UTC date), solver count, and whether you solved it |
| `GET /me/stats`, `GET /me/achievements` | XP, rank, streaks, skill areas, weekly XP, activity, recent XP; every badge with progress |
| `GET /profiles/{username}/progress` | The scored side of a public profile: XP, rank, streaks, skill areas, activity, earned badges, solved challenges |
| `GET /admin/labs` | Every lab mission (live or not, submissions, learners, average, 100% count) and guided task completions |
| `GET/PATCH /admin/labs/missions/{slug}` | Mission detail: per-bug find rates, locator targets, last 40 submissions with reports; switch live on/off |
| `GET /admin/challenges`, `GET /admin/challenges/{slug}` | All challenges with real stats; custom ones include cases, expected values and reference solutions |
| `POST /admin/challenges/preview` | Check a draft and run its reference solution(s) in the sandbox; returns expected outputs or problems |
| `POST /admin/challenges`, `PUT/PATCH/DELETE /admin/challenges/{slug}` | Create (starts hidden), edit, switch on/off, delete a custom challenge (delete refused once learners submit) |

## Reference ingestion

`app/ingest/` turns PDFs into `extracted_items`:

1. **Text** (`text.py`): the PDF text layer via pypdf; if most pages have none, macOS Vision OCR (`ocr.swift`),
   cached in `storage/ocr/`.
2. **Parse** (`parse.py`): picks the numbering style that best matches questions (`Q1.`, `1.`, `1)`, or lines
   ending in `?`), keeps nested lists inside answers, and records the page of each question.
3. **Classify** (`classify.py`): category by keywords (the file name only counts when it names one or two
   topics), content type, and flags: short/missing answer, possibly cut off, very long, garbled, category
   uncertain, exact or near duplicate (normalised fingerprint, token overlap), similar to a bank question.
4. **Store** (`pipeline.py`): one `source_documents` row per unique file (SHA-256), items as `pending`.

Run `python -m app.ingest <files or folders> [--reprocess] [--no-ocr]`, or upload in `/admin`.
Grant review access with `python -m app.admin_cli grant <username> [--role reviewer]`.

## Coding challenges

Definitions live in `app/challenges/` (server-side, so hidden cases never reach the browser) and are upserted by
`python -m app.seed`.

* **Function challenges** (`coding.py`): Python and Java. Expected outputs are computed from our reference
  solution at seed time, never typed by hand. A harness calls the learner's function once per case and prints
  a report after a random marker; the backend compares results. Hidden cases return only pass/fail and their
  category. Java compile errors that point at the generated harness are replaced with the expected signature,
  because the harness source contains the inputs.
* **Pytest challenges** (`pytest_challenges.py`): the learner writes tests. They must pass against the
  correct module, then each hidden mutant (a planted bug) is run; score = bugs caught. Test files are checked
  first: no file access, introspection, dynamic code or imports beyond pytest and standard maths/text modules.
* **Model-answer challenges** (`reference.py`): Selenium, Playwright and Appium need a browser or device in the
  sandbox, so `executable = false`; the page says so and offers a model answer.

`tests/test_challenges.py` starts a real execution service and checks:
- every reference solution passes in both languages;
- every model test suite catches all of its planted bugs;
- hidden inputs never appear in a response.

## API Testing Lab

* `app/lab/practice_api.py`: ShopLite, using only the standard library. Endpoints: products CRUD with validation
  and conflicts, orders with stock and coupons, Bearer, Basic and API-key auth, echo, and a slow endpoint.
  The same source runs in the sandbox for automation.
* `app/lab/workspaces.py`: one in-memory copy per user or browser (at most 2000, idle ones dropped after 6 h).
  The request log keeps the last 200 entries, which task checks read.
* `app/lab/tasks.py`: 12 tasks. Each check looks at what was really sent (for example, a DELETE refused with 403
  while sending a customer's token).
* `app/lab/automation.py`: the sandbox `conftest.py`. It mounts a requests adapter for ShopLite and makes every
  other URL fail with a clear message. The sandbox itself has no network either.
* `app/challenges/api_challenges.py`: 3 scored challenges (products, auth, orders). Planted bugs are edits to
  ShopLite's source, and learners' tests may import requests but not the API module.
* Lab task XP is stored in `completions` with `kind = 'lab_task'`.

## Web Testing Lab

* `app/lab/web/{signup,shop,bank}.py`: server-rendered apps. Each planted bug is a deliberate
  `# BUG:` line that calls `ws.trip(app, key)` when the bug actually shows itself to the learner.
* `app/lab/web/missions.py`: 3 bug hunts (6, 7 and 7 bugs) and 2 test-design missions, plus their scoring.
  * **Matching:** a report matches a bug only if the bug was reproduced in the learner's workspace and the
    report names one of its pages and one of its categories. Each bug counts once.
  * **Score:** 70 × found ÷ total, plus 30 × average report quality, minus 5 for each non-matching report
    after the first two.
  * **Report quality rubric:** title (20), at least 2 steps (30), separate expected and actual results (30),
    severity within one level (20).
  * **Test design:** each value is checked against the requirement (not against the buggy app). Points come
    from covering the boundaries and classes, plus 20 × the share of correct expectations.
* Submissions use `manual_test_submissions` and `bug_reports` (with page, category, matched bug and quality),
  and best scores and XP go to `completions` with `kind = 'mission'`.
* `tests/test_weblab.py` reproduces every planted bug through real HTTP requests and checks that perfect
  reports score 100.

## Mobile Testing Lab

* `app/lab/mobile/ui.py`: screens are element trees (`N`). One tree renders to the phone's HTML **and** to
  Appium page source (UiAutomator2 XML on Android, XCUITest XML on iOS), so the inspector shows what's on screen.
* `quickbite.py`: the app, its device state (platform, orientation, network, background, permissions) and
  8 planted bugs. Each bug calls `ws.trip` when it really happens.
* `device.py`: `Device`, the one class that both the HTML phone and Appium scripts drive.
* `locators.py`: the supported strategies, evaluated on the page source:
  - id and accessibility id;
  - XPath (lxml) and class name;
  - `-android uiautomator` (UiSelector subset);
  - `-ios predicate string` (AND, ==, CONTAINS, BEGINSWITH, ENDSWITH, LIKE, [c]).
* `missions.py`: the QuickBite hunt (reuses web hunt scoring), the Android and iOS locator missions, and
  5 Appium tasks.
  - **Locator scoring:** a locator must match exactly the target element. Brittle locators (positions,
    class name) score less.
  - **Appium tasks:** checked from a journal of driver commands and the final device state.
* `appium_run.py`: ships the app files plus a `conftest.py` into the sandbox. The conftest registers
  `appium.*` and `selenium.*` modules (Remote, AppiumBy, options, waits, expected conditions, exceptions,
  stale-element detection) over an in-process `Device`. The journal line carries a per-run nonce.
* `providers.py`: where tests can run. Only the simulated phone is available; emulator, iOS simulator and
  device-cloud providers are described for later.

| Endpoint | What it does |
|---|---|
| `GET /lab/mobile/info`, `GET /lab/mobile/missions`, `GET /lab/mobile/missions/{slug}` | Providers, strategies and missions (no answers) |
| `POST /lab/mobile/session` | This learner's phone token |
| `GET/POST /lab/mobile/device/{token}/…` | The phone's screen (HTML), links and form actions |
| `POST /lab/mobile/device/{token}/control/{action}` | back, rotate, network, background, resume, permissions, android, ios |
| `POST /lab/mobile/device/{token}/reset` | Reinstall: starting data, forgets reproduced bugs |
| `GET …/source`, `POST …/locate` | Page source and locator matches, for the device or a fixed scene (`/lab/mobile/scenes/{platform}/{scene}`) |
| `POST /lab/mobile/missions/{slug}/submit`, `GET …/mine` | Score a hunt or locator mission |
| `POST /lab/mobile/appium/run` | Run Appium tests in the sandbox; with `task`, check it and award XP once |
