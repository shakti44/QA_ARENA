import type { Lesson } from "../types";
import { applySplits } from "../split";
import { javaSplits } from "../splits/java";

const java = String.raw;

const javaGettingStartedRaw: Lesson[] = [
  /* ───────────── Install ───────────── */
  {
    slug: "installing-the-jdk-and-an-ide",
    title: "Installing the JDK and an IDE",
    minutes: 10,
    objectives: [
      "Install a current JDK (LTS) on Windows, macOS or Linux",
      "Check the installation from a terminal",
      "Set up IntelliJ IDEA or VS Code for Java",
    ],
    blocks: [
      { type: "p", text: "Java is the most common language for Selenium, Appium and Rest Assured frameworks in enterprise QA teams. To write Java you need the **JDK** (Java Development Kit): the compiler, the runtime and the standard library. You'll learn what each part does in the next lesson." },
      { type: "h", text: "Which version?" },
      { type: "p", text: "Pick the latest **LTS** (long-term support) release, currently Java 25. LTS versions get years of updates, so companies standardise on them. Everything in this track works on Java 21 and later." },
      { type: "table", head: ["OS", "Easiest install"], rows: [
        ["Windows", "Download the Eclipse Temurin (Adoptium) .msi installer and tick “Set JAVA_HOME” and “Add to PATH”"],
        ["macOS", "`brew install openjdk@25`, or the Temurin .pkg installer"],
        ["Linux", "`sudo apt install openjdk-25-jdk` (Debian/Ubuntu) or your distro's package"],
      ] },
      { type: "h", text: "Check it worked" },
      { type: "code", lang: "bash", code: java`java -version
javac -version` },
      { type: "code", lang: "text", caption: "Sample output", code: java`openjdk version "25.0.1" 2025-10-21 LTS
OpenJDK Runtime Environment Temurin-25.0.1+8 (build 25.0.1+8-LTS)
javac 25.0.1` },
      { type: "callout", tone: "warn", title: "“java is not recognized…”", text: "The JDK's `bin` folder isn't on your PATH. Re-run the installer with the PATH option, or add `JAVA_HOME` (the JDK folder) and `%JAVA_HOME%\\bin` (Windows) / `$JAVA_HOME/bin` (macOS/Linux) yourself, then open a **new** terminal." },
      { type: "h", text: "Choose an IDE" },
      { type: "table", head: ["IDE", "Why testers like it"], rows: [
        ["IntelliJ IDEA Community (free)", "Best Java support, Maven/Gradle built in, great refactoring; most automation teams use it"],
        ["VS Code + “Extension Pack for Java”", "Lightweight; good if you also write Python or JavaScript"],
        ["Eclipse", "Still common in older projects and tutorials"],
      ] },
      { type: "p", text: "In IntelliJ: **New Project → Java → JDK: your installed version → Create**. Right-click the `src` folder → **New → Java Class**, name it `Main`, and you're ready for the next lessons." },
      { type: "callout", tone: "tip", title: "No IDE? No problem", text: "Since Java 11 you can run a single file directly: save it as `Main.java` and run `java Main.java`. Every example in this track works that way. Short snippets go inside the `main` method you'll meet in lesson 3." },
    ],
    keyPoints: [
      "Install a JDK (not just a JRE), preferably the latest LTS.",
      "java -version and javac -version confirm the install.",
      "PATH / JAVA_HOME problems cause “java is not recognized”.",
      "IntelliJ IDEA Community is the usual choice for Java automation.",
    ],
    quiz: [
      { q: "What do you need installed to compile Java code?", options: ["JRE", "JDK", "JVM only", "A browser"], answer: 1, why: "The JDK contains the compiler (javac); a JRE only runs programs." },
      { q: "Why prefer an LTS release?", options: ["It's faster", "It's supported with updates for years", "It's the only free one", "It has no bugs"], answer: 1, why: "Long-term support releases are what companies standardise on." },
    ],
  },

  /* ───────────── JDK JRE JVM ───────────── */
  {
    slug: "how-java-runs-jdk-jre-and-jvm",
    title: "How Java runs: JDK, JRE and JVM",
    minutes: 10,
    objectives: [
      "Explain the difference between JDK, JRE and JVM",
      "Describe source code → bytecode → machine code",
      "Explain “write once, run anywhere”",
    ],
    blocks: [
      { type: "p", text: "Python runs your source code more or less directly. Java adds a step: your code is first **compiled** into **bytecode**, a compact format that any Java Virtual Machine can run, whatever the operating system." },
      { type: "code", lang: "text", caption: "From source to running program", code: java`Main.java  ──javac──▶  Main.class  ──java (JVM)──▶  runs on Windows / macOS / Linux
(source)    compiler   (bytecode)     interpreter + JIT compiler` },
      { type: "table", head: ["Part", "What it is", "Contains"], rows: [
        ["**JVM**", "Java Virtual Machine: runs bytecode", "Class loader, bytecode verifier, interpreter, JIT compiler, garbage collector"],
        ["**JRE**", "Java Runtime Environment: what you need to *run* Java", "JVM + standard libraries"],
        ["**JDK**", "Java Development Kit: what you need to *write* Java", "JRE + compiler (`javac`) + tools (`jar`, `javadoc`, `jshell`, debugger)"],
      ] },
      { type: "p", text: "Think of it as nested boxes: **JDK ⊃ JRE ⊃ JVM**. Since Java 11 the JRE is no longer shipped separately; you install a JDK." },
      { type: "h", text: "Compile and run by hand" },
      { type: "code", lang: "java", caption: "Main.java", code: java`public class Main {
    public static void main(String[] args) {
        System.out.println("Compiled to bytecode, run by the JVM");
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "Compiled to bytecode, run by the JVM" },
      { type: "code", lang: "bash", code: java`javac Main.java     # creates Main.class (bytecode)
java Main           # the JVM loads and runs Main.class

java Main.java      # shortcut: compile in memory and run (single-file programs)` },
      { type: "h", text: "Why it matters" },
      { type: "list", items: [
        "**Platform independence:** the same `.class` or `.jar` runs on any OS with a JVM. Your Selenium suite runs on a Windows laptop and a Linux CI server unchanged.",
        "**Compile-time checks:** type errors and typos are caught before anything runs, unlike Python, where they appear at runtime.",
        "**Performance:** the **JIT** (just-in-time) compiler turns frequently used bytecode into native machine code while the program runs.",
        "**Garbage collection:** the JVM frees memory you no longer use; there's no manual memory management.",
      ] },
      { type: "callout", tone: "interview", title: "Classic interview question", text: "“Difference between JDK, JRE and JVM?” Give the nested-box answer, then add: the JVM is platform-*dependent* (there's one for each OS), which is exactly what makes Java bytecode platform-*independent*." },
    ],
    keyPoints: [
      "javac compiles .java source into .class bytecode.",
      "The JVM runs bytecode, using an interpreter plus a JIT compiler.",
      "JDK ⊃ JRE ⊃ JVM; developers install the JDK.",
      "Write once, run anywhere: bytecode is OS-independent.",
    ],
    quiz: [
      { q: "What does `javac` produce?", options: ["An .exe file", ".class bytecode", "Machine code", "A .jar always"], answer: 1, why: "javac compiles source into bytecode in .class files." },
      { q: "Which component makes Java platform-independent?", options: ["The compiler", "The JVM on each OS running the same bytecode", "The IDE", "Garbage collection"], answer: 1, why: "Every OS has its own JVM, which runs the same bytecode." },
      { q: "What does the JIT compiler do?", options: ["Compiles source to bytecode", "Converts hot bytecode to native code at runtime", "Checks syntax", "Collects garbage"], answer: 1, why: "Just-in-time compilation speeds up frequently executed code." },
    ],
  },

  /* ───────────── First program ───────────── */
  {
    slug: "your-first-java-program-line-by-line",
    title: "Your first Java program, line by line",
    minutes: 12,
    objectives: [
      "Explain every word in public static void main(String[] args)",
      "Write statements, comments and print output",
      "Recognise and fix the most common first compile errors",
    ],
    blocks: [
      { type: "code", lang: "java", caption: "TestRun.java", code: java`// A first program: print a tiny test report
public class TestRun {
    public static void main(String[] args) {
        System.out.println("Test run: Login module");
        System.out.println("Passed: 12, Failed: 1");
        /* Multi-line comment:
           the build is red until the failure is fixed */
        System.out.println("Status: FAILED");
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: java`Test run: Login module
Passed: 12, Failed: 1
Status: FAILED` },
      { type: "h", text: "Line by line" },
      { type: "table", head: ["Code", "Meaning"], rows: [
        ["`public class TestRun`", "Every Java program lives in a **class**. A `public` class must be in a file with the **same name**: `TestRun.java`"],
        ["`{ … }`", "Curly braces mark the start and end of a block (class, method, if, loop). Indentation is for humans only"],
        ["`public`", "The JVM can call this method from outside the class"],
        ["`static`", "It belongs to the class, so the JVM can call it without creating an object first"],
        ["`void`", "It returns nothing"],
        ["`main`", "The name the JVM looks for: the entry point"],
        ["`String[] args`", "Command-line arguments, as an array of strings"],
        ["`System.out.println(...)`", "Print, then move to a new line. `System.out.print` stays on the same line"],
        ["`;`", "Ends every statement"],
        ["`//` and `/* */`", "Single-line and multi-line comments"],
      ] },
      { type: "h", text: "print vs println" },
      { type: "code", lang: "java", code: java`System.out.print("Loading");
System.out.print("...");
System.out.println(" done");
System.out.println("Next line");` },
      { type: "code", lang: "text", caption: "Output", code: java`Loading... done
Next line` },
      { type: "callout", tone: "tip", title: "About the short examples", text: "From here on, short examples show only the statements. Put them inside `main`, in a class called `Main` (file `Main.java`), and run `java Main.java`. Full classes are shown whenever the class itself matters." },
      { type: "h", text: "Your first compile errors" },
      { type: "code", lang: "java", caption: "Won't compile: missing semicolon", code: java`System.out.println("Hello")
System.out.println("World");` },
      { type: "code", lang: "text", caption: "Compiler message", code: java`Main.java:3: error: ';' expected
        System.out.println("Hello")
                                   ^` },
      { type: "table", head: ["Error", "Usual cause"], rows: [
        ["`';' expected`", "Missing semicolon at the end of the line shown (or the line before)"],
        ["`cannot find symbol`", "Typo or wrong case: `system.out`, `Println`, undeclared variable"],
        ["`class X is public, should be declared in a file named X.java`", "File name and class name don't match"],
        ["`reached end of file while parsing`", "A missing closing `}`"],
        ["`incompatible types`", "Assigning the wrong type, e.g. text into an `int`"],
      ] },
      { type: "callout", tone: "interview", title: "Java is case-sensitive", text: "`System` ≠ `system`, `main` ≠ `Main`. Classes are PascalCase (`LoginPage`), methods and variables camelCase (`clickLogin`, `retryCount`), constants UPPER_SNAKE_CASE (`MAX_RETRIES`)." },
    ],
    keyPoints: [
      "Code lives in classes; a public class matches its file name.",
      "public static void main(String[] args) is the entry point.",
      "Statements end with ; and blocks use { }.",
      "println adds a newline; print doesn't.",
      "Read compiler errors: they give the file, line and a caret (^).",
    ],
    practice: [
      { task: "Write a program that prints this three-line bug summary exactly:\n`Bug: BUG-101`\n`Title: Cart total wrong`\n`Severity: Major`", lang: "java",
        solution: java`public class Main {
    public static void main(String[] args) {
        System.out.println("Bug: BUG-101");
        System.out.println("Title: Cart total wrong");
        System.out.println("Severity: Major");
    }
}`,
        output: java`Bug: BUG-101
Title: Cart total wrong
Severity: Major` },
      { task: "Using only `System.out.print` (no println), print `PASS PASS FAIL` on one line, then end the line.", lang: "java",
        hint: "Print the newline yourself with \"\\n\".",
        solution: java`System.out.print("PASS ");
System.out.print("PASS ");
System.out.print("FAIL\n");`,
        output: "PASS PASS FAIL" },
    ],
    quiz: [
      { q: "Why is `main` declared `static`?", options: ["It runs faster", "The JVM can call it without creating an object", "It can't be changed", "It's required for printing"], answer: 1, why: "Static methods belong to the class, so no instance is needed." },
      { q: "A file is named `Login.java`. Which public class can it contain?", options: ["login", "LoginPage", "Login", "Any name"], answer: 2, why: "A public class name must exactly match its file name." },
      { q: "What does `reached end of file while parsing` usually mean?", options: ["Missing semicolon", "Missing closing brace", "Wrong file name", "Typo in println"], answer: 1, why: "The compiler hit the end of the file while a block was still open." },
    ],
  },

  /* ───────────── Variables ───────────── */
  {
    slug: "variables-and-data-types",
    title: "Variables and data types",
    minutes: 15,
    objectives: [
      "Declare variables with the eight primitive types and String",
      "Convert between types with widening and casting",
      "Spot overflow, integer division and char arithmetic surprises",
    ],
    blocks: [
      { type: "p", text: "Java is **statically typed**: every variable has a type, fixed when you declare it, and the compiler checks every use. That's stricter than Python, and it catches many mistakes before the code ever runs." },
      { type: "code", lang: "java", code: java`int passed = 45;                 // type name = value;
double passRate = 93.75;
boolean isBlocked = false;
char grade = 'A';                // single quotes: one character
String suite = "Regression";     // double quotes: text (String is a class)

System.out.println(suite + ": " + passed + " passed (" + passRate + "%)");
System.out.println("Blocked? " + isBlocked + ", grade " + grade);` },
      { type: "code", lang: "text", caption: "Output", code: java`Regression: 45 passed (93.75%)
Blocked? false, grade A` },
      { type: "h", text: "The eight primitive types" },
      { type: "table", head: ["Type", "Size", "Range / values", "Example"], rows: [
        ["`byte`", "8 bit", "−128 to 127", "`byte flags = 3;`"],
        ["`short`", "16 bit", "−32,768 to 32,767", "rarely used"],
        ["`int`", "32 bit", "about ±2.1 billion", "`int count = 42;` **(default for whole numbers)**"],
        ["`long`", "64 bit", "about ±9.2 × 10¹⁸", "`long ms = 1_700_000_000_000L;`"],
        ["`float`", "32 bit", "~7 decimal digits", "`float f = 1.5f;`"],
        ["`double`", "64 bit", "~15 decimal digits", "`double price = 499.99;` **(default for decimals)**"],
        ["`char`", "16 bit", "one Unicode character", "`char c = 'Q';`"],
        ["`boolean`", "n/a", "`true` / `false`", "`boolean ok = true;`"],
      ] },
      { type: "p", text: "`String` isn't primitive. It's a class from the standard library, which is why it starts with a capital letter. You'll study it in depth in the Strings module." },
      { type: "h", text: "Declaring, assigning, constants and var" },
      { type: "code", lang: "java", code: java`int retries;              // declare
retries = 3;              // assign later
int a = 1, b = 2;         // several at once
final int MAX_RETRIES = 5;   // constant: can't be reassigned
var browser = "chrome";      // Java 10+: type inferred (String)
System.out.println(retries + a + b + MAX_RETRIES + " " + browser);` },
      { type: "code", lang: "text", caption: "Output", code: "11 chrome" },
      { type: "callout", tone: "warn", title: "Local variables must be initialised", text: "Using `retries` before giving it a value is a compile error: `variable retries might not have been initialized`. Java won't let you read garbage." },
      { type: "h", text: "Type conversion" },
      { type: "p", text: "**Widening** (small type into a bigger one) is automatic. **Narrowing** needs an explicit **cast** `(type)`, because data may be lost." },
      { type: "code", lang: "java", code: java`int items = 3;
double total = items;             // widening: 3 → 3.0, automatic
double price = 9.99;
int rounded = (int) price;        // cast: cuts off the decimals → 9
long big = 3_000_000_000L;
int squeezed = (int) big;         // doesn't fit: wraps around!
System.out.println(total + " " + rounded + " " + squeezed);

int fromText = Integer.parseInt("42");     // String → int
double d = Double.parseDouble("0.75");     // String → double
String back = String.valueOf(fromText);    // int → String
System.out.println(fromText + 1 + " " + d + " " + back + 1);` },
      { type: "code", lang: "text", caption: "Output", code: java`3.0 9 -1294967296
43 0.75 421` },
      { type: "h", text: "Three classic surprises" },
      { type: "code", lang: "java", code: java`System.out.println(7 / 2);            // 3: int / int is integer division
System.out.println(7 / 2.0);          // 3.5: one double makes it a double
int max = Integer.MAX_VALUE;
System.out.println(max + 1);          // overflow: wraps to the minimum
System.out.println('A' + 1);          // 66: chars are numbers in arithmetic
System.out.println((char) ('A' + 1)); // B
System.out.println("" + 'A' + 1);     // A1: String concatenation from the left` },
      { type: "code", lang: "text", caption: "Output", code: java`3
3.5
-2147483648
66
B
A1` },
      { type: "callout", tone: "interview", title: "Testers love these", text: "Output questions like `System.out.println(1 + 2 + \"3\" + 4 + 5)` are interview favourites. Evaluate left to right: 1 + 2 = 3 (numbers), then `\"3\" + \"3\"` = \"33\" (a String), then \"334\", then \"3345\"." },
      { type: "h", text: "Wrapper classes" },
      { type: "p", text: "Each primitive has a class version: `Integer`, `Double`, `Boolean`, `Character`, `Long` and so on. Collections like `ArrayList` can only hold objects, so Java converts automatically (**autoboxing**). Wrappers can also be `null`, and unboxing a null throws `NullPointerException`." },
      { type: "code", lang: "java", code: java`Integer boxed = 5;            // autoboxing int → Integer
int unboxed = boxed + 1;      // unboxing
System.out.println(unboxed + " " + Integer.MAX_VALUE + " " + Integer.valueOf(127).equals(127));` },
    ],
    keyPoints: [
      "Declare as: type name = value;. Types are checked at compile time.",
      "int and double are the defaults; long needs L, float needs f.",
      "Widening is automatic; narrowing needs a (cast) and can lose data.",
      "int / int truncates; overflow wraps silently.",
      "Integer.parseInt / Double.parseDouble convert text to numbers.",
    ],
    practice: [
      { task: "Declare variables for a test run (suite name, total tests, passed tests, duration in seconds as a decimal) and print `Smoke: 18/20 passed in 42.5s`.", lang: "java",
        solution: java`String suite = "Smoke";
int total = 20;
int passed = 18;
double seconds = 42.5;
System.out.println(suite + ": " + passed + "/" + total + " passed in " + seconds + "s");`,
        output: "Smoke: 18/20 passed in 42.5s" },
      { task: "Calculate the pass rate for 18 of 20 tests as a percentage. A plain `18 / 20 * 100` prints 0, so fix it to print `90.0`.", lang: "java",
        hint: "Make one operand a double: 18.0 / 20 * 100, or cast (double) passed.",
        solution: java`int passed = 18;
int total = 20;
double rate = (double) passed / total * 100;
System.out.println(rate);`,
        output: "90.0" },
      { task: "Predict, then print, the result of `System.out.println(10 + 20 + \"Java\" + 10 + 20);`", lang: "java",
        solution: java`System.out.println(10 + 20 + "Java" + 10 + 20);`,
        output: "30Java1020" },
    ],
    quiz: [
      { q: "What is `5 / 2` in Java?", options: ["2.5", "2", "3", "Compile error"], answer: 1, why: "Both are ints, so it's integer division." },
      { q: "Which line compiles?", options: ["int x = 3.7;", "long n = 10L;", "float f = 1.5;", "char c = \"A\";"], answer: 1, why: "A double can't go into int or float without a cast, and a char uses single quotes." },
      { q: "What does `(int) 9.99` give?", options: ["10", "9", "9.99", "Error"], answer: 1, why: "Casting to int truncates toward zero." },
      { q: "Default type of the literal `3.14`?", options: ["float", "double", "BigDecimal", "String"], answer: 1, why: "Decimal literals are double unless suffixed with f." },
    ],
  },

  /* ───────────── Operators ───────────── */
  {
    slug: "operators",
    title: "Operators",
    minutes: 13,
    objectives: [
      "Use arithmetic, assignment, comparison, logical and ternary operators",
      "Predict pre- and post-increment results",
      "Know why == shouldn't compare Strings",
    ],
    blocks: [
      { type: "h", text: "Arithmetic and assignment" },
      { type: "code", lang: "java", code: java`int total = 47, pageSize = 10;
System.out.println(total / pageSize);   // 4 full pages
System.out.println(total % pageSize);   // 7 on the last page
System.out.println(-7 / 2 + " " + -7 % 2);  // integer division truncates toward zero

int failures = 0;
failures += 2;      // failures = failures + 2
failures *= 3;      // 6
failures -= 1;      // 5
System.out.println(failures);` },
      { type: "code", lang: "text", caption: "Output", code: java`4
7
-3 -1
5` },
      { type: "h", text: "Increment and decrement" },
      { type: "p", text: "`x++` and `++x` both add 1, but inside an expression they differ: **post**-increment (`x++`) uses the old value then increments; **pre**-increment (`++x`) increments first, then uses the new value." },
      { type: "code", lang: "java", code: java`int a = 5;
int b = a++;      // b gets 5, then a becomes 6
int c = ++a;      // a becomes 7, then c gets 7
System.out.println(a + " " + b + " " + c);

int x = 10;
int y = x++ + ++x;   // 10 + 12
System.out.println(x + " " + y);` },
      { type: "code", lang: "text", caption: "Output", code: java`7 5 7
12 22` },
      { type: "h", text: "Comparison and logical operators" },
      { type: "table", head: ["Operator", "Meaning"], rows: [
        ["`== !=`", "Equal / not equal (for primitives)"],
        ["`> < >= <=`", "Greater / less"],
        ["`&&`", "AND, short-circuit: the right side runs only if the left is true"],
        ["`||`", "OR, short-circuit: the right side runs only if the left is false"],
        ["`!`", "NOT"],
      ] },
      { type: "code", lang: "java", code: java`int status = 201;
boolean success = status >= 200 && status < 300;
String error = null;
// Short-circuit protects us: error.isEmpty() is never called when error is null
boolean hasError = error != null && !error.isEmpty();
System.out.println(success + " " + hasError);` },
      { type: "h", text: "The ternary operator" },
      { type: "code", lang: "java", code: java`int failed = 0;
String result = failed == 0 ? "PASSED" : "FAILED";
System.out.println(result);` },
      { type: "h", text: "== vs equals() for Strings" },
      { type: "p", text: "For objects, `==` asks “are these the **same object** in memory?”, not “do they have the same text?”. Always compare Strings with `.equals()`." },
      { type: "code", lang: "java", code: java`String expected = "Dashboard";
String actual = new String("Dashboard");   // e.g. text read from a web page
System.out.println(expected == actual);        // false: different objects
System.out.println(expected.equals(actual));   // true: same text
System.out.println("dashboard".equalsIgnoreCase(actual));` },
      { type: "code", lang: "text", caption: "Output", code: java`false
true
true` },
      { type: "callout", tone: "warn", title: "A real automation bug", text: "`if (driver.getTitle() == \"Dashboard\")` compiles but almost always evaluates to false, so the test fails even though the title is right. Use `.equals()`, or better, an assertion such as `assertEquals(\"Dashboard\", driver.getTitle())`." },
      { type: "h", text: "Precedence" },
      { type: "p", text: "Highest first: `++ -- !` → `* / %` → `+ -` → `< > <= >=` → `== !=` → `&&` → `||` → `?:` → `= += -=`. When it isn't obvious, add brackets." },
    ],
    keyPoints: [
      "% gives the remainder; int division truncates toward zero.",
      "x++ uses then increments; ++x increments then uses.",
      "&& and || short-circuit, which is useful for null checks.",
      "condition ? a : b picks one of two values.",
      "Compare Strings with equals(), never ==.",
    ],
    practice: [
      { task: "Convert 3725 seconds into `1h 2m 5s` using / and %.", lang: "java",
        solution: java`int total = 3725;
int h = total / 3600;
int m = total % 3600 / 60;
int s = total % 60;
System.out.println(h + "h " + m + "m " + s + "s");`,
        output: "1h 2m 5s" },
      { task: "Predict, then print: `int i = 3; i = i++ + i++; System.out.println(i);`", lang: "java",
        hint: "Evaluate left to right: the first i++ gives 3 (i becomes 4), the second gives 4 (i becomes 5). The sum 7 is then assigned to i.",
        solution: java`int i = 3;
i = i++ + i++;
System.out.println(i);`,
        output: "7" },
      { task: "Given `String role = \"Admin\";`, print `true` if it equals \"admin\" ignoring case, using the ternary operator to print `Access granted` or `Access denied` on the next line.", lang: "java",
        solution: java`String role = "Admin";
boolean isAdmin = role.equalsIgnoreCase("admin");
System.out.println(isAdmin);
System.out.println(isAdmin ? "Access granted" : "Access denied");`,
        output: java`true
Access granted` },
    ],
    quiz: [
      { q: "`int a = 5; int b = a++ * 2;` What is b?", options: ["10", "12", "11", "6"], answer: 0, why: "Post-increment uses 5 in the expression, then a becomes 6." },
      { q: "How should you compare two Strings' text?", options: ["==", "equals()", "compareTo() == 1", "="], answer: 1, why: "== compares references; equals compares content." },
      { q: "What is `10 % 3`?", options: ["3", "1", "3.33", "0"], answer: 1, why: "10 = 3 × 3 + 1." },
    ],
  },

  /* ───────────── I/O ───────────── */
  {
    slug: "reading-input-and-printing-output",
    title: "Reading input and printing output",
    minutes: 13,
    objectives: [
      "Format output with printf and String.format",
      "Read numbers and text with Scanner",
      "Avoid the nextInt() / nextLine() trap",
    ],
    blocks: [
      { type: "h", text: "Formatted output" },
      { type: "p", text: "Joining with `+` gets messy quickly. `System.out.printf` (and `String.format`, which returns the text instead of printing it) use **format specifiers**." },
      { type: "code", lang: "java", code: java`String suite = "Payments";
int passed = 47, total = 50;
double seconds = 83.4567;

System.out.printf("%s: %d/%d passed%n", suite, passed, total);
System.out.printf("Pass rate: %.1f%%%n", passed * 100.0 / total);
System.out.printf("Duration: %.2fs%n", seconds);
System.out.printf("Run ID: %05d%n", 7);
System.out.printf("|%-10s|%8s|%n", "Test", "Result");
String line = String.format("%,d requests", 1500000);
System.out.println(line);` },
      { type: "code", lang: "text", caption: "Output", code: java`Payments: 47/50 passed
Pass rate: 94.0%
Duration: 83.46s
Run ID: 00007
|Test      |  Result|
1,500,000 requests` },
      { type: "table", head: ["Specifier", "Meaning"], rows: [
        ["`%s`", "String (or any object's toString)"],
        ["`%d`", "Whole number"],
        ["`%.2f`", "Decimal, 2 places"],
        ["`%05d`", "Width 5, padded with zeros"],
        ["`%-10s` / `%10s`", "Left / right align in 10 characters"],
        ["`%,d`", "Thousands separator"],
        ["`%n` / `%%`", "New line / a literal % sign"],
      ] },
      { type: "h", text: "Reading input with Scanner" },
      { type: "code", lang: "java", stdin: "Priya\n3", code: java`import java.util.Scanner;

Scanner in = new Scanner(System.in);
System.out.print("Tester name: ");
String name = in.nextLine();
System.out.print("Years of experience: ");
int years = in.nextInt();
System.out.println("Welcome, " + name + "! Next year: " + (years + 1) + " years");` },
      { type: "code", lang: "text", caption: "Output (you type Priya and 3)", code: java`Tester name: Years of experience: Welcome, Priya! Next year: 4 years` },
      { type: "p", text: "In a real terminal, your typing appears after each prompt and Enter starts a new line, so it looks like a normal conversation. The output above is exactly what the **program** printed; your keystrokes aren't part of it." },
      { type: "table", head: ["Method", "Reads"], rows: [
        ["`nextLine()`", "The rest of the current line, as a String"],
        ["`next()`", "One word (up to whitespace)"],
        ["`nextInt()` / `nextDouble()` / `nextBoolean()`", "One number / boolean; throws `InputMismatchException` for bad input"],
        ["`hasNextInt()`", "Checks first: true if the next token is an int"],
      ] },
      { type: "h", text: "The nextInt() + nextLine() trap" },
      { type: "p", text: "`nextInt()` reads the number but **leaves the Enter (newline) behind**. A `nextLine()` right after it reads that empty leftover and returns `\"\"`." },
      { type: "code", lang: "java", stdin: "5\nCheckout", code: java`import java.util.Scanner;

Scanner in = new Scanner(System.in);
int count = in.nextInt();
in.nextLine();                  // consume the leftover newline
String module = in.nextLine();
System.out.println(count + " tests for [" + module + "]");` },
      { type: "code", lang: "text", caption: "Output (input: 5, then Checkout)", code: "5 tests for [Checkout]" },
      { type: "callout", tone: "tip", title: "Command-line arguments", text: "`main(String[] args)` receives words typed after the class name: `java Main.java staging chrome` gives `args[0] = \"staging\"`, `args[1] = \"chrome\"`. Test runners and CI use this, and system properties like `-Dbrowser=chrome`, to configure runs." },
    ],
    keyPoints: [
      "printf / String.format: %s, %d, %.2f, %n and friends.",
      "Scanner(System.in) reads input: nextLine, next, nextInt, nextDouble.",
      "After nextInt(), call nextLine() once before reading a whole line.",
      "args holds command-line arguments.",
    ],
    practice: [
      { task: "Print a two-row aligned results table with printf: column 1 left-aligned in 12 characters, column 2 right-aligned in 6. Rows: `test_login` / `PASS` and `test_checkout` / `FAIL`. (The second name is longer than 12, so it pushes the column. Notice what happens.)", lang: "java",
        solution: java`System.out.printf("%-12s%6s%n", "test_login", "PASS");
System.out.printf("%-12s%6s%n", "test_checkout", "FAIL");`,
        output: java`test_login    PASS
test_checkout  FAIL` },
      { task: "Read two response times (ms) from input, given as `420 380`, and print `Average: 400.0 ms`.", lang: "java", stdin: "420 380",
        solution: java`import java.util.Scanner;

Scanner in = new Scanner(System.in);
int a = in.nextInt();
int b = in.nextInt();
System.out.println("Average: " + (a + b) / 2.0 + " ms");`,
        output: "Average: 400.0 ms" },
    ],
    quiz: [
      { q: "Which specifier prints a double with two decimals?", options: ["%d", "%.2f", "%2d", "%s2"], answer: 1, why: "%.2f formats a floating-point value to 2 decimal places." },
      { q: "After `nextInt()`, an immediate `nextLine()` returns…", options: ["The next line of text", "An empty string", "The same number", "null"], answer: 1, why: "It reads the leftover newline from the number's line." },
    ],
  },
];

export const javaGettingStarted: Lesson[] = applySplits(javaGettingStartedRaw, javaSplits);
