# e2e: element playground checker

The Web Testing Lab's **element playground** (`/lab/web/playground`) shows a working test for every
practice page in four flavours: Playwright (Python and TypeScript) and Selenium (Python and Java).
This folder runs every one of them against the real pages, so no snippet goes out untested.

```bash
./check_playground.sh                  # all four flavours
./check_playground.sh pw_py sel_java   # just some
BASE_URL=http://localhost:3001 ./check_playground.sh
```

The frontend must be running. `frontend/scripts/export-playground.mjs` writes the snippets and the
setup files shown on the playground page (`pytest.ini`, `conftest.py`, `playwright.config.ts`,
`PlaygroundTest.java`) to `.generated/`, then each flavour runs there.

## One-time setup

```bash
python3 -m venv .venv
.venv/bin/pip install "playwright>=1.50" pytest-playwright selenium pytest
.venv/bin/python -m playwright install chromium
npm install                            # @playwright/test, same version as the Python package
```

Java needs a JDK and two jars in `.java-libs/` (no Maven needed):

```bash
mkdir -p .java-libs
curl -L -o .java-libs/selenium-server.jar https://github.com/SeleniumHQ/selenium/releases/download/selenium-4.55.0/selenium-server-4.55.0.jar
curl -L -o .java-libs/junit-console.jar https://repo1.maven.org/maven2/org/junit/platform/junit-platform-console-standalone/1.13.4/junit-platform-console-standalone-1.13.4.jar
```

Selenium uses the installed Google Chrome; Selenium Manager fetches the matching driver.

## Adding an element

1. Write the widget in `frontend/src/components/lab/playground/widgets/` and register it in `widget.tsx`.
2. Add its tasks, tips and four snippets in `frontend/src/content/playground/`.
3. Run `./check_playground.sh`. Then break the widget on purpose and check that each flavour fails.

## End-to-end journeys

`tests/` drives the running app in Chromium as a signed-out visitor: every main page loads without errors or
CSP violations, no sideways scrolling on phones, security headers, Python running in the browser, an interview
round, a challenge page, a real API lab request, a web lab app in its frame, and a swipe on the simulated phone.

```bash
.venv/bin/pytest                                   # against http://localhost:3000
BASE_URL=https://qa-arena.example.com .venv/bin/pytest
```
