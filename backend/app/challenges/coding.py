"""Coding for testers: small, practical functions in Python or Java."""
from .catalog import Case, FunctionChallenge

C = Case

LOG_LEVELS = FunctionChallenge(
    slug="count-log-levels", title="Count log levels", difficulty="Beginner", xp=20,
    summary="Summarise a test run's log by level, skipping lines that don't fit the format.",
    statement="""A test run writes log lines like this:

```
2026-05-01 10:00:01 INFO Login page opened
2026-05-01 10:00:02 ERROR Payment service returned 503
```

Write a function that counts how many lines there are for each level.

* The level is the **third** space-separated word. Valid levels are `DEBUG`, `INFO`, `WARN` and `ERROR` (upper case only).
* Skip blank lines, lines with fewer than three words, and lines whose third word isn't a valid level.
* Only include levels that appear at least once.""",
    function="count_levels", java_method="countLevels",
    params=[{"name": "lines", "type": "list[str]"}], returns="dict[str,int]",
    cases=[
        C([["2026-05-01 10:00:01 INFO Login page opened", "2026-05-01 10:00:02 ERROR Payment failed",
            "2026-05-01 10:00:03 INFO Retrying"]], "two levels", hidden=False),
        C([["", "garbage", "2026-05-01 10:00:01 WARN Slow response"]], "blank and malformed lines", hidden=False),
        C([[]], "no lines"),
        C([["2026-05-01 10:00:01 info lower-case level", "2026-05-01 10:00:01 FATAL unknown level"]], "invalid levels only"),
        C([["a b DEBUG x"] * 3 + ["a b ERROR"]], "level as the last word"),
        C([["   2026-05-01   10:00:01   INFO   extra   spaces  "]], "extra spaces between words"),
        C([["2026-05-01 10:00:01 INFO"] * 1000], "large input"),
    ],
    solution_py='''VALID = {"DEBUG", "INFO", "WARN", "ERROR"}


def count_levels(lines: list[str]) -> dict[str, int]:
    counts: dict[str, int] = {}
    for line in lines:
        words = line.split()
        if len(words) >= 3 and words[2] in VALID:
            counts[words[2]] = counts.get(words[2], 0) + 1
    return counts
''',
    solution_java='''class Solution {
    static final Set<String> VALID = Set.of("DEBUG", "INFO", "WARN", "ERROR");

    public static Map<String, Integer> countLevels(List<String> lines) {
        Map<String, Integer> counts = new HashMap<>();
        for (String line : lines) {
            String[] words = line.trim().split("\\\\s+");
            if (words.length >= 3 && VALID.contains(words[2])) counts.merge(words[2], 1, Integer::sum);
        }
        return counts;
    }
}
''',
)

BOUNDARIES = FunctionChallenge(
    slug="boundary-values", title="Generate boundary values", difficulty="Beginner", xp=20,
    summary="Turn a valid range into the classic boundary-value test inputs.",
    statement="""A field accepts whole numbers from `low` to `high` inclusive. Return the boundary-value inputs a
tester would try:

* just below, on and just above the lower limit: `low - 1`, `low`, `low + 1`
* just below, on and just above the upper limit: `high - 1`, `high`, `high + 1`

Return them **sorted** with **no duplicates** (small ranges make some values coincide).
You can assume `low <= high`.""",
    function="boundary_values", java_method="boundaryValues",
    params=[{"name": "low", "type": "int"}, {"name": "high", "type": "int"}], returns="list[int]",
    cases=[
        C([1, 100], "a normal range", hidden=False),
        C([18, 20], "a short range", hidden=False),
        C([5, 5], "a single valid value"),
        C([0, 1], "two valid values"),
        C([-10, 10], "negative lower limit"),
        C([-3, -1], "all negative"),
        C([1, 2147483646], "very large upper limit"),
    ],
    solution_py='''def boundary_values(low: int, high: int) -> list[int]:
    return sorted({low - 1, low, low + 1, high - 1, high, high + 1})
''',
    solution_java='''class Solution {
    public static List<Integer> boundaryValues(int low, int high) {
        TreeSet<Integer> values = new TreeSet<>(List.of(low - 1, low, low + 1, high - 1, high, high + 1));
        return new ArrayList<>(values);
    }
}
''',
)

