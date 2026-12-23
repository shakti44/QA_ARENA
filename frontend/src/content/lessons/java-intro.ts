import type { Lesson } from "../types";

const java = String.raw;

/** The opening pages of the Java course: what Java is, and its basic syntax rules. */
export const javaIntro: Lesson[] = [
  {
    slug: "what-is-java-and-why-testers-use-it",
    title: "What is Java and why testers use it",
    minutes: 7,
    objectives: [
      "Explain what Java is in one sentence",
      "List the features that made it the most common language for Selenium frameworks",
      "Know what you'll be able to build by the end of this course",
    ],
    blocks: [
      { type: "p", text: "**Java** is a general-purpose, object-oriented programming language. You write code in `.java` files, a compiler turns it into **bytecode**, and the **Java Virtual Machine (JVM)** runs that bytecode on any operating system. That's the famous promise: *write once, run anywhere*." },
      { type: "h", text: "A short history" },
      { type: "p", text: "Java was created at Sun Microsystems by a team led by James Gosling and released in 1995. Oracle now maintains it, with a new version every six months and a **long-term support (LTS)** release every two years (Java 17, 21, 25…). Companies usually stay on an LTS version, and so should you." },
      { type: "h", text: "Features that matter to a tester" },
      { type: "table", head: ["Feature", "What it means", "Why testers care"], rows: [
        ["Platform independent", "Bytecode runs on any JVM", "The same suite runs on a Windows laptop and a Linux CI agent"],
        ["Statically typed", "Every variable has a declared type, checked before running", "Typos and wrong types fail at compile time, not halfway through a test run"],
        ["Object-oriented", "Code is organised into classes and objects", "Page objects, base tests and utilities map naturally onto classes"],
        ["Huge ecosystem", "Selenium, TestNG, JUnit, Rest Assured, Cucumber, Appium, Maven", "Most enterprise automation frameworks are written in Java"],
        ["Strong tooling", "IntelliJ IDEA and Eclipse refactor, debug and autocomplete", "Large frameworks stay maintainable"],
        ["Multithreading built in", "Threads and concurrency libraries in the JDK", "Parallel test execution"],
      ] },
      { type: "h", text: "Where Java shows up in QA" },
      { type: "list", items: [
        "**Web UI automation** with Selenium WebDriver and TestNG or JUnit.",
        "**API automation** with Rest Assured.",
        "**BDD** with Cucumber feature files and Java step definitions.",
        "**Mobile automation** with the Appium Java client.",
        "**Build and CI** with Maven or Gradle running suites in Jenkins or GitHub Actions.",
      ] },
      { type: "h", text: "A first look" },
      { type: "code", lang: "java", code: java`public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, tester!");
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "Hello, tester!" },
      { type: "p", text: "Compared with Python's one-line `print`, Java needs a class and a `main` method. That structure feels heavy for a tiny program but pays off in large frameworks, which is exactly where Java is used most. Lesson 4 explains every word of this program." },
      { type: "callout", tone: "interview", title: "Is Java pass-by-reference? Is it purely object-oriented?", text: "Two classic openers. Java is **always pass-by-value** (you'll see why in the Methods module), and it is **not purely** object-oriented, because primitives like `int` and `boolean` aren't objects." },
    ],
    keyPoints: [
      "Java compiles to bytecode that the JVM runs on any operating system.",
      "It is statically typed and object-oriented, with a huge testing ecosystem.",
      "Use an LTS version (17, 21 or 25) like most companies do.",
    ],
    quiz: [
      { q: "What runs Java bytecode?", options: ["The browser", "The Java Virtual Machine (JVM)", "The Java compiler", "The operating system directly"], answer: 1, why: "javac produces bytecode; the JVM executes it." },
      { q: "Why do type errors in Java usually show up before the test runs?", options: ["Java is interpreted", "Java is statically typed and checked by the compiler", "The JVM retries them", "They don't"], answer: 1, why: "The compiler checks every variable's type before the program can run." },
    ],
  },
  {
    slug: "java-syntax-comments-keywords-and-naming-conventions",
    title: "Java syntax: comments, keywords and naming conventions",
    minutes: 9,
    objectives: [
      "Follow Java's rules for statements, blocks and case sensitivity",
      "Write single-line, multi-line and Javadoc comments",
      "Name classes, methods, variables and constants the way Java teams expect",
    ],
    blocks: [
      { type: "p", text: "**Syntax** is a language's grammar. Java's grammar is stricter than Python's, but it's consistent. Learn these rules now and compile errors will make sense when you meet them." },
      { type: "h", text: "Statements, semicolons and braces" },
      { type: "list", items: [
        "Every **statement** ends with a semicolon `;`.",
        "**Curly braces** `{ }` group statements into blocks: a class body, a method body, the inside of an `if` or loop.",
        "Indentation is for humans only. The compiler ignores it, but every team expects 4 spaces per level.",
        "Java is **case-sensitive**: `status`, `Status` and `STATUS` are three different names, and `system.out.println` won't compile.",
      ] },
      { type: "code", lang: "java", code: java`public class Syntax {
    public static void main(String[] args) {
        int status = 200;
        if (status == 200) {
            System.out.println("Passed");
        }
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "Passed" },
      { type: "h", text: "Comments" },
      { type: "code", lang: "java", code: java`public class Comments {
    /**
     * Javadoc comment: documents the class or method below it.
     * IDEs show it as a tooltip wherever the method is used.
     */
    public static void main(String[] args) {
        // Single-line comment: explain why, not what
        int retries = 2; // the payment sandbox is slow on Mondays

        /* Multi-line comment:
           handy for switching off a few lines while debugging */
        System.out.println("Retries: " + retries);
    }
}` },
      { type: "code", lang: "text", caption: "Output", code: "Retries: 2" },
      { type: "h", text: "Identifiers: the rules" },
      { type: "p", text: "An **identifier** is any name you choose: a class, method or variable. The compiler enforces these rules:" },
      { type: "list", items: [
        "Letters, digits, `_` and `$` only; no spaces or hyphens.",
        "It can't start with a digit: `2ndUser` is illegal, `user2` is fine.",
        "It can't be a **keyword**.",
      ] },
      { type: "h", text: "Naming conventions" },
      { type: "p", text: "The compiler doesn't enforce these, but every Java codebase follows them, and reviewers will ask you to fix code that doesn't." },
      { type: "table", head: ["Kind", "Convention", "Example"], rows: [
        ["Class, interface, enum", "PascalCase, a noun", "`LoginPage`, `BaseTest`, `Browser`"],
        ["Method", "camelCase, a verb", "`clickLogin()`, `getTitle()`"],
        ["Variable", "camelCase", "`expectedTitle`, `retryCount`"],
        ["Constant (`static final`)", "UPPER_SNAKE_CASE", "`DEFAULT_TIMEOUT`, `BASE_URL`"],
        ["Package", "all lowercase, reversed domain", "`com.shop.tests.pages`"],
      ] },
      { type: "h", text: "Keywords" },
      { type: "p", text: "Java reserves about 50 words. You'll meet most of them in this course; these are the ones to recognise now:" },
      { type: "code", lang: "text", code: "class  public  private  protected  static  final  void  return  new  this  super\nif  else  switch  case  default  for  while  do  break  continue\nint  long  double  float  boolean  char  byte  short\ntry  catch  finally  throw  throws  extends  implements  interface  abstract  package  import" },
      { type: "callout", tone: "tip", title: "true, false and null", text: "`true`, `false` and `null` look like keywords and are reserved too (they're literals), so they can't be used as names either." },
    ],
    keyPoints: [
      "Statements end with ; and blocks use { }. Indentation is for readers.",
      "Java is case-sensitive.",
      "// single-line, /* multi-line */, /** Javadoc */ comments.",
      "PascalCase classes, camelCase methods and variables, UPPER_SNAKE_CASE constants.",
    ],
    practice: [
      { task: "Fix the program so it compiles and prints `Smoke suite ready`. There are three mistakes: a wrong letter case, a missing semicolon and a missing brace.", lang: "java",
        starter: java`public class Fix {
    public static void main(String[] args) {
        String suite = "Smoke suite"
        system.out.println(suite + " ready");
}`,
        hint: "System starts with a capital S, the String line needs ;, and the class needs a closing }.",
        solution: java`public class Fix {
    public static void main(String[] args) {
        String suite = "Smoke suite";
        System.out.println(suite + " ready");
    }
}`,
        output: "Smoke suite ready" },
    ],
    quiz: [
      { q: "Which is a legal Java variable name?", options: ["2ndUser", "user-name", "user2", "class"], answer: 2, why: "Names can't start with a digit, contain hyphens or be keywords." },
      { q: "By convention, a constant holding the default timeout is named…", options: ["defaultTimeout", "DefaultTimeout", "DEFAULT_TIMEOUT", "default_timeout"], answer: 2, why: "static final constants use UPPER_SNAKE_CASE." },
      { q: "What does the compiler do with indentation?", options: ["Uses it to find blocks", "Ignores it: braces define blocks", "Requires 4 spaces", "Requires tabs"], answer: 1, why: "Unlike Python, Java blocks are defined by braces." },
    ],
  },
];
