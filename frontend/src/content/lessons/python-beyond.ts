import type { Lesson } from "../types";

const py = String.raw;

export const pythonBeyond: Lesson[] = [
  /* ───────────── Decorators ───────────── */
  {
    slug: "decorators",
    title: "Decorators",
    minutes: 15,
    objectives: [
      "Treat functions as values: pass them around and return them",
      "Write decorators that add behaviour (timing, logging, retries) without editing the function",
      "Write a decorator that takes arguments, and keep metadata with functools.wraps",
    ],
    blocks: [
      { type: "p", text: "You've already used decorators: `@classmethod`, `@property`, `@abstractmethod`. In pytest you'll write `@pytest.fixture` and `@pytest.mark.parametrize` constantly. A **decorator** wraps a function to add behaviour before or after it runs, without changing the function's own code." },
      { type: "h", text: "Step 1: functions are values" },
      { type: "code", lang: "python", code: py`def shout(text):
    return text.upper()

speak = shout                      # no brackets: the function itself, not a call
print(speak("test passed"))

def apply_twice(func, value):      # a function that takes a function
    return func(func(value))

print(apply_twice(lambda n: n * 3, 2))` },
      { type: "h", text: "Step 2: a function that returns a wrapper" },
      { type: "code", lang: "python", code: py`def log_calls(func):
    def wrapper(*args, **kwargs):
        print(f"→ calling {func.__name__}{args}")
        result = func(*args, **kwargs)
        print(f"← {func.__name__} returned {result!r}")
        return result
    return wrapper

def add(a, b):
    return a + b

add = log_calls(add)               # replace add with the wrapped version
add(2, 3)` },
      { type: "code", lang: "text", caption: "Output", code: py`→ calling add(2, 3)
← add returned 5` },
      { type: "h", text: "Step 3: the @ shortcut" },
      { type: "p", text: "`@log_calls` above a definition means exactly `add = log_calls(add)`. It's just neater syntax." },
      { type: "code", lang: "python", code: py`import functools

def log_calls(func):
    @functools.wraps(func)                 # keep the original name and docstring
    def wrapper(*args, **kwargs):
        print(f"→ {func.__name__}")
        return func(*args, **kwargs)
    return wrapper

@log_calls
def open_login_page():
    """Navigate to the login page."""
    return "Login page"

print(open_login_page())
print(open_login_page.__name__, "-", open_login_page.__doc__)` },
      { type: "code", lang: "text", caption: "Output", code: py`→ open_login_page
Login page
open_login_page - Navigate to the login page.` },
      { type: "callout", tone: "tip", title: "Why functools.wraps?", text: "Without it, the decorated function reports its name as `wrapper`, which confuses test reports, tracebacks and pytest's own output. Always add it." },
      { type: "h", text: "A retry decorator with arguments" },
      { type: "p", text: "Flaky steps (a slow API, an animation that hasn't finished) are often retried. To pass settings to a decorator, add one more outer function: `retry(times=3)` **returns** the actual decorator." },
      { type: "code", lang: "python", code: py`import functools

def retry(times=3, exceptions=(AssertionError,)):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except exceptions as e:
                    print(f"  attempt {attempt} failed: {e}")
            raise AssertionError(f"{func.__name__} failed after {times} attempts")
        return wrapper
    return decorator

responses = iter([503, 503, 200])         # simulated: fails twice, then works

@retry(times=3)
def check_health():
    status = next(responses)
    assert status == 200, f"status {status}"
    return "healthy"

print(check_health())` },
      { type: "code", lang: "text", caption: "Output", code: py`  attempt 1 failed: status 503
  attempt 2 failed: status 503
healthy` },
      { type: "h", text: "A timing decorator" },
      { type: "code", lang: "python", code: py`import functools
import time

def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            elapsed = time.perf_counter() - start
            print(f"{func.__name__} took {'under' if elapsed < 0.5 else 'over'} 0.5s")
    return wrapper

@timed
def build_report(rows):
    return sum(range(rows))

print(build_report(10_000))` },
      { type: "callout", tone: "interview", title: "Explain it in one sentence", text: "“A decorator is a function that takes a function and returns a new function that adds behaviour around it, such as logging, timing, retries or authentication, without touching the original code.” Then mention `functools.wraps`." },
    ],
    keyPoints: [
      "Functions are values: they can be passed in and returned.",
      "@decorator above def f is shorthand for f = decorator(f).",
      "Wrappers take *args, **kwargs so they work with any signature.",
      "Use functools.wraps to keep the original name and docstring.",
      "Decorators with arguments need one extra layer: retry(times=3) returns the decorator.",
    ],
    practice: [
      { task: "Write a decorator `uppercase` that upper-cases whatever string the wrapped function returns. Decorate `def status(): return \"passed\"` and print `status()`.", lang: "python",
        solution: py`import functools

def uppercase(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs).upper()
    return wrapper

@uppercase
def status():
    return "passed"

print(status())`,
        output: "PASSED" },
      { task: "Write a decorator `count_calls` that stores how many times a function was called on an attribute `wrapper.calls`. Decorate a function `click()`, call it three times and print `click.calls`.", lang: "python",
        hint: "Set wrapper.calls = 0 before returning wrapper, and add 1 inside it.",
        solution: py`import functools

def count_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper

@count_calls
def click():
    pass

for _ in range(3):
    click()
print(click.calls)`,
        output: "3" },
    ],
    quiz: [
      { q: "`@timed` above `def run():` is the same as…", options: ["run = timed", "run = timed(run)", "timed = run(timed)", "run(timed)"], answer: 1, why: "The decorator receives the function and its result replaces the name." },
      { q: "Why do wrappers usually accept `*args, **kwargs`?", options: ["It's faster", "So they work with any function signature", "Python requires it", "To hide arguments"], answer: 1, why: "The wrapper passes whatever it receives straight through." },
      { q: "What does `functools.wraps` preserve?", options: ["The return value", "The function's name and docstring", "Global variables", "The arguments"], answer: 1, why: "It copies metadata from the original function onto the wrapper." },
    ],
  },

  /* ───────────── Modules and packages ───────────── */
  {
    slug: "modules-and-packages",
    title: "Modules and packages",
    minutes: 14,
    objectives: [
      "Import from the standard library in the three common styles",
      "Split your own code into modules and packages",
      "Use if __name__ == \"__main__\" correctly",
    ],
    blocks: [
      { type: "p", text: "A **module** is simply a `.py` file. A **package** is a folder of modules. Splitting code this way is how a framework stays organised: `pages/`, `utils/`, `tests/`, `config/`." },
      { type: "h", text: "Importing" },
      { type: "code", lang: "python", code: py`import math                          # whole module: use math.sqrt
from datetime import date, timedelta # specific names
import random as rnd                 # alias

print(math.sqrt(144))
release = date(2026, 12, 22)
print(release + timedelta(days=14))
rnd.seed(7)                          # same seed → same "random" numbers
print(rnd.randint(1, 100), rnd.randint(1, 100))` },
      { type: "code", lang: "text", caption: "Output", code: py`12.0
2027-01-05
42 20` },
      { type: "callout", tone: "warn", title: "Avoid import *", text: "`from module import *` dumps every name into your file, hides where things came from and can silently overwrite your own names. Import what you use." },
      { type: "h", text: "Standard-library modules testers use most" },
      { type: "table", head: ["Module", "Use it for"], rows: [
        ["`os` / `pathlib`", "Environment variables, file paths"],
        ["`json` / `csv`", "Test data and API payloads"],
        ["`datetime` / `time`", "Timestamps, waits, date-based test data"],
        ["`random` / `uuid`", "Unique test data: emails, IDs"],
        ["`re`", "Matching text patterns: order numbers, emails"],
        ["`logging`", "Structured logs instead of print"],
        ["`subprocess`", "Running command-line tools from tests"],
      ] },
      { type: "h", text: "Your own module" },
      { type: "p", text: "Create two files in the same folder. `main.py` imports from `helpers.py` by its file name, without the `.py`." },
      { type: "code", lang: "python", file: "helpers.py", code: py`"""Small helpers shared by many tests."""

BASE_URL = "https://qa.example.com"

def endpoint(path):
    return BASE_URL + path

def unique_email(n):
    return f"qa+{n}@example.com"

if __name__ == "__main__":
    print("helpers.py was run directly")` },
      { type: "code", lang: "python", file: "main.py", command: "python main.py", code: py`import helpers
from helpers import unique_email

print(helpers.endpoint("/login"))
print(unique_email(42))
print("main.py __name__ is", __name__)
print("helpers __name__ is", helpers.__name__)` },
      { type: "code", lang: "text", caption: "Output", code: py`https://qa.example.com/login
qa+42@example.com
main.py __name__ is __main__
helpers __name__ is helpers` },
      { type: "h", text: "What is if __name__ == \"__main__\"?" },
      { type: "p", text: "Every module has a `__name__`. When you **run** a file directly it's `\"__main__\"`; when it's **imported**, it's the module's name. Code under that `if` runs only when the file is run directly, which is why `helpers.py was run directly` didn't print above. Use it for quick demos or a command-line entry point that shouldn't run on import." },
      { type: "h", text: "Packages" },
      { type: "p", text: "A folder becomes an importable package when Python can find it on its path; an `__init__.py` file (even empty) makes it explicit and can expose a neat public API." },
      { type: "code", lang: "python", file: "pages/__init__.py", code: py`from .login_page import LoginPage      # re-export for a shorter import` },
      { type: "code", lang: "python", file: "pages/login_page.py", code: py`class LoginPage:
    path = "/login"

    def title(self):
        return "Sign in"` },
      { type: "code", lang: "python", file: "run_demo.py", command: "python run_demo.py", code: py`from pages import LoginPage                 # thanks to pages/__init__.py
from pages.login_page import LoginPage as LP

print(LoginPage().title(), LoginPage.path)
print(LoginPage is LP)` },
      { type: "code", lang: "text", caption: "Output", code: py`Sign in /login
True` },
      { type: "code", lang: "text", caption: "A typical automation project", code: py`qa-framework/
├── pages/            # page objects
│   ├── __init__.py
│   ├── base_page.py
│   └── login_page.py
├── utils/            # helpers: config, data builders, API client
│   └── __init__.py
├── tests/
│   ├── conftest.py   # shared pytest fixtures
│   └── test_login.py
├── data/users.csv
├── requirements.txt
└── pytest.ini` },
      { type: "callout", tone: "interview", title: "Circular imports", text: "If `a.py` imports `b.py` and `b.py` imports `a.py`, you get `ImportError` or half-initialised modules. Fix it by moving the shared code into a third module, or importing inside the function that needs it." },
    ],
    keyPoints: [
      "A module is a .py file; a package is a folder of modules (with __init__.py).",
      "import x, from x import y, import x as z; avoid import *.",
      "__name__ is \"__main__\" only for the file being run.",
      "Organise frameworks into pages/, utils/, tests/ and data/.",
    ],
    practice: [
      { task: "Use the `re` module to pull every order number like `ORD-1234` out of `\"Shipped ORD-1001 and ORD-1042, pending ORD-77\"` (exactly four digits). Print `['ORD-1001', 'ORD-1042']`.", lang: "python",
        hint: "re.findall(r\"ORD-\\d{4}\\b\", text)",
        solution: py`import re

text = "Shipped ORD-1001 and ORD-1042, pending ORD-77"
print(re.findall(r"ORD-\d{4}\b", text))`,
        output: "['ORD-1001', 'ORD-1042']" },
      { task: "Generate three unique, reproducible test emails with `random.seed(1)` and `random.randint(1000, 9999)`, in the form `qa+<n>@example.com`. Print them one per line.", lang: "python",
        solution: py`import random

random.seed(1)
for _ in range(3):
    print(f"qa+{random.randint(1000, 9999)}@example.com")`,
        output: py`qa+3201@example.com
qa+2033@example.com
qa+5179@example.com` },
    ],
    quiz: [
      { q: "When is `__name__ == \"__main__\"` true?", options: ["Always", "When the file is imported", "When the file is run directly", "Only inside packages"], answer: 2, why: "Imported modules get their own name; the file you run gets \"__main__\"." },
      { q: "What does `__init__.py` do in a folder?", options: ["Runs tests", "Marks it as a package and runs on import", "Installs packages", "Nothing"], answer: 1, why: "It makes the folder a regular package and can expose names." },
    ],
  },

  /* ───────────── venv and pip ───────────── */
  {
    slug: "virtual-environments-and-pip",
    title: "Virtual environments and pip",
    minutes: 11,
    objectives: [
      "Explain why every project needs its own virtual environment",
      "Create, activate and use a venv on Windows, macOS and Linux",
      "Install, freeze and reinstall dependencies with pip and requirements.txt",
    ],
    blocks: [
      { type: "p", text: "Your automation project needs pytest 9 and Selenium 4; another project on the same laptop needs older versions. Installed globally, they'd fight. A **virtual environment** (venv) is a private folder with its own Python and its own packages, one per project." },
      { type: "h", text: "Create and activate" },
      { type: "code", lang: "bash", caption: "macOS / Linux", code: py`cd qa-framework
python3 -m venv .venv            # create it (once)
source .venv/bin/activate        # activate it (every new terminal)
python --version                 # now uses .venv's Python
deactivate                       # leave it` },
      { type: "code", lang: "bash", caption: "Windows (PowerShell)", code: py`cd qa-framework
py -m venv .venv
.venv\Scripts\Activate.ps1
python --version
deactivate` },
      { type: "p", text: "Once activated, your prompt shows `(.venv)`, and `python` and `pip` refer to the environment's copies. VS Code detects `.venv` automatically. Choose it with **Python: Select Interpreter**." },
      { type: "callout", tone: "warn", title: "Never commit .venv", text: "Add `.venv/` to `.gitignore`. It's large and machine-specific. Teammates recreate it from `requirements.txt`." },
      { type: "h", text: "pip: installing packages" },
      { type: "code", lang: "bash", code: py`pip install pytest                    # latest version
pip install "selenium==4.27.1"        # exact version
pip install -U requests               # upgrade
pip list                              # what's installed
pip show pytest                       # details of one package
pip uninstall requests` },
      { type: "h", text: "requirements.txt: reproducible setups" },
      { type: "code", lang: "bash", code: py`pip freeze > requirements.txt         # record exact versions
pip install -r requirements.txt       # recreate on another machine or in CI` },
      { type: "code", lang: "text", caption: "requirements.txt", code: py`pytest==9.2.0
pytest-xdist==3.9.0
pytest-html==4.2.0
requests==2.32.5
selenium==4.27.1` },
      { type: "callout", tone: "tip", title: "Pin versions for tests", text: "Pinned versions mean the suite behaves the same on every laptop and in CI. Upgrade deliberately, in a separate commit, and run the full suite." },
      { type: "h", text: "Which Python am I using?" },
      { type: "p", text: "When “it works on my machine” but not in CI, the first check is which interpreter and packages are actually in use:" },
      { type: "code", lang: "python", code: py`import sys
print(sys.version_info[:2] >= (3, 10))   # running a modern Python?
print(sys.prefix != sys.base_prefix or "not in a venv")` },
      { type: "code", lang: "bash", code: py`which python          # macOS/Linux  (where python on Windows)
python -m pip --version` },
      { type: "callout", tone: "interview", title: "python -m pip", text: "`python -m pip install …` guarantees pip installs into the same Python you'll run tests with. It avoids the classic “I installed it but Python can't find it” problem." },
    ],
    keyPoints: [
      "One venv per project keeps dependencies isolated.",
      "Create with python -m venv .venv; activate before working.",
      "pip install / list / show / uninstall manage packages.",
      "pip freeze > requirements.txt and pip install -r recreate the setup.",
      "Keep .venv out of git; pin versions for reproducible test runs.",
    ],
    practice: [
      { task: "Order these steps to set up a teammate's cloned project: (a) `pip install -r requirements.txt`, (b) `python3 -m venv .venv`, (c) `pytest`, (d) `source .venv/bin/activate`.", lang: "text",
        solution: "b → d → a → c\n\nCreate the venv, activate it, install the pinned dependencies into it, then run the tests." },
    ],
    quiz: [
      { q: "What does `pip freeze > requirements.txt` do?", options: ["Installs packages", "Writes installed packages and exact versions to a file", "Locks the venv", "Upgrades pip"], answer: 1, why: "freeze lists installed packages as name==version." },
      { q: "Why use `python -m pip` instead of `pip`?", options: ["It's faster", "It installs into the exact Python you're running", "It's required on macOS", "It skips dependencies"], answer: 1, why: "It ties pip to that interpreter, avoiding mismatched environments." },
    ],
  },
];
