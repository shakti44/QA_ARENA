# CLAUDE.md: working rules for QA Arena

- The reference PDFs sit in the parent folder (`../*.pdf`). They are **read-only**: never modify, move or delete them.
- All application code lives inside `qa-arena/`.
- The reference files are a **background knowledge base**. Never show filenames, page numbers, "from the PDF" wording or review flags on learner-facing pages. Source/page data is stored on each record and shown **only in the admin review area**.
- Still track provenance internally (`source_type` = `pdf` | `original`) and never invent answers.
- Never fake execution results, leaderboard rows, user counts or stats. Use real data or a designed empty state.
- Challenges that cannot execute (e.g. Appium in milestone 1) must be marked `executable=false` and say so in the UI.
- User code never runs in the backend process. It runs only in the execution-service sandbox (no network, CPU/mem/time caps).
- Hidden test cases never leave the server.
- Keep `docs/ARCHITECTURE.md`, `docs/CONTENT_INVENTORY.md` and `README.md` current when behaviour changes.
- Don't claim a feature works without running it. Keep the app runnable at the end of every phase.
- Design tokens: see `docs/UI_DESIGN_PLAN.md` (near-black canvas, emerald #10B981 accent, Geist Sans/Mono).
- Lessons (`frontend/src/content/lessons/`) and interview questions (`frontend/src/content/mcq/`) are written in our own words, never copied from the reference files. Interview practice is multiple choice; each question should link to the lesson that teaches it (`learn`).
- Run `cd frontend && npm run check-lessons` after any content change: it runs every Python/Java/SQL sample and every "What does this print?" question. Code that needs tools we can't run (Selenium, Playwright, Appium, JMeter…) must be marked `needs`.
- Lab apps, planted bugs and mission answers live in `backend/app/lab/` (web and mobile) and are never returned by public endpoints. Each planted bug must call `ws.trip` only when it really shows itself; `tests/test_weblab.py` and `tests/test_mobilelab.py` reproduce every one.
- Challenge definitions (and their hidden cases) live in `backend/app/challenges/`, never in the frontend. Expected outputs come from reference solutions; `backend/tests/test_challenges.py` must pass (it runs every reference solution and model test suite through the real sandbox).
- Element playground snippets (`frontend/src/content/playground/`) must pass `e2e/check_playground.sh` in all four flavours. Keep widget ids and texts stable; change a snippet and its widget together.
- Mobile element playground tests (`backend/app/lab/mobile/playground.py`) must pass `tests/test_mobile_playground.py` on Android and iOS. TouchKit screens and their tests change together.
- XP is granted only through `_record_best` / `scoring.grant` (which write the `xp_events` ledger). Leaderboards, streaks and badges read stored records; never add XP or badges from the browser.
