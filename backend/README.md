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
