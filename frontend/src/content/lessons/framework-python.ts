import type { Lesson } from "../types";

// Framework Development course, module 3: the same framework built in Python with pytest.
// Browser code is marked `needs`; config, fixtures (with a fake driver), data-driven tests and the keyword engine are run by the checker.
const py = String.raw;
const SEL = "Selenium 4 + pytest (pip install selenium pytest)";

export const frameworkPython: Lesson[] = [
  {
    slug: "python-project-setup-venv-folders-and-pytest-ini",
    title: "Python project setup: venv, folders and pytest.ini",
    minutes: 10,
    objectives: ["Create a virtual environment and requirements file", "Lay out the framework folders", "Configure pytest with pytest.ini"],
    blocks: [
      { type: "p", text: "A Python framework needs three things before any test: an isolated **virtual environment**, a **requirements.txt** that pins libraries, and a **pytest.ini** that tells pytest where tests are and which markers exist." },
      { type: "code", lang: "bash", caption: "Create the project", code: "mkdir shop-tests && cd shop-tests\npython3 -m venv .venv\nsource .venv/bin/activate          # Windows: .venv\\Scripts\\activate\npip install -r requirements.txt" },
      { type: "code", lang: "text", caption: "requirements.txt", code: "selenium==4.21.0\npytest==8.2.2\npytest-xdist==3.6.1\npytest-html==4.1.1\nallure-pytest==2.13.5\nrequests==2.32.3\nPyYAML==6.0.1" },
      { type: "code", lang: "text", caption: "Folder layout", code: "shop-tests/\n├── pytest.ini\n├── requirements.txt\n├── config/\n│   ├── qa.yaml\n│   └── staging.yaml\n├── framework/\n│   ├── config.py          load settings\n│   ├── driver.py          create browsers\n│   ├── pages/             base_page.py, login_page.py, home_page.py\n│   ├── data.py            CSV / JSON readers\n│   └── keywords.py        keyword engine\n├── testdata/\n│   └── logins.csv\n└── tests/\n    ├── conftest.py        fixtures: config, driver, pages\n    ├── test_login.py\n    └── api/\n        └── test_products.py" },
      { type: "code", lang: "text", caption: "pytest.ini", code: "[pytest]\ntestpaths = tests\naddopts = -ra --strict-markers\nmarkers =\n    smoke: fast checks run on every pull request\n    regression: the full suite\nlog_cli = true\nlog_cli_level = INFO" },
      { type: "code", lang: "bash", caption: "Running it", code: "pytest                         # everything under tests/\npytest -m smoke                # only @pytest.mark.smoke tests\npytest --env staging -n 4      # custom option (later lesson) + 4 parallel workers" },
      { type: "callout", tone: "tip", title: "--strict-markers", text: "With `--strict-markers`, a typo like `@pytest.mark.smok` is an error instead of a silently unselected test. Register every marker in pytest.ini." },
    ],
    keyPoints: ["Use a venv and pin versions in requirements.txt.", "framework/ holds reusable code; tests/ holds tests and conftest.py.", "pytest.ini sets test paths, options and registered markers.", "Select suites with -m and run in parallel with -n (pytest-xdist)."],
    quiz: [
      { q: "Why register markers in pytest.ini and use --strict-markers?", options: ["To make tests faster", "So a misspelled marker fails instead of silently selecting nothing", "To enable parallel runs", "To install plugins"], answer: 1, why: "Strict markers turn typos into errors." },
      { q: "What does `pytest -m smoke` run?", options: ["Tests in a folder named smoke", "Tests marked @pytest.mark.smoke", "The fastest 10 tests", "Only failed tests"], answer: 1, why: "-m selects by marker expression." },
    ],
  },
  {
    slug: "python-config-and-environments",
    title: "Python config and environments",
    minutes: 10,
    objectives: ["Load per-environment settings", "Let environment variables override values", "Read secrets safely"],
    blocks: [
      { type: "p", text: "Keep one settings file per environment and a tiny loader. Environment variables override the file, which is how CI switches browser or headless mode. Here the files are inline so it runs anywhere; in the project they're `config/qa.yaml` and `config/staging.yaml` read with PyYAML." },
      { type: "code", lang: "python", code: py`import os
from dataclasses import dataclass

FILES = {   # real project: yaml.safe_load(open(f"config/{env}.yaml"))
    "qa": {"base_url": "https://qa.shop.example.com", "browser": "chrome", "timeout": 10, "headless": False},
    "staging": {"base_url": "https://staging.shop.example.com", "browser": "chrome", "timeout": 15, "headless": True},
}


@dataclass(frozen=True)
class Settings:
    base_url: str
    browser: str
    timeout: int
    headless: bool


def load_settings(env: str) -> Settings:
    if env not in FILES:
        raise ValueError(f"Unknown environment: {env}")
    values = dict(FILES[env])
    for key, current in values.items():                      # SHOP_BROWSER=firefox overrides browser
        override = os.environ.get(f"SHOP_{key.upper()}")
        if override is not None:
            values[key] = type(current)(override) if not isinstance(current, bool) else override.lower() == "true"
    return Settings(**values)


os.environ["SHOP_BROWSER"] = "firefox"          # what CI would set
s = load_settings("staging")
print(s.base_url)
print(s.browser, s.timeout, s.headless)` },
      { type: "code", lang: "text", caption: "Output", code: "https://staging.shop.example.com\nfirefox 15 True" },
      { type: "h", text: "Choosing the environment from the command line" },
      { type: "code", lang: "python", caption: "tests/conftest.py", needs: "pytest", code: py`import pytest
from framework.config import load_settings


def pytest_addoption(parser):
    parser.addoption("--env", default="qa", help="qa or staging")


@pytest.fixture(scope="session")
def settings(request):
    return load_settings(request.config.getoption("--env"))` },
      { type: "callout", tone: "warn", title: "Secrets", text: "Read passwords and tokens with `os.environ[\"SHOP_ADMIN_PASSWORD\"]` (a KeyError tells you at once it's missing). Never put them in YAML files that are committed to Git." },
      { type: "callout", tone: "tip", title: "Why a frozen dataclass?", text: "Settings shouldn't change during a run. `frozen=True` makes accidental assignment an error, and typed fields give autocomplete in your editor." },
    ],
    keyPoints: ["One settings file per environment, loaded once per session.", "Environment variables override the file (CI-friendly).", "A --env option chooses the environment.", "Secrets come from environment variables."],
    quiz: [
      { q: "How should a pytest framework let you choose staging from the command line?", options: ["Edit conftest.py", "Add a --env option with pytest_addoption and read it in a session fixture", "Rename the folder", "Use print"], answer: 1, why: "Custom options are added in conftest.py and read via request.config." },
      { q: "What scope suits a settings fixture?", options: ["function", "session", "class", "module"], answer: 1, why: "Settings are the same for the whole run, so load them once." },
    ],
  },
  {
    slug: "python-fixtures-and-conftest-layers",
    title: "Python fixtures and conftest layers",
    minutes: 14,
    objectives: ["Create and quit a browser with a yield fixture", "Layer fixtures: settings → driver → pages", "Share fixtures across folders with conftest.py"],
    blocks: [
      { type: "p", text: "In pytest, **fixtures replace BaseTest**. A fixture creates something, `yield`s it to the test, and cleans up afterwards. Fixtures can use other fixtures, so you build layers: settings → driver → page objects." },
      { type: "p", text: "To make this runnable without a browser, the project below uses a `FakeDriver`. Swap it for `webdriver.Chrome(...)` and nothing else changes." },
      { type: "code", lang: "python", file: "fake_driver.py", code: py`class FakeDriver:
    """Stands in for a Selenium WebDriver in this example."""
    opened = 0

    def __init__(self, browser):
        self.browser = browser
        self.url = None
        FakeDriver.opened += 1

    def get(self, url):
        self.url = url

    def quit(self):
        FakeDriver.opened -= 1
` },
      { type: "code", lang: "python", file: "conftest.py", code: py`import pytest
from fake_driver import FakeDriver


@pytest.fixture(scope="session")
def settings():
    return {"base_url": "https://qa.shop.example.com", "browser": "chrome"}


@pytest.fixture
def driver(settings):
    d = FakeDriver(settings["browser"])      # real: webdriver.Chrome(options=...)
    d.get(settings["base_url"])
    yield d                                  # the test runs here
    d.quit()                                 # always runs, even if the test failed


@pytest.fixture
def login_page(driver):
    return {"driver": driver, "path": "/login"}  # real: LoginPage(driver)
` },
      { type: "code", lang: "python", file: "test_fixtures.py", command: "pytest -q test_fixtures.py", code: py`from fake_driver import FakeDriver


def test_driver_opens_base_url(driver):
    assert driver.url == "https://qa.shop.example.com"


def test_each_test_gets_a_fresh_driver(driver):
    assert FakeDriver.opened == 1            # the previous test's driver was quit


def test_page_fixture_uses_the_same_driver(login_page, driver):
    assert login_page["driver"] is driver    # one driver per test, shared by its fixtures
` },
      { type: "code", lang: "text", caption: "Output", code: "...                                                                      [100%]\n3 passed in 0.01s" },
      { type: "h", text: "Where conftest.py files go" },
      { type: "list", items: [
        "`tests/conftest.py`: fixtures for every test (settings, driver, screenshot hook).",
        "`tests/api/conftest.py`: fixtures only API tests need (an authenticated `requests.Session`).",
        "pytest finds them automatically; never import a conftest.py yourself.",
      ] },
      { type: "h", text: "Fixture scope" },
      { type: "table", head: ["Scope", "Created", "Good for"], rows: [
        ["function (default)", "Once per test", "Browsers, so tests don't leak state"],
        ["class / module", "Once per class or file", "Expensive read-only setup"],
        ["session", "Once per run", "Settings, an API token, a test database"],
      ] },
      { type: "callout", tone: "interview", title: "Fixtures vs setup methods", text: "“Fixtures are requested by name, so each test declares exactly what it needs; they compose (driver uses settings); yield gives guaranteed teardown; and scope controls how often they're built. That's more flexible than one BaseTest with @BeforeMethod.”" },
    ],
    keyPoints: ["A yield fixture is setup + teardown in one place.", "Fixtures depend on fixtures: settings → driver → pages.", "conftest.py shares fixtures with every test below its folder.", "Browsers are function-scoped; settings are session-scoped."],
    quiz: [
      { q: "In a yield fixture, when does the code after `yield` run?", options: ["Before the test", "After the test, even if it failed", "Only if the test passed", "Never"], answer: 1, why: "Code after yield is teardown and always runs." },
      { q: "Which scope should a WebDriver fixture usually have?", options: ["session", "function", "package", "module"], answer: 1, why: "A fresh browser per test keeps tests independent." },
    ],
  },
  {
    slug: "python-page-objects",
    title: "Python page objects",
    minutes: 11,
    objectives: ["Write a BasePage with explicit waits", "Write page classes with private locators", "Use page fixtures in tests"],
    blocks: [
      { type: "p", text: "Python page objects follow the same rules as in Java: locators and actions in the page, assertions in the test, and every action waits through one helper." },
      { type: "code", lang: "python", caption: "framework/pages/base_page.py", needs: SEL, code: py`from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


class BasePage:
    def __init__(self, driver, timeout=10):
        self.driver = driver
        self.wait = WebDriverWait(driver, timeout)

    def _visible(self, locator):
        return self.wait.until(EC.visibility_of_element_located(locator))

    def _click(self, locator):
        self.wait.until(EC.element_to_be_clickable(locator)).click()

    def _type(self, locator, text):
        el = self._visible(locator)
        el.clear()
        el.send_keys(text)

    def _text(self, locator):
        return self._visible(locator).text` },
      { type: "code", lang: "python", caption: "framework/pages/login_page.py", needs: SEL, code: py`from selenium.webdriver.common.by import By
from framework.pages.base_page import BasePage
from framework.pages.home_page import HomePage


class LoginPage(BasePage):
    _EMAIL = (By.ID, "email")
    _PASSWORD = (By.ID, "password")
    _SUBMIT = (By.CSS_SELECTOR, "button[type='submit']")
    _ERROR = (By.CSS_SELECTOR, "[role='alert']")

    def login_as(self, email, password) -> HomePage:
        self._type(self._EMAIL, email)
        self._type(self._PASSWORD, password)
        self._click(self._SUBMIT)
        return HomePage(self.driver)

    def login_expecting_error(self, email, password) -> "LoginPage":
        self._type(self._EMAIL, email)
        self._type(self._PASSWORD, password)
        self._click(self._SUBMIT)
        return self

    @property
    def error(self):
        return self._text(self._ERROR)` },
      { type: "code", lang: "python", caption: "tests/test_login.py", needs: SEL, code: py`import pytest
from framework.pages.login_page import LoginPage


@pytest.fixture
def login_page(driver):
    return LoginPage(driver)


@pytest.mark.smoke
def test_valid_user_sees_welcome(login_page):
    home = login_page.login_as("priya@example.com", "Secret123!")
    assert home.heading == "Welcome, Priya"


def test_wrong_password_shows_error(login_page):
    page = login_page.login_expecting_error("priya@example.com", "wrong")
    assert page.error == "Invalid email or password"` },
      { type: "callout", tone: "tip", title: "The leading underscore", text: "Python has no `private`, so the convention is a leading underscore: `_EMAIL`, `_click`. It tells everyone “tests shouldn't touch this”." },
      { type: "callout", tone: "tip", title: "Playwright instead of Selenium?", text: "The structure is identical; the BasePage gets simpler because Playwright locators wait by themselves: `self.page.get_by_label(\"Email\").fill(email)`. See the Playwright course for its fixtures (`page`, `context`)." },
    ],
    keyPoints: ["BasePage wraps WebDriverWait; pages call _click/_type/_text.", "Locators are class constants with a leading underscore.", "Actions return the next page object.", "Tests receive pages from fixtures and assert on what they return."],
    quiz: [
      { q: "How does Python signal that a page's locator shouldn't be used by tests?", options: ["The private keyword", "A leading underscore, like _EMAIL", "Upper-case names", "A decorator"], answer: 1, why: "A leading underscore is the convention for internal members." },
      { q: "In a pytest framework, how does a test usually get a LoginPage?", options: ["It creates the browser itself", "From a fixture that takes the driver fixture", "From a global variable", "From pytest.ini"], answer: 1, why: "Page fixtures build on the driver fixture." },
    ],
  },
  {
    slug: "python-data-driven-tests-parametrize-json-and-csv",
    title: "Python data-driven tests: parametrize, JSON and CSV",
    minutes: 12,
    objectives: ["Run one test with many rows using parametrize", "Load rows from CSV and JSON", "Give each row a readable id"],
    blocks: [
      { type: "p", text: "`@pytest.mark.parametrize` is pytest's DataProvider. Load rows from a file at import time and pass them in; `ids=` makes each row readable in the report." },
      { type: "code", lang: "text", file: "logins.csv", code: "email,password,expected\npriya@example.com,Secret123!,\"Welcome, Priya\"\npriya@example.com,wrong,Invalid email or password\n,Secret123!,Email is required\n" },
      { type: "code", lang: "python", file: "login_rules.py", code: py`def login_message(email, password):
    """Stand-in for the app: what the login page would say."""
    if not email:
        return "Email is required"
    if password != "Secret123!":
        return "Invalid email or password"
    return "Welcome, Priya"
` },
      { type: "code", lang: "python", file: "test_login_data.py", command: "pytest -v test_login_data.py", code: py`import csv
import pytest
from login_rules import login_message


def read_rows(path):
    with open(path, newline="") as f:
        return list(csv.DictReader(f))       # handles the quoted "Welcome, Priya"


ROWS = read_rows("logins.csv")


@pytest.mark.parametrize("row", ROWS, ids=lambda r: r["expected"])
def test_login_message(row):
    assert login_message(row["email"], row["password"]) == row["expected"]
` },
      { type: "code", lang: "text", caption: "Output", code: "============================= test session starts ==============================\ncollecting ... collected 3 items\n\ntest_login_data.py::test_login_message[Welcome, Priya] PASSED            [ 33%]\ntest_login_data.py::test_login_message[Invalid email or password] PASSED [ 66%]\ntest_login_data.py::test_login_message[Email is required] PASSED         [100%]\n\n============================== 3 passed in 0.01s ===============================" },
      { type: "h", text: "JSON for nested data" },
      { type: "code", lang: "python", needs: "pytest", code: py`import json
import pytest

with open("testdata/users.json") as f:
    USERS = json.load(f)


@pytest.mark.parametrize("user", USERS, ids=lambda u: u["name"])
def test_checkout_address(user, checkout_page):
    checkout_page.fill_address(user["address"])
    assert checkout_page.postcode_error == user["expected_error"]` },
      { type: "callout", tone: "tip", title: "Paths", text: "Paths in tests are relative to where pytest is started. Build them from the test file instead to be safe: `Path(__file__).parent / \"testdata\" / \"logins.csv\"`." },
      { type: "callout", tone: "interview", title: "parametrize vs a loop", text: "“A loop inside one test stops at the first failing row and reports one result. parametrize creates one test per row, so every row runs, is reported separately and can be rerun on its own.”" },
    ],
    keyPoints: ["parametrize turns rows into separate tests.", "csv.DictReader handles quoted commas; json.load for nested data.", "ids= makes each row readable in reports.", "Build data paths from __file__."],
    quiz: [
      { q: "Why is parametrize better than looping over rows inside one test?", options: ["It's shorter", "Each row becomes its own test, so all rows run and report separately", "Loops are not allowed", "It runs faster"], answer: 1, why: "A loop stops at the first assertion failure." },
      { q: "Which reader copes with a quoted value containing a comma?", options: ["line.split(',')", "csv.DictReader", "str.partition", "json.loads"], answer: 1, why: "The csv module understands quoting." },
    ],
  },
  {
    slug: "python-keyword-driven-layer",
    title: "Python keyword-driven layer",
    minutes: 10,
    objectives: ["Register keywords with a decorator", "Run a table of steps and stop at the first failure", "Know when to use Robot Framework instead"],
    blocks: [
      { type: "p", text: "Python makes a keyword engine short: a decorator registers each keyword function in a dictionary, and the runner looks up each row's keyword by name." },
      { type: "code", lang: "python", code: py`KEYWORDS = {}


def keyword(name):
    def register(fn):
        KEYWORDS[name] = fn
        return fn
    return register


app = {"page": None, "fields": {}}       # a fake app instead of a browser


@keyword("Open Page")
def open_page(target, value):
    app["page"] = target


@keyword("Type Text")
def type_text(target, value):
    app["fields"][target] = value


@keyword("Click")
def click(target, value):
    if target == "login" and app["fields"].get("password") == "Secret123!":
        app["page"] = "home"
        app["fields"]["heading"] = "Welcome, Priya"


@keyword("Verify Text")
def verify_text(target, value):
    actual = app["fields"].get(target)
    assert actual == value, f"{target}: expected {value!r} but was {actual!r}"


def run(steps):
    for n, (kw, target, value) in enumerate(steps, 1):
        if kw not in KEYWORDS:
            print(f"step {n} FAIL unknown keyword {kw!r}")
            return False
        try:
            KEYWORDS[kw](target, value)
        except AssertionError as e:
            print(f"step {n} FAIL {e}")
            return False
        print(f"step {n} PASS {kw} {target}")
    return True


test = [
    ("Open Page", "login", ""),
    ("Type Text", "email", "priya@example.com"),
    ("Type Text", "password", "Secret123!"),
    ("Click", "login", ""),
    ("Verify Text", "heading", "Welcome, Priya"),
]
print("TEST PASSED" if run(test) else "TEST FAILED")` },
      { type: "code", lang: "text", caption: "Output", code: "step 1 PASS Open Page login\nstep 2 PASS Type Text email\nstep 3 PASS Type Text password\nstep 4 PASS Click login\nstep 5 PASS Verify Text heading\nTEST PASSED" },
      { type: "callout", tone: "tip", title: "This is how Robot Framework works inside", text: "Robot Framework maps keyword names in `.robot` files to Python functions in libraries, much like this dictionary. Instead of maintaining your own engine, most Python teams use Robot Framework when they want keyword-driven tests (module 5)." },
    ],
    keyPoints: ["A decorator registers keyword functions by name.", "The runner looks up each row and stops at the first failure.", "Report the failing step number and message.", "Robot Framework is the ready-made version of this idea."],
    quiz: [
      { q: "In the engine above, what does the @keyword(\"Click\") decorator do?", options: ["Runs click immediately", "Stores the function in KEYWORDS under the name Click", "Creates a test", "Opens a browser"], answer: 1, why: "It registers the function so rows can call it by name." },
      { q: "Which ready-made Python tool follows the same keyword idea?", options: ["pytest-xdist", "Robot Framework", "requests", "Allure"], answer: 1, why: "Robot Framework maps keyword names to library functions." },
    ],
  },
  {
    slug: "python-logging-screenshots-and-reports",
    title: "Python logging, screenshots and reports",
    minutes: 11,
    objectives: ["Log framework actions with the logging module", "Save a screenshot when a test fails", "Produce HTML and Allure reports"],
    blocks: [
      { type: "p", text: "Use the standard `logging` module in page objects and helpers, and a pytest **hook** to capture evidence on failure. pytest shows captured logs next to the failing test automatically." },
      { type: "code", lang: "python", caption: "Logging in the BasePage", needs: SEL, code: py`import logging

log = logging.getLogger(__name__)


class BasePage:
    def _click(self, locator):
        log.info("click %s", locator)
        self.wait.until(EC.element_to_be_clickable(locator)).click()` },
      { type: "code", lang: "python", caption: "tests/conftest.py: screenshot on failure", needs: SEL, code: py`import pytest
from pathlib import Path


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    report = outcome.get_result()
    if report.when == "call" and report.failed and "driver" in item.fixturenames:
        driver = item.funcargs["driver"]
        folder = Path("reports/screenshots")
        folder.mkdir(parents=True, exist_ok=True)
        driver.save_screenshot(str(folder / f"{item.name}.png"))` },
      { type: "h", text: "Reports" },
      { type: "code", lang: "bash", caption: "Two common choices", code: "pytest --html=reports/report.html --self-contained-html   # pytest-html: one file\npytest --alluredir=reports/allure                          # allure-pytest\nallure serve reports/allure" },
      { type: "list", items: [
        "With Allure, attach the screenshot in the same hook: `allure.attach(driver.get_screenshot_as_png(), name=item.name, attachment_type=allure.attachment_type.PNG)`.",
        "Mark steps with `with allure.step(\"Log in as Priya\"):` so the report reads like the scenario.",
        "Keep logs at INFO for actions and DEBUG for details; CI can raise the level when needed.",
      ] },
      { type: "callout", tone: "interview", title: "Why a hook and not try/except?", text: "“pytest_runtest_makereport sees every test's result in one place, so screenshots happen for all failures without try/except in each test, and only for the test phase, not setup errors.”" },
    ],
    keyPoints: ["Use logging, not print, in framework code.", "pytest_runtest_makereport captures screenshots on failure for every test.", "pytest-html for a single file; Allure for rich, shareable reports.", "allure.step makes reports read like the scenario."],
    quiz: [
      { q: "Which pytest hook is commonly used to take screenshots on failure?", options: ["pytest_addoption", "pytest_runtest_makereport", "pytest_configure", "pytest_collection"], answer: 1, why: "It receives each phase's report, so you can react to failures." },
      { q: "What does `pytest --alluredir=reports/allure` produce?", options: ["A finished HTML report", "Raw Allure results that `allure serve` turns into a report", "Screenshots", "A JUnit XML only"], answer: 1, why: "Allure results are rendered by the Allure command-line tool." },
    ],
  },
];
