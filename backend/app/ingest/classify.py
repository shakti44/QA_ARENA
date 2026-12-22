"""Category guess, content type, quality flags and duplicate detection for extracted items."""
import hashlib
import re
from collections import Counter, defaultdict

# Keyword weights per interview-practice category. The filename counts too (documents are usually single-topic).
KEYWORDS: dict[str, dict[str, float]] = {
    "manual-testing": {"test case": 2, "test plan": 3, "bug": 1.5, "defect": 2, "severity": 3, "priority": 1.5, "regression": 1.5,
                       "smoke": 2, "sanity": 2, "stlc": 4, "sdlc": 3, "boundary value": 4, "equivalence": 3, "agile": 1.5,
                       "scrum": 2, "sprint": 1.5, "uat": 3, "exploratory": 3, "manual": 2, "test scenario": 3, "verification": 1.5},
    "java-automation": {"java": 2, "jvm": 4, "jdk": 3, "class": 0.7, "interface": 1.5, "inheritance": 2, "polymorphism": 3,
                        "encapsulation": 3, "abstraction": 2, "overloading": 3, "overriding": 3, "hashmap": 3, "arraylist": 3,
                        "string": 0.7, "exception": 1.2, "static": 1.5, "final": 1, "constructor": 2, "collection": 1.5,
                        "testng": 2, "cucumber": 3, "maven": 1.5, "oops": 3, "public static void": 3, "bdd": 3, "gherkin": 4,
                        "feature file": 4, "step definition": 4, "scenario outline": 4, "background": 1.5, "thread": 1.5, "volatile": 3},
    "python-automation": {"python": 4, "pytest": 5, "fixture": 3, "def ": 1.5, "list comprehension": 4, "dictionary": 2,
                          "tuple": 3, "decorator": 3, "pip": 2, "parametrize": 4, "conftest": 5, "self.": 1.5},
    "sql": {"sql": 4, "select": 2, "join": 2.5, "where clause": 3, "group by": 4, "having": 2.5, "primary key": 3,
            "foreign key": 3, "database": 1.5, "query": 1.5, "table": 1, "index": 1, "union": 2, "subquery": 4},
    "selenium": {"selenium": 4, "webdriver": 4, "locator": 3, "xpath": 4, "css selector": 3, "findelement": 4,
                 "implicit wait": 4, "explicit wait": 4, "fluent wait": 4, "page object": 3, "pom": 2.5, "grid": 1.5,
                 "iframe": 3, "alert": 1.5, "actions class": 4, "stale element": 4, "chromedriver": 4, "sendkeys": 4,
                 "textbox": 2, "dropdown": 2.5, "perform()": 3, "javascriptexecutor": 4, "screenshot": 2, "browser": 1.5, "window handle": 4},
    "playwright": {"playwright": 6, "page.goto": 4, "locator(": 2, "auto-wait": 4, "codegen": 3, "trace viewer": 4,
                   "browser context": 4, "page.route": 4},
    "api-testing": {"api": 2.5, "rest": 2, "postman": 4, "status code": 3, "http": 2, "get request": 3, "post request": 3,
                    "endpoint": 3, "json": 1.5, "payload": 2.5, "rest assured": 5, "restassured": 5, "given()": 4,
                    "oauth": 3, "token": 1.5, "idempotent": 4, "soap": 3, "graphql": 3, "header": 1.2, "swagger": 3},
    "appium": {"appium": 6, "android": 2.5, "ios": 2.5, "mobile": 2, "emulator": 3, "simulator": 2.5, "desired capabilities": 4,
               "uiautomator": 5, "xcuitest": 5, "apk": 3, "adb": 3, "native app": 3, "hybrid app": 3},
    "performance-testing": {"jmeter": 6, "load test": 4, "performance": 2.5, "stress test": 4, "throughput": 4,
                            "response time": 2.5, "latency": 2.5, "thread group": 5, "listener": 1.5, "soak": 4,
                            "spike": 3, "percentile": 3, "gatling": 5, "k6": 5, "ramp": 2},
    "automation-tooling": {"git": 3, "commit": 2, "branch": 2, "merge": 2, "rebase": 4, "pull request": 3, "jenkins": 4,
                           "pipeline": 2, "ci/cd": 4, "github actions": 5, "docker": 3, "maven": 1.5, "pom.xml": 3,
                           "build": 1, "stash": 3, "cherry-pick": 4},
    "ai-testing": {"llm": 5, "prompt": 2.5, "hallucination": 5, "machine learning": 3, "model": 1, "ai ": 2,
                   "artificial intelligence": 3, "neural": 3, "agent": 2, "rag": 3, "embedding": 4, "eval": 2},
    "career": {"yourself": 4, "strength": 3, "weakness": 4, "manager": 2, "team": 1.2, "conflict": 3, "salary": 4,
               "notice period": 5, "hr ": 3, "why should we hire": 5, "challenge you faced": 4, "estimate": 2,
               "stakeholder": 3, "deadline": 2.5, "leadership": 3, "day of an automation tester": 5, "roles and responsibilities": 4},
}
CODE = re.compile(r"\b(public\s+(static\s+)?(class|void)|def \w+\(|driver\.|import \w|@Test|System\.out|console\.log|"
                  r"SELECT .* FROM|given\(\)|page\.\w+\()", re.I)
