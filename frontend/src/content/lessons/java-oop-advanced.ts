import type { Lesson } from "../types";

const java = String.raw;

export const javaOopAdvanced: Lesson[] = [
  /* ───────────── Polymorphism ───────────── */
  {
    slug: "polymorphism-overloading-vs-overriding",
    title: "Polymorphism: overloading vs overriding",
    minutes: 15,
    objectives: [
      "Explain compile-time and runtime polymorphism",
      "Use a parent-type reference to hold child objects (upcasting)",
      "Know the rules for overriding and how they differ from overloading",
    ],
    blocks: [
      { type: "p", text: "**Polymorphism** means “many forms”: one name, different behaviour depending on the situation. Java has two kinds, and interviewers almost always ask you to compare them." },
      { type: "table", head: ["", "Overloading", "Overriding"], rows: [
        ["Also called", "Compile-time (static) polymorphism", "Runtime (dynamic) polymorphism"],
        ["Where", "Same class (or inherited)", "Parent and child class"],
        ["Method signature", "Same name, **different** parameters", "Same name **and** same parameters"],
        ["Decided", "By the compiler, from argument types", "By the JVM, from the actual object's type"],
        ["Return type", "Can differ", "Same, or a subtype (covariant)"],
        ["static / private / final methods", "Can be overloaded", "**Can't** be overridden"],
        ["Example", "`println(int)`, `println(String)`", "`ChromeDriver.get()` implementing `WebDriver.get()`"],
      ] },
      { type: "h", text: "Runtime polymorphism in action" },
      { type: "p", text: "A variable of a **parent type** can hold any **child object**. Which method runs is decided at runtime by the object itself, not by the variable's type. This is called **dynamic method dispatch**." },
      { type: "code", lang: "java", code: java`abstract class Notifier {
    abstract String send(String msg);
}

class EmailNotifier extends Notifier {
    @Override
    String send(String msg) { return "Email: " + msg; }
}

class SlackNotifier extends Notifier {
    @Override
    String send(String msg) { return "Slack: " + msg; }
}

class SmsNotifier extends Notifier {
    @Override
    String send(String msg) { return "SMS: " + msg.substring(0, Math.min(msg.length(), 20)); }
}

public class Main {
    public static void main(String[] args) {
        Notifier[] channels = {new EmailNotifier(), new SlackNotifier(), new SmsNotifier()};
        for (Notifier n : channels) {                         // one loop, three behaviours
            System.out.println(n.send("Nightly run: 3 tests failed"));
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Email: Nightly run: 3 tests failed
Slack: Nightly run: 3 tests failed
SMS: Nightly run: 3 tests` },
      { type: "callout", tone: "interview", title: "WebDriver driver = new ChromeDriver();", text: "The most famous line in Selenium is polymorphism. The variable type is the `WebDriver` interface; the object is a `ChromeDriver`. Your test calls `driver.get(url)` and the Chrome implementation runs. Swap in `new FirefoxDriver()` and not one test line changes. Interviewers love asking you to explain this line." },
      { type: "h", text: "Upcasting and downcasting" },
      { type: "code", lang: "java", code: java`class Page {
    String title() { return "Page"; }
}

class LoginPage extends Page {
    @Override
    String title() { return "Login"; }
    String submit() { return "Submitted login form"; }
}

public class Main {
    public static void main(String[] args) {
        Page p = new LoginPage();             // upcast: automatic and always safe
        System.out.println(p.title());        // overridden version runs
        // p.submit();                        // compile error: Page has no submit()

        if (p instanceof LoginPage login) {   // safe downcast with pattern matching
            System.out.println(login.submit());
        }

        Page plain = new Page();
        try {
            LoginPage wrong = (LoginPage) plain;   // compiles, fails at runtime
        } catch (ClassCastException e) {
            System.out.println("ClassCastException");
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Login
Submitted login form
ClassCastException` },
      { type: "list", items: [
        "The **variable type** decides which methods you can call (compile-time check).",
        "The **object type** decides which version runs (runtime dispatch).",
        "Check with `instanceof` before downcasting; Java 16+ binds the variable for you.",
      ] },
      { type: "h", text: "Rules for overriding" },
      { type: "list", items: [
        "Same name and same parameter list.",
        "Return type the same, or a subclass of it (covariant return).",
        "Access can't be **more restrictive**: a `public` method stays `public`.",
        "Can't throw new or broader **checked** exceptions than the original.",
        "`static` methods are **hidden**, not overridden: the variable's type decides which one runs.",
        "`private` and `final` methods can't be overridden.",
      ] },
      { type: "code", lang: "java", caption: "Static methods are hidden, not overridden", code: java`class Parent {
    static String who() { return "Parent.who"; }
    String me() { return "Parent.me"; }
}

class Child extends Parent {
    static String who() { return "Child.who"; }
    @Override
    String me() { return "Child.me"; }
}

public class Main {
    public static void main(String[] args) {
        Parent p = new Child();
        System.out.println(p.me());     // runtime dispatch
        System.out.println(p.who());    // decided by the variable type (Parent)
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Child.me
Parent.who` },
    ],
    keyPoints: [
      "Overloading: same name, different parameters, chosen at compile time.",
      "Overriding: same signature in a subclass, chosen at runtime by the object.",
      "Parent-type references can hold child objects (WebDriver driver = new ChromeDriver()).",
      "Use instanceof before downcasting, or risk ClassCastException.",
      "static, private and final methods can't be overridden.",
    ],
    practice: [
      { task: "Create `abstract class Shape` with `abstract double area()`, plus `Circle(double r)` and `Rectangle(double w, double h)`. Put one of each in a `Shape[]` and print each area to 2 decimals (`78.54` for r = 5, `12.00` for 3 × 4), then the total `90.54`.", lang: "java",
        solution: java`abstract class Shape {
    abstract double area();
}

class Circle extends Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    @Override
    double area() { return Math.PI * r * r; }
}

class Rectangle extends Shape {
    private final double w, h;
    Rectangle(double w, double h) { this.w = w; this.h = h; }
    @Override
    double area() { return w * h; }
}

public class Main {
    public static void main(String[] args) {
        Shape[] shapes = {new Circle(5), new Rectangle(3, 4)};
        double total = 0;
        for (Shape s : shapes) {
            System.out.printf("%.2f%n", s.area());
            total += s.area();
        }
        System.out.printf("%.2f%n", total);
    }
}`,
        output: java`78.54
12.00
90.54` },
    ],
    quiz: [
      { q: "In `WebDriver d = new ChromeDriver(); d.get(url);`, whose get() runs?", options: ["WebDriver's", "ChromeDriver's", "Object's", "Decided by the compiler"], answer: 1, why: "The actual object's implementation runs (dynamic dispatch)." },
      { q: "Which is runtime polymorphism?", options: ["Overloading", "Overriding", "Static method hiding", "Constructor chaining"], answer: 1, why: "Overridden methods are resolved at runtime." },
      { q: "Can you override a static method?", options: ["Yes", "No, it's hidden", "Only if public", "Only in interfaces"], answer: 1, why: "Static methods belong to the class; a child's same-signature static method hides the parent's." },
    ],
  },

  /* ───────────── Abstract classes ───────────── */
  {
    slug: "abstract-classes",
    title: "Abstract classes",
    minutes: 12,
    objectives: [
      "Declare abstract classes and abstract methods",
      "Combine shared code with methods subclasses must implement",
      "Recognise the Template Method pattern in test frameworks",
    ],
    blocks: [
      { type: "p", text: "An **abstract class** is a class you can't create objects of directly. It exists to be extended. It can hold normal fields and methods (shared code) **and** abstract methods: declared without a body, which every concrete subclass **must** implement." },
      { type: "code", lang: "java", code: java`abstract class BaseTest {
    private final String name;

    BaseTest(String name) {             // abstract classes can have constructors
        this.name = name;
    }

    // Template method: fixes the ORDER of steps, subclasses fill in the details
    final String execute() {
        StringBuilder log = new StringBuilder();
        log.append("[").append(name).append("] setUp: open browser\n");
        log.append("[").append(name).append("] ").append(runSteps()).append('\n');
        log.append("[").append(name).append("] tearDown: close browser");
        return log.toString();
    }

    abstract String runSteps();         // no body: each test must provide it
}

class LoginTest extends BaseTest {
    LoginTest() { super("LoginTest"); }

    @Override
    String runSteps() { return "enter credentials, click Sign in, assert dashboard"; }
}

class SearchTest extends BaseTest {
    SearchTest() { super("SearchTest"); }

    @Override
    String runSteps() { return "type 'laptop', press Enter, assert 20 results"; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new LoginTest().execute());
        System.out.println(new SearchTest().execute());
        // new BaseTest("x");   // compile error: BaseTest is abstract
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`[LoginTest] setUp: open browser
[LoginTest] enter credentials, click Sign in, assert dashboard
[LoginTest] tearDown: close browser
[SearchTest] setUp: open browser
[SearchTest] type 'laptop', press Enter, assert 20 results
[SearchTest] tearDown: close browser` },
      { type: "p", text: "That's the **Template Method** pattern: the base class owns the fixed workflow (setup → steps → teardown), and subclasses only supply what varies. It's exactly how a `BaseTest` with TestNG's `@BeforeMethod`/`@AfterMethod` works." },
      { type: "h", text: "Rules" },
      { type: "list", items: [
        "A class with **any** abstract method must itself be declared `abstract`.",
        "An abstract class can have **zero** abstract methods (it just can't be instantiated).",
        "A concrete subclass must implement **every** inherited abstract method, or be abstract too.",
        "Abstract classes can have constructors, fields, static methods and final methods.",
        "An abstract method can't be `private`, `static` or `final`: each would stop subclasses from implementing it.",
      ] },
      { type: "code", lang: "java", caption: "Won't compile: an abstract method is left unimplemented", code: java`abstract class Report {
    abstract String format();
    abstract String fileExtension();
}

class HtmlReport extends Report {
    @Override
    String format() { return "<html>…</html>"; }
    // fileExtension() is missing
}` },
      { type: "callout", tone: "interview", title: "When would you use an abstract class?", text: "When related classes share **state and code** but differ in some steps: `BasePage` (shared driver, waits, screenshot helper) with abstract `isLoaded()`; `BaseTest` with fixed setup and teardown. If you only need a contract of methods with no shared state, an interface is the better fit." },
    ],
    keyPoints: [
      "abstract classes can't be instantiated; they're designed to be extended.",
      "They mix concrete methods and fields with abstract methods (no body).",
      "Concrete subclasses must implement every abstract method.",
      "Template Method: base class fixes the steps, subclasses fill in the details.",
    ],
    practice: [
      { task: "Write `abstract class Payment` with a field `amount`, a constructor, an abstract `double fee()`, and a concrete `String receipt()` returning `\"Paid 100.00 + fee 2.00\"`-style text. Implement `CardPayment` (2% fee) and `UpiPayment` (no fee). Print receipts for 100 by card and 250 by UPI.", lang: "java",
        solution: java`abstract class Payment {
    protected final double amount;

    Payment(double amount) { this.amount = amount; }

    abstract double fee();

    String receipt() {
        return String.format("Paid %.2f + fee %.2f", amount, fee());
    }
}

class CardPayment extends Payment {
    CardPayment(double amount) { super(amount); }
    @Override
    double fee() { return amount * 0.02; }
}

class UpiPayment extends Payment {
    UpiPayment(double amount) { super(amount); }
    @Override
    double fee() { return 0; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new CardPayment(100).receipt());
        System.out.println(new UpiPayment(250).receipt());
    }
}`,
        output: java`Paid 100.00 + fee 2.00
Paid 250.00 + fee 0.00` },
    ],
    quiz: [
      { q: "Can an abstract class have a constructor?", options: ["No", "Yes, called via super() from subclasses", "Only a private one", "Only if it has no abstract methods"], answer: 1, why: "It initialises the shared fields when a subclass object is built." },
      { q: "Can an abstract class have no abstract methods?", options: ["Yes", "No"], answer: 0, why: "It's allowed; the class just can't be instantiated." },
    ],
  },

  /* ───────────── Interfaces ───────────── */
  {
    slug: "interfaces",
    title: "Interfaces",
    minutes: 15,
    objectives: [
      "Define and implement interfaces",
      "Implement several interfaces in one class",
      "Use default and static interface methods, and choose interface vs abstract class",
    ],
    blocks: [
      { type: "p", text: "An **interface** is a pure contract: a list of methods a class promises to provide. It says **what** must be possible, not **how**. Selenium is built on interfaces: `WebDriver`, `WebElement`, `JavascriptExecutor`, `TakesScreenshot`." },
      { type: "code", lang: "java", code: java`interface Driver {
    String get(String url);          // implicitly public abstract
    String title();
}

interface TakesScreenshot {
    String screenshot(String name);
}

class FakeChromeDriver implements Driver, TakesScreenshot {   // many interfaces allowed
    private String current = "about:blank";

    @Override
    public String get(String url) {   // must be public
        current = url;
        return "Chrome opened " + url;
    }

    @Override
    public String title() {
        return current.contains("login") ? "Sign in" : "Home";
    }

    @Override
    public String screenshot(String name) {
        return "chrome-" + name + ".png";
    }
}

public class Main {
    public static void main(String[] args) {
        Driver driver = new FakeChromeDriver();       // program to the interface
        System.out.println(driver.get("https://example.com/login"));
        System.out.println(driver.title());

        if (driver instanceof TakesScreenshot camera) {
            System.out.println(camera.screenshot("login_page"));
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Chrome opened https://example.com/login
Sign in
chrome-login_page.png` },
      { type: "callout", tone: "tip", title: "That's why Selenium screenshots need a cast", text: "`((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE)`: `WebDriver` doesn't declare screenshots; `ChromeDriver` also implements `TakesScreenshot`, so you cast to reach that ability. Same idea as `instanceof` above." },
      { type: "h", text: "What an interface can contain" },
      { type: "table", head: ["Member", "Notes"], rows: [
        ["Abstract methods", "Implicitly `public abstract`"],
        ["Constants", "Fields are implicitly `public static final`"],
        ["`default` methods (Java 8+)", "Have a body; implementing classes inherit or override them"],
        ["`static` methods (Java 8+)", "Called on the interface: `Retry.of(3)`"],
        ["`private` methods (Java 9+)", "Helpers shared by default methods"],
        ["Constructors / instance fields", "**Not allowed**"],
      ] },
      { type: "code", lang: "java", code: java`interface Waitable {
    int DEFAULT_TIMEOUT = 10;                   // a constant

    boolean isReady();

    default String waitUntilReady() {          // shared behaviour
        return isReady() ? "ready" : "timed out after " + DEFAULT_TIMEOUT + "s";
    }

    static Waitable always(boolean state) {     // factory method on the interface
        return () -> state;                     // a lambda: Waitable has one abstract method
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Waitable.always(true).waitUntilReady());
        System.out.println(Waitable.always(false).waitUntilReady());
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`ready
timed out after 10s` },
      { type: "p", text: "An interface with exactly one abstract method is a **functional interface**, so a lambda can implement it, as `() -> state` does here. Selenium's `ExpectedCondition` used in explicit waits is one." },
      { type: "h", text: "Interface or abstract class?" },
      { type: "table", head: ["", "Interface", "Abstract class"], rows: [
        ["A class can extend/implement", "Many", "One"],
        ["State (instance fields)", "No (constants only)", "Yes"],
        ["Constructors", "No", "Yes"],
        ["Method bodies", "default / static / private only", "Any"],
        ["Member access", "Public by default", "Any modifier"],
        ["Models", "A capability: “can do” (Clickable, TakesScreenshot)", "A family: “is a” with shared code (BasePage)"],
      ] },
      { type: "callout", tone: "interview", title: "Typical framework answer", text: "“I use interfaces for contracts such as `WebDriver` or a `Reporter` with HTML and Allure implementations, so implementations are swappable. I use an abstract `BasePage` or `BaseTest` for shared state and code. A class can extend one base and implement many interfaces.”" },
    ],
    keyPoints: [
      "An interface is a contract; classes implement it and must define every abstract method as public.",
      "A class can implement many interfaces (Java's answer to multiple inheritance).",
      "Interface fields are constants; methods can be abstract, default, static or private.",
      "One abstract method = functional interface, so it can be a lambda.",
      "Interface = capability; abstract class = family with shared state.",
    ],
    practice: [
      { task: "Define `interface Reporter { String report(int passed, int failed); }` and two implementations: `ConsoleReporter` returning `\"Console: 8 passed, 2 failed\"` and `JsonReporter` returning `{\"passed\":8,\"failed\":2}`. Loop over a `Reporter[]` and print both for 8 passed, 2 failed.", lang: "java",
        solution: java`interface Reporter {
    String report(int passed, int failed);
}

class ConsoleReporter implements Reporter {
    @Override
    public String report(int passed, int failed) {
        return "Console: " + passed + " passed, " + failed + " failed";
    }
}

class JsonReporter implements Reporter {
    @Override
    public String report(int passed, int failed) {
        return "{\"passed\":" + passed + ",\"failed\":" + failed + "}";
    }
}

public class Main {
    public static void main(String[] args) {
        Reporter[] reporters = {new ConsoleReporter(), new JsonReporter()};
        for (Reporter r : reporters) {
            System.out.println(r.report(8, 2));
        }
    }
}`,
        output: java`Console: 8 passed, 2 failed
{"passed":8,"failed":2}` },
    ],
    quiz: [
      { q: "Interface fields are implicitly…", options: ["private", "public static final", "protected", "instance variables"], answer: 1, why: "They're constants." },
      { q: "How many interfaces can one class implement?", options: ["1", "2", "Any number", "None if it extends a class"], answer: 2, why: "Multiple interface implementation is allowed." },
      { q: "Why must implemented interface methods be public?", options: ["Style", "Interface methods are public, and overrides can't reduce visibility", "Speed", "They needn't be"], answer: 1, why: "Narrowing access in an override is a compile error." },
    ],
  },

  /* ───────────── Encapsulation & access ───────────── */
  {
    slug: "encapsulation-and-access-modifiers",
    title: "Encapsulation and access modifiers",
    minutes: 12,
    objectives: [
      "Hide fields and expose controlled getters and setters",
      "Use the four access levels correctly",
      "Apply encapsulation in page objects",
    ],
    blocks: [
      { type: "p", text: "**Encapsulation** means keeping an object's data **private** and letting the outside world change it only through methods that enforce the rules. Nobody can set a negative balance or an empty username if the only door in checks for it." },
      { type: "code", lang: "java", code: java`class Account {
    private final String owner;
    private double balance;                  // hidden: no direct access

    Account(String owner) {
        this.owner = owner;
    }

    public double getBalance() {             // getter: read-only access
        return balance;
    }

    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Deposit must be positive");
        balance += amount;
    }

    public void withdraw(double amount) {
        if (amount > balance) throw new IllegalStateException("Insufficient funds");
        balance -= amount;
    }
}

public class Main {
    public static void main(String[] args) {
        Account acc = new Account("Asha");
        acc.deposit(500);
        acc.withdraw(120);
        System.out.println(acc.getBalance());
        // acc.balance = 1_000_000;          // compile error: balance is private
        try {
            acc.withdraw(10_000);
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`380.0
Insufficient funds` },
      { type: "callout", tone: "tip", title: "Testers test exactly these rules", text: "Every validation in `deposit` and `withdraw` is a test case: zero, negative, exactly the balance, one more than the balance. Encapsulated code puts the rules in one place, which makes them easy to find and test." },
      { type: "h", text: "The four access levels" },
      { type: "table", head: ["Modifier", "Same class", "Same package", "Subclass (other package)", "Anywhere"], rows: [
        ["`private`", "✓", "", "", ""],
        ["*(none)*: package-private", "✓", "✓", "", ""],
        ["`protected`", "✓", "✓", "✓", ""],
        ["`public`", "✓", "✓", "✓", "✓"],
      ] },
      { type: "list", items: [
        "Fields: `private` by default. Expose them through methods only when needed.",
        "Methods meant for subclasses only, like a `BasePage` helper: `protected`.",
        "Top-level classes can only be `public` or package-private.",
      ] },
      { type: "h", text: "Encapsulation in a page object" },
      { type: "code", lang: "java", code: java`class LoginPage {
    // Locators are private: tests never touch them directly
    private final String usernameField = "#username";
    private final String passwordField = "#password";
    private final String submitButton = "button[type=submit]";

    // Tests use intention-revealing actions
    public String loginAs(String user, String password) {
        return type(usernameField, user) + "; " + type(passwordField, "****") + "; click " + submitButton;
    }

    private String type(String locator, String text) {     // internal helper
        return "type '" + text + "' into " + locator;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new LoginPage().loginAs("qa_user", "Valid#1"));
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "type 'qa_user' into #username; type '****' into #password; click button[type=submit]" },
      { type: "p", text: "When the UI changes a locator, you fix it in **one** private field, and no test changes. That's the main reason page objects exist." },
      { type: "callout", tone: "interview", title: "Encapsulation vs abstraction", text: "**Encapsulation** hides *data* and protects it with access rules: how it's protected. **Abstraction** hides *complexity* behind a simple interface: what it does. A page object does both: private locators (encapsulation) and a `loginAs()` method that hides the steps (abstraction)." },
    ],
    keyPoints: [
      "Keep fields private; expose behaviour through methods that validate.",
      "private < package-private < protected < public.",
      "Getters give read access; add setters only when changes are allowed.",
      "Page objects: private locators, public intention-revealing methods.",
    ],
    practice: [
      { task: "Write a class `Temperature` with a private `double celsius`, a setter that rejects values below −273.15 by throwing `IllegalArgumentException(\"Below absolute zero\")`, and a getter `getFahrenheit()`. Set 25 and print `77.0`, then try −300 and print the exception message.", lang: "java",
        solution: java`class Temperature {
    private double celsius;

    public void setCelsius(double c) {
        if (c < -273.15) throw new IllegalArgumentException("Below absolute zero");
        celsius = c;
    }

    public double getFahrenheit() {
        return celsius * 9 / 5 + 32;
    }
}

public class Main {
    public static void main(String[] args) {
        Temperature t = new Temperature();
        t.setCelsius(25);
        System.out.println(t.getFahrenheit());
        try {
            t.setCelsius(-300);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}`,
        output: java`77.0
Below absolute zero` },
    ],
    quiz: [
      { q: "Which modifier allows access only within the same package (and class)?", options: ["private", "No modifier (package-private)", "protected", "public"], answer: 1, why: "Leaving the modifier out gives package-private access." },
      { q: "Main benefit of private locators in page objects?", options: ["Speed", "A locator change is fixed in one place", "Security", "Smaller files"], answer: 1, why: "Tests depend on methods, not on locators." },
    ],
  },

  /* ───────────── Packages & imports ───────────── */
  {
    slug: "packages-and-imports",
    title: "Packages and imports",
    minutes: 12,
    objectives: [
      "Organise classes into packages that match folders",
      "Import classes, use static imports and know what's imported automatically",
      "Recognise the standard layout of a Maven test project",
    ],
    blocks: [
      { type: "p", text: "A **package** is a named group of related classes, and it maps directly to a **folder**. `com.qaarena.pages.LoginPage` lives in `com/qaarena/pages/LoginPage.java`. Packages keep large frameworks organised, avoid name clashes, and work with access modifiers." },
      { type: "h", text: "A three-file example" },
      { type: "code", lang: "java", file: "com/qaarena/pages/LoginPage.java", code: java`package com.qaarena.pages;               // must match the folder

public class LoginPage {
    public String loginAs(String user) {
        return "Logged in as " + user;
    }
}` },
      { type: "code", lang: "java", file: "com/qaarena/utils/Config.java", code: java`package com.qaarena.utils;

public class Config {
    public static final String BASE_URL = "https://qa.example.com";

    public static String env() {
        return "qa";
    }
}` },
      { type: "code", lang: "java", file: "com/qaarena/tests/LoginTest.java", command: "java com/qaarena/tests/LoginTest.java", code: java`package com.qaarena.tests;

import com.qaarena.pages.LoginPage;          // one class
import static com.qaarena.utils.Config.BASE_URL;   // static import: use the constant directly
import java.util.*;                          // every class in java.util

public class LoginTest {
    public static void main(String[] args) {
        LoginPage page = new LoginPage();
        List<String> users = new ArrayList<>(List.of("qa_user", "admin"));
        System.out.println("Testing against " + BASE_URL + " (" + com.qaarena.utils.Config.env() + ")");
        for (String u : users) {
            System.out.println(page.loginAs(u));
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Testing against https://qa.example.com (qa)
Logged in as qa_user
Logged in as admin` },
      { type: "p", text: "Run it from the folder that **contains** `com/`. Java finds the other two classes from their package names. `com.qaarena.utils.Config.env()` shows the alternative to importing: the **fully qualified name**." },
      { type: "h", text: "Import rules" },
      { type: "list", items: [
        "`package` must be the first statement; `import`s come next.",
        "`java.lang` (String, Math, System, Integer…) is imported **automatically**.",
        "Classes in the **same package** need no import.",
        "`import java.util.*;` imports classes in that package only, **not** sub-packages like `java.util.concurrent`.",
        "`import static` brings in static members: `import static org.testng.Assert.assertEquals;` lets you write `assertEquals(...)`.",
        "Two classes with the same name (`java.util.Date` and `java.sql.Date`) means using the fully qualified name for one of them.",
      ] },
      { type: "h", text: "The standard Maven test-project layout" },
      { type: "code", lang: "text", caption: "Typical Selenium + TestNG framework", code: java`my-framework/
├── pom.xml                          dependencies (Selenium, TestNG…)
├── testng.xml                       which suites and classes to run
└── src/
    ├── main/java/com/company/
    │   ├── pages/                   page objects
    │   └── utils/                   config, waits, driver factory
    └── test/
        ├── java/com/company/tests/  test classes
        └── resources/               config.properties, test data` },
      { type: "callout", tone: "interview", title: "Naming packages", text: "Lowercase, reversed company domain: `com.company.project.pages`. Interviewers asking “explain your framework structure” expect you to walk through these folders: what lives in pages, utils, tests and resources, and why." },
    ],
    keyPoints: [
      "package com.x.y; maps to folder com/x/y and comes first in the file.",
      "java.lang and same-package classes need no import.",
      "Wildcard imports don't include sub-packages.",
      "import static brings in static methods and constants (e.g. TestNG asserts).",
      "Maven layout: src/main/java, src/test/java, src/test/resources.",
    ],
    practice: [
      { task: "Without running it, list which of these need an import in a class in package `com.qa.tests`: `String`, `ArrayList`, `Math`, `LoginPage` (in `com.qa.pages`), `TestHelper` (in `com.qa.tests`). Then print the answer as `ArrayList, LoginPage`.", lang: "java",
        solution: java`// String and Math are in java.lang (automatic); TestHelper is in the same package.
System.out.println("ArrayList, LoginPage");`,
        output: "ArrayList, LoginPage" },
    ],
    quiz: [
      { q: "Which package is imported automatically?", options: ["java.util", "java.lang", "java.io", "None"], answer: 1, why: "java.lang is always available." },
      { q: "Does `import java.util.*;` import `java.util.concurrent.ConcurrentHashMap`?", options: ["Yes", "No"], answer: 1, why: "Wildcards don't reach sub-packages." },
      { q: "`import static org.testng.Assert.*;` lets you write…", options: ["Assert.assertEquals(a, b)", "assertEquals(a, b)", "new Assert()", "org.assertEquals()"], answer: 1, why: "Static imports bring static members into scope." },
    ],
  },
];
