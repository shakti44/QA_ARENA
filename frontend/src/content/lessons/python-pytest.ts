import type { Lesson } from "../types";

const py = String.raw;

const CART = py`class Cart:
    def __init__(self):
        self.items = {}

    def add(self, name, price, qty=1):
        if qty < 1:
            raise ValueError("quantity must be at least 1")
        self.items[name] = (price, qty)

    def total(self):
        return sum(price * qty for price, qty in self.items.values())

    def count(self):
        return sum(qty for _, qty in self.items.values())`;

export const pythonPytest: Lesson[] = [
  /* ───────────── First test ───────────── */
  {
    slug: "writing-your-first-pytest-test",
    title: "Writing your first pytest test",
    minutes: 16,
    objectives: [
      "Install pytest and follow its naming rules so tests are discovered",
      "Write tests with plain assert and check exceptions with pytest.raises",
      "Run tests with -v, -q, -x and -k and read a failure report",
    ],
    blocks: [
      { type: "p", text: "Until now we've checked results with `if` and `print`. A **test framework** does that job properly: it finds your tests, runs each one in isolation, reports exactly what failed and why, and returns a pass/fail exit code that CI pipelines understand. **pytest** is the most popular Python test framework, and the one most QA job ads ask for." },
      { type: "callout", tone: "tip", title: "This module runs on your computer", text: "pytest needs real files and a terminal, so the examples here are **project files**: save each one with the name shown, in one folder, and run the command underneath. Set up a virtual environment first (previous lesson), then `pip install pytest`. Every output shown was produced by running these exact files." },
      { type: "h", text: "The code under test" },
      { type: "p", text: "A tiny shopping cart. In real projects this would be your application code, an API client or a page object." },
      { type: "code", lang: "python", file: "cart.py", code: CART },
      { type: "h", text: "Your first test file" },
      { type: "list", items: [
        "Test files are named `test_*.py` (or `*_test.py`).",
        "Test functions start with `test_`. Test classes start with `Test` and have no `__init__`.",
        "Checks use Python's plain `assert`. pytest rewrites it to show detailed values when it fails.",
        "Each test should check **one behaviour** and be independent of the others.",
      ] },
      { type: "code", lang: "python", file: "test_cart.py", command: "pytest -v test_cart.py", code: py`import pytest
from cart import Cart


def test_new_cart_is_empty():
    cart = Cart()
    assert cart.count() == 0
    assert cart.total() == 0


def test_total_adds_price_times_quantity():
    cart = Cart()
    cart.add("keyboard", 2499)
    cart.add("mouse", 799, qty=2)
    assert cart.total() == 4097


def test_zero_quantity_is_rejected():
    cart = Cart()
    with pytest.raises(ValueError, match="at least 1"):
        cart.add("cable", 199, qty=0)` },
      { type: "code", lang: "text", caption: "Output", code: py`============================= test session starts ==============================
collecting ... collected 3 items

test_cart.py::test_new_cart_is_empty PASSED                              [ 33%]
test_cart.py::test_total_adds_price_times_quantity PASSED                [ 66%]
test_cart.py::test_zero_quantity_is_rejected PASSED                      [100%]

============================== 3 passed in 0.01s ===============================` },
      { type: "p", text: "Each test follows the **Arrange–Act–Assert** pattern: set up the data (`cart = Cart()`), perform the action (`cart.add(...)`), then check the outcome (`assert ...`). `pytest.raises` passes only if the block raises that exception, and `match` checks its message. That's how you test negative scenarios." },
      { type: "h", text: "Reading a failure" },
      { type: "code", lang: "python", file: "test_cart_count.py", command: "pytest test_cart_count.py", code: py`from cart import Cart


def test_count_includes_quantities():
    cart = Cart()
    cart.add("mouse", 799, qty=2)
    cart.add("pad", 299)
    assert cart.count() == 4` },
      { type: "code", lang: "text", caption: "Output", code: py`============================= test session starts ==============================
collected 1 item

test_cart_count.py F                                                     [100%]

=================================== FAILURES ===================================
________________________ test_count_includes_quantities ________________________

    def test_count_includes_quantities():
        cart = Cart()
        cart.add("mouse", 799, qty=2)
        cart.add("pad", 299)
>       assert cart.count() == 4
E       assert 3 == 4
E        +  where 3 = count()
E        +    where count = <cart.Cart object at 0x103403770>.count

test_cart_count.py:8: AssertionError
=========================== short test summary info ============================
FAILED test_cart_count.py::test_count_includes_quantities - assert 3 == 4
============================== 1 failed in 0.03s ===============================` },
      { type: "list", items: [
        "`>` marks the failing line; lines starting `E` explain it: the actual value was **3**, the test expected **4**.",
        "`test_cart_count.py:8` is the file and line.",
        "Here the **test** is wrong (2 mice + 1 pad = 3 items). A failing test means the code *or* the test has a bug. Investigate before “fixing” either.",
      ] },
      { type: "h", text: "Everyday command-line options" },
      { type: "table", head: ["Command", "What it does"], rows: [
        ["`pytest`", "Find and run every test under the current folder"],
        ["`pytest -v`", "Verbose: one line per test"],
        ["`pytest -q`", "Quiet: just dots and a summary"],
        ["`pytest -x`", "Stop at the first failure"],
        ["`pytest -k cart`", "Only tests whose name contains “cart”"],
        ["`pytest test_cart.py::test_new_cart_is_empty`", "Run one specific test"],
        ["`pytest --lf`", "Re-run only the tests that failed last time"],
        ["`pytest -s`", "Show print() output instead of capturing it"],
      ] },
      { type: "callout", tone: "interview", title: "Why pytest over unittest?", text: "Plain `assert` instead of `self.assertEqual`; detailed failure output; fixtures for setup; parametrization; a huge plugin ecosystem (parallel runs, reruns, HTML reports, Selenium/Playwright integration). It also runs existing unittest tests." },
    ],
    keyPoints: [
      "Files test_*.py, functions test_*: pytest discovers them automatically.",
      "Use plain assert; pytest shows the actual values on failure.",
      "pytest.raises(Error, match=...) tests that code fails correctly.",
      "Arrange, Act, Assert, with one behaviour per test.",
      "-v, -q, -x, -k and --lf are everyday options.",
    ],
    practice: [
      { task: "Write `test_discount.py` containing this function and **four** tests for it: `def apply_discount(price, percent): if not 0 <= percent <= 100: raise ValueError(\"percent must be 0-100\"); return round(price * (100 - percent) / 100, 2)`. Cover a normal discount, 0%, 100%, and an invalid percent with pytest.raises.", lang: "python",
        file: "test_discount.py", pytestResult: "4 passed",
        hint: "apply_discount(1000, 10) should be 900.0; 0% leaves the price alone; 100% gives 0.0; 120% must raise ValueError.",
        solution: py`import pytest


def apply_discount(price, percent):
    if not 0 <= percent <= 100:
        raise ValueError("percent must be 0-100")
    return round(price * (100 - percent) / 100, 2)


def test_ten_percent():
    assert apply_discount(1000, 10) == 900.0


def test_zero_percent_keeps_price():
    assert apply_discount(499.99, 0) == 499.99


def test_hundred_percent_is_free():
    assert apply_discount(250, 100) == 0.0


def test_invalid_percent_rejected():
    with pytest.raises(ValueError, match="0-100"):
        apply_discount(100, 120)` },
    ],
    quiz: [
      { q: "Which function will pytest collect as a test?", options: ["def check_login():", "def test_login():", "def login_test():", "def Test():"], answer: 1, why: "Test functions must start with test_." },
      { q: "What does `pytest -x` do?", options: ["Runs tests in parallel", "Stops at the first failure", "Skips slow tests", "Shows print output"], answer: 1, why: "-x (exitfirst) stops the run after the first failing test." },
      { q: "A test fails with `assert 3 == 4`. What should you do first?", options: ["Change 4 to 3", "Delete the test", "Work out whether the code or the expectation is wrong", "Re-run until it passes"], answer: 2, why: "A failure means one of them is wrong; investigate before changing anything." },
    ],
  },

  /* ───────────── Fixtures ───────────── */
  {
    slug: "fixtures-and-scopes",
    title: "Fixtures and scopes",
    minutes: 14,
    objectives: [
      "Move setup and teardown into fixtures",
      "Use yield for clean-up that always runs",
      "Choose a fixture scope: function, class, module or session",
    ],
    blocks: [
      { type: "p", text: "Most tests need something prepared first: a logged-in user, a browser, a database row, an API client. Copying that setup into every test is messy and easy to get wrong. A **fixture** is a function that prepares something, hands it to any test that asks for it **by naming it as a parameter**, and cleans up afterwards." },
      { type: "code", lang: "python", file: "test_cart_fixture.py", command: "pytest -v test_cart_fixture.py", code: py`import pytest


@pytest.fixture
def cart():
    return {"keyboard": 2499, "mouse": 799}


def test_cart_has_two_items(cart):          # pytest sees "cart" and calls the fixture
    assert len(cart) == 2


def test_cart_total(cart):
    assert sum(cart.values()) == 3298


def test_tests_do_not_share_state(cart):
    cart["cable"] = 199                     # changes only this test's copy
    assert len(cart) == 3` },
      { type: "code", lang: "text", caption: "Output", code: py`============================= test session starts ==============================
collecting ... collected 3 items

test_cart_fixture.py::test_cart_has_two_items PASSED                     [ 33%]
test_cart_fixture.py::test_cart_total PASSED                             [ 66%]
test_cart_fixture.py::test_tests_do_not_share_state PASSED               [100%]

============================== 3 passed in 0.01s ===============================` },
      { type: "p", text: "By default a fixture runs **once per test**, so each test gets a fresh cart. The third test adds an item, but that can't leak into other tests. Independent tests are reliable tests." },
      { type: "h", text: "Teardown with yield" },
      { type: "p", text: "Put setup before `yield`, give the test its value with `yield`, and put clean-up after it. The clean-up runs even if the test fails, which is exactly what you need to quit a browser or delete test data." },
      { type: "h", text: "Scopes" },
      { type: "table", head: ["scope=", "Created", "Use it for"], rows: [
        ["`\"function\"` (default)", "Once per test", "Test data that tests might change"],
        ["`\"class\"`", "Once per test class", "Shared state within a class of related tests"],
        ["`\"module\"`", "Once per file", "An expensive resource used by one file, such as a browser"],
        ["`\"session\"`", "Once per whole run", "Config, base URLs, a database connection"],
      ] },
      { type: "code", lang: "python", file: "test_scopes.py", command: "pytest --setup-show test_scopes.py", code: py`import pytest


@pytest.fixture
def user():
    data = {"username": "qa_user", "role": "viewer"}   # setup
    yield data
    data.clear()                                         # teardown


@pytest.fixture(scope="module")
def browser():
    session = {"name": "chrome", "open": True}           # e.g. launch a real browser
    yield session
    session["open"] = False                              # e.g. driver.quit()


def test_user_can_view(user, browser):
    assert user["role"] == "viewer"
    assert browser["open"]


def test_username(user, browser):
    assert user["username"].startswith("qa_")` },
      { type: "code", lang: "text", caption: "Output", code: py`============================= test session starts ==============================
collected 2 items

test_scopes.py
    SETUP    M browser
        SETUP    F user
        test_scopes.py::test_user_can_view (fixtures used: browser, user) .
        TEARDOWN F user
        SETUP    F user
        test_scopes.py::test_username (fixtures used: browser, user) .
        TEARDOWN F user
    TEARDOWN M browser

============================== 2 passed in 0.01s ===============================` },
      { type: "p", text: "`--setup-show` prints when every fixture is set up and torn down. **M** marks the module-scoped browser: it's created once for both tests. **F** marks the function-scoped user: a fresh one for each test." },
      { type: "h", text: "Fixtures can use fixtures" },
      { type: "code", lang: "python", file: "test_chain.py", command: "pytest -q test_chain.py", code: py`import pytest


@pytest.fixture
def base_url():
    return "https://qa.example.com"


@pytest.fixture
def login_url(base_url):                    # depends on another fixture
    return base_url + "/login"


def test_login_url(login_url):
    assert login_url == "https://qa.example.com/login"` },
      { type: "code", lang: "text", caption: "Output", code: py`.                                                                        [100%]
1 passed in 0.01s` },
      { type: "callout", tone: "warn", title: "Scope rules", text: "A fixture can only use fixtures with the **same or broader** scope. A session-scoped fixture asking for a function-scoped one raises `ScopeMismatch`. And be careful sharing *mutable* data in broad scopes: one test's change becomes the next test's surprise." },
      { type: "callout", tone: "interview", title: "setup/teardown in pytest", text: "Asked how pytest does setup and teardown? Answer: fixtures with `yield`, scoped as needed. Mention `autouse=True` for fixtures every test should get without asking, such as taking a screenshot on failure, and `conftest.py` for sharing (next lesson)." },
    ],
    keyPoints: [
      "A fixture prepares something; tests get it by naming it as a parameter.",
      "Code after yield is teardown and always runs.",
      "Default scope is function: a fresh value per test.",
      "module/session scopes share expensive resources; watch for shared mutable state.",
      "pytest --setup-show reveals fixture timing.",
    ],
    practice: [
      { task: "In `test_inventory.py`, write a fixture `inventory` that yields `{\"apple\": 3, \"pear\": 0}` and, after yield, clears the dict. Write three tests that use it: apple stock is 3; pear is out of stock (0); after selling one apple the stock is 2.", lang: "python",
        file: "test_inventory.py", pytestResult: "3 passed",
        solution: py`import pytest


@pytest.fixture
def inventory():
    stock = {"apple": 3, "pear": 0}
    yield stock
    stock.clear()


def test_apple_stock(inventory):
    assert inventory["apple"] == 3


def test_pear_out_of_stock(inventory):
    assert inventory["pear"] == 0


def test_selling_reduces_stock(inventory):
    inventory["apple"] -= 1
    assert inventory["apple"] == 2` },
    ],
    quiz: [
      { q: "How does a test receive a fixture?", options: ["By importing it", "By naming it as a parameter", "By calling fixture()", "Through a global variable"], answer: 1, why: "pytest matches parameter names to fixture names." },
      { q: "A browser fixture should start once per test file. Which scope?", options: ["function", "class", "module", "session"], answer: 2, why: "module scope creates it once per file." },
      { q: "Where does teardown code go in a fixture?", options: ["Before yield", "After yield", "In the test", "In a separate file"], answer: 1, why: "Code after yield runs once the test is done, even if it failed." },
    ],
  },

  /* ───────────── conftest ───────────── */
  {
    slug: "conftest-py-and-sharing-fixtures",
    title: "conftest.py and sharing fixtures",
    minutes: 13,
    objectives: [
      "Share fixtures across files with conftest.py",
      "Add a custom command-line option such as --env",
      "Layer fixtures into a clean, reusable setup",
    ],
    blocks: [
      { type: "p", text: "Fixtures defined in a test file only serve that file. Put them in a file named **conftest.py** and every test in that folder (and its subfolders) can use them, **with no import needed**. This is where a framework's shared setup lives: config, drivers, API clients, test users." },
      { type: "h", text: "A shared conftest.py" },
      { type: "code", lang: "python", file: "conftest.py", code: py`import pytest

ENVIRONMENTS = {
    "qa": "https://qa.example.com",
    "staging": "https://staging.example.com",
}


def pytest_addoption(parser):
    """Adds --env to the pytest command line."""
    parser.addoption("--env", default="qa", choices=ENVIRONMENTS, help="environment to test")


@pytest.fixture(scope="session")
def base_url(request):
    return ENVIRONMENTS[request.config.getoption("--env")]


class FakeApiClient:
    """Stands in for a real HTTP client so the example runs anywhere."""

    def __init__(self, base_url):
        self.base_url = base_url
        self.token = None

    def login(self, username, password):
        self.token = "token-123" if password == "Valid#1" else None
        return 200 if self.token else 401


@pytest.fixture
def api(base_url):
    return FakeApiClient(base_url)


@pytest.fixture
def logged_in_api(api):
    assert api.login("qa_user", "Valid#1") == 200
    return api` },
      { type: "h", text: "Two test files using it" },
      { type: "code", lang: "python", file: "test_auth.py", code: py`def test_valid_login(api):
    assert api.login("qa_user", "Valid#1") == 200


def test_wrong_password(api):
    assert api.login("qa_user", "nope") == 401` },
      { type: "code", lang: "python", file: "test_profile.py", command: "pytest -v", code: py`def test_token_is_set(logged_in_api):
    assert logged_in_api.token == "token-123"


def test_targets_selected_environment(base_url):
    assert base_url.startswith("https://")
    print("\n  running against", base_url)` },
      { type: "code", lang: "text", caption: "Output", code: py`============================= test session starts ==============================
collecting ... collected 4 items

test_auth.py::test_valid_login PASSED                                    [ 25%]
test_auth.py::test_wrong_password PASSED                                 [ 50%]
test_profile.py::test_token_is_set PASSED                                [ 75%]
test_profile.py::test_targets_selected_environment PASSED                [100%]

============================== 4 passed in 0.01s ===============================` },
      { type: "h", text: "Choosing the environment from the command line" },
      { type: "code", lang: "bash", command: "pytest -q -s --env staging test_profile.py", code: "pytest -q -s --env staging test_profile.py" },
      { type: "code", lang: "text", caption: "Output", code: py`.
  running against https://staging.example.com
.
2 passed in 0.01s` },
      { type: "p", text: "The same tests now run against staging without a single code change. CI pipelines use exactly this to run one suite against several environments." },
      { type: "h", text: "How the fixtures layer" },
      { type: "list", items: [
        "`base_url` (session) reads `--env` once per run.",
        "`api` (function) builds a fresh client for each test, using `base_url`.",
        "`logged_in_api` builds on `api` and logs in, so tests that need a logged-in user just ask for it.",
        "Tests stay one or two lines; all the plumbing is in one place.",
      ] },
      { type: "code", lang: "text", caption: "Where conftest files go", code: py`tests/
├── conftest.py          # shared by every test: env, base_url, api
├── api/
│   ├── conftest.py      # extra fixtures only API tests need
│   └── test_orders.py
└── ui/
    ├── conftest.py      # browser and page fixtures for UI tests
    └── test_login.py` },
      { type: "callout", tone: "tip", title: "Find a fixture", text: "`pytest --fixtures` lists every fixture available at that location, with its docstring, including where it's defined. Handy in a large framework." },
      { type: "callout", tone: "interview", title: "Never import conftest", text: "pytest loads conftest.py automatically. Importing it yourself can register fixtures twice or cause confusing errors. Hooks like `pytest_addoption` must live in the root conftest.py." },
    ],
    keyPoints: [
      "Fixtures in conftest.py are available to every test below it, with no import.",
      "Nested conftest.py files add folder-specific fixtures.",
      "pytest_addoption + request.config.getoption add flags like --env.",
      "Layer fixtures (base_url → api → logged_in_api) to keep tests short.",
    ],
    practice: [
      { task: "Write a single file `test_config.py` that defines a session fixture `settings` returning `{\"timeout\": 30, \"retries\": 2}` and a function fixture `strict_settings` that copies `settings` and sets `retries` to 0. Test that `settings[\"retries\"]` is 2, `strict_settings[\"retries\"]` is 0, and both have timeout 30.", lang: "python",
        file: "test_config.py", pytestResult: "3 passed",
        hint: "Use dict(settings) or settings.copy() so the session fixture isn't modified.",
        solution: py`import pytest


@pytest.fixture(scope="session")
def settings():
    return {"timeout": 30, "retries": 2}


@pytest.fixture
def strict_settings(settings):
    copy = dict(settings)
    copy["retries"] = 0
    return copy


def test_default_retries(settings):
    assert settings["retries"] == 2


def test_strict_retries(strict_settings):
    assert strict_settings["retries"] == 0


def test_timeout_shared(settings, strict_settings):
    assert settings["timeout"] == strict_settings["timeout"] == 30` },
    ],
    quiz: [
      { q: "How do tests use a fixture defined in conftest.py?", options: ["from conftest import fixture", "Just name it as a parameter", "Call conftest.fixture()", "Add it to pytest.ini"], answer: 1, why: "pytest discovers conftest fixtures automatically." },
      { q: "Which hook adds a custom command-line option?", options: ["pytest_configure", "pytest_addoption", "pytest_option", "add_argument"], answer: 1, why: "pytest_addoption(parser) registers options such as --env." },
    ],
  },

  /* ───────────── Parametrize & markers ───────────── */
  {
    slug: "parametrize-and-markers",
    title: "Parametrize and markers",
    minutes: 15,
    objectives: [
      "Run one test over many inputs with @pytest.mark.parametrize",
      "Tag tests with custom markers and select them with -m",
      "Use skip, skipif and xfail correctly",
    ],
    blocks: [
      { type: "p", text: "Boundary value analysis and equivalence partitioning give you a **table** of inputs and expected results. `@pytest.mark.parametrize` turns that table straight into tests, and each row is reported separately." },
      { type: "code", lang: "python", file: "validators.py", code: py`def is_valid_password(pwd):
    return (
        len(pwd) >= 8
        and any(ch.isdigit() for ch in pwd)
        and any(ch.isupper() for ch in pwd)
    )` },
      { type: "code", lang: "text", file: "pytest.ini", code: py`[pytest]
markers =
    smoke: fast checks run on every commit
    slow: long-running tests` },
      { type: "code", lang: "python", file: "test_password.py", command: "pytest -v test_password.py", code: py`import sys
import pytest
from validators import is_valid_password


@pytest.mark.smoke
@pytest.mark.parametrize(
    "password, expected",
    [
        ("Secret12", True),
        ("Secret1", False),       # 7 chars: one below the boundary
        ("secret12", False),      # no uppercase
        ("SecretAB", False),      # no digit
        ("", False),
    ],
    ids=["valid", "too-short", "no-upper", "no-digit", "empty"],
)
def test_password_rules(password, expected):
    assert is_valid_password(password) == expected


@pytest.mark.slow
def test_many_passwords():
    assert all(is_valid_password(f"Secret{n:02d}") for n in range(100))


@pytest.mark.skip(reason="password history not built yet")
def test_cannot_reuse_last_password():
    ...


@pytest.mark.xfail(reason="BUG-214: unicode digits accepted")
def test_rejects_unicode_digits():
    assert is_valid_password("Secret١٢") is False


@pytest.mark.skipif(sys.platform == "win32", reason="POSIX-only check")
def test_posix_only():
    assert True` },
      { type: "code", lang: "text", caption: "Output", code: py`============================= test session starts ==============================
collecting ... collected 9 items

test_password.py::test_password_rules[valid] PASSED                      [ 11%]
test_password.py::test_password_rules[too-short] PASSED                  [ 22%]
test_password.py::test_password_rules[no-upper] PASSED                   [ 33%]
test_password.py::test_password_rules[no-digit] PASSED                   [ 44%]
test_password.py::test_password_rules[empty] PASSED                      [ 55%]
test_password.py::test_many_passwords PASSED                             [ 66%]
test_password.py::test_cannot_reuse_last_password SKIPPED (password ...) [ 77%]
test_password.py::test_rejects_unicode_digits XFAIL (BUG-214: unicod...) [ 88%]
test_password.py::test_posix_only PASSED                                 [100%]

=================== 7 passed, 1 skipped, 1 xfailed in 0.05s ====================` },
      { type: "h", text: "parametrize in detail" },
      { type: "list", items: [
        "The first argument names the parameters as a comma-separated string; the second is a list of tuples, one per case.",
        "`ids=` gives each case a readable name in reports. Without it you'd see `test_password_rules[Secret12-True]`.",
        "Stacking two `parametrize` decorators runs **every combination**, e.g. 3 browsers × 2 screen sizes = 6 tests.",
      ] },
      { type: "h", text: "Selecting tests" },
      { type: "code", lang: "bash", command: "pytest -q -m smoke test_password.py", code: "pytest -q -m smoke test_password.py" },
      { type: "code", lang: "text", caption: "Output", code: py`.....                                                                    [100%]
5 passed, 4 deselected in 0.01s` },
      { type: "table", head: ["Command", "Runs"], rows: [
        ["`pytest -m smoke`", "Tests marked smoke"],
        ["`pytest -m \"not slow\"`", "Everything except slow tests"],
        ["`pytest -m \"smoke and not slow\"`", "Combinations with and / or / not"],
        ["`pytest -k upper`", "Tests whose name (or id) contains “upper”"],
      ] },
      { type: "callout", tone: "warn", title: "Register your markers", text: "List custom markers in `pytest.ini` (as above). Otherwise pytest warns about unknown marks, and with `--strict-markers` a typo like `@pytest.mark.smoek` becomes an error instead of a test that silently never runs." },
      { type: "h", text: "skip, skipif and xfail" },
      { type: "table", head: ["Marker", "Meaning", "Report"], rows: [
        ["`skip(reason=…)`", "Don't run this test", "SKIPPED"],
        ["`skipif(condition, reason=…)`", "Skip when a condition is true (OS, Python version, environment)", "SKIPPED"],
        ["`xfail(reason=…)`", "Expected to fail, e.g. a known open bug", "XFAIL; **XPASS** if it unexpectedly passes"],
      ] },
      { type: "callout", tone: "interview", title: "Use xfail honestly", text: "Link the bug ID in the reason. When the bug is fixed the test reports XPASS, your cue to remove the marker. Never use skip or xfail to hide flaky or failing tests you don't understand." },
    ],
    keyPoints: [
      "parametrize turns a table of inputs into separate test cases.",
      "ids= makes parametrized results readable.",
      "Custom markers + -m select suites like smoke or regression.",
      "Register markers in pytest.ini; consider --strict-markers.",
      "skip / skipif for tests that can't run; xfail for known bugs, with the bug ID.",
    ],
    practice: [
      { task: "In `test_grade.py`, define `def grade(score): return \"A\" if score >= 90 else \"B\" if score >= 75 else \"C\" if score >= 60 else \"F\"`, then parametrize **one** test over the boundary values 59, 60, 74, 75, 89, 90 with their expected grades.", lang: "python",
        file: "test_grade.py", pytestResult: "6 passed",
        hint: "@pytest.mark.parametrize(\"score, expected\", [(59, \"F\"), (60, \"C\"), ...])",
        solution: py`import pytest


def grade(score):
    return "A" if score >= 90 else "B" if score >= 75 else "C" if score >= 60 else "F"


@pytest.mark.parametrize(
    "score, expected",
    [(59, "F"), (60, "C"), (74, "C"), (75, "B"), (89, "B"), (90, "A")],
)
def test_grade_boundaries(score, expected):
    assert grade(score) == expected` },
    ],
    quiz: [
      { q: "Two stacked parametrize decorators with 3 and 4 values create how many tests?", options: ["7", "12", "3", "4"], answer: 1, why: "pytest runs every combination: 3 × 4." },
      { q: "A test is marked xfail but passes. What does pytest report?", options: ["PASSED", "XPASS", "XFAIL", "ERROR"], answer: 1, why: "XPASS signals the expected failure didn't happen, so the bug may be fixed." },
      { q: "Which command runs everything except slow tests?", options: ["pytest -k slow", "pytest -m \"not slow\"", "pytest --skip slow", "pytest -x slow"], answer: 1, why: "-m accepts marker expressions with not / and / or." },
    ],
  },

  /* ───────────── Plugins ───────────── */
  {
    slug: "plugins-xdist-rerunfailures-html-reports",
    title: "Plugins: xdist, rerunfailures, html reports",
    minutes: 13,
    objectives: [
      "Run tests in parallel with pytest-xdist",
      "Handle genuinely flaky tests with pytest-rerunfailures, responsibly",
      "Produce a shareable HTML report with pytest-html",
    ],
    blocks: [
      { type: "p", text: "pytest's real power is its plugin ecosystem. Three plugins appear in almost every automation framework. Install them into your virtual environment:" },
      { type: "code", lang: "bash", code: "pip install pytest-xdist pytest-rerunfailures pytest-html" },
      { type: "h", text: "pytest-xdist: run tests in parallel" },
      { type: "code", lang: "python", file: "test_pages.py", command: "pytest -q test_pages.py", code: py`import time
import pytest


@pytest.mark.parametrize("page", ["home", "search", "cart", "checkout"])
def test_page_loads(page):
    time.sleep(0.5)        # stands in for a slow browser test
    assert page` },
      { type: "code", lang: "text", caption: "Output", code: py`....                                                                     [100%]
4 passed in 2.03s` },
      { type: "code", lang: "bash", command: "pytest -q -n 4 test_pages.py", code: "pytest -q -n 4 test_pages.py" },
      { type: "code", lang: "text", caption: "Output", code: py`....                                                                     [100%]
4 passed in 1.12s` },
      { type: "p", text: "`-n 4` starts four worker processes and shares the tests between them; `-n auto` uses one per CPU core. On a large UI suite this turns an hour into minutes." },
      { type: "callout", tone: "warn", title: "Parallel needs independent tests", text: "Tests running at the same time must not share state: no shared user accounts, no tests that depend on another test's data, no fixed file names. Tests that only fail in parallel are telling you they aren't independent." },
      { type: "h", text: "pytest-rerunfailures: retry flaky tests" },
      { type: "code", lang: "python", file: "test_search.py", command: "pytest -q --reruns 2 test_search.py", code: py`attempts = {"count": 0}


def test_new_product_is_searchable():
    attempts["count"] += 1
    # Simulates a search index that only catches up on the second try.
    assert attempts["count"] >= 2, "new product not indexed yet"` },
      { type: "code", lang: "text", caption: "Output", code: py`R.                                                                       [100%]
1 passed, 1 rerun in 0.03s` },
      { type: "p", text: "`R` means the test failed and was re-run; it then passed. Without `--reruns` this test fails. You can also mark one test: `@pytest.mark.flaky(reruns=2, reruns_delay=1)`." },
      { type: "callout", tone: "interview", title: "Reruns are a bandage, not a cure", text: "Interviewers often ask how you handle flaky tests. Good answer: find the cause first (missing waits, shared data, test order, real race conditions in the app). Use reruns only for known, external instability, and **track** rerun counts. A test that needs reruns more and more often is a bug report waiting to be filed." },
      { type: "h", text: "pytest-html: a report you can share" },
      { type: "code", lang: "bash", command: "pytest -q --reruns 2 --html=report.html --self-contained-html", code: "pytest -q --reruns 2 --html=report.html --self-contained-html" },
      { type: "code", lang: "text", caption: "Sample output", code: py`R.....                                                                   [100%]
- Generated html report: file:///home/you/qa-project/report.html -
5 passed, 1 rerun in 2.07s` },
      { type: "p", text: "`report.html` shows every test with its result, duration, captured logs and errors, and can be opened in any browser or attached to a CI build. `--self-contained-html` puts everything in one file so it can be emailed or archived. (Many teams later move to Allure for richer reports; the idea is the same.)" },
      { type: "h", text: "Default options in pytest.ini" },
      { type: "code", lang: "text", caption: "pytest.ini", code: py`[pytest]
addopts = -ra --strict-markers --html=reports/report.html --self-contained-html
testpaths = tests
markers =
    smoke: fast checks run on every commit
    slow: long-running tests` },
      { type: "list", items: [
        "`addopts` adds these flags to every run, so you don't retype them.",
        "`-ra` prints a short summary of everything that didn't pass.",
        "`testpaths` tells pytest where to look for tests.",
      ] },
    ],
    keyPoints: [
      "pytest-xdist: -n 4 or -n auto runs tests in parallel. Tests must be independent.",
      "pytest-rerunfailures: --reruns N or @pytest.mark.flaky. Fix root causes first.",
      "pytest-html: --html=report.html --self-contained-html for a shareable report.",
      "Put standard flags in pytest.ini addopts.",
    ],
    practice: [
      { task: "Write `test_retry.py` with a module-level counter and a test marked `@pytest.mark.flaky(reruns=3)` that fails on its first two attempts and passes on the third. Running `pytest -q test_retry.py` should end with `1 passed, 2 rerun`.", lang: "python",
        file: "test_retry.py", pytestResult: "1 passed, 2 rerun",
        hint: "Same idea as test_search.py, but compare the counter with 3 and use the flaky marker instead of --reruns.",
        solution: py`import pytest

calls = {"n": 0}


@pytest.mark.flaky(reruns=3)
def test_third_time_lucky():
    calls["n"] += 1
    assert calls["n"] >= 3, f"attempt {calls['n']}"` },
    ],
    quiz: [
      { q: "What does `pytest -n auto` need installed?", options: ["pytest-html", "pytest-xdist", "pytest-rerunfailures", "Nothing extra"], answer: 1, why: "-n comes from pytest-xdist." },
      { q: "A test passes only with --reruns 3. What's the best next step?", options: ["Raise it to --reruns 5", "Investigate and fix the root cause", "Mark it skip", "Delete it"], answer: 1, why: "Reruns hide instability. Find out why it's flaky." },
      { q: "Which pytest.ini setting applies flags to every run?", options: ["testpaths", "markers", "addopts", "defaults"], answer: 2, why: "addopts is prepended to the command-line arguments." },
    ],
  },
];