FLAKY = FunctionChallenge(
    slug="find-flaky-tests", title="Find flaky tests", difficulty="Beginner", xp=25,
    summary="Spot tests that both passed and failed across repeated runs.",
    statement="""Your CI ran the same suite several times. Each entry looks like `test_name:PASS` or
`test_name:FAIL`. A test is **flaky** if it passed at least once and failed at least once.

Return the names of flaky tests in **alphabetical order**. Ignore entries that don't end in exactly
`:PASS` or `:FAIL`. Test names never contain a colon.""",
    function="flaky_tests", java_method="flakyTests",
    params=[{"name": "results", "type": "list[str]"}], returns="list[str]",
    cases=[
        C([["test_login:PASS", "test_cart:FAIL", "test_login:FAIL", "test_cart:FAIL"]], "one flaky test", hidden=False),
        C([["test_a:PASS", "test_b:PASS"]], "nothing flaky", hidden=False),
        C([[]], "no results"),
        C([["test_z:FAIL", "test_a:PASS", "test_z:PASS", "test_a:FAIL", "test_m:PASS", "test_m:PASS"]], "sorting"),
        C([["test_x:pass", "test_x:FAIL", "test_y:SKIP", "test_y:PASS", "broken", "test_y:FAIL"]], "invalid entries"),
        C([["test_q:FAIL"] * 50 + ["test_q:PASS"]], "fails a lot, passed once"),
    ],
    solution_py='''def flaky_tests(results: list[str]) -> list[str]:
    seen: dict[str, set[str]] = {}
    for entry in results:
        name, sep, outcome = entry.rpartition(":")
        if sep and name and outcome in ("PASS", "FAIL"):
            seen.setdefault(name, set()).add(outcome)
    return sorted(name for name, outcomes in seen.items() if len(outcomes) == 2)
''',
    solution_java='''class Solution {
    public static List<String> flakyTests(List<String> results) {
        Map<String, Set<String>> seen = new HashMap<>();
        for (String entry : results) {
            int i = entry.lastIndexOf(':');
            if (i <= 0) continue;
            String outcome = entry.substring(i + 1);
            if (outcome.equals("PASS") || outcome.equals("FAIL")) seen.computeIfAbsent(entry.substring(0, i), k -> new HashSet<>()).add(outcome);
        }
        List<String> flaky = new ArrayList<>();
        for (var e : seen.entrySet()) if (e.getValue().size() == 2) flaky.add(e.getKey());
        Collections.sort(flaky);
        return flaky;
    }
}
''',
)

PASS_RATE = FunctionChallenge(
    slug="pass-rate", title="Calculate the pass rate", difficulty="Beginner", xp=20,
    summary="Report a run's pass rate the way a dashboard would, without counting skipped tests.",
    statement="""Given the status of every test in a run (`passed`, `failed`, `skipped` or `error`), return the
pass rate as a **percentage rounded to one decimal place**.

* Skipped tests don't count at all.
* `failed` and `error` both count as not passed.
* If no test counts (empty list, or everything skipped), return `0.0`.
* Statuses are always lower case.

Round half away from zero (so 2 out of 3 is `66.7`, and 1 out of 8 is `12.5`).""",
    function="pass_rate", java_method="passRate",
    params=[{"name": "statuses", "type": "list[str]"}], returns="float",
    cases=[
        C([["passed", "passed", "failed", "skipped"]], "skipped ignored", hidden=False),
        C([["passed", "passed", "error"]], "error counts as a failure", hidden=False),
        C([[]], "no tests"),
        C([["skipped", "skipped"]], "everything skipped"),
        C([["passed"] * 7 + ["failed"]], "rounding"),
        C([["passed"] + ["failed"] * 7], "rounding half up"),
        C([["passed"] * 1000], "all passed"),
    ],
    solution_py='''from decimal import Decimal, ROUND_HALF_UP


def pass_rate(statuses: list[str]) -> float:
    counted = [s for s in statuses if s != "skipped"]
    if not counted:
        return 0.0
    rate = Decimal(100 * counted.count("passed")) / Decimal(len(counted))
    return float(rate.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))
''',
    solution_java='''import java.math.*;
import java.util.*;

class Solution {
    public static double passRate(List<String> statuses) {
        int counted = 0, passed = 0;
        for (String s : statuses) {
            if (s.equals("skipped")) continue;
            counted++;
            if (s.equals("passed")) passed++;
        }
        if (counted == 0) return 0.0;
        BigDecimal rate = BigDecimal.valueOf(100L * passed).divide(BigDecimal.valueOf(counted), 10, RoundingMode.HALF_UP);
        return rate.setScale(1, RoundingMode.HALF_UP).doubleValue();
    }
}
''',
)

