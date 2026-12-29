#!/usr/bin/env bash
# Goes back to the commit that was live before the last deploy. Run it again to go back one more.
# Afterwards the timer won't move forward again until a newer commit passes CI (push a fix, or revert on GitHub).
set -euo pipefail
cd "$(dirname "$0")"
HISTORY=.deploy-history
[ -s "$HISTORY" ] || { echo "Nothing to roll back to."; exit 1; }
prev="$(tail -n 1 "$HISTORY")"
sed -i '$ d' "$HISTORY"
echo "Rolling back to ${prev:0:7}"
./update.sh "$prev"
sed -i '$ d' "$HISTORY"   # update.sh recorded the bad commit; don't offer it as a rollback target
touch .paused
echo "Auto-deploy paused (deploy/.paused). Remove that file once a fix is on main: rm $(pwd)/.paused"
