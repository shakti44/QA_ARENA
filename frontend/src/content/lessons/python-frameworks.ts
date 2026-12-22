import type { Lesson } from "../types";

const py = String.raw;

/** "Python for frameworks": the language features senior SDET interviews probe. Written in our own words. */
export const pythonFrameworks: Lesson[] = [
  /* ───────────── Iterators and generators ───────────── */
  {
    slug: "iterators-and-generators",
    title: "Iterators and generators",
    minutes: 15,
    objectives: [
      "Explain what an iterable and an iterator are, and what a for loop really does",
      "Write generator functions with yield, and generator expressions",
      "Use generators to stream large test data without loading it all into memory",
    ],
    blocks: [
      { type: "p", text: "Every `for` loop asks an object for an **iterator** and calls `next()` on it until it raises `StopIteration`. Lists, strings, dicts and files are **iterables**: they can hand out an iterator. A **generator** is the easiest way to write your own iterator." },
      { type: "h", text: "What a for loop does under the hood" },
      { type: "code", lang: "python", code: py`browsers = ["chrome", "firefox"]
it = iter(browsers)        # ask the list for an iterator
print(next(it))
print(next(it))
try:
    next(it)
except StopIteration:
    print("no more items")` },
      { type: "code", lang: "text", caption: "Output", code: py`chrome
firefox
no more items` },
      { type: "h", text: "Generator functions: yield instead of return" },
      { type: "p", text: "A function containing `yield` doesn't run when you call it. It returns a generator. Each `next()` runs the body up to the next `yield`, hands back that value and **pauses**, keeping its local variables. When the function ends, the generator is exhausted." },
      { type: "code", lang: "python", code: py`def user_ids(start, count):
    print("  (generator started)")
    for n in range(start, start + count):
        yield f"user_{n:03d}"
    print("  (generator finished)")

gen = user_ids(1, 3)
print("created, nothing ran yet")
for uid in gen:
    print(uid)` },
      { type: "code", lang: "text", caption: "Output", code: py`created, nothing ran yet
  (generator started)
user_001
user_002
user_003
  (generator finished)` },
      { type: "h", text: "Why testers care: lazy, memory-friendly data" },
      { type: "p", text: "A list of a million test users sits in memory all at once. A generator produces one at a time, so you can stream rows from a big CSV, page through an API, or generate unique data endlessly. Generator **expressions** are the lazy cousin of list comprehensions: round brackets instead of square." },
      { type: "code", lang: "python", code: py`import itertools

def unique_emails():
    for n in itertools.count(1):          # endless: 1, 2, 3, ...
        yield f"qa+{n}@example.com"

emails = unique_emails()
print(next(emails), next(emails))

squares = (n * n for n in range(1_000_000))   # nothing computed yet
print(sum(itertools.islice(squares, 5)))      # only the first 5 are ever made` },
      { type: "code", lang: "text", caption: "Output", code: py`qa+1@example.com qa+2@example.com
30` },
      { type: "callout", tone: "warn", title: "A generator runs once", text: "After it's exhausted, looping again gives nothing. If you need the values twice, call the generator function again or store them in a list." },
      { type: "callout", tone: "tip", title: "You already use one", text: "A pytest fixture that uses `yield` is a generator: code before `yield` is setup, the yielded value goes to the test, and code after `yield` is teardown." },
      { type: "callout", tone: "interview", title: "Generator vs list, in one breath", text: "“A list builds every item up front and can be reused; a generator yields items one at a time on demand, uses almost no memory and can be infinite, but you can only walk it once.”" },
    ],
    keyPoints: [
      "for loops call iter() once, then next() until StopIteration.",
      "A function with yield returns a generator; its body runs lazily, pausing at each yield.",
      "Generator expressions use round brackets and compute nothing until asked.",
      "Generators are ideal for big or endless test data.",
      "A generator can be consumed only once.",
    ],
    practice: [
      { task: "Write a generator `batches(items, size)` that yields lists of at most `size` items. Print each batch of `list(range(7))` with size 3.", lang: "python",
        solution: py`def batches(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch

for b in batches(list(range(7)), 3):
    print(b)`,
        output: "[0, 1, 2]\n[3, 4, 5]\n[6]" },
    ],
    quiz: [
      { q: "What happens when you call a function that contains `yield`?", options: ["It runs to the first yield immediately", "It returns a generator object; the body runs only when values are requested", "It raises StopIteration", "It returns a list of all yielded values"], answer: 1, why: "Calling it creates the generator; next() (or a for loop) drives the body." },
      { q: "Why prefer a generator over a list for a 2 GB log file?", options: ["Generators sort data", "Lines are produced one at a time, so memory stays small", "Lists can't hold strings", "Generators are always faster to write"], answer: 1, why: "Laziness means only the current item lives in memory." },
      { q: "`g = (x for x in range(3)); list(g); list(g)` gives…", options: ["[0, 1, 2] then [0, 1, 2]", "[0, 1, 2] then []", "An error the second time", "[] then [0, 1, 2]"], answer: 1, why: "A generator is exhausted after one full pass." },
      { q: "In a pytest fixture, code after `yield` is…", options: ["Never run", "Teardown, run after the test finishes", "Run before the test", "Run only if the test fails"], answer: 1, why: "pytest resumes the generator after the test to run cleanup." },
    ],
  },

  /* ───────────── Context managers ───────────── */
  {
    slug: "context-managers-and-the-with-statement",
    title: "Context managers and the with statement",
    minutes: 15,
    objectives: [
      "Explain what `with` guarantees, even when an error happens",
      "Write a context manager as a class (__enter__/__exit__) and with @contextmanager",
      "Use context managers for test resources: files, browsers, temporary settings, timers",
    ],
    blocks: [
      { type: "p", text: "Some things must always be undone: close the file, quit the browser, restore the config, release the lock. A **context manager** pairs setup with guaranteed cleanup, and the `with` statement runs that cleanup whether the block finishes normally or raises." },
      { type: "code", lang: "python", code: py`with open("report.txt", "w") as f:      # setup: open
    f.write("3 passed")
print(f.closed)                         # cleanup ran: file closed` },
      { type: "code", lang: "text", caption: "Output", code: py`True` },
      { type: "h", text: "Writing one as a class" },
      { type: "p", text: "`__enter__` does the setup and its return value is bound by `as`. `__exit__` always runs and receives the exception (if any). Returning `True` from `__exit__` would swallow the exception, which you almost never want in tests." },
      { type: "code", lang: "python", code: py`class FakeBrowser:
    def __enter__(self):
        print("launch browser")
        return self
    def __exit__(self, exc_type, exc, tb):
        print(f"quit browser (error: {exc_type.__name__ if exc_type else 'none'})")
        return False                     # don't hide errors
    def open(self, url):
        if "broken" in url:
            raise RuntimeError("page crashed")
        print("open", url)

with FakeBrowser() as b:
    b.open("/login")

try:
    with FakeBrowser() as b:
        b.open("/broken")
except RuntimeError as e:
    print("test failed:", e)` },
      { type: "code", lang: "text", caption: "Output", code: py`launch browser
open /login
quit browser (error: none)
launch browser
quit browser (error: RuntimeError)
test failed: page crashed` },
      { type: "h", text: "The shortcut: @contextmanager" },
      { type: "p", text: "`contextlib.contextmanager` turns a generator into a context manager: code before `yield` is setup, after it is cleanup. Put the cleanup in `finally` so it runs even when the block raises." },
      { type: "code", lang: "python", code: py`from contextlib import contextmanager
import time

settings = {"env": "prod"}

@contextmanager
def temporary(key, value):
    old = settings[key]
    settings[key] = value
    try:
        yield
    finally:
        settings[key] = old              # always restored

with temporary("env", "staging"):
    print("inside:", settings["env"])
print("after:", settings["env"])

@contextmanager
def timer(label):
    start = time.perf_counter()
    yield
    print(f"{label}: {'fast' if time.perf_counter() - start < 1 else 'slow'}")

with timer("checkout flow"):
    sum(range(10_000))` },
      { type: "code", lang: "text", caption: "Output", code: py`inside: staging
after: prod
checkout flow: fast` },
      { type: "callout", tone: "tip", title: "Where you'll meet them", text: "`pytest.raises(...)`, `unittest.mock.patch(...)`, Playwright's `sync_playwright()` and `page.expect_popup()`, database transactions and locks are all used with `with`." },
      { type: "callout", tone: "interview", title: "The one-line answer", text: "“A context manager sets something up in `__enter__` and guarantees cleanup in `__exit__`; `with` calls both, so resources are released even if the test fails.”" },
    ],
    keyPoints: [
      "with guarantees cleanup, even when the block raises.",
      "Class form: __enter__ (setup, value for as) and __exit__ (cleanup, sees the exception).",
      "Returning True from __exit__ swallows the exception: avoid it in tests.",
      "@contextmanager: setup, yield, then cleanup in finally.",
      "pytest.raises and mock.patch are context managers.",
    ],
    practice: [
      { task: "Write a context manager `suppress_value_error` with @contextmanager that catches ValueError and prints `ignored: <message>`. Use it around `int(\"abc\")`, then print `done`.", lang: "python",
        solution: py`from contextlib import contextmanager

@contextmanager
def suppress_value_error():
    try:
        yield
    except ValueError as e:
        print("ignored:", e)

with suppress_value_error():
    int("abc")
print("done")`,
        output: "ignored: invalid literal for int() with base 10: 'abc'\ndone" },
    ],
    quiz: [
      { q: "What does the `with` statement guarantee?", options: ["The block runs faster", "The cleanup (__exit__) runs even if the block raises", "Exceptions are always hidden", "The block runs in a new thread"], answer: 1, why: "That guarantee is the whole point of context managers." },
      { q: "The value after `as` in `with X() as y:` comes from…", options: ["X's constructor", "The return value of __enter__", "__exit__", "The last line of the block"], answer: 1, why: "__enter__'s return value is bound to the name." },
      { q: "In a @contextmanager function, why put cleanup in `finally`?", options: ["Style only", "So it still runs when the with-block raises", "finally is required by Python", "To return a value"], answer: 1, why: "Without finally, an exception in the block skips the code after yield." },
      { q: "Which of these is used as a context manager in tests?", options: ["assert", "pytest.raises", "@pytest.fixture", "print"], answer: 1, why: "`with pytest.raises(ValueError):` checks that the block raises." },
    ],
  },

  /* ───────────── Copying, dataclasses, type hints ───────────── */
  {
    slug: "copies-dataclasses-and-type-hints",
    title: "Copies, dataclasses and type hints",
    minutes: 15,
    objectives: [
      "Explain references, shallow copies and deep copies, and when each bites",
      "Model test data with dataclasses",
      "Read and write type hints, and know what they do and don't enforce",
    ],
    blocks: [
      { type: "h", text: "Assignment never copies" },
      { type: "p", text: "`b = a` makes a second name for the **same** object. A **shallow copy** makes a new outer container but shares the items inside it. A **deep copy** copies everything, all the way down. Shared test data that one test mutates and another reads is a classic source of flaky tests." },
      { type: "code", lang: "python", code: py`import copy

base = {"user": "ana", "roles": ["viewer"]}

alias = base
shallow = copy.copy(base)
deep = copy.deepcopy(base)

shallow["user"] = "ben"              # top level: independent
shallow["roles"].append("admin")     # nested list: SHARED with base

print(base)
print(alias is base, shallow is base)
print(deep)` },
      { type: "code", lang: "text", caption: "Output", code: py`{'user': 'ana', 'roles': ['viewer', 'admin']}
True False
{'user': 'ana', 'roles': ['viewer']}` },
      { type: "callout", tone: "warn", title: "The mutable default trap", text: "`def add(item, bucket=[])` creates the list once, when the function is defined, so every call shares it. Use `bucket=None` and create the list inside. The same idea is why fixtures return fresh data each time." },
      { type: "h", text: "dataclasses: test data without boilerplate" },
      { type: "p", text: "`@dataclass` writes `__init__`, `__repr__` and `__eq__` for you from annotated fields. Use `field(default_factory=list)` for mutable defaults and `frozen=True` for read-only data." },
      { type: "code", lang: "python", code: py`from dataclasses import dataclass, field, replace

@dataclass(frozen=True)
class User:
    name: str
    email: str
    roles: tuple[str, ...] = ("viewer",)
    active: bool = True

@dataclass
class Cart:
    owner: User
    items: list[str] = field(default_factory=list)

ana = User("Ana", "ana@example.com")
admin = replace(ana, roles=("admin",))        # a modified copy
print(ana)
print(admin == ana, User("Ana", "ana@example.com") == ana)

cart = Cart(ana)
cart.items.append("SKU-1")
print(Cart(admin).items)                       # its own fresh list` },
      { type: "code", lang: "text", caption: "Output", code: py`User(name='Ana', email='ana@example.com', roles=('viewer',), active=True)
False True
[]` },
      { type: "h", text: "Type hints" },
      { type: "p", text: "Hints like `def login(user: str, retries: int = 3) -> bool:` document intent and let editors and checkers such as **mypy** catch mistakes before you run anything. Python itself **doesn't enforce** them at runtime: a wrong type still runs." },
      { type: "code", lang: "python", code: py`def pass_rate(passed: int, total: int) -> float:
    return round(passed / total * 100, 1)

print(pass_rate(18, 20))
print(pass_rate(18.0, 20))      # wrong type per the hint, but Python runs it` },
      { type: "code", lang: "text", caption: "Output", code: py`90.0
90.0` },
      { type: "callout", tone: "interview", title: "Shallow vs deep", text: "“A shallow copy duplicates the container but shares nested objects; a deep copy duplicates nested objects too. If test data has nested lists or dicts and tests change it, deep-copy it or build it fresh.”" },
    ],
    keyPoints: [
      "b = a shares one object; copy.copy shares nested items; copy.deepcopy shares nothing.",
      "Mutable default arguments are created once: use None and build inside.",
      "@dataclass generates __init__, __repr__ and __eq__; frozen=True makes it read-only.",
      "Use field(default_factory=list) for mutable defaults in dataclasses.",
      "Type hints help tools and readers; Python doesn't enforce them at runtime.",
    ],
    practice: [
      { task: "Fix this function so each call without a list starts fresh: `def tag(name, tags=[]): tags.append(name); return tags`. Print `tag(\"smoke\")` then `tag(\"ui\")`.", lang: "python",
        solution: py`def tag(name, tags=None):
    if tags is None:
        tags = []
    tags.append(name)
    return tags

print(tag("smoke"))
print(tag("ui"))`,
        output: "['smoke']\n['ui']" },
    ],
    quiz: [
      { q: "`b = copy.copy(a)` where `a = {\"tags\": [\"x\"]}`, then `b[\"tags\"].append(\"y\")`. What is `a[\"tags\"]`?", options: ["['x']", "['x', 'y']", "['y']", "An error"], answer: 1, why: "A shallow copy shares the nested list." },
      { q: "What does `@dataclass` generate?", options: ["A database table", "__init__, __repr__ and __eq__ from the fields", "Type checking at runtime", "Getters and setters only"], answer: 1, why: "It writes the boilerplate methods from annotated fields." },
      { q: "Why `field(default_factory=list)` instead of `= []` in a dataclass?", options: ["It's faster", "So each instance gets its own new list", "Lists aren't allowed", "To make the field private"], answer: 1, why: "A shared mutable default would leak between instances (dataclasses reject `= []` for this reason)." },
      { q: "Does Python enforce type hints at runtime?", options: ["Yes, always", "No: they're for readers and tools such as mypy", "Only for int and str", "Only inside classes"], answer: 1, why: "Hints are metadata; a checker or library must act on them." },
    ],
  },

  /* ───────────── Logging ───────────── */
  {
    slug: "logging-for-test-frameworks",
    title: "Logging for test frameworks",
    minutes: 12,
    objectives: [
      "Explain why frameworks log instead of print",
      "Use loggers, levels, handlers and formatters",
      "Set up per-module loggers and capture logs in pytest",
    ],
    blocks: [
      { type: "p", text: "`print` writes everything, always, to one place. The **logging** module adds **levels** (filter noise), **handlers** (console, file, CI artifact), **formats** (timestamps, module names) and per-module control. When a nightly run fails at 3 a.m., the log is your only witness." },
      { type: "table", head: ["Level", "Use it for"], rows: [
        ["DEBUG", "Detail for diagnosing: locators tried, payloads"],
        ["INFO", "Normal progress: “logged in as ana”, “order 42 created”"],
        ["WARNING", "Something odd but recoverable: a retry, a slow response"],
        ["ERROR", "A step failed"],
        ["CRITICAL", "The run can't continue: environment down"],
      ] },
      { type: "code", lang: "python", code: py`import logging
import sys

logger = logging.getLogger("framework.pages.login")    # usually logging.getLogger(__name__)
handler = logging.StreamHandler(sys.stdout)
handler.setFormatter(logging.Formatter("%(levelname)-7s %(name)s | %(message)s"))
logger.addHandler(handler)
logger.setLevel(logging.INFO)

logger.debug("trying locator #user")      # below INFO: filtered out
logger.info("opening login page")
logger.warning("retrying click (attempt 2)")
logger.error("login failed for %s", "ana")  # lazy formatting with %s` },
      { type: "code", lang: "text", caption: "Output", code: py`INFO    framework.pages.login | opening login page
WARNING framework.pages.login | retrying click (attempt 2)
ERROR   framework.pages.login | login failed for ana` },
      { type: "h", text: "Good habits" },
      { type: "list", items: [
        "One logger per module: `logger = logging.getLogger(__name__)`. Configure handlers once, at startup (or in `conftest.py`).",
        "Pass values as arguments (`logger.info(\"user %s\", name)`), not f-strings: formatting is skipped when the level is filtered out.",
        "Use `logger.exception(...)` inside `except` to log the traceback too.",
        "Never log secrets: passwords, tokens, card numbers.",
      ] },
      { type: "h", text: "Logs in pytest" },
      { type: "p", text: "pytest captures log records and shows them for failing tests. Set `log_cli = true` and `log_cli_level = INFO` in `pytest.ini` to stream them live, and use the built-in `caplog` fixture to assert that something was logged." },
      { type: "code", lang: "python", file: "test_logging_demo.py", command: "pytest -q test_logging_demo.py", code: py`import logging

def charge(amount):
    if amount <= 0:
        logging.getLogger("payments").warning("rejected amount %s", amount)
        return False
    return True

def test_rejected_amount_is_logged(caplog):
    with caplog.at_level(logging.WARNING):
        assert charge(0) is False
    assert "rejected amount 0" in caplog.text` },
      { type: "callout", tone: "interview", title: "Why not print?", text: "“Logging gives levels to filter noise, handlers to send output to files and CI artifacts, consistent formats with timestamps and module names, and it can be configured centrally without touching test code.”" },
    ],
    keyPoints: [
      "Levels: DEBUG < INFO < WARNING < ERROR < CRITICAL; the logger's level filters below it.",
      "Handlers decide where logs go; formatters decide how they look.",
      "Use logging.getLogger(__name__) per module and configure once.",
      "Pass arguments with %s instead of building f-strings.",
      "pytest's caplog fixture lets tests assert on log output.",
    ],
    practice: [
      { task: "Create a logger named `api` that prints `LEVEL:message` to stdout at WARNING and above. Log one info and one error message; only the error should appear.", lang: "python",
        solution: py`import logging
import sys

log = logging.getLogger("api")
h = logging.StreamHandler(sys.stdout)
h.setFormatter(logging.Formatter("%(levelname)s:%(message)s"))
log.addHandler(h)
log.setLevel(logging.WARNING)

log.info("GET /users 200")
log.error("GET /orders 500")`,
        output: "ERROR:GET /orders 500" },
    ],
    quiz: [
      { q: "A logger set to WARNING receives `logger.info(...)`. What happens?", options: ["It's printed", "It's filtered out", "It raises", "It's promoted to WARNING"], answer: 1, why: "Messages below the logger's level are dropped." },
      { q: "Why `logger.info(\"user %s\", name)` rather than an f-string?", options: ["f-strings don't work in logging", "Formatting is skipped when the message is filtered out", "It hides the name", "It's required by pytest"], answer: 1, why: "Lazy formatting saves work for messages that won't be emitted." },
      { q: "Which pytest fixture lets a test check log output?", options: ["capsys", "caplog", "tmp_path", "monkeypatch"], answer: 1, why: "caplog captures log records; capsys captures stdout/stderr." },
      { q: "What decides where log records are written (console, file)?", options: ["The level", "Handlers", "The logger's name", "Formatters"], answer: 1, why: "Handlers send records to destinations; formatters shape the text." },
    ],
  },

  /* ───────────── Concurrency ───────────── */
  {
    slug: "threads-processes-asyncio-and-the-gil",
    title: "Threads, processes, asyncio and the GIL",
    minutes: 18,
    objectives: [
      "Explain the GIL and why it limits CPU-bound threads",
      "Choose threads, processes or asyncio for a given automation task",
      "Run independent I/O calls concurrently with asyncio.gather",
    ],
    blocks: [
      { type: "p", text: "Test suites spend most of their time **waiting**: for pages, APIs, databases. Concurrency lets that waiting overlap. Python offers three tools, and the right choice depends on whether the work is **I/O-bound** (waiting) or **CPU-bound** (computing)." },
      { type: "h", text: "The GIL in one paragraph" },
      { type: "p", text: "In CPython, the **Global Interpreter Lock** lets only one thread run Python bytecode at a time. Threads still help with I/O, because a thread waiting on the network releases the lock. But pure-Python number crunching doesn't get faster with threads. For that, use **processes**, which each have their own interpreter and lock. (Python 3.13 added an experimental build without the GIL, but the standard build still has it.)" },
      { type: "table", head: ["Tool", "Best for", "Testing example"], rows: [
        ["threading / ThreadPoolExecutor", "I/O-bound work with blocking libraries", "Calling 20 health-check URLs with requests"],
        ["multiprocessing / ProcessPoolExecutor", "CPU-bound work", "Parsing thousands of large result files"],
        ["asyncio", "Lots of concurrent I/O with async libraries", "Thousands of API calls with httpx.AsyncClient"],
        ["pytest-xdist", "Running test files in parallel", "pytest -n 4 (separate worker processes)"],
      ] },
      { type: "callout", tone: "warn", title: "Run these two on your computer", text: "The in-page Python runner works inside your browser, which can't start threads or run its own asyncio event loop. Save each example as the file named above it and run it with Python 3 locally." },
      { type: "h", text: "Threads for blocking I/O" },
      { type: "code", lang: "python", file: "check_services.py", command: "python check_services.py", code: py`import time
from concurrent.futures import ThreadPoolExecutor

def check(service):
    time.sleep(0.2)                     # stands in for a network call
    return f"{service}: up"

services = ["auth", "cart", "orders", "search"]
start = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:
    results = list(pool.map(check, services))   # keeps input order
elapsed = time.perf_counter() - start
print(results)
print("overlapped" if elapsed < 0.6 else "sequential")` },
      { type: "code", lang: "text", caption: "Output", code: py`['auth: up', 'cart: up', 'orders: up', 'search: up']
overlapped` },
      { type: "h", text: "asyncio: one thread, many waits" },
      { type: "p", text: "`async def` defines a **coroutine**. `await` pauses it while it waits, letting others run. `asyncio.gather` runs several at once and returns their results in order. Blocking calls such as `time.sleep` or `requests.get` stall the whole loop: use their async versions (`asyncio.sleep`, `httpx.AsyncClient`)." },
      { type: "code", lang: "python", file: "fetch_all.py", command: "python fetch_all.py", code: py`import asyncio
import time

async def fetch(endpoint, delay):
    await asyncio.sleep(delay)          # stands in for an async HTTP call
    return endpoint, 200

async def main():
    start = time.perf_counter()
    results = await asyncio.gather(
        fetch("/users", 0.2), fetch("/orders", 0.2), fetch("/products", 0.2),
    )
    for endpoint, status in results:
        print(endpoint, status)
    print("all at once" if time.perf_counter() - start < 0.5 else "one by one")

asyncio.run(main())` },
      { type: "code", lang: "text", caption: "Output", code: py`/users 200
/orders 200
/products 200
all at once` },
      { type: "callout", tone: "warn", title: "Shared state", text: "Threads share memory, so two threads updating one counter or one test user can clash (a race condition). Give each worker its own data, or protect shared data with a `threading.Lock`. The same rule makes parallel test runs stable: no shared accounts, no order dependence." },
      { type: "callout", tone: "interview", title: "Which would you use?", text: "“Waiting on I/O with blocking libraries: threads. Heavy computation: processes, because of the GIL. Very many concurrent network calls with async libraries: asyncio. Running test files in parallel: pytest-xdist, which uses processes.”" },
    ],
    keyPoints: [
      "The GIL lets one thread run Python bytecode at a time in standard CPython.",
      "Threads help I/O-bound work; processes help CPU-bound work.",
      "asyncio runs many coroutines on one thread; await yields while waiting.",
      "Never call blocking functions inside async code.",
      "Parallel tests need isolated data: no shared mutable state.",
    ],
    practice: [
      { needs: "Python 3 on your computer (asyncio can't run in the browser)", task: "Use `asyncio.gather` to run `square(n)` for n = 1..4, where `async def square(n): await asyncio.sleep(0.05); return n * n`. Print the list of results.", lang: "python",
        solution: py`import asyncio

async def square(n):
    await asyncio.sleep(0.05)
    return n * n

async def main():
    print(await asyncio.gather(*(square(n) for n in range(1, 5))))

asyncio.run(main())`,
        output: "[1, 4, 9, 16]" },
    ],
    quiz: [
      { q: "Why don't threads speed up CPU-heavy pure-Python code in standard CPython?", options: ["Threads are disabled", "The GIL lets only one thread execute Python bytecode at a time", "Threads use too much memory", "The OS forbids it"], answer: 1, why: "Use processes for CPU-bound work." },
      { q: "Best fit for checking 50 URLs with the blocking `requests` library?", options: ["multiprocessing", "A ThreadPoolExecutor", "A single loop", "asyncio with requests.get"], answer: 1, why: "Threads overlap blocking I/O; requests isn't async." },
      { q: "What's wrong with `time.sleep(2)` inside an `async def`?", options: ["Nothing", "It blocks the whole event loop, so other coroutines can't run", "It raises SyntaxError", "It sleeps for 2 ms"], answer: 1, why: "Use `await asyncio.sleep(2)` in async code." },
      { q: "`asyncio.gather(a(), b(), c())` returns results…", options: ["In completion order", "In the order the coroutines were passed", "Randomly", "Only the first one"], answer: 1, why: "gather preserves argument order." },
    ],
  },
];