VERSIONS = FunctionChallenge(
    slug="compare-versions", title="Compare build versions", difficulty="Intermediate", xp=30,
    summary="Decide which of two build versions is newer, the way release tooling does.",
    statement="""Builds are versioned like `2.10.1`. Write a function that returns `-1` if `a` is older than `b`,
`1` if it is newer, and `0` if they are the same version.

* Compare numerically part by part: `1.10.0` is newer than `1.9.9`.
* Missing parts count as zero: `1.2` equals `1.2.0`.
* Leading zeros don't matter: `1.02` equals `1.2`.
* Versions only contain digits and dots, and have at least one part.""",
    function="compare_versions", java_method="compareVersions",
    params=[{"name": "a", "type": "str"}, {"name": "b", "type": "str"}], returns="int",
    cases=[
        C(["1.10.0", "1.9.9"], "numeric, not alphabetical", hidden=False),
        C(["1.2", "1.2.0"], "missing parts are zero", hidden=False),
        C(["2.0.0", "2.0.1"], "older patch"),
        C(["1.02", "1.2"], "leading zeros"),
        C(["3", "2.99.99"], "single part"),
        C(["1.0.0.1", "1.0.0"], "extra part"),
        C(["0.0.0", "0"], "all zeros"),
        C(["10.4.12", "10.4.12"], "identical"),
    ],
    solution_py='''def compare_versions(a: str, b: str) -> int:
    pa, pb = [int(x) for x in a.split(".")], [int(x) for x in b.split(".")]
    size = max(len(pa), len(pb))
    pa += [0] * (size - len(pa))
    pb += [0] * (size - len(pb))
    return (pa > pb) - (pa < pb)
''',
    solution_java='''class Solution {
    public static int compareVersions(String a, String b) {
        String[] pa = a.split("\\\\."), pb = b.split("\\\\.");
        for (int i = 0; i < Math.max(pa.length, pb.length); i++) {
            long x = i < pa.length ? Long.parseLong(pa[i]) : 0, y = i < pb.length ? Long.parseLong(pb[i]) : 0;
            if (x != y) return x < y ? -1 : 1;
        }
        return 0;
    }
}
''',
)

