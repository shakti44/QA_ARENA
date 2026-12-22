import type { Lesson } from "../types";
import { pythonOopAdvanced } from "./python-oop-advanced";

const py = String.raw;

const pythonOopBasics: Lesson[] = [
  /* ───────────── Classes and objects ───────────── */
  {
    slug: "classes-and-objects",
    title: "Classes and objects",
    minutes: 12,
    objectives: [
      "Explain what a class and an object are",
      "Define a class with attributes and methods",
      "Create several independent objects from one class",
    ],
    blocks: [
      { type: "p", text: "So far, data (variables, dicts) and behaviour (functions) have lived apart. **Object-oriented programming (OOP)** bundles them: a **class** is a blueprint that says what data something holds and what it can do; an **object** is one concrete thing built from that blueprint." },
      { type: "table", head: ["Idea", "Everyday analogy", "Test-automation example"], rows: [
        ["Class", "The design of a car", "`LoginPage`: what any login page has and does"],
        ["Object (instance)", "One particular car", "The login page open in this browser right now"],
        ["Attribute", "Its colour, its mileage", "`url`, `title`"],
        ["Method", "Drive, brake", "`login(user, pwd)`, `get_error()`"],
      ] },
      { type: "callout", tone: "tip", title: "Why testers must know OOP", text: "Every serious automation framework (Page Object Model, API clients, pytest fixtures, Selenium itself) is built from classes. You'll read and write them every day." },
      { type: "h", text: "Your first class" },
      { type: "code", lang: "python", code: py`class TestCase:
    def describe(self):
        print(f"{self.name} [{self.priority}]")

tc1 = TestCase()          # create an object
tc1.name = "Login with valid user"
tc1.priority = "High"

tc2 = TestCase()          # a second, independent object
tc2.name = "Search with empty text"
tc2.priority = "Low"

tc1.describe()
tc2.describe()
print(type(tc1).__name__)` },
      { type: "code", lang: "text", caption: "Output", code: py`Login with valid user [High]
Search with empty text [Low]
TestCase` },
      { type: "list", items: [
        "`class TestCase:` defines the blueprint. Class names use **PascalCase**.",
        "Functions defined inside a class are **methods**.",
        "`TestCase()` creates a new object (an **instance**).",
        "`self` is the object the method was called on. `tc1.describe()` runs `describe` with `self` = `tc1`.",
      ] },
      { type: "p", text: "Setting attributes from outside, as above, works but is fragile: forget one and `describe()` crashes with `AttributeError`. The next lesson fixes that with a **constructor**." },
      { type: "h", text: "Objects are independent" },
      { type: "code", lang: "python", code: py`class Counter:
    def increment(self):
        self.count = self.count + 1

a = Counter(); a.count = 0
b = Counter(); b.count = 10
a.increment(); a.increment()
b.increment()
print(a.count, b.count)` },
      { type: "code", lang: "text", caption: "Output", code: "2 11" },
      { type: "callout", tone: "interview", title: "Four pillars", text: "Interviewers expect you to name the four pillars of OOP: **encapsulation, inheritance, polymorphism, abstraction**. Each has its own lesson in this module, with testing examples." },
    ],
    keyPoints: [
      "A class is a blueprint; an object is an instance built from it.",
      "Attributes hold data; methods are functions that belong to the class.",
      "self refers to the object a method was called on.",
      "Each object keeps its own attribute values.",
    ],
    practice: [
      { task: "Create a class `Bug` with a method `summary()` that prints `[<severity>] <title>`. Create one bug, set `title = \"Cart total wrong\"` and `severity = \"Major\"`, and call `summary()`.", lang: "python",
        solution: py`class Bug:
    def summary(self):
        print(f"[{self.severity}] {self.title}")

b = Bug()
b.title = "Cart total wrong"
b.severity = "Major"
b.summary()`,
        output: "[Major] Cart total wrong" },
    ],
    quiz: [
      { q: "In `page = LoginPage()`, what is `page`?", options: ["A class", "An object (instance)", "A method", "A module"], answer: 1, why: "Calling the class creates an instance." },
      { q: "Inside a method, what does `self` refer to?", options: ["The class", "The object the method was called on", "The module", "The parent class"], answer: 1, why: "Python passes the calling object in as the first argument." },
    ],
  },

  /* ───────────── Constructors and self ───────────── */
  {
    slug: "constructors-and-self",
    title: "Constructors and self",
    minutes: 12,
    objectives: [
      "Initialise every object correctly with __init__",
      "Use self to store and read instance attributes",
      "Give objects a readable text form with __str__ and __repr__",
    ],
    blocks: [
      { type: "p", text: "A **constructor** runs automatically when an object is created and sets up its starting data. In Python it's the method named `__init__` (two underscores each side, nicknamed “dunder init”)." },
      { type: "code", lang: "python", code: py`class TestCase:
    def __init__(self, name, priority="Medium"):
        self.name = name
        self.priority = priority
        self.status = "Not run"          # every test starts like this

    def run(self, passed):
        self.status = "PASS" if passed else "FAIL"

    def describe(self):
        return f"{self.name} [{self.priority}] → {self.status}"

login = TestCase("Login with valid user", "High")
search = TestCase("Search with empty text")
login.run(True)
print(login.describe())
print(search.describe())` },
      { type: "code", lang: "text", caption: "Output", code: py`Login with valid user [High] → PASS
Search with empty text [Medium] → Not run` },
      { type: "list", items: [
        "`TestCase(\"Login…\", \"High\")` creates the object, then calls `__init__` with `self` set to it.",
        "`self.name = name` stores the argument **on the object**. Without `self.`, `name` would be a local variable that disappears.",
        "Parameters can have defaults, exactly like functions.",
        "Missing a required argument raises `TypeError` straight away, which is much better than a crash later.",
      ] },
      { type: "callout", tone: "warn", title: "Forgetting self", text: "Writing `def run(passed):` inside a class and calling `login.run(True)` raises `TypeError: run() takes 1 positional argument but 2 were given`. Python passes the object automatically, so every instance method needs `self` first." },
      { type: "h", text: "Printing objects nicely" },
      { type: "p", text: "Printing an object shows something like `<__main__.Bug object at 0x10f3…>`. Define `__str__` for a friendly version (used by `print`) and `__repr__` for an unambiguous developer version (used in lists and the debugger)." },
      { type: "code", lang: "python", code: py`class Bug:
    def __init__(self, bug_id, title, severity):
        self.bug_id = bug_id
        self.title = title
        self.severity = severity

    def __str__(self):
        return f"{self.bug_id}: {self.title} ({self.severity})"

    def __repr__(self):
        return f"Bug({self.bug_id!r}, {self.title!r}, {self.severity!r})"

bug = Bug("BUG-101", "Checkout button disabled", "Critical")
print(bug)
print([bug])` },
      { type: "code", lang: "text", caption: "Output", code: py`BUG-101: Checkout button disabled (Critical)
[Bug('BUG-101', 'Checkout button disabled', 'Critical')]` },
      { type: "h", text: "Objects that hold other objects" },
      { type: "code", lang: "python", code: py`class TestSuite:
    def __init__(self, name):
        self.name = name
        self.tests = []                  # a new list for each suite

    def add(self, test_name):
        self.tests.append(test_name)
        return self                      # lets calls be chained

    def __len__(self):
        return len(self.tests)

smoke = TestSuite("Smoke").add("login").add("search")
print(smoke.name, len(smoke), smoke.tests)` },
      { type: "code", lang: "text", caption: "Output", code: "Smoke 2 ['login', 'search']" },
    ],
    keyPoints: [
      "__init__ runs on creation and sets each object's starting attributes.",
      "Store data on the object with self.attribute = value.",
      "Every instance method takes self as its first parameter.",
      "__str__ is for people (print); __repr__ is for developers.",
    ],
    practice: [
      { task: "Write a class `ApiResponse` with `__init__(self, status, body)` and a method `is_success()` returning True for 2xx codes. Create responses with 201 and 500 and print `is_success()` for each.", lang: "python",
        solution: py`class ApiResponse:
    def __init__(self, status, body):
        self.status = status
        self.body = body

    def is_success(self):
        return 200 <= self.status < 300

print(ApiResponse(201, {"id": 1}).is_success())
print(ApiResponse(500, {}).is_success())`,
        output: py`True
False` },
      { task: "Write a class `Account(owner, balance=0)` with `deposit(amount)` and `withdraw(amount)`. Withdrawing more than the balance should raise `ValueError(\"Insufficient funds\")`. Deposit 500, withdraw 200, print the balance, then try to withdraw 1000 and print the error.", lang: "python",
        solution: py`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("Insufficient funds")
        self.balance -= amount

acc = Account("Asha")
acc.deposit(500)
acc.withdraw(200)
print(acc.balance)
try:
    acc.withdraw(1000)
except ValueError as e:
    print(e)`,
        output: py`300
Insufficient funds` },
    ],
    quiz: [
      { q: "When does `__init__` run?", options: ["When the class is defined", "Each time an object is created", "When the object is printed", "Only when called manually"], answer: 1, why: "Creating an instance automatically calls __init__." },
      { q: "Which method does `print(obj)` use?", options: ["__init__", "__repr__ only", "__str__ (falling back to __repr__)", "__print__"], answer: 2, why: "print calls str(), which uses __str__ if defined, otherwise __repr__." },
    ],
  },

  /* ───────────── Methods ───────────── */
  {
    slug: "instance-class-and-static-methods",
    title: "Instance, class and static methods",
    minutes: 12,
    objectives: [
      "Tell instance attributes from class attributes",
      "Write @classmethod factories and @staticmethod helpers",
      "Choose the right kind of method",
    ],
    blocks: [
      { type: "p", text: "Not all data belongs to a single object. The base URL is the same for every page; the number of drivers created is a fact about the **class**, not any one driver. Python lets you attach data and methods to the class itself." },
      { type: "h", text: "Class attributes vs instance attributes" },
      { type: "code", lang: "python", code: py`class Browser:
    default_timeout = 30          # class attribute: shared by all
    instances = 0

    def __init__(self, name):
        self.name = name          # instance attribute: one per object
        Browser.instances += 1

chrome = Browser("chrome")
firefox = Browser("firefox")
print(chrome.default_timeout, firefox.default_timeout)
print("Browsers created:", Browser.instances)

firefox.default_timeout = 60      # creates an instance attribute on firefox only
print(chrome.default_timeout, firefox.default_timeout, Browser.default_timeout)` },
      { type: "code", lang: "text", caption: "Output", code: py`30 30
Browsers created: 2
30 60 30` },
      { type: "h", text: "Three kinds of method" },
      { type: "table", head: ["Kind", "First parameter", "Can use", "Typical use"], rows: [
        ["Instance method", "`self`", "The object's data", "Most methods: `page.login()`"],
        ["`@classmethod`", "`cls`", "Class data; can create instances", "Alternative constructors: `User.from_dict(...)`"],
        ["`@staticmethod`", "none", "Only its arguments", "Utility that belongs with the class: `Validator.is_email(...)`"],
      ] },
      { type: "code", lang: "python", code: py`class User:
    domain = "qa.test"

    def __init__(self, username, role):
        self.username = username
        self.role = role

    def email(self):                              # instance method
        return f"{self.username}@{User.domain}"

    @classmethod
    def from_dict(cls, data):                     # factory: builds a User
        return cls(data["username"], data.get("role", "viewer"))

    @classmethod
    def admin(cls, username):
        return cls(username, "admin")

    @staticmethod
    def is_valid_username(name):                  # plain helper
        return name.isalnum() and 3 <= len(name) <= 15

u1 = User.from_dict({"username": "asha"})
u2 = User.admin("root01")
print(u1.username, u1.role, u1.email())
print(u2.username, u2.role)
print(User.is_valid_username("qa"), User.is_valid_username("qauser1"))` },
      { type: "code", lang: "text", caption: "Output", code: py`asha viewer asha@qa.test
root01 admin
False True` },
      { type: "callout", tone: "interview", title: "Test-data builders", text: "Class-method factories are perfect for test data: `User.admin()`, `User.guest()`, `Order.with_items(3)`. Tests read like plain English and each object starts valid." },
    ],
    keyPoints: [
      "Class attributes are shared; instance attributes belong to one object.",
      "Assigning obj.attr creates an instance attribute that hides the class one.",
      "@classmethod gets cls and suits factory methods.",
      "@staticmethod gets nothing automatically; it's a helper grouped with the class.",
    ],
    practice: [
      { task: "Write a class `Order` with a class attribute `count = 0` that increases on every new order, and a `@classmethod` `total_created()` returning it. Create three orders and print `3`.", lang: "python",
        solution: py`class Order:
    count = 0

    def __init__(self, order_id):
        self.order_id = order_id
        Order.count += 1

    @classmethod
    def total_created(cls):
        return cls.count

for i in range(3):
    Order(i)
print(Order.total_created())`,
        output: "3" },
      { task: "Add a `@staticmethod` `is_valid_email(text)` to a class `Validator` that returns True when the text contains exactly one `@` and a `.` after it. Print the result for `\"a@b.com\"`, `\"ab.com\"` and `\"a@@b.com\"`.", lang: "python",
        solution: py`class Validator:
    @staticmethod
    def is_valid_email(text):
        if text.count("@") != 1:
            return False
        return "." in text.split("@")[1]

for e in ["a@b.com", "ab.com", "a@@b.com"]:
    print(Validator.is_valid_email(e))`,
        output: py`True
False
False` },
    ],
    quiz: [
      { q: "Which decorator gives a method access to the class via `cls`?", options: ["@staticmethod", "@classmethod", "@property", "@instance"], answer: 1, why: "Class methods receive the class as their first argument." },
      { q: "A helper needs no object or class data. Which is the best fit?", options: ["Instance method", "Class method", "Static method", "Constructor"], answer: 2, why: "Static methods only use their own arguments." },
    ],
  },

  /* ───────────── Inheritance ───────────── */
  {
    slug: "inheritance-and-method-resolution-order",
    title: "Inheritance and method resolution order",
    minutes: 14,
    objectives: [
      "Create a child class that reuses and extends a parent",
      "Override methods and call the parent with super()",
      "Read the method resolution order (MRO) for multiple inheritance",
    ],
    blocks: [
      { type: "p", text: "**Inheritance** lets a new class (the **child**) start from an existing one (the **parent**, or base class) and add or change only what's different. In frameworks, a `BasePage` holds what every page shares (open, wait, take a screenshot) and each page class inherits it." },
      { type: "code", lang: "python", code: py`class BasePage:
    def __init__(self, url):
        self.url = url

    def open(self):
        print(f"Opening {self.url}")

    def screenshot(self, name):
        print(f"Saved {name}.png")

class LoginPage(BasePage):                 # LoginPage inherits from BasePage
    def login(self, user):
        print(f"Logging in as {user}")

page = LoginPage("/login")
page.open()                                # inherited
page.login("qa_user")                      # its own
page.screenshot("after_login")             # inherited
print(isinstance(page, BasePage))` },
      { type: "code", lang: "text", caption: "Output", code: py`Opening /login
Logging in as qa_user
Saved after_login.png
True` },
      { type: "h", text: "Overriding and super()" },
      { type: "p", text: "A child can **override** a parent method by defining one with the same name. To extend rather than replace it, call the parent version with `super()`." },
      { type: "code", lang: "python", code: py`class BasePage:
    def __init__(self, url):
        self.url = url

    def open(self):
        print(f"Opening {self.url}")

class DashboardPage(BasePage):
    def __init__(self, url, user):
        super().__init__(url)              # let the parent set up url
        self.user = user

    def open(self):                        # override...
        super().open()                     # ...but still do the parent's work
        print(f"Waiting for {self.user}'s widgets")

DashboardPage("/dashboard", "asha").open()` },
      { type: "code", lang: "text", caption: "Output", code: py`Opening /dashboard
Waiting for asha's widgets` },
      { type: "callout", tone: "warn", title: "Forgetting super().__init__", text: "If a child defines `__init__` and doesn't call `super().__init__(...)`, the parent's attributes are never set, and you get `AttributeError: 'DashboardPage' object has no attribute 'url'` later." },
      { type: "h", text: "Types of inheritance" },
      { type: "table", head: ["Type", "Shape", "Example"], rows: [
        ["Single", "A → B", "BasePage → LoginPage"],
        ["Multilevel", "A → B → C", "BasePage → FormPage → SignupPage"],
        ["Hierarchical", "A → B, A → C", "BasePage → LoginPage and BasePage → CartPage"],
        ["Multiple", "A + B → C", "Page + ScreenshotMixin → CheckoutPage"],
      ] },
      { type: "h", text: "Multiple inheritance and the MRO" },
      { type: "p", text: "Python allows a class to have several parents. When two parents define the same method, Python follows the **Method Resolution Order**: the child first, then parents **left to right**, never visiting a shared ancestor before all its children. `ClassName.__mro__` shows it." },
      { type: "code", lang: "python", code: py`class Base:
    def info(self):
        return "Base"

class Logging(Base):
    def info(self):
        return "Logging → " + super().info()

class Retry(Base):
    def info(self):
        return "Retry → " + super().info()

class ApiClient(Logging, Retry):
    pass

print(ApiClient().info())
print([c.__name__ for c in ApiClient.__mro__])` },
      { type: "code", lang: "text", caption: "Output", code: py`Logging → Retry → Base
['ApiClient', 'Logging', 'Retry', 'Base', 'object']` },
      { type: "callout", tone: "interview", title: "The diamond problem", text: "That shape (two parents sharing one grandparent) is the classic “diamond”. Python's MRO (C3 linearisation) guarantees each class appears once and `super()` follows the MRO, not just the direct parent. Java avoids the issue by allowing only one parent class." },
    ],
    keyPoints: [
      "class Child(Parent): inherits all the parent's attributes and methods.",
      "Override by redefining a method; extend it with super().method().",
      "Call super().__init__(...) in a child constructor.",
      "With multiple parents, Python follows the MRO: child, then parents left to right.",
    ],
    practice: [
      { task: "Create `Employee(name, salary)` with `describe()` returning `<name> earns <salary>`, then `Tester(Employee)` adding a `tool` parameter and overriding `describe()` to append ` and uses <tool>`. Use `super()` both times. Print `Tester(\"Ravi\", 50000, \"Selenium\").describe()`.", lang: "python",
        solution: py`class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def describe(self):
        return f"{self.name} earns {self.salary}"

class Tester(Employee):
    def __init__(self, name, salary, tool):
        super().__init__(name, salary)
        self.tool = tool

    def describe(self):
        return super().describe() + f" and uses {self.tool}"

print(Tester("Ravi", 50000, "Selenium").describe())`,
        output: "Ravi earns 50000 and uses Selenium" },
      { task: "Given `class A`, `class B(A)`, `class C(A)` and `class D(C, B)`, print D's MRO as a list of names.", lang: "python",
        solution: py`class A: pass
class B(A): pass
class C(A): pass
class D(C, B): pass

print([k.__name__ for k in D.__mro__])`,
        output: "['D', 'C', 'B', 'A', 'object']" },
    ],
    quiz: [
      { q: "What does `super().__init__(url)` do in a child constructor?", options: ["Creates a second object", "Runs the parent's constructor on this object", "Deletes the parent", "Nothing"], answer: 1, why: "It lets the parent initialise its part of the same object." },
      { q: "`class C(A, B)` and both A and B define `run()`. Which runs for `C().run()`?", options: ["A's", "B's", "Both", "An error"], answer: 0, why: "The MRO checks parents left to right, so A comes first." },
    ],
  },
];

export const pythonOop: Lesson[] = [...pythonOopBasics, ...pythonOopAdvanced];
