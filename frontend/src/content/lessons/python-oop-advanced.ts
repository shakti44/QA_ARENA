import type { Lesson } from "../types";

const py = String.raw;

export const pythonOopAdvanced: Lesson[] = [
  /* ───────────── Polymorphism ───────────── */
  {
    slug: "polymorphism-and-duck-typing",
    title: "Polymorphism and duck typing",
    minutes: 12,
    objectives: [
      "Call the same method on different classes and get class-specific behaviour",
      "Explain duck typing",
      "Use operator overloading with dunder methods",
    ],
    blocks: [
      { type: "p", text: "**Polymorphism** means “many forms”: one interface, many implementations. Code that calls `driver.start()` shouldn't care whether the driver is Chrome, Firefox or a mobile emulator. Each class does the right thing for itself." },
      { type: "code", lang: "python", code: py`class ChromeDriver:
    def start(self):
        return "Chrome started with --headless=new"

class FirefoxDriver:
    def start(self):
        return "Firefox started with -headless"

class AndroidDriver:
    def start(self):
        return "Emulator Pixel_7 booted"

for driver in [ChromeDriver(), FirefoxDriver(), AndroidDriver()]:
    print(driver.start())` },
      { type: "code", lang: "text", caption: "Output", code: py`Chrome started with --headless=new
Firefox started with -headless
Emulator Pixel_7 booted` },
      { type: "h", text: "Polymorphism through inheritance" },
      { type: "p", text: "Most often, a parent defines the method and each child overrides it. The calling code only knows about the parent type." },
      { type: "code", lang: "python", code: py`class Notifier:
    def send(self, message):
        raise NotImplementedError

class EmailNotifier(Notifier):
    def send(self, message):
        return f"Email: {message}"

class SlackNotifier(Notifier):
    def send(self, message):
        return f"Slack #qa: {message}"

def report_failure(notifier, test):
    print(notifier.send(f"{test} failed"))     # works for ANY notifier

report_failure(EmailNotifier(), "test_checkout")
report_failure(SlackNotifier(), "test_checkout")` },
      { type: "h", text: "Duck typing" },
      { type: "p", text: "“If it walks like a duck and quacks like a duck, it's a duck.” Python doesn't check an object's type before calling a method; it just needs the method to exist. Unrelated classes can be used interchangeably if they share method names. That's how test **fakes** and **mocks** stand in for real services." },
      { type: "code", lang: "python", code: py`class RealPaymentGateway:
    def charge(self, amount):
        return {"status": "approved", "amount": amount}   # imagine a real HTTP call

class FakePaymentGateway:                 # NOT a subclass, just the same method
    def __init__(self):
        self.calls = []

    def charge(self, amount):
        self.calls.append(amount)
        return {"status": "approved", "amount": amount}

def checkout(gateway, total):
    result = gateway.charge(total)
    return result["status"] == "approved"

fake = FakePaymentGateway()
print(checkout(fake, 499))
print("Gateway was called with:", fake.calls)` },
      { type: "code", lang: "text", caption: "Output", code: py`True
Gateway was called with: [499]` },
      { type: "h", text: "Operator overloading" },
      { type: "p", text: "Built-in operators are polymorphic too: `+` adds numbers but joins strings. Your classes can support operators by defining dunder methods such as `__eq__`, `__lt__`, `__add__` and `__len__`." },
      { type: "code", lang: "python", code: py`class Money:
    def __init__(self, amount, currency="INR"):
        self.amount = amount
        self.currency = currency

    def __add__(self, other):
        return Money(self.amount + other.amount, self.currency)

    def __eq__(self, other):
        return self.amount == other.amount and self.currency == other.currency

    def __repr__(self):
        return f"Money({self.amount}, {self.currency!r})"

cart = Money(2499) + Money(799)
print(cart)
print(cart == Money(3298))        # assertions read naturally` },
      { type: "code", lang: "text", caption: "Output", code: py`Money(3298, 'INR')
True` },
      { type: "callout", tone: "interview", title: "Overloading vs overriding", text: "**Overriding**: a child redefines a parent's method (runtime polymorphism). **Overloading** in Java means several methods with the same name but different parameters. Python doesn't support that directly; it uses default and variable arguments instead. Python's “operator overloading” means defining dunder methods." },
    ],
    keyPoints: [
      "Polymorphism: one method name, behaviour chosen by the object's class.",
      "Child classes override parent methods to specialise behaviour.",
      "Duck typing: if an object has the needed method, it can be used. This is how fakes work.",
      "Dunder methods (__add__, __eq__, __len__) make operators work on your classes.",
    ],
    practice: [
      { task: "Create classes `Circle(r)` and `Square(side)`, each with `area()`. Loop over `[Circle(1), Square(3)]` and print each area rounded to 2 decimals: `3.14` and `9`.", lang: "python",
        solution: py`import math

class Circle:
    def __init__(self, r):
        self.r = r

    def area(self):
        return math.pi * self.r ** 2

class Square:
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

for shape in [Circle(1), Square(3)]:
    print(round(shape.area(), 2))`,
        output: py`3.14
9` },
      { task: "Give a class `Version(major, minor)` a `__lt__` method so versions can be sorted. Sort `[Version(2, 1), Version(1, 9), Version(2, 0)]` and print them as `1.9 2.0 2.1`.", lang: "python",
        hint: "Compare (self.major, self.minor) < (other.major, other.minor). Tuples compare item by item.",
        solution: py`class Version:
    def __init__(self, major, minor):
        self.major = major
        self.minor = minor

    def __lt__(self, other):
        return (self.major, self.minor) < (other.major, other.minor)

    def __str__(self):
        return f"{self.major}.{self.minor}"

versions = sorted([Version(2, 1), Version(1, 9), Version(2, 0)])
print(" ".join(str(v) for v in versions))`,
        output: "1.9 2.0 2.1" },
    ],
    quiz: [
      { q: "A function calls `obj.send(msg)` without checking obj's type. This relies on…", options: ["Encapsulation", "Duck typing", "Static typing", "Recursion"], answer: 1, why: "Any object with a send method works." },
      { q: "Which dunder method makes `a == b` compare your objects by value?", options: ["__init__", "__eq__", "__str__", "__cmp__"], answer: 1, why: "== calls __eq__." },
    ],
  },

  /* ───────────── Encapsulation ───────────── */
  {
    slug: "encapsulation-protected-and-private",
    title: "Encapsulation: protected and private",
    minutes: 12,
    objectives: [
      "Explain encapsulation and why it protects an object's state",
      "Use the _protected and __private naming conventions",
      "Control access with @property getters and setters",
    ],
    blocks: [
      { type: "p", text: "**Encapsulation** means keeping an object's data and the rules about it together, and hiding the internals. Callers use the public methods; they can't push the object into an invalid state, like a negative bank balance or a timeout of −5 seconds." },
      { type: "h", text: "Python's three levels" },
      { type: "table", head: ["Name", "Meaning", "Enforced?"], rows: [
        ["`name`", "Public: use freely", "n/a"],
        ["`_name`", "Protected: internal, for the class and its children", "No, a convention only"],
        ["`__name`", "Private: hidden from outside and from subclasses", "Partly, via name mangling"],
      ] },
      { type: "code", lang: "python", code: py`class Session:
    def __init__(self, user, token):
        self.user = user            # public
        self._retries = 0           # protected: "please don't touch"
        self.__token = token        # private

    def auth_header(self):
        return {"Authorization": f"Bearer {self.__token}"}

s = Session("qa_user", "abc123")
print(s.user, s._retries)
print(s.auth_header())
try:
    print(s.__token)
except AttributeError as e:
    print("AttributeError:", e)
print(s._Session__token)            # name mangling: still reachable, deliberately awkward` },
      { type: "code", lang: "text", caption: "Output", code: py`qa_user 0
{'Authorization': 'Bearer abc123'}
AttributeError: 'Session' object has no attribute '__token'
abc123` },
      { type: "callout", tone: "tip", title: "“We're all consenting adults”", text: "Unlike Java's `private`, Python doesn't truly lock data away. Underscores signal intent, and good code respects them. Use a single underscore for most internals; double underscores mainly avoid name clashes in subclasses." },
      { type: "h", text: "Properties: controlled access" },
      { type: "p", text: "`@property` lets you keep simple attribute syntax (`config.timeout`) while running validation code behind it. You get Java-style getters and setters without the clutter." },
      { type: "code", lang: "python", code: py`class WaitConfig:
    def __init__(self, timeout):
        self.timeout = timeout          # goes through the setter below

    @property
    def timeout(self):                  # getter
        return self._timeout

    @timeout.setter
    def timeout(self, value):           # setter with validation
        if value <= 0:
            raise ValueError("timeout must be positive")
        self._timeout = value

    @property
    def timeout_ms(self):               # read-only, calculated
        return self._timeout * 1000

cfg = WaitConfig(10)
cfg.timeout = 15
print(cfg.timeout, cfg.timeout_ms)
try:
    cfg.timeout = -1
except ValueError as e:
    print("Rejected:", e)
print(cfg.timeout)                      # unchanged` },
      { type: "code", lang: "text", caption: "Output", code: py`15 15000
Rejected: timeout must be positive
15` },
      { type: "callout", tone: "interview", title: "Encapsulation in page objects", text: "In a page object, **locators are internal** (`_username_field`) and **actions are public** (`login()`). When the UI changes, you update one locator inside the class and no test needs editing." },
    ],
    keyPoints: [
      "Encapsulation bundles data with the rules that protect it.",
      "_name is protected by convention; __name is name-mangled to _Class__name.",
      "@property gives validated, attribute-style access.",
      "A property without a setter is read-only.",
    ],
    practice: [
      { task: "Write a class `Thermostat` with a property `temperature` that only accepts values from 10 to 30 (raise ValueError otherwise). Set it to 22, print it, then try 35 and print the error message.", lang: "python",
        solution: py`class Thermostat:
    def __init__(self, temperature=20):
        self.temperature = temperature

    @property
    def temperature(self):
        return self._temperature

    @temperature.setter
    def temperature(self, value):
        if not 10 <= value <= 30:
            raise ValueError("temperature must be between 10 and 30")
        self._temperature = value

t = Thermostat()
t.temperature = 22
print(t.temperature)
try:
    t.temperature = 35
except ValueError as e:
    print(e)`,
        output: py`22
temperature must be between 10 and 30` },
    ],
    quiz: [
      { q: "Inside class `Api`, `self.__key` is stored as…", options: ["__key", "_key", "_Api__key", "It's deleted"], answer: 2, why: "Name mangling prefixes the class name." },
      { q: "What does `@property` without a setter give you?", options: ["A writable attribute", "A read-only attribute", "A static method", "A private method"], answer: 1, why: "Assigning to it raises AttributeError." },
    ],
  },

  /* ───────────── Abstraction ───────────── */
  {
    slug: "abstraction-with-abstract-base-classes",
    title: "Abstraction with abstract base classes",
    minutes: 11,
    objectives: [
      "Explain abstraction: what something does, not how",
      "Define abstract base classes with abc.ABC and @abstractmethod",
      "Use an ABC to enforce a contract across implementations",
    ],
    blocks: [
      { type: "p", text: "**Abstraction** means exposing only what something does and hiding how it does it. A test calls `reporter.publish(results)`; it shouldn't care whether that writes HTML, posts to Slack or uploads to a dashboard." },
      { type: "p", text: "An **abstract base class** (ABC) defines that contract: a list of methods every implementation **must** provide. You can't create an object from the ABC itself, and a subclass that forgets a required method can't be created either. The mistake surfaces immediately, not halfway through a test run." },
      { type: "code", lang: "python", code: py`from abc import ABC, abstractmethod

class Reporter(ABC):
    @abstractmethod
    def publish(self, passed, failed):
        """Send a test summary somewhere."""

    def summary(self, passed, failed):          # normal methods are allowed too
        return f"{passed} passed, {failed} failed"

class ConsoleReporter(Reporter):
    def publish(self, passed, failed):
        print("[console]", self.summary(passed, failed))

class HtmlReporter(Reporter):
    def publish(self, passed, failed):
        print(f"[html] <p>{self.summary(passed, failed)}</p>")

for r in [ConsoleReporter(), HtmlReporter()]:
    r.publish(41, 2)` },
      { type: "code", lang: "text", caption: "Output", code: py`[console] 41 passed, 2 failed
[html] <p>41 passed, 2 failed</p>` },
      { type: "h", text: "The contract is enforced" },
      { type: "code", lang: "python", code: py`from abc import ABC, abstractmethod

class Reporter(ABC):
    @abstractmethod
    def publish(self, passed, failed): ...

class BrokenReporter(Reporter):
    def send(self, passed, failed):             # wrong name: publish is missing
        print("sent")

for cls in [Reporter, BrokenReporter]:
    try:
        cls()
    except TypeError as e:
        print("TypeError:", e)` },
      { type: "code", lang: "text", caption: "Output", code: py`TypeError: Can't instantiate abstract class Reporter without an implementation for abstract method 'publish'
TypeError: Can't instantiate abstract class BrokenReporter without an implementation for abstract method 'publish'` },
      { type: "table", head: ["", "Abstract base class", "Normal base class"], rows: [
        ["Can be instantiated?", "No", "Yes"],
        ["Forces subclasses to implement methods?", "Yes, at creation time", "No; a missing override only fails when called"],
        ["Can have normal methods?", "Yes", "Yes"],
      ] },
      { type: "callout", tone: "interview", title: "Abstraction vs encapsulation", text: "**Abstraction** is about design: show *what*, hide *how* (an interface). **Encapsulation** is about protection: keep data and its rules together and restrict direct access. Java uses `abstract` classes and `interface`; Python uses `abc.ABC`." },
    ],
    keyPoints: [
      "Abstraction exposes what an object does and hides how.",
      "Inherit from ABC and mark required methods with @abstractmethod.",
      "ABCs can't be instantiated; incomplete subclasses fail on creation.",
      "ABCs may also contain shared, normal methods.",
    ],
    practice: [
      { task: "Define an ABC `DataSource` with an abstract method `load()`. Implement `ListSource(items)` whose `load()` returns the items, and `CsvTextSource(text)` whose `load()` splits a comma-separated string. Print `load()` for `ListSource([\"a\", \"b\"])` and `CsvTextSource(\"x,y,z\")`.", lang: "python",
        solution: py`from abc import ABC, abstractmethod

class DataSource(ABC):
    @abstractmethod
    def load(self):
        ...

class ListSource(DataSource):
    def __init__(self, items):
        self.items = items

    def load(self):
        return self.items

class CsvTextSource(DataSource):
    def __init__(self, text):
        self.text = text

    def load(self):
        return self.text.split(",")

print(ListSource(["a", "b"]).load())
print(CsvTextSource("x,y,z").load())`,
        output: py`['a', 'b']
['x', 'y', 'z']` },
    ],
    quiz: [
      { q: "What happens when you call `Reporter()` on an ABC with an abstract method?", options: ["It returns None", "TypeError", "It works", "SyntaxError"], answer: 1, why: "Abstract classes can't be instantiated." },
      { q: "Which module provides abstract base classes?", options: ["abstract", "abc", "typing", "interface"], answer: 1, why: "from abc import ABC, abstractmethod." },
    ],
  },

  /* ───────────── Mini project ───────────── */
  {
    slug: "mini-project-a-page-object-in-python",
    title: "Mini project: a page object in Python",
    minutes: 25,
    objectives: [
      "Combine all four OOP pillars in one small framework",
      "Build a BasePage and page objects following the Page Object Model",
      "Write tests that read like user stories",
    ],
    blocks: [
      { type: "p", text: "Time to put the module together by building the core of a real automation framework: the **Page Object Model (POM)**. Each page of the app becomes a class. Locators stay inside the class; tests call meaningful methods like `login_as(...)`." },
      { type: "callout", tone: "tip", title: "No browser needed (yet)", text: "To keep this runnable right here, we use a tiny **fake driver** that simulates a web app in memory. In the Selenium and Playwright tracks you'll swap it for a real browser driver, and the page objects barely change. That's the point of the pattern." },
      { type: "h", text: "Step 1: a fake driver" },
      { type: "p", text: "It has the same kind of methods a real driver has: open a URL, type into a field, click, read text." },
      { type: "h", text: "Step 2: BasePage (abstraction + inheritance)" },
      { type: "p", text: "Common behaviour goes in an abstract `BasePage`. Every page must say how to check it has loaded." },
      { type: "h", text: "Step 3: page objects (encapsulation)" },
      { type: "p", text: "Locators are protected attributes; public methods describe user actions and return the **next page object**, so tests flow naturally." },
      { type: "h", text: "Step 4: tests" },
      { type: "code", lang: "python", caption: "pom_demo.py", code: py`from abc import ABC, abstractmethod

# ── Step 1: fake driver ─────────────────────────────────────────
class FakeDriver:
    USERS = {"qa_user": "Valid#1"}

    def __init__(self):
        self.url = None
        self.fields = {}
        self.text = {}

    def get(self, url):
        self.url = url
        self.fields, self.text = {}, {}
        if url == "/login":
            self.text["h1"] = "Sign in"
        elif url == "/dashboard":
            self.text["h1"] = "Dashboard"

    def type(self, locator, value):
        self.fields[locator] = value

    def click(self, locator):
        if locator == "#sign-in":
            user, pwd = self.fields.get("#username", ""), self.fields.get("#password", "")
            if self.USERS.get(user) == pwd:
                self.get("/dashboard")
                self.text["#welcome"] = f"Welcome, {user}"
            else:
                self.text["#error"] = "Invalid username or password"

    def read(self, locator):
        return self.text.get(locator, "")

# ── Step 2: base page ───────────────────────────────────────────
class BasePage(ABC):
    path = "/"

    def __init__(self, driver):
        self._driver = driver

    def open(self):
        self._driver.get(self.path)
        return self

    @abstractmethod
    def is_loaded(self):
        ...

    def heading(self):
        return self._driver.read("h1")

# ── Step 3: page objects ────────────────────────────────────────
class LoginPage(BasePage):
    path = "/login"
    _username = "#username"
    _password = "#password"
    _submit = "#sign-in"
    _error = "#error"

    def is_loaded(self):
        return self.heading() == "Sign in"

    def login_as(self, user, password):
        self._driver.type(self._username, user)
        self._driver.type(self._password, password)
        self._driver.click(self._submit)
        if self._driver.url == DashboardPage.path:
            return DashboardPage(self._driver)
        return self

    def error_message(self):
        return self._driver.read(self._error)

class DashboardPage(BasePage):
    path = "/dashboard"

    def is_loaded(self):
        return self.heading() == "Dashboard"

    def welcome_text(self):
        return self._driver.read("#welcome")

# ── Step 4: tests ───────────────────────────────────────────────
def test_valid_login():
    page = LoginPage(FakeDriver()).open()
    assert page.is_loaded()
    dashboard = page.login_as("qa_user", "Valid#1")
    assert isinstance(dashboard, DashboardPage)
    assert dashboard.welcome_text() == "Welcome, qa_user"

def test_invalid_password():
    page = LoginPage(FakeDriver()).open()
    result = page.login_as("qa_user", "wrong")
    assert isinstance(result, LoginPage)
    assert result.error_message() == "Invalid username or password"

for test in [test_valid_login, test_invalid_password]:
    try:
        test()
        print(f"PASS {test.__name__}")
    except AssertionError:
        print(f"FAIL {test.__name__}")` },
      { type: "code", lang: "text", caption: "Output", code: py`PASS test_valid_login
PASS test_invalid_password` },
      { type: "h", text: "Where each pillar shows up" },
      { type: "table", head: ["Pillar", "In this project"], rows: [
        ["Abstraction", "`BasePage` is abstract; every page must implement `is_loaded()`"],
        ["Inheritance", "`LoginPage` and `DashboardPage` reuse `open()` and `heading()`"],
        ["Encapsulation", "Locators like `_username` stay inside the page; tests never see them"],
        ["Polymorphism", "`page.is_loaded()` does the right check for whichever page it is"],
      ] },
      { type: "callout", tone: "interview", title: "Explaining POM in an interview", text: "“Each page is a class. Locators are private to the page and actions are public methods that return the next page. Tests read like user journeys, and a UI change means editing one class, not every test.” Then mention a BasePage for shared waits and screenshots." },
    ],
    keyPoints: [
      "Page Object Model: one class per page, locators inside, actions as methods.",
      "Methods that navigate return the next page object.",
      "A BasePage holds shared behaviour; abstract methods enforce a contract.",
      "Tests stay short and readable; UI changes touch only page classes.",
    ],
    practice: [
      { task: "Extend the project: add a `logout()` method to `DashboardPage` that opens `/login` and returns a `LoginPage`, plus a test `test_logout` asserting the returned page `is_loaded()`. Print `PASS test_logout`. (Copy the code from the lesson into the editor, then add your parts.)", lang: "python",
        hint: "logout() can call self._driver.get(LoginPage.path) and return LoginPage(self._driver).",
        solution: py`from abc import ABC, abstractmethod

class FakeDriver:
    USERS = {"qa_user": "Valid#1"}

    def __init__(self):
        self.url = None
        self.fields, self.text = {}, {}

    def get(self, url):
        self.url = url
        self.fields, self.text = {}, {}
        self.text["h1"] = {"/login": "Sign in", "/dashboard": "Dashboard"}.get(url, "")

    def type(self, locator, value):
        self.fields[locator] = value

    def click(self, locator):
        if locator == "#sign-in":
            user, pwd = self.fields.get("#username", ""), self.fields.get("#password", "")
            if self.USERS.get(user) == pwd:
                self.get("/dashboard")
            else:
                self.text["#error"] = "Invalid username or password"

    def read(self, locator):
        return self.text.get(locator, "")

class BasePage(ABC):
    path = "/"

    def __init__(self, driver):
        self._driver = driver

    def open(self):
        self._driver.get(self.path)
        return self

    @abstractmethod
    def is_loaded(self): ...

    def heading(self):
        return self._driver.read("h1")

class LoginPage(BasePage):
    path = "/login"

    def is_loaded(self):
        return self.heading() == "Sign in"

    def login_as(self, user, password):
        self._driver.type("#username", user)
        self._driver.type("#password", password)
        self._driver.click("#sign-in")
        return DashboardPage(self._driver) if self._driver.url == "/dashboard" else self

class DashboardPage(BasePage):
    path = "/dashboard"

    def is_loaded(self):
        return self.heading() == "Dashboard"

    def logout(self):
        self._driver.get(LoginPage.path)
        return LoginPage(self._driver)

def test_logout():
    dashboard = LoginPage(FakeDriver()).open().login_as("qa_user", "Valid#1")
    login = dashboard.logout()
    assert login.is_loaded()

test_logout()
print("PASS test_logout")`,
        output: "PASS test_logout" },
    ],
    quiz: [
      { q: "In POM, where should locators live?", options: ["In each test", "Inside the page class", "In a global variable file only", "In the driver"], answer: 1, why: "Keeping them in the page class means one place to update when the UI changes." },
      { q: "Why does `login_as()` return a `DashboardPage`?", options: ["Python requires it", "So the test can continue with the next page's methods", "To close the browser", "For speed"], answer: 1, why: "Returning the next page object models the user journey and chains naturally." },
    ],
  },
];
