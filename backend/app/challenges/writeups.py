"""Post-solve write-ups: how our reference solution works, written in our own words, plus its cost.
Shown only to learners who have fully solved the challenge (see routers/challenges.py `writeup`).
Every challenge must have one; tests/test_writeups.py checks that, and that none quotes a hidden case.
Each entry is (approach, time, space). Space is extra memory beyond the input."""
from ._writeups_b import B
from ._writeups_c import C
from ._writeups_d import D

A: dict[str, tuple[str, str, str]] = {
    "count-log-levels": (
        "Split each line on whitespace and look at the third word only. Count it if it's one of the four known levels, "
        "and silently skip anything shorter or with an unknown level. A dictionary with `get(key, 0) + 1` builds the tally "
        "in one pass. The trap is trusting the format: real logs have blank lines, stack-trace lines and typos, and a "
        "parser that crashes on them is worse than one that skips them.",
        "O(total characters)", "O(number of levels)"),
    "boundary-values": (
        "Boundary-value analysis tests just below, on, and just above each edge: `low-1, low, low+1, high-1, high, high+1`. "
        "Put them in a set first so a tiny range (where `low+1` equals `high`, say) doesn't produce duplicates, then sort. "
        "That de-duplication is exactly what a careless test designer forgets.",
        "O(1)", "O(1)"),
    "find-flaky-tests": (
        "For every test name, collect the set of outcomes it has had. A test is flaky when that set holds both PASS and FAIL. "
        "Use `rpartition(':')` so a name that itself contains a colon still splits correctly, ignore entries with any other "
        "outcome, and sort the names at the end so the answer doesn't depend on input order.",
        "O(n log n) for the final sort", "O(n)"),
    "pass-rate": (
        "Skipped tests aren't evidence either way, so drop them before dividing. Guard the empty case (everything skipped) "
        "to avoid dividing by zero. Round half-up to one decimal with `Decimal`: plain `round()` uses banker's rounding and "
        "binary floats, so 66.65 can come out as 66.6 and disagree with the dashboard.",
        "O(n)", "O(n) for the filtered list (O(1) with two counters)"),
    "compare-versions": (
        "Split both versions on dots and turn each part into an integer, so `1.10` beats `1.9` (string comparison gets that "
        "wrong). Pad the shorter list with zeros so `1.0` equals `1`. Python compares lists element by element, and "
        "`(a > b) - (a < b)` turns the result into 1, 0 or -1.",
        "O(n) in the length of the strings", "O(n)"),
    "validate-email": (
        "Implement the written rule one piece at a time instead of hunting for a single magic regex: exactly one `@`; a local "
        "part of allowed characters that doesn't start or end with a dot or contain `..`; a domain of at least two labels, "
        "each starting and ending with a letter or digit; and an alphabetic top-level domain. Small checks map one-to-one "
        "onto test cases, which is how you'd want to test it too.",
        "O(n)", "O(n) for the split parts"),
    "mask-card-numbers": (
        "Match a card as four groups of four digits with the same optional separator between groups (the `\\1` "
        "back-reference makes `1234 5678-...` fail). Lookarounds stop a match inside a longer number or word. For each "
        "match, replace every digit except the last four with `*` and keep the separators as they were.",
        "O(n)", "O(n) for the output string"),
    "parse-query-string": (
        "Split on `&`, skip empty pieces from `&&` or a trailing `&`, and split each pair on the first `=` only, so values "
        "may contain `=`. Decode both sides with `unquote_plus`, which turns `%20` and `+` into spaces. A key with no `=` "
        "gets an empty value, and a repeated key keeps its last value.",
        "O(n)", "O(n)"),
    "response-time-percentile": (
        "Nearest-rank percentile: sort the times, then take the value at rank `ceil(p/100 * n)` (1-based). Clamp the rank "
        "to at least 1 so p0 and tiny samples still return a real measurement. Unlike interpolation, this method always "
        "returns a time that actually happened, which is why load-testing tools like it.",
        "O(n log n)", "O(n) for the sorted copy"),
    "duplicate-bug-titles": (
        "Normalise each title into a key: lower-case it, turn punctuation into spaces, split into words and drop the articles "
        "`the/a/an`. Titles with the same key are duplicates, so group indexes by key in a dictionary. Keep only groups with "
        "more than one title and order them by their first index.",
        "O(total characters + g log g) for g groups", "O(total characters)"),
    "valid-palindrome": (
        "Keep only letters and digits, lower-cased, and compare that list with its reverse. The two-pointer version (one index "
        "from each end, skipping non-alphanumerics) does the same with O(1) extra space and is a good follow-up answer in "
        "an interview.",
        "O(n)", "O(n), or O(1) with two pointers"),
    "fizzbuzz": (
        "Check divisibility by 15 first; otherwise the 3 or 5 branch would win and you'd never print FizzBuzz. Then 3, then 5, "
        "then the number itself as a string. Interviewers mostly watch for that ordering and for the off-by-one in "
        "`range(1, n + 1)`.",
        "O(n)", "O(n) for the output"),
    "reverse-words": (
        "`split()` with no argument splits on any run of whitespace and drops leading and trailing spaces, which handles the "
        "messy spacing for free. Reverse the list of words and join with single spaces. In Java, `trim().split(\"\\\\s+\")` "
        "does the same job.",
        "O(n)", "O(n)"),
    "valid-anagram": (
        "Two strings are anagrams when every character occurs the same number of times in both. `Counter(a) == Counter(b)` "
        "compares those counts directly. Sorting both strings also works but costs O(n log n). Comparing lengths first is a "
        "cheap early exit.",
        "O(n)", "O(k) for k distinct characters"),
    "remove-duplicates-keep-order": (
        "Walk the list once with a set of numbers already seen. Append a number to the output only the first time you meet it. "
        "The set makes each check O(1); checking `n in out` on the list instead would make the whole thing O(n²).",
        "O(n)", "O(n)"),
    "character-frequency": (
        "One pass with a dictionary: `counts[ch] = counts.get(ch, 0) + 1`, skipping spaces as the task says. Python "
        "dictionaries keep insertion order, so the result also lists characters in the order they first appear.",
        "O(n)", "O(k) for k distinct characters"),
    "two-sum": (
        "For each number, the partner you need is `target - n`. Keep a dictionary from value to index of everything seen so "
        "far; if the partner is already in it, you have the answer. Checking before storing stops a number pairing with "
        "itself. This replaces the O(n²) double loop.",
        "O(n)", "O(n)"),
    "first-unique-character": (
        "Two passes: first count every character, then walk the string again in order and return the first one whose count "
        "is 1. The second pass over the original string, not the counter, is what guarantees 'first'.",
        "O(n)", "O(k) for k distinct characters"),
    "balanced-brackets": (
        "Push every opening bracket onto a stack. On a closing bracket, the stack must be non-empty and its top must be the "
        "matching opener. At the end the stack must be empty, or something was left unclosed. Other characters are ignored.",
        "O(n)", "O(n) in the worst case (all openers)"),
    "missing-number": (
        "The numbers 0..n add up to `n(n+1)/2`. Subtract the actual sum and what's left is the missing number. XOR-ing all "
        "indexes and values is an alternative that can't overflow in fixed-width languages.",
        "O(n)", "O(1)"),
    "string-compression": (
        "Walk the string with two indexes: `i` marks the start of a run and `j` moves forward while the character repeats. "
        "Emit the character and the run length `j - i`, then jump `i` to `j`. Build a list and join once at the end "
        "(a StringBuilder in Java) instead of concatenating strings in the loop.",
        "O(n)", "O(n) for the output"),
    "longest-substring-without-repeats": (
        "Sliding window: `start` is the left edge of a window with no repeats. Remember the last index of each character; when "
        "the current character was last seen inside the window, move `start` just past it. The window length "
        "`i - start + 1` at every step gives the best answer.",
        "O(n)", "O(k) for k distinct characters"),
    "merge-intervals": (
        "Sort by start time. Then each interval either overlaps (or touches) the last merged one, in which case you extend its "
        "end with `max`, or it starts a new merged interval. After sorting, a single pass is enough because an interval can "
        "only overlap the one just before it.",
        "O(n log n)", "O(n) for the output"),
    "longest-palindromic-substring": (
        "Expand around every centre. A palindrome mirrors around its middle, which is either a character (odd length) or the "
        "gap between two (even length). From each of the 2n-1 centres, widen while both ends match and keep the longest; the "
        "tie-break keeps the earliest. Manacher's algorithm does it in O(n) but is rarely expected.",
        "O(n²)", "O(1)"),
    "top-k-frequent-words": (
        "Count the words, then sort by the key `(-count, word)`: highest count first and alphabetical among ties. Take the "
        "first k. A heap gets O(n log k) when k is small, but sorting is clearer and fast enough for report-sized input.",
        "O(n log n)", "O(n)"),
    "product-except-self": (
        "Each answer is (product of everything to the left) × (product of everything to the right). A forward pass writes the "
        "left products into the output; a backward pass multiplies in a running right product. No division means zeros "
        "need no special handling.",
        "O(n)", "O(1) besides the output"),
    "reverse-a-string": (
        "Slicing with a step of -1 (`text[::-1]`) walks the string backwards. Without built-ins, swap characters from both ends "
        "of a char array towards the middle. Java's `StringBuilder.reverse()` does the same for you.",
        "O(n)", "O(n) for the new string"),
    "count-vowels": (
        "Lower-case once, then count characters that are in `'aeiou'`. Lower-casing first means you don't need to list the "
        "capitals as well. `y` stays out, as the task says.",
        "O(n)", "O(1)"),
    "is-prime": (
        "Numbers below 2 aren't prime. Otherwise try divisors from 2 while `i * i <= n`: if n has a factor bigger than its "
        "square root, it also has one smaller, so you can stop there. In Java, use a `long` for `i * i` so it can't overflow "
        "near the top of the int range.",
        "O(√n)", "O(1)"),
    "factorial": (
        "Multiply 2, 3, … n into a running result that starts at 1, which also makes 0! = 1 work. A loop avoids the "
        "recursion-depth limit. 20! is the largest that fits in a Java `long`, which is why the range stops there.",
        "O(n)", "O(1)"),
    "nth-fibonacci": (
        "Keep only the last two numbers and step forward n times: `a, b = b, a + b`. Naive recursion recomputes the same "
        "values and takes exponential time. This version is linear and needs no memo table.",
        "O(n)", "O(1)"),
    "sum-of-digits": (
        "Take the absolute value so negatives work, turn it into a string and add up the digits. The arithmetic version "
        "(`n % 10` for the last digit, `n //= 10` to drop it) avoids the string and is the one interviewers often ask for.",
        "O(d) for d digits", "O(d) via the string, O(1) with arithmetic"),
    "reverse-an-integer": (
        "Reverse the digits of the absolute value and put the sign back afterwards. Trailing zeros disappear naturally "
        "(`120` gives `21`). In Java, watch for results beyond the int range and use `long`.",
        "O(d)", "O(d)"),
    "palindrome-number": (
        "Negative numbers can't be palindromes because of the minus sign. For the rest, compare the digit string with its "
        "reverse. Without strings, reverse half of the number arithmetically and compare the two halves.",
        "O(d)", "O(d)"),
    "armstrong-number": (
        "Count the digits d, raise each digit to the power d and add them up. It's an Armstrong number if that sum equals "
        "the original. 153 = 1³ + 5³ + 3³ is the classic example.",
        "O(d)", "O(d)"),
    "greatest-common-divisor": (
        "Euclid's algorithm: `gcd(a, b) = gcd(b, a % b)`, and it stops when b reaches 0. The numbers shrink at least as fast "
        "as the Fibonacci sequence grows, so it's logarithmic. Much faster than trying every divisor.",
        "O(log min(a, b))", "O(1)"),
    "least-common-multiple": (
        "Use `lcm(a, b) = a / gcd(a, b) * b`. Divide before multiplying so the intermediate value stays small and can't "
        "overflow in Java. The GCD comes from Euclid's algorithm.",
        "O(log min(a, b))", "O(1)"),
    "leap-year": (
        "Divisible by 4, except centuries, unless the century is divisible by 400. So 1600 was a leap year and 1800 wasn't. "
        "Writing it as one boolean expression avoids nested ifs. A year from each of the four branches (a plain year, a multiple of 4, a century, a multiple of 400) makes a complete test set.",
        "O(1)", "O(1)"),
    "largest-in-a-list": (
        "Start with the first element, not 0: an all-negative list would otherwise return 0. Walk the rest and keep the bigger "
        "value each time.",
        "O(n)", "O(1)"),
    "second-largest-number": (
        "Remove duplicates, then take the second-largest distinct value, or -1 if there isn't one. The reference sorts the set "
        "for clarity. The one-pass interview version keeps two variables, `first` and `second`, and updates them as it goes.",
        "O(n log n) as written, O(n) with two variables", "O(n)"),
    "count-even-and-odd": (
        "Count the evens with `n % 2 == 0`; everything else is odd. In Python, `-3 % 2` is 1, so negatives work. In Java "
        "`-3 % 2` is -1, which is why testing `== 0` is safer than testing `== 1` for odd.",
        "O(n)", "O(1)"),
    "average-of-a-list": (
        "Sum divided by count, with an explicit 0.0 for an empty list instead of a crash. In Java, cast to `double` before "
        "dividing; otherwise integer division silently drops the fraction.",
        "O(n)", "O(1)"),
    "count-words": (
        "`split()` with no argument treats any run of spaces, tabs or newlines as one separator and ignores them at the ends, "
        "so the length of the result is the word count. An all-space string gives 0.",
        "O(n)", "O(n)"),
    "capitalize-each-word": (
        "Split on single spaces (not any whitespace) so the original spacing survives the round trip. Upper-case the first "
        "character and lower-case the rest of each word. `w[:1]` instead of `w[0]` keeps empty pieces between double spaces "
        "from crashing.",
        "O(n)", "O(n)"),
    "remove-all-whitespace": (
        "`split()` with no argument breaks the string on every kind of whitespace, and joining with `''` glues the pieces "
        "back together. In Java, `replaceAll(\"\\\\s\", \"\")` does the same.",
        "O(n)", "O(n)"),
    "count-a-character": (
        "`str.count` scans once and counts non-overlapping matches. Hand-written, it's a loop with a counter. The check is "
        "case-sensitive, so 'A' and 'a' are different characters.",
        "O(n)", "O(1)"),
    "swap-case": (
        "Built-in `swapcase()`, or per character: upper-case it if it's lower, lower-case it if it's upper, and leave digits "
        "and punctuation alone. Java has no built-in for this, so you loop with `Character.isUpperCase`.",
        "O(n)", "O(n)"),
    "first-repeated-character": (
        "Walk the string with a set of characters seen so far. The first character already in the set is the answer. That "
        "is the first character whose second appearance comes earliest, not the first one that has a duplicate somewhere.",
        "O(n)", "O(k) for k distinct characters"),
    "remove-vowels": (
        "Keep every character whose lower-case form isn't in `'aeiou'`, then join. Lower-casing only for the check keeps "
        "the original case of the letters that stay.",
        "O(n)", "O(n)"),
    "reverse-each-word": (
        "Split on single spaces, reverse each piece and join with single spaces again. Splitting on `' '` rather than any "
        "whitespace keeps the original spacing exactly.",
        "O(n)", "O(n)"),
}

WRITEUPS: dict[str, tuple[str, str, str]] = {**A, **B, **C, **D}
