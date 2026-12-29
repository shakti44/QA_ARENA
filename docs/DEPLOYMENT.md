# Deploying QA Arena

Four parts: the **website** (Next.js), the **API** (FastAPI), **PostgreSQL** and the **execution service** that
runs learner code in throwaway Docker containers. Sign-in is Supabase Auth (hosted).

## Before you start

- A Linux server with Docker and Docker Compose (4 GB RAM is a comfortable minimum).
- Two DNS names pointing at it, for example `qa-arena.example.com` (site) and `api.qa-arena.example.com` (API).
- A Supabase project. Under **Authentication → URL configuration** set the site URL to `https://<site domain>`
  and add `https://<site domain>/**` to the redirect URLs.
  That pattern also covers `/reset-password`, where the "Forgot password?" email lands.
- **Email:** Supabase's built-in email is for testing only (a few emails an hour, team addresses only).
  Before real sign-ups, set custom SMTP under Authentication → Emails → SMTP Settings (for example Resend,
  with `qaarena.com` verified in DNS) and raise the email rate limit under Authentication → Rate Limits.

## Steps

```bash
cd deploy
cp .env.production.example .env.production   # fill in every value, then:
cp .env.production .env                       # compose reads the domains and passwords from here too
sudo mkdir -p /srv/qa-arena-exec

# The sandbox images learner code runs in
docker build -t qa-arena-exec-python:1 -f ../execution-service/docker/python.Dockerfile ../execution-service/docker
docker build -t qa-arena-exec-java:1   -f ../execution-service/docker/java.Dockerfile   ../execution-service/docker
docker build -t qa-arena-exec-browser:1 -f ../execution-service/docker/browser.Dockerfile ../execution-service/docker

docker compose build
docker compose up -d db
docker compose run --rm migrate               # creates tables and loads lessons, questions, challenges, labs
docker compose up -d
```

Make yourself an admin after signing in once: `docker compose exec api python -m app.admin_cli grant <your username>`.

Run `docker compose run --rm migrate` again after every update: migrations and the content seed are both safe to repeat
(seeding never switches back on a mission or challenge an admin turned off).

## What production mode checks

With `ENVIRONMENT=production` the API refuses to start unless sign-in can be verified, `EXEC_TOKEN` is at least 32
characters, `CORS_ORIGINS` lists https origins, and `DATABASE_URL` isn't localhost. It also hides `/docs`
and the OpenAPI schema, and sends HSTS.

## Security notes

- **The execution service controls the host's Docker.** Mounting `/var/run/docker.sock` is equivalent to root on that
  machine. Learner code itself never gets the socket (it runs in a separate container with no network, a read-only
  file system, no capabilities and CPU, memory, process and time limits), but anyone who could break into the
  execution service could. For real traffic, run the execution service on its **own machine** that holds no secrets
  other than `EXEC_TOKEN`, reachable only from the API (firewall port 8100 to the API's address), and set
  `EXEC_URL` accordingly. Consider gVisor (`--runtime=runsc`) on that machine for a stronger sandbox.
- **Run one API process** for now: per-user rate limits and lab workspaces live in memory. Scaling out needs
  sticky sessions or moving them to Redis.
- **Backups:** back up the `pg-data` volume (or use `pg_dump`) daily. Uploaded reference PDFs are in `api-storage`.
- **Secrets** live only in `deploy/.env.production` and `deploy/.env` on the server. Both are ignored by git.

## Automatic deploys and rollback (qaarena.com)

The server checks GitHub every 5 minutes (`deploy/systemd/qa-arena-deploy.timer` → `deploy/update.sh`). When a newer
commit on `main` has a **green CI run**, it checks out that commit, rebuilds the images, runs `migrate` (migrations +
content seed) and restarts the services. If the API or site doesn't answer within about 2.5 minutes it goes straight back
to the previous commit. Nothing that failed CI is ever deployed. Log: `/var/log/qa-arena-deploy.log`.

```bash
# one-time install on the server
cp /opt/qa-arena/deploy/systemd/qa-arena-*.{service,timer} /etc/systemd/system/
systemctl daemon-reload && systemctl enable --now qa-arena-deploy.timer qa-arena-backup.timer

/opt/qa-arena/deploy/update.sh        # deploy now instead of waiting for the timer
/opt/qa-arena/deploy/rollback.sh      # back to the previous commit; pauses auto-deploy (deploy/.paused)
rm /opt/qa-arena/deploy/.paused       # resume once the fix is on main
/opt/qa-arena/deploy/backup.sh        # database backup now (daily at 02:30 UTC; last 14 days in /var/backups/qa-arena)
```

## Checks

CI (`.github/workflows/ci.yml`) runs on every push: frontend lint, typecheck, audit and build; the sandbox tests on
the real Docker runner; the backend tests (security suite included) against PostgreSQL with code really running in
Docker; and builds all three images. End-to-end browser tests run against any deployment:

```bash
cd e2e && BASE_URL=https://qa-arena.example.com .venv/bin/pytest
```