EMAIL = FunctionChallenge(
    slug="validate-email", title="Validate an email field", difficulty="Intermediate", xp=35,
    summary="Implement a sign-up form's email rule exactly as specified, edge cases included.",
    statement="""Implement the email rule from a sign-up form's specification. Return `True` only if all of these hold:

1. Exactly one `@`, with a **local part** before it and a **domain** after it.
2. The local part is 1–64 characters of letters, digits, `.`, `_`, `+` or `-`. It doesn't start or end
   with `.` and has no two dots in a row.
3. The domain has at least two labels separated by dots. Each label is 1–63 letters, digits or `-`, and
   doesn't start or end with `-`.
4. The last label (the top-level domain) is letters only and at least 2 long.
5. No spaces anywhere (don't trim).

Letters means ASCII `a–z` and `A–Z`.""",
    function="is_valid_email", java_method="isValidEmail",
    params=[{"name": "email", "type": "str"}], returns="bool",
    cases=[
        C(["qa.lead+alerts@example.com"], "a valid address", hidden=False),
        C(["no-at-sign.example.com"], "missing @", hidden=False),
        C(["a@b.co"], "shortest valid"),
        C(["two@@example.com"], "two @ signs"),
        C([".start@example.com"], "local part starts with a dot"),
        C(["end.@example.com"], "local part ends with a dot"),
        C(["dou..ble@example.com"], "two dots in a row"),
        C(["x" * 64 + "@example.com"], "local part at the 64 limit"),
        C(["x" * 65 + "@example.com"], "local part over the limit"),
        C(["user@localhost"], "single-label domain"),
        C(["user@-bad.com"], "label starts with a hyphen"),
        C(["user@bad-.com"], "label ends with a hyphen"),
        C(["user@example.c"], "one-letter TLD"),
        C(["user@example.c0m"], "TLD with a digit"),
        C([" user@example.com"], "leading space"),
        C(["user@exa mple.com"], "space in domain"),
        C(["user@example..com"], "empty label"),
        C(["us#er@example.com"], "invalid character"),
        C(["user@" + "a" * 63 + ".com"], "label at the 63 limit"),
        C(["user@" + "a" * 64 + ".com"], "label over the limit"),
        C(["@example.com"], "empty local part"),
        C(["user@"], "empty domain"),
        C(["Üser@example.com"], "non-ASCII letter"),
    ],
    solution_py='''import re

LOCAL = re.compile(r"[A-Za-z0-9._+-]{1,64}")
LABEL = re.compile(r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?")
TLD = re.compile(r"[A-Za-z]{2,}")


def is_valid_email(email: str) -> bool:
    if email.count("@") != 1:
        return False
    local, domain = email.split("@")
    if not LOCAL.fullmatch(local) or local[0] == "." or local[-1] == "." or ".." in local:
        return False
    labels = domain.split(".")
    if len(labels) < 2 or not all(LABEL.fullmatch(label) for label in labels):
        return False
    return bool(TLD.fullmatch(labels[-1]))
''',
    solution_java='''import java.util.regex.*;

class Solution {
    static final Pattern LOCAL = Pattern.compile("[A-Za-z0-9._+-]{1,64}");
    static final Pattern LABEL = Pattern.compile("[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?");
    static final Pattern TLD = Pattern.compile("[A-Za-z]{2,}");

    public static boolean isValidEmail(String email) {
        int at = email.indexOf('@');
        if (at < 0 || at != email.lastIndexOf('@')) return false;
        String local = email.substring(0, at), domain = email.substring(at + 1);
        if (!LOCAL.matcher(local).matches() || local.startsWith(".") || local.endsWith(".") || local.contains("..")) return false;
        String[] labels = domain.split("\\\\.", -1);
        if (labels.length < 2) return false;
        for (String label : labels) if (!LABEL.matcher(label).matches()) return false;
        return TLD.matcher(labels[labels.length - 1]).matches();
    }
}
''',
)

MASK = FunctionChallenge(
    slug="mask-card-numbers", title="Mask card numbers in logs", difficulty="Intermediate", xp=35,
    summary="Keep payment data out of test logs: mask every card number except its last four digits.",
    statement="""Test logs must never contain full card numbers. Replace every card number in `text` so only its
**last four digits** remain; every other digit becomes `*`.

A card number is 16 digits, either written together (`4111111111111111`) or in four groups of four
separated by **the same** single separator, a space or a hyphen (`4111 1111 1111 1111`,
`4111-1111-1111-1111`). Keep the separators. It must not be part of a longer run of digits or letters
(so a 17-digit number or `ID4111111111111111` is left alone). Everything else stays exactly as it is.""",
    function="mask_cards", java_method="maskCards",
    params=[{"name": "text", "type": "str"}], returns="str",
    cases=[
        C(["Paid with 4111111111111111 today"], "digits written together", hidden=False),
        C(["Card 5500-0000-0000-0004 declined"], "hyphen groups", hidden=False),
        C(["no card here 1234"], "nothing to mask"),
        C(["4111 1111 1111 1111"], "space groups, whole string"),
        C(["two: 4111111111111111 and 5500 0000 0000 0004."], "two cards"),
        C(["mixed 4111-1111 1111-1111 stays"], "mixed separators"),
        C(["long 41111111111111111 number"], "17 digits"),
        C(["ref ID4111111111111111"], "glued to letters"),
        C(["order 12345678 qty 3"], "shorter numbers"),
        C([""], "empty text"),
    ],
    solution_py='''import re

CARD = re.compile(r"(?<![A-Za-z0-9])\\d{4}([ -]?)\\d{4}\\1\\d{4}\\1\\d{4}(?![A-Za-z0-9])")


def mask_cards(text: str) -> str:
    def hide(m: re.Match) -> str:
        card = m.group(0)
        digits_seen, out = 0, []
        total = sum(c.isdigit() for c in card)
        for c in card:
            if c.isdigit():
                digits_seen += 1
                out.append(c if digits_seen > total - 4 else "*")
            else:
                out.append(c)
        return "".join(out)
    return CARD.sub(hide, text)
''',
    solution_java='''import java.util.regex.*;

class Solution {
    static final Pattern CARD = Pattern.compile("(?<![A-Za-z0-9])\\\\d{4}([ -]?)\\\\d{4}\\\\1\\\\d{4}\\\\1\\\\d{4}(?![A-Za-z0-9])");

    public static String maskCards(String text) {
        Matcher m = CARD.matcher(text);
        StringBuilder out = new StringBuilder();
        while (m.find()) {
            String card = m.group();
            StringBuilder masked = new StringBuilder();
            int seen = 0;
            for (char c : card.toCharArray()) {
                if (Character.isDigit(c)) { seen++; masked.append(seen > 12 ? c : '*'); } else masked.append(c);
            }
            m.appendReplacement(out, Matcher.quoteReplacement(masked.toString()));
        }
        m.appendTail(out);
        return out.toString();
    }
}
''',
)