CODING = re.compile(r"^(write (a |an )?(java |python )?(program|code|function|method|script)|program to|wap\b|"
                    r"how (do|would|will) you (reverse|find|count|print|remove|sort|swap|check))", re.I)
STOP = set("a an the of in on to for is are was were be been do does did and or not with by as at from what how why "
           "which who when where can could should would will you your it its this that these those explain define "
           "difference between give example examples use used using about".split())


def normalise(text: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", text.lower())).strip()


def fingerprint(question: str) -> str:
    return hashlib.sha256(normalise(question).encode()).hexdigest()


def tokens(text: str) -> set[str]:
    return {w for w in normalise(text).split() if w not in STOP and len(w) > 1}


def jaccard(a: set[str], b: set[str]) -> float:
    return len(a & b) / len(a | b) if a and b else 0.0


def guess_category(question: str, answer: str, filename: str, heading: str | None) -> tuple[str | None, float]:
    q = f" {question.lower()} "
    rest = f" {answer.lower()[:1500]} {(heading or '').lower()} "
    fn = f" {filename.lower()} "
    # A filename names one or two topics for focused documents; one that lists many topics says nothing.
    fn_hits = {cat for cat, words in KEYWORDS.items() if any(w in fn for w in words)}
    use_fn = len(fn_hits) <= 2
    scores: Counter[str] = Counter()
    for cat, words in KEYWORDS.items():
        for w, weight in words.items():
            scores[cat] += weight * (3 * q.count(w) + min(rest.count(w), 3) + (2 * fn.count(w) if use_fn else 0))
    if not scores or scores.most_common(1)[0][1] == 0:
        return None, 0.0
    (best, top), *others = scores.most_common(2) + [(None, 0)]
    second = others[0][1] if others else 0
    confidence = round(top / (top + second), 2) if top + second else 0.0
    return best, confidence


def content_type(question: str, answer: str, has_question_style: bool) -> str:
    if CODING.match(question.strip()):
        return "coding_problem"
    if CODE.search(answer):
        return "qa_with_code"
    if not has_question_style:
        return "reference_topic"
    return "qa"


def quality_flags(question: str, answer: str, ctype: str, confidence: float) -> list[str]:
    f = []
    if len(answer) < 40:
        f.append("short_or_missing_answer")
    if len(answer) > 5000:
        f.append("very_long_answer_maybe_merged")
    if ctype == "coding_problem" and not re.search(r"\b(output|o/p|result)\b", answer, re.I):
        f.append("no_expected_output")
    if answer and not re.search(r"[.!?:)\]}`\"'0-9]$", answer.strip()) and len(answer) > 60:
        f.append("may_be_truncated")
    sample = question + answer[:500]
    if sample and sum(not (c.isascii() or c in "–—’‘“”•…") for c in sample) / len(sample) > 0.08:
        f.append("garbled_text")
    if confidence and confidence < 0.6:
        f.append("category_uncertain")
    return f


class DuplicateIndex:
    """Exact (fingerprint) and near (token Jaccard ≥ threshold) duplicate lookup over item questions."""

    def __init__(self, threshold: float = 0.8):
        self.threshold = threshold
        self.by_fp: dict[str, int] = {}
        self.toks: dict[int, set[str]] = {}
        self.inv: dict[str, set[int]] = defaultdict(set)

    def add(self, key: int, question: str) -> None:
        self.by_fp.setdefault(fingerprint(question), key)
        t = tokens(question)
        self.toks[key] = t
        for w in t:
            self.inv[w].add(key)

    def find(self, question: str) -> tuple[int | None, str | None]:
        fp = fingerprint(question)
        if fp in self.by_fp:
            return self.by_fp[fp], "exact"
        t = tokens(question)
        if len(t) < 3:
            return None, None
        counts: Counter[int] = Counter()
        for w in t:
            if len(self.inv[w]) < 400:
                counts.update(self.inv[w])
        for key, shared in counts.most_common(20):
            if shared * 2 >= len(t) and jaccard(t, self.toks[key]) >= self.threshold:
                return key, "near"
        return None, None
