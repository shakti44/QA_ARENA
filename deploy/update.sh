#!/usr/bin/env bash
# Deploys the newest commit on main whose CI run passed. Safe to run any time; does nothing if already current.
#   deploy/update.sh            check GitHub and deploy if there's a newer green commit (run by the systemd timer)
#   deploy/update.sh <sha>      deploy that exact commit (used by rollback.sh)
# Every deploy is logged to /var/log/qa-arena-deploy.log and the previous commit is kept in .deploy-history.
set -euo pipefail

REPO_DIR="${QA_ARENA_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
# git checkout replaces this file while it runs, so run from a copy.
if [ -z "${QA_DEPLOY_COPY:-}" ]; then
  cp "$0" /tmp/qa-arena-update.sh
  QA_ARENA_DIR="$REPO_DIR" QA_DEPLOY_COPY=1 exec bash /tmp/qa-arena-update.sh "$@"
fi
REPO="shakti44/QA_ARENA"
HISTORY="$REPO_DIR/deploy/.deploy-history"
LOCK=/run/qa-arena-deploy.lock
log() { echo "$(date -u '+%F %T') $*"; }

exec 9>"$LOCK"
flock -n 9 || { log "another deploy is running"; exit 0; }

cd "$REPO_DIR"
current="$(git rev-parse HEAD)"

if [ $# -ge 1 ]; then
  target="$1"
else
  # Newest completed CI run for main that succeeded.
  target="$(curl -fsS "https://api.github.com/repos/$REPO/actions/runs?branch=main&event=push&status=success&per_page=1" \
    | python3 -c 'import json,sys; r=json.load(sys.stdin)["workflow_runs"]; print(r[0]["head_sha"] if r else "")')"
  [ -n "$target" ] || { log "no green CI run found"; exit 0; }
fi

git fetch -q origin main
target="$(git rev-parse "$target^{commit}")"
[ "$target" = "$current" ] && exit 0

# Only move forward on the timer; going back is rollback.sh's job.
if [ $# -eq 0 ] && ! git merge-base --is-ancestor "$current" "$target"; then
  log "green commit ${target:0:7} is not ahead of ${current:0:7}; skipping"
  exit 0
fi

log "deploying ${current:0:7} -> ${target:0:7}"
git -c advice.detachedHead=false checkout -q -f "$target"   # -f: the server holds no hand edits; secrets are git-ignored
echo "$current" >> "$HISTORY"

cd deploy
# Rebuild the sandbox images only when their files changed.
if ! git diff --quiet "$current" "$target" -- ../execution-service/docker; then
  for lang in python java browser; do
    docker build -q -t "qa-arena-exec-$lang:1" -f "../execution-service/docker/$lang.Dockerfile" ../execution-service/docker
  done
fi
docker compose build -q
docker compose run --rm migrate
docker compose up -d --remove-orphans
docker image prune -f >/dev/null

# Health check: the API and the site must answer, or go back to the previous commit.
ok=0
for _ in $(seq 1 30); do
  if docker compose exec -T api python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health', timeout=5)" >/dev/null 2>&1 \
     && docker compose exec -T web node -e "fetch('http://localhost:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" >/dev/null 2>&1; then
    ok=1; break
  fi
  sleep 5
done
if [ "$ok" = 1 ]; then
  log "deployed ${target:0:7}"
else
  log "health check failed for ${target:0:7}; rolling back to ${current:0:7}"
  sed -i '$ d' "$HISTORY"
  cd "$REPO_DIR" && git -c advice.detachedHead=false checkout -q -f "$current" && cd deploy
  docker compose build -q && docker compose up -d --remove-orphans
  exit 1
fi