QUERY = FunctionChallenge(
    slug="parse-query-string", title="Parse a query string", difficulty="Intermediate", xp=30,
    summary="Read the parameters out of a URL's query string, as an API test helper would.",
    statement="""Given a URL's query string (the part after `?`, without the `?`), return its parameters as a dictionary.

* Pairs are separated by `&`; each is `key=value`. A pair with no `=` has an empty value.
* Decode `+` as a space and `%XX` escapes (UTF-8), in both keys and values.
* If a key appears more than once, the **last** value wins.
* Skip empty pairs (for example from `a=1&&b=2` or a trailing `&`).
* The input never contains malformed `%` escapes.""",
    function="parse_query", java_method="parseQuery",
    params=[{"name": "query", "type": "str"}], returns="dict[str,str]",
    cases=[
        C(["page=2&size=50"], "two parameters", hidden=False),
        C(["q=smoke+test&tag=ui%2Fe2e"], "decoding", hidden=False),
        C([""], "empty query"),
        C(["a=1&a=2&a=3"], "repeated key"),
        C(["debug&verbose=&x=1"], "missing values"),
        C(["a=1&&b=2&"], "empty pairs"),
        C(["city=S%C3%A3o+Paulo"], "UTF-8 escape"),
        C(["eq=a%3Db&amp=%26"], "encoded = and &"),
        C(["first%20name=Ada"], "encoded key"),
        C(["x==1"], "extra equals sign"),
    ],
    solution_py='''from urllib.parse import unquote_plus


def parse_query(query: str) -> dict[str, str]:
    params: dict[str, str] = {}
    for pair in query.split("&"):
        if not pair:
            continue
        key, _, value = pair.partition("=")
        params[unquote_plus(key)] = unquote_plus(value)
    return params
''',
    solution_java='''import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

class Solution {
    public static Map<String, String> parseQuery(String query) {
        Map<String, String> params = new LinkedHashMap<>();
        for (String pair : query.split("&")) {
            if (pair.isEmpty()) continue;
            int eq = pair.indexOf('=');
            String key = eq < 0 ? pair : pair.substring(0, eq), value = eq < 0 ? "" : pair.substring(eq + 1);
            params.put(URLDecoder.decode(key, StandardCharsets.UTF_8), URLDecoder.decode(value, StandardCharsets.UTF_8));
        }
        return params;
    }
}
''',
)

PERCENTILE = FunctionChallenge(
    slug="response-time-percentile", title="Response-time percentile", difficulty="Intermediate", xp=30,
    summary="Compute p90/p95/p99 from a load test's response times using the nearest-rank method.",
    statement="""A load test recorded response times in milliseconds. Return the `p`-th percentile using the
**nearest-rank** method:

1. Sort the times in ascending order.
2. The rank is `ceil(p / 100 × n)`, where `n` is the number of samples. A rank of 0 becomes 1.
3. Return the value at that rank (counting from 1).

`times` always has at least one value and `p` is between 0 and 100 inclusive.""",
    function="percentile", java_method="percentile",
    params=[{"name": "times", "type": "list[int]"}, {"name": "p", "type": "int"}], returns="int",
    cases=[
        C([[120, 80, 300, 95, 110], 90], "p90 of five samples", hidden=False),
        C([[15, 20, 35, 40, 50], 50], "the median rank", hidden=False),
        C([[42], 99], "one sample"),
        C([[5, 1, 4, 2, 3], 0], "p0 is the minimum"),
        C([[5, 1, 4, 2, 3], 100], "p100 is the maximum"),
        C([list(range(1, 101)), 95], "exact rank"),
        C([list(range(1000, 0, -1)), 99], "unsorted input"),
        C([[7, 7, 7, 9], 75], "duplicates"),
        C([[10, 20, 30], 34], "rounds the rank up"),
    ],
    solution_py='''import math


def percentile(times: list[int], p: int) -> int:
    ordered = sorted(times)
    rank = max(1, math.ceil(p / 100 * len(ordered)))
    return ordered[rank - 1]
''',
    solution_java='''class Solution {
    public static int percentile(List<Integer> times, int p) {
        List<Integer> ordered = new ArrayList<>(times);
        Collections.sort(ordered);
        int rank = Math.max(1, (int) Math.ceil(p / 100.0 * ordered.size()));
        return ordered.get(rank - 1);
    }
}
''',
)

