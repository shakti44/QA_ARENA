#!/usr/bin/env bash
# Runs every element-playground snippet (Playwright Python + TypeScript, Selenium Python + Java)
# against a running QA Arena frontend. Usage: ./check_playground.sh [pw_py|pw_ts|sel_py|sel_java ...]
set -uo pipefail
cd "$(dirname "$0")"
BASE_URL="${BASE_URL:-http://localhost:3000}"
curl -sf -o /dev/null "$BASE_URL/lab/web/playground" || { echo "The app isn't reachable at $BASE_URL. Start the frontend first."; exit 2; }
(cd ../frontend && node scripts/export-playground.mjs) || exit 2
FLAVOURS=("$@"); [ ${#FLAVOURS[@]} -eq 0 ] && FLAVOURS=(pw_py pw_ts sel_py sel_java)
G=.generated; LIBS=.java-libs
run_java() {
  [ -f $LIBS/selenium-server.jar ] && [ -f $LIBS/junit-console.jar ] || { echo "Missing jars in e2e/$LIBS (see README.md)"; return 1; }
  cd $G/sel_java || return 1
  sed -i.bak "s#http://localhost:3000#$BASE_URL#" PlaygroundTest.java && rm -f ./*.bak && mkdir -p classes
  local cp="../../$LIBS/selenium-server.jar"
  javac -d classes -cp "$cp:../../$LIBS/junit-console.jar" ./*.java || { cd - >/dev/null; return 1; }
  java -jar ../../$LIBS/junit-console.jar execute -cp "classes:$cp" --scan-classpath classes \
    --disable-banner --details=tree --fail-if-no-tests > junit.log 2>&1
  local rc=$?
  grep -E "tests (found|successful|failed)|✘" junit.log
  cd - >/dev/null; return $rc
}
status=0; status=0; summary=()
for f in "${FLAVOURS[@]}"; do
  echo "── $f"
  case $f in
    pw_py)  (cd $G/pw_py && ../../.venv/bin/python -m pytest -q -p no:cacheprovider -W ignore::DeprecationWarning --base-url "$BASE_URL") ;;
    sel_py) (cd $G/sel_py && sed -i.bak "s#http://localhost:3000#$BASE_URL#" test_*.py && rm -f *.bak && ../../.venv/bin/python -m pytest -q -p no:cacheprovider) ;;
    pw_ts)  ../frontend/node_modules/.bin/tsc -p tsconfig.json && (cd $G/pw_ts && ln -sfn ../../node_modules node_modules && ../../node_modules/.bin/playwright test --reporter=line) ;;
    sel_java) run_java ;;
    *) echo "Unknown flavour $f"; false ;;
  esac
  rc=$?; [ $rc -ne 0 ] && status=1; summary+=("$f: $([ $rc -eq 0 ] && echo ok || echo FAILED)")
done
echo; printf '%s\n' "${summary[@]}"; exit $status
