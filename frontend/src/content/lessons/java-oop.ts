import type { Lesson } from "../types";
import { applySplits } from "../split";
import { javaSplits } from "../splits/java";
import { javaOopAdvanced } from "./java-oop-advanced";

const java = String.raw;

const javaOopBasics: Lesson[] = [
  /* ───────────── Classes & objects ───────────── */
  {
    slug: "classes-and-objects",
    title: "Classes and objects",
    minutes: 13,
    objectives: [
      "Define a class with fields and methods",
      "Create objects with new and use them through references",
      "Understand null and what happens when two references share one object",
    ],
    blocks: [
      { type: "p", text: "Everything in Java lives in a class, but so far we've only used classes as containers for `static` methods. Now we use them as intended: as **blueprints for objects**. A class describes what data an object holds (**fields**) and what it can do (**methods**); `new` builds an object from it." },
      { type: "table", head: ["Term", "Example in a test framework"], rows: [
        ["Class (blueprint)", "`LoginPage`: what every login page has and can do"],
        ["Object / instance", "The login page open in this browser session"],
        ["Field (state)", "`url`, `retryCount`"],
        ["Method (behaviour)", "`login(user, pwd)`, `getErrorText()`"],
      ] },
      { type: "code", lang: "java", code: java`class TestCase {
    String name;            // fields: every TestCase object gets its own copy
    String priority;
    String status = "Not run";

    void run(boolean passed) {               // instance method: no "static"
        status = passed ? "PASS" : "FAIL";
    }

    String describe() {
        return name + " [" + priority + "] -> " + status;
    }
}

public class Main {
    public static void main(String[] args) {
        TestCase login = new TestCase();     // create an object
        login.name = "Login with valid user";
        login.priority = "High";

        TestCase search = new TestCase();    // a second, independent object
        search.name = "Search with empty text";
        search.priority = "Low";

        login.run(true);
        System.out.println(login.describe());
        System.out.println(search.describe());
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Login with valid user [High] -> PASS
Search with empty text [Low] -> Not run` },
      { type: "list", items: [
        "`new TestCase()` allocates an object on the **heap** and returns a **reference** to it.",
        "`login` and `search` are reference variables; each points to its own object with its own fields.",
        "Instance methods (no `static`) run **on an object**: `login.run(true)` changes `login`'s status only.",
        "Unset fields get defaults: `null` for objects, 0 for numbers, false for booleans.",
      ] },
      { type: "h", text: "References and sharing" },
      { type: "code", lang: "java", code: java`class Counter {
    int count;
}

public class Main {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = a;              // NOT a copy: b points to the same object
        b.count = 5;
        System.out.println(a.count);
        Counter c = null;           // points to nothing
        System.out.println(c == null);
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`5
true` },
      { type: "callout", tone: "warn", title: "NullPointerException", text: "Calling a method or reading a field through a `null` reference, as in `c.count`, throws `NullPointerException`, the most common Java runtime error. In Selenium it often means a page object or WebDriver was never initialised." },
      { type: "callout", tone: "interview", title: "Class vs object", text: "“A class is a template; an object is an instance of it with its own state. One class, many objects. `LoginPage` is the class; the page object your test creates with `new LoginPage(driver)` is the object.”" },
    ],
    keyPoints: [
      "A class defines fields (state) and methods (behaviour).",
      "new ClassName() creates an object and returns a reference.",
      "Each object has its own copy of instance fields.",
      "Assigning one reference to another shares the object; it doesn't copy it.",
      "Using a null reference throws NullPointerException.",
    ],
    practice: [
      { task: "Create a class `Bug` with fields `id`, `title`, `severity` and a method `summary()` returning `\"[Major] BUG-101: Cart total wrong\"`. Create one bug and print the summary.", lang: "java",
        solution: java`class Bug {
    String id;
    String title;
    String severity;

    String summary() {
        return "[" + severity + "] " + id + ": " + title;
    }
}

public class Main {
    public static void main(String[] args) {
        Bug b = new Bug();
        b.id = "BUG-101";
        b.title = "Cart total wrong";
        b.severity = "Major";
        System.out.println(b.summary());
    }
}`,
        output: "[Major] BUG-101: Cart total wrong" },
    ],
    quiz: [
      { q: "What does `new` return?", options: ["The object's class", "A reference to the new object", "A copy of the class", "void"], answer: 1, why: "Variables hold references to objects on the heap." },
      { q: "`Counter b = a; b.count = 9;` What is a.count?", options: ["0", "9", "Unchanged", "Compile error"], answer: 1, why: "a and b refer to the same object." },
    ],
  },

  /* ───────────── Constructors ───────────── */
  {
    slug: "constructors",
    title: "Constructors",
    minutes: 12,
    objectives: [
      "Write constructors that put objects in a valid starting state",
      "Overload constructors and chain them with this(...)",
      "Know when Java supplies a default constructor",
    ],
    blocks: [
      { type: "p", text: "Setting fields one by one after `new` is error-prone: forget one and the object is half-built. A **constructor** runs automatically when the object is created and sets it up properly. It has the **same name as the class** and **no return type**." },
      { type: "code", lang: "java", code: java`class TestCase {
    String name;
    String priority;
    String status;

    TestCase(String name, String priority) {        // constructor
        this.name = name;                           // this.name = the field
        this.priority = priority;
        this.status = "Not run";
    }

    TestCase(String name) {                         // overloaded constructor
        this(name, "Medium");                       // calls the other one
    }

    String describe() {
        return name + " [" + priority + "] -> " + status;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new TestCase("Login with valid user", "High").describe());
        System.out.println(new TestCase("Search with empty text").describe());
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Login with valid user [High] -> Not run
Search with empty text [Medium] -> Not run` },
      { type: "h", text: "Rules worth remembering" },
      { type: "list", items: [
        "If you write **no** constructor, Java adds a hidden no-argument **default constructor**.",
        "As soon as you write **any** constructor, the default one disappears: `new TestCase()` then fails to compile unless you add it yourself.",
        "`this(...)` calls another constructor of the same class and must be the **first** statement.",
        "Constructors can validate input and throw exceptions, so invalid objects never exist.",
      ] },
      { type: "code", lang: "java", code: java`class Timeout {
    final int seconds;

    Timeout(int seconds) {
        if (seconds <= 0) {
            throw new IllegalArgumentException("timeout must be positive, got " + seconds);
        }
        this.seconds = seconds;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Timeout(30).seconds);
        try {
            new Timeout(-5);
        } catch (IllegalArgumentException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`30
Rejected: timeout must be positive, got -5` },
      { type: "callout", tone: "interview", title: "Constructor vs method", text: "A constructor has the class's name, **no return type** (not even void), is called automatically by `new`, and isn't inherited. A method has a return type, any name, and is called explicitly. In page objects, the constructor typically receives the `WebDriver` and initialises elements." },
    ],
    keyPoints: [
      "Constructors share the class name, have no return type and run on new.",
      "Java provides a default constructor only if you write none.",
      "Overload constructors; chain them with this(...) as the first line.",
      "Validate in the constructor so invalid objects can't exist.",
    ],
    practice: [
      { task: "Write a class `User` with fields `username` and `role`. Add a constructor taking both, and a second taking only `username` that defaults `role` to `\"viewer\"` using `this(...)`. Print both users as `qa_admin:admin` and `guest01:viewer`.", lang: "java",
        solution: java`class User {
    String username;
    String role;

    User(String username, String role) {
        this.username = username;
        this.role = role;
    }

    User(String username) {
        this(username, "viewer");
    }
}

public class Main {
    public static void main(String[] args) {
        User a = new User("qa_admin", "admin");
        User g = new User("guest01");
        System.out.println(a.username + ":" + a.role);
        System.out.println(g.username + ":" + g.role);
    }
}`,
        output: java`qa_admin:admin
guest01:viewer` },
    ],
    quiz: [
      { q: "What is the return type of a constructor?", options: ["void", "The class type", "None: constructors have no return type", "Object"], answer: 2, why: "Constructors declare no return type at all." },
      { q: "A class defines `Car(String model)` only. Does `new Car()` compile?", options: ["Yes", "No", "Only in Java 21+", "Only if Car is public"], answer: 1, why: "Writing any constructor removes the implicit default one." },
    ],
  },

  /* ───────────── this & super ───────────── */
  {
    slug: "this-and-super",
    title: "this and super",
    minutes: 11,
    objectives: [
      "Use this to refer to the current object and its fields",
      "Use super to reach the parent class's constructor and methods",
      "Build fluent (chainable) methods by returning this",
    ],
    blocks: [
      { type: "h", text: "this: the current object" },
      { type: "table", head: ["Use", "Example"], rows: [
        ["Tell a field apart from a parameter with the same name", "`this.name = name;`"],
        ["Call another constructor", "`this(name, \"Medium\");`"],
        ["Pass the current object along", "`report.add(this);`"],
        ["Return the current object for chaining", "`return this;`"],
      ] },
      { type: "code", lang: "java", code: java`class RequestBuilder {
    private String method = "GET";
    private String url;
    private int timeout = 30;

    RequestBuilder url(String url) {
        this.url = url;
        return this;                 // enables chaining
    }

    RequestBuilder method(String method) {
        this.method = method;
        return this;
    }

    RequestBuilder timeout(int timeout) {
        this.timeout = timeout;
        return this;
    }

    String build() {
        return method + " " + url + " (timeout " + timeout + "s)";
    }
}

public class Main {
    public static void main(String[] args) {
        String req = new RequestBuilder().url("/api/orders").method("POST").timeout(10).build();
        System.out.println(req);
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "POST /api/orders (timeout 10s)" },
      { type: "p", text: "That chaining style (a **fluent interface**) is exactly how Rest Assured reads: `given().header(...).body(...).when().post(...)`." },
      { type: "h", text: "super: the parent class" },
      { type: "p", text: "When a class inherits from another (full details in the Inheritance lesson), `super` refers to the parent part of the object." },
      { type: "code", lang: "java", code: java`class BasePage {
    protected String url;

    BasePage(String url) {
        this.url = url;
    }

    String open() {
        return "Opening " + url;
    }
}

class DashboardPage extends BasePage {
    private final String user;

    DashboardPage(String user) {
        super("/dashboard");                // parent constructor: must be first
        this.user = user;
    }

    @Override
    String open() {
        return super.open() + " and waiting for " + user + "'s widgets";   // extend the parent's version
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new DashboardPage("asha").open());
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "Opening /dashboard and waiting for asha's widgets" },
      { type: "list", items: [
        "`super(...)` calls the parent's constructor and must be the **first** statement in a child constructor.",
        "If you don't write it, Java inserts `super()` (no arguments). That fails to compile if the parent has no no-arg constructor.",
        "`super.method()` calls the parent's version of an overridden method.",
        "`this(...)` and `super(...)` can't both be first, so a constructor uses one or the other.",
      ] },
      { type: "callout", tone: "interview", title: "this vs super", text: "`this` refers to the current object (and its class's constructors); `super` refers to the parent class's members and constructors. Neither can be used inside a `static` method, because there is no current object." },
    ],
    keyPoints: [
      "this means the current object: this.field, this(...), return this.",
      "Returning this makes methods chainable (fluent APIs).",
      "super(...) calls the parent constructor; it must be the first line.",
      "super.method() calls the parent's version of an overridden method.",
    ],
    practice: [
      { task: "Create `Employee(String name)` with a method `describe()` returning the name, and `Tester extends Employee` whose constructor takes a name and a tool, calls `super(name)`, and overrides `describe()` to return `super.describe() + \" uses \" + tool`. Print `Ravi uses Selenium`.", lang: "java",
        solution: java`class Employee {
    protected String name;

    Employee(String name) {
        this.name = name;
    }

    String describe() {
        return name;
    }
}

class Tester extends Employee {
    private String tool;

    Tester(String name, String tool) {
        super(name);
        this.tool = tool;
    }

    @Override
    String describe() {
        return super.describe() + " uses " + tool;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Tester("Ravi", "Selenium").describe());
    }
}`,
        output: "Ravi uses Selenium" },
    ],
    quiz: [
      { q: "Where must `super(...)` appear in a constructor?", options: ["Anywhere", "First statement", "Last statement", "Only in static blocks"], answer: 1, why: "The parent must be initialised before the child's own code runs." },
      { q: "Why do builder methods `return this`?", options: ["To copy the object", "To allow method chaining", "To end the method", "Java requires it"], answer: 1, why: "Each call returns the same object, so the next call can follow." },
    ],
  },

  /* ───────────── static & final ───────────── */
  {
    slug: "static-and-final",
    title: "static and final",
    minutes: 12,
    objectives: [
      "Tell static (class-level) members from instance members",
      "Use final for constants, unchangeable references, methods and classes",
      "Use static blocks and constants for configuration",
    ],
    blocks: [
      { type: "h", text: "static: belongs to the class" },
      { type: "p", text: "A `static` field has **one copy shared by all objects**; a `static` method can be called on the class without any object. Instance members belong to each object separately." },
      { type: "code", lang: "java", code: java`class Browser {
    static int instances = 0;              // shared by every Browser
    static final int DEFAULT_TIMEOUT = 30; // a constant
    final String name;                     // one per object

    Browser(String name) {
        this.name = name;
        instances++;
    }

    static String supported() {            // no object needed
        return "chrome, firefox, edge";
    }
}

public class Main {
    public static void main(String[] args) {
        new Browser("chrome");
        new Browser("firefox");
        System.out.println("Browsers created: " + Browser.instances);
        System.out.println("Timeout: " + Browser.DEFAULT_TIMEOUT);
        System.out.println("Supported: " + Browser.supported());
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Browsers created: 2
Timeout: 30
Supported: chrome, firefox, edge` },
      { type: "table", head: ["", "static", "instance"], rows: [
        ["Belongs to", "The class", "Each object"],
        ["Copies", "One", "One per object"],
        ["Access", "`ClassName.member`", "`object.member`"],
        ["Can use `this`?", "No", "Yes"],
        ["Can access instance fields directly?", "No: there's no object", "Yes, and static ones too"],
      ] },
      { type: "callout", tone: "warn", title: "Static and parallel tests", text: "A `static WebDriver driver` shared by all tests breaks the moment tests run in parallel: every thread fights over one browser. Frameworks use `ThreadLocal<WebDriver>` or pass the driver into each page object instead." },
      { type: "h", text: "final: can't change" },
      { type: "table", head: ["On a…", "Means"], rows: [
        ["Variable / field", "Assigned exactly once"],
        ["Reference", "Can't point to another object, **but the object itself can still change**"],
        ["Method", "Can't be overridden by subclasses"],
        ["Class", "Can't be extended (e.g. `String` is final)"],
      ] },
      { type: "code", lang: "java", code: java`import java.util.ArrayList;
import java.util.List;

final List<String> tags = new ArrayList<>();
tags.add("smoke");                 // fine: the list's contents can change
tags.add("login");
// tags = new ArrayList<>();       // compile error: can't reassign a final reference
System.out.println(tags);

final int MAX_RETRIES = 3;
// MAX_RETRIES = 4;                // compile error
System.out.println(MAX_RETRIES);` },
      { type: "code", lang: "text", caption: "Output", code: java`[smoke, login]
3` },
      { type: "h", text: "Static initialiser blocks" },
      { type: "code", lang: "java", code: java`import java.util.HashMap;
import java.util.Map;

class Config {
    static final Map<String, String> URLS = new HashMap<>();

    static {                                    // runs once, when the class loads
        URLS.put("qa", "https://qa.example.com");
        URLS.put("staging", "https://staging.example.com");
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Config.URLS.get("staging"));
    }
}` },
      { type: "callout", tone: "interview", title: "Why is main static?", text: "The JVM must call `main` before any object exists. And can a static method call an instance method directly? No: there's no `this`. It has to create an object first. Both are common interview questions." },
    ],
    keyPoints: [
      "static members are shared by the class; instance members belong to each object.",
      "Static methods can't use this or instance fields directly.",
      "static final = constant (UPPER_SNAKE_CASE).",
      "final reference: can't re-point, but the object can still change.",
      "final method: no overriding; final class: no subclassing.",
    ],
    practice: [
      { task: "Create class `Order` with a `static int nextId = 1000` and a `final int id` assigned from `nextId++` in the constructor. Create three orders and print their ids on one line: `1000 1001 1002`.", lang: "java",
        solution: java`class Order {
    static int nextId = 1000;
    final int id;

    Order() {
        id = nextId++;
    }
}

public class Main {
    public static void main(String[] args) {
        Order a = new Order(), b = new Order(), c = new Order();
        System.out.println(a.id + " " + b.id + " " + c.id);
    }
}`,
        output: "1000 1001 1002" },
    ],
    quiz: [
      { q: "How many copies of a static field exist with 5 objects?", options: ["5", "1", "0", "6"], answer: 1, why: "Static fields belong to the class." },
      { q: "`final StringBuilder sb = new StringBuilder(); sb.append(\"x\");` compiles?", options: ["Yes", "No", "Only with static", "Only in Java 8"], answer: 0, why: "final stops reassignment, not changes to the object's contents." },
      { q: "Which can't be subclassed?", options: ["abstract class", "final class", "static class", "public class"], answer: 1, why: "final classes can't be extended." },
    ],
  },

  /* ───────────── Inheritance ───────────── */
  {
    slug: "inheritance",
    title: "Inheritance",
    minutes: 14,
    objectives: [
      "Reuse and extend a class with extends",
      "Override methods safely with @Override",
      "Know Java's single-inheritance rule and the Object class",
    ],
    blocks: [
      { type: "p", text: "**Inheritance** lets a **subclass** (child) reuse everything from a **superclass** (parent) and add or change behaviour. It models an “is-a” relationship: a `LoginPage` **is a** `BasePage`. In frameworks, shared waits, navigation and screenshots live in `BasePage` once." },
      { type: "code", lang: "java", code: java`class BasePage {
    protected final String path;

    BasePage(String path) {
        this.path = path;
    }

    String open() {
        return "Opened " + path;
    }

    String screenshot(String name) {
        return "Saved " + name + ".png";
    }
}

class LoginPage extends BasePage {
    LoginPage() {
        super("/login");
    }

    String login(String user) {                 // new behaviour
        return "Logged in as " + user;
    }
}

class CartPage extends BasePage {
    CartPage() {
        super("/cart");
    }

    @Override
    String open() {                             // changed behaviour
        return super.open() + " (cart badge refreshed)";
    }
}

public class Main {
    public static void main(String[] args) {
        LoginPage login = new LoginPage();
        System.out.println(login.open());
        System.out.println(login.login("qa_user"));
        System.out.println(login.screenshot("after_login"));
        System.out.println(new CartPage().open());
        System.out.println(login instanceof BasePage);
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Opened /login
Logged in as qa_user
Saved after_login.png
Opened /cart (cart badge refreshed)
true` },
      { type: "h", text: "@Override" },
      { type: "p", text: "Always annotate overriding methods with `@Override`. If you mistype the name or parameters, the compiler tells you, instead of silently creating a new method that never gets called." },
      { type: "code", lang: "java", caption: "Won't compile: @Override catches the typo", code: java`class BasePage {
    String open() { return "base"; }
}

class LoginPage extends BasePage {
    @Override
    String opne() { return "login"; }     // typo: there's no opne() in BasePage
}` },
      { type: "h", text: "Rules of inheritance in Java" },
      { type: "list", items: [
        "**Single inheritance of classes:** a class extends exactly one parent. (It can implement many interfaces, covered later.)",
        "Every class ultimately extends `java.lang.Object`, which gives every object `toString()`, `equals()` and `hashCode()`.",
        "Constructors are **not** inherited; children call them with `super(...)`.",
        "`private` members exist in the child but aren't directly accessible; `protected` ones are.",
        "An overriding method can't be **less** visible than the original (public can't become private).",
      ] },
      { type: "table", head: ["Type", "Shape", "Allowed with classes?"], rows: [
        ["Single", "A → B", "Yes"],
        ["Multilevel", "A → B → C", "Yes"],
        ["Hierarchical", "A → B, A → C", "Yes"],
        ["Multiple", "A + B → C", "**No** (use interfaces)"],
      ] },
      { type: "callout", tone: "interview", title: "Why no multiple inheritance?", text: "The **diamond problem**: if B and C both override a method from A, and D extends both, which version does D get? Java avoids the ambiguity by allowing only one parent class. Interfaces can be combined, and if two default methods clash, the class must override it explicitly." },
      { type: "callout", tone: "tip", title: "Prefer composition when it isn't “is-a”", text: "A `LoginPage` **has a** `Header` component; it isn't a header. Put a `Header` field in the page rather than extending it. Deep inheritance chains make frameworks rigid." },
    ],
    keyPoints: [
      "class Child extends Parent reuses and extends the parent.",
      "Use @Override so the compiler checks your overrides.",
      "Java classes have exactly one parent; all classes extend Object.",
      "Constructors aren't inherited; call super(...).",
      "Inheritance means is-a; use composition for has-a.",
    ],
    practice: [
      { task: "Create `Vehicle` with `String wheels() { return \"unknown\"; }`, then `Car` and `Bike` that override it to return `\"4\"` and `\"2\"`. Loop over a `Vehicle[]` containing one of each and print `Car: 4` and `Bike: 2` using `getClass().getSimpleName()`.", lang: "java",
        solution: java`class Vehicle {
    String wheels() { return "unknown"; }
}

class Car extends Vehicle {
    @Override
    String wheels() { return "4"; }
}

class Bike extends Vehicle {
    @Override
    String wheels() { return "2"; }
}

public class Main {
    public static void main(String[] args) {
        Vehicle[] vehicles = {new Car(), new Bike()};
        for (Vehicle v : vehicles) {
            System.out.println(v.getClass().getSimpleName() + ": " + v.wheels());
        }
    }
}`,
        output: java`Car: 4
Bike: 2` },
    ],
    quiz: [
      { q: "How many classes can a Java class directly extend?", options: ["0", "1", "2", "Unlimited"], answer: 1, why: "Java has single inheritance for classes." },
      { q: "What is the root of every class hierarchy?", options: ["Main", "Object", "Class", "Base"], answer: 1, why: "All classes implicitly extend java.lang.Object." },
      { q: "What does @Override do?", options: ["Makes a method faster", "Asks the compiler to verify the method really overrides one", "Makes it final", "Hides the parent method"], answer: 1, why: "It turns a silent mistake into a compile error." },
    ],
  },
];

export const javaOop: Lesson[] = [...applySplits(javaOopBasics, javaSplits), ...javaOopAdvanced];