DUP_BUGS = FunctionChallenge(
    slug="duplicate-bug-titles", title="Group duplicate bug reports", difficulty="Advanced", xp=45,
    summary="Find bug reports that are the same issue written slightly differently.",
    statement="""Testers often file the same bug twice. Two titles are duplicates when they are equal after
**normalising**:

1. lower-case everything;
2. replace every character that isn't a letter or digit with a space;
3. drop the words `the`, `a`, `an`;
4. join the remaining words with single spaces.

Return the groups of duplicate titles as lists of their **indexes** (0-based). Only include groups with
two or more titles. Indexes inside a group are ascending, and groups are ordered by their first index.
A title that normalises to nothing (for example `"The!"`) is never a duplicate.

Letters and digits means ASCII only.""",
    function="duplicate_groups", java_method="duplicateGroups",
    params=[{"name": "titles", "type": "list[str]"}], returns="list[list[int]]",
    cases=[
        C([["Login button does nothing", "Checkout total wrong", "login button  does NOTHING!"]], "a pair", hidden=False),
        C([["Crash on save", "Slow search"]], "no duplicates", hidden=False),
        C([[]], "no titles"),
        C([["The cart is empty", "cart is empty", "A cart is empty.", "Cart-is-empty", "cart empty"]], "articles and punctuation"),
        C([["The!", "a", "An ..."]], "titles that normalise to nothing"),
        C([["x", "y", "x", "y", "x"]], "two interleaved groups"),
        C([["Theme broken", "me broken"]], "article inside a word"),
        C([["Error 500", "error_500", "Error 5000"]], "digits"),
    ],
    solution_py='''import re

ARTICLES = {"the", "a", "an"}


def normalise(title: str) -> str:
    words = re.sub(r"[^a-z0-9]", " ", title.lower()).split()
    return " ".join(w for w in words if w not in ARTICLES)


def duplicate_groups(titles: list[str]) -> list[list[int]]:
    groups: dict[str, list[int]] = {}
    for i, title in enumerate(titles):
        key = normalise(title)
        if key:
            groups.setdefault(key, []).append(i)
    return sorted((g for g in groups.values() if len(g) > 1), key=lambda g: g[0])
''',
    solution_java='''class Solution {
    static final Set<String> ARTICLES = Set.of("the", "a", "an");

    static String normalise(String title) {
        StringBuilder b = new StringBuilder();
        for (String w : title.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", " ").trim().split("\\\\s+")) {
            if (w.isEmpty() || ARTICLES.contains(w)) continue;
            if (b.length() > 0) b.append(' ');
            b.append(w);
        }
        return b.toString();
    }

    public static List<List<Integer>> duplicateGroups(List<String> titles) {
        Map<String, List<Integer>> groups = new LinkedHashMap<>();
        for (int i = 0; i < titles.size(); i++) {
            String key = normalise(titles.get(i));
            if (!key.isEmpty()) groups.computeIfAbsent(key, k -> new ArrayList<>()).add(i);
        }
        List<List<Integer>> out = new ArrayList<>();
        for (List<Integer> g : groups.values()) if (g.size() > 1) out.add(g);
        return out;
    }
}
''',
)

ALL = [LOG_LEVELS, BOUNDARIES, FLAKY, PASS_RATE, VERSIONS, EMAIL, MASK, QUERY, PERCENTILE, DUP_BUGS]
