"""Classic coding-interview problems (strings, arrays, hashing), in Python or Java, by level.

Expected outputs come from the reference solutions; tests run both languages through the sandbox and they must agree."""
from .catalog import Case, FunctionChallenge

C = Case
CAT = "classic"


def fc(**kw) -> FunctionChallenge:
    return FunctionChallenge(category=CAT, **kw)


# ───────────────────────────── Beginner ─────────────────────────────

PALINDROME = fc(
    slug="valid-palindrome", title="Valid palindrome", difficulty="Beginner", xp=15,
    summary="Does a phrase read the same forwards and backwards, ignoring case and punctuation?",
    statement="""Return `true` if `text` is a palindrome when you **ignore case** and keep only **letters and digits**
(spaces and punctuation don't count). An empty string, or one with no letters or digits, is a palindrome.

Example: `"A man, a plan, a canal: Panama"` → `true`; `"race a car"` → `false`.
Inputs use plain ASCII characters.""",
    function="is_palindrome", java_method="isPalindrome",
    params=[{"name": "text", "type": "str"}], returns="bool",
    cases=[
        C(["A man, a plan, a canal: Panama"], "classic sentence", hidden=False),
        C(["race a car"], "not a palindrome", hidden=False),
        C([""], "empty string"),
        C([".,!? "], "punctuation only"),
        C(["Madam"], "mixed case"),
        C(["12321"], "digits"),
        C(["0P"], "digit and letter differ"),
        C(["ab"], "two different letters"),
        C(["Was it a car or a cat I saw?"], "question with spaces"),
    ],
    solution_py='''def is_palindrome(text: str) -> bool:
    chars = [c.lower() for c in text if c.isalnum()]
    return chars == chars[::-1]
''',
    solution_java='''class Solution {
    public static boolean isPalindrome(String text) {
        int i = 0, j = text.length() - 1;
        while (i < j) {
            char a = text.charAt(i), b = text.charAt(j);
            if (!Character.isLetterOrDigit(a)) { i++; continue; }
            if (!Character.isLetterOrDigit(b)) { j--; continue; }
            if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
            i++; j--;
        }
        return true;
    }
}
''',
)

FIZZBUZZ = fc(
    slug="fizzbuzz", title="FizzBuzz", difficulty="Beginner", xp=15,
    summary="The warm-up every interviewer knows: numbers, Fizz, Buzz and FizzBuzz.",
    statement="""Return a list of strings for the numbers `1` to `n`:

* `"FizzBuzz"` if the number is divisible by both 3 and 5
* `"Fizz"` if divisible by 3, `"Buzz"` if divisible by 5
* otherwise the number itself, as a string

For `n = 0` return an empty list.""",
    function="fizzbuzz", java_method="fizzbuzz",
    params=[{"name": "n", "type": "int"}], returns="list[str]",
    cases=[
        C([5], "up to 5", hidden=False),
        C([15], "first FizzBuzz", hidden=False),
        C([0], "zero"),
        C([1], "one"),
        C([30], "two FizzBuzzes"),
        C([100], "classic 100"),
    ],
    solution_py='''def fizzbuzz(n: int) -> list[str]:
    out = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            out.append("FizzBuzz")
        elif i % 3 == 0:
            out.append("Fizz")
        elif i % 5 == 0:
            out.append("Buzz")
        else:
            out.append(str(i))
    return out
''',
    solution_java='''class Solution {
    public static List<String> fizzbuzz(int n) {
        List<String> out = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0) out.add("FizzBuzz");
            else if (i % 3 == 0) out.add("Fizz");
            else if (i % 5 == 0) out.add("Buzz");
            else out.add(String.valueOf(i));
        }
        return out;
    }
}
''',
)

REVERSE_WORDS = fc(
    slug="reverse-words", title="Reverse the words", difficulty="Beginner", xp=15,
    summary="Reverse the order of words in a sentence and tidy the spaces.",
    statement="""Return the words of `sentence` in reverse order, joined by **single spaces**. Words are separated by
one or more spaces; ignore leading and trailing spaces. The letters inside each word stay as they are.

Example: `"  the sky  is blue "` → `"blue is sky the"`.""",
    function="reverse_words", java_method="reverseWords",
    params=[{"name": "sentence", "type": "str"}], returns="str",
    cases=[
        C(["the sky is blue"], "simple sentence", hidden=False),
        C(["  hello   world  "], "extra spaces", hidden=False),
        C([""], "empty string"),
        C(["     "], "spaces only"),
        C(["single"], "one word"),
        C(["Login Test PASSED"], "case is kept"),
    ],
    solution_py='''def reverse_words(sentence: str) -> str:
    return " ".join(reversed(sentence.split()))
''',
    solution_java='''class Solution {
    public static String reverseWords(String sentence) {
        String trimmed = sentence.trim();
        if (trimmed.isEmpty()) return "";
        List<String> words = new ArrayList<>(Arrays.asList(trimmed.split("\\\\s+")));
        Collections.reverse(words);
        return String.join(" ", words);
    }
}
''',
)

ANAGRAM = fc(
    slug="valid-anagram", title="Valid anagram", difficulty="Beginner", xp=15,
    summary="Are two words made of exactly the same letters?",
    statement="""Return `true` if `b` is an anagram of `a`: both use exactly the same characters the same number of times,
in any order. The comparison is **case-sensitive** and every character counts (including spaces).

Example: `"listen"`, `"silent"` → `true`; `"rat"`, `"car"` → `false`.""",
    function="is_anagram", java_method="isAnagram",
    params=[{"name": "a", "type": "str"}, {"name": "b", "type": "str"}], returns="bool",
    cases=[
        C(["listen", "silent"], "anagram", hidden=False),
        C(["rat", "car"], "different letters", hidden=False),
        C(["", ""], "both empty"),
        C(["a", "ab"], "different lengths"),
        C(["aab", "abb"], "same letters, different counts"),
        C(["Dusty", "study"], "case matters"),
        C(["anagram", "nagaram"], "repeated letters"),
    ],
    solution_py='''from collections import Counter


def is_anagram(a: str, b: str) -> bool:
    return Counter(a) == Counter(b)
''',
    solution_java='''class Solution {
    public static boolean isAnagram(String a, String b) {
        if (a.length() != b.length()) return false;
        Map<Character, Integer> counts = new HashMap<>();
        for (char c : a.toCharArray()) counts.merge(c, 1, Integer::sum);
        for (char c : b.toCharArray()) {
            Integer n = counts.get(c);
            if (n == null || n == 0) return false;
            counts.put(c, n - 1);
        }
        return true;
    }
}
''',
)

DEDUPE = fc(
    slug="remove-duplicates-keep-order", title="Remove duplicates, keep order", difficulty="Beginner", xp=15,
    summary="Drop repeated numbers but keep the first time each one appears, in order.",
    statement="""Return the numbers from `nums` with duplicates removed, keeping the **first occurrence** of each and the
original order.

Example: `[3, 1, 3, 2, 1]` → `[3, 1, 2]`.""",
    function="dedupe", java_method="dedupe",
    params=[{"name": "nums", "type": "list[int]"}], returns="list[int]",
    cases=[
        C([[3, 1, 3, 2, 1]], "some repeats", hidden=False),
        C([[1, 2, 3]], "no repeats", hidden=False),
        C([[]], "empty list"),
        C([[7, 7, 7, 7]], "all the same"),
        C([[-1, 0, -1, 0, 5]], "negatives and zero"),
        C([list(range(500)) * 2], "large input"),
    ],
    solution_py='''def dedupe(nums: list[int]) -> list[int]:
    seen = set()
    out = []
    for n in nums:
        if n not in seen:
            seen.add(n)
            out.append(n)
    return out
''',
    solution_java='''class Solution {
    public static List<Integer> dedupe(List<Integer> nums) {
        return new ArrayList<>(new LinkedHashSet<>(nums));
    }
}
''',
)

CHAR_COUNTS = fc(
    slug="character-frequency", title="Character frequency", difficulty="Beginner", xp=15,
    summary="Count how many times each character appears in a string.",
    statement="""Return a map from each character in `text` to the number of times it appears. **Ignore spaces**.
The count is case-sensitive (`"A"` and `"a"` are different).

Example: `"hello world"` → `{"h": 1, "e": 1, "l": 3, "o": 2, "w": 1, "r": 1, "d": 1}`.""",
    function="char_counts", java_method="charCounts",
    params=[{"name": "text", "type": "str"}], returns="dict[str,int]",
    cases=[
        C(["hello world"], "a sentence", hidden=False),
        C(["aAa"], "case-sensitive", hidden=False),
        C([""], "empty"),
        C(["   "], "spaces only"),
        C(["112233!!"], "digits and symbols"),
        C(["abc" * 300], "long string"),
    ],
    solution_py='''def char_counts(text: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for ch in text:
        if ch != " ":
            counts[ch] = counts.get(ch, 0) + 1
    return counts
''',
    solution_java='''class Solution {
    public static Map<String, Integer> charCounts(String text) {
        Map<String, Integer> counts = new HashMap<>();
        for (char c : text.toCharArray()) {
            if (c != ' ') counts.merge(String.valueOf(c), 1, Integer::sum);
        }
        return counts;
    }
}
''',
)

# ───────────────────────────── Intermediate ─────────────────────────────

TWO_SUM = fc(
    slug="two-sum", title="Two sum", difficulty="Intermediate", xp=30,
    summary="Find the two positions whose numbers add up to a target, in one pass.",
    statement="""Return the indices `[i, j]` (with `i < j`) of the two numbers in `nums` that add up to `target`.
Exactly one pair works, and you may not use the same element twice.

Aim for **O(n)**: a nested loop works but is slow for large inputs.

Example: `nums = [2, 7, 11, 15]`, `target = 9` → `[0, 1]`.""",
    function="two_sum", java_method="twoSum",
    params=[{"name": "nums", "type": "list[int]"}, {"name": "target", "type": "int"}], returns="list[int]",
    cases=[
        C([[2, 7, 11, 15], 9], "first two", hidden=False),
        C([[3, 2, 4], 6], "not the first element", hidden=False),
        C([[3, 3], 6], "equal numbers"),
        C([[-1, -2, -3, -4, -5], -8], "negatives"),
        C([[0, 4, 3, 0], 0], "zeros"),
        C([list(range(1, 5001)), 9999], "large input, pair at the end"),
    ],
    solution_py='''def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for j, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], j]
        seen[n] = j
    return []
''',
    solution_java='''class Solution {
    public static List<Integer> twoSum(List<Integer> nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int j = 0; j < nums.size(); j++) {
            Integer i = seen.get(target - nums.get(j));
            if (i != null) return List.of(i, j);
            seen.put(nums.get(j), j);
        }
        return List.of();
    }
}
''',
)

FIRST_UNIQUE = fc(
    slug="first-unique-character", title="First non-repeating character", difficulty="Intermediate", xp=25,
    summary="Find the first character that appears only once.",
    statement="""Return the first character in `text` that appears **exactly once**, as a one-character string.
If there is none, return an empty string `""`. Case-sensitive.

Example: `"swiss"` → `"w"`; `"aabb"` → `""`.""",
    function="first_unique", java_method="firstUnique",
    params=[{"name": "text", "type": "str"}], returns="str",
    cases=[
        C(["swiss"], "in the middle", hidden=False),
        C(["aabb"], "none", hidden=False),
        C([""], "empty"),
        C(["z"], "single character"),
        C(["aA"], "case-sensitive"),
        C(["loveleetcode"], "repeats before and after"),
        C(["ab" * 1000 + "c"], "at the very end"),
    ],
    solution_py='''from collections import Counter


def first_unique(text: str) -> str:
    counts = Counter(text)
    for ch in text:
        if counts[ch] == 1:
            return ch
    return ""
''',
    solution_java='''class Solution {
    public static String firstUnique(String text) {
        Map<Character, Integer> counts = new HashMap<>();
        for (char c : text.toCharArray()) counts.merge(c, 1, Integer::sum);
        for (char c : text.toCharArray()) if (counts.get(c) == 1) return String.valueOf(c);
        return "";
    }
}
''',
)

BRACKETS = fc(
    slug="balanced-brackets", title="Balanced brackets", difficulty="Intermediate", xp=30,
    summary="Check that every (, [ and { is closed in the right order. A stack problem.",
    statement="""Return `true` if the brackets in `text` are balanced: every opening `(`, `[` or `{` is closed by the
matching bracket, in the correct order. Ignore every other character. An empty string is balanced.

Example: `"{[()]}"` → `true`; `"([)]"` → `false`; `"f(x[0])"` → `true`.""",
    function="balanced", java_method="balanced",
    params=[{"name": "text", "type": "str"}], returns="bool",
    cases=[
        C(["{[()]}"], "nested", hidden=False),
        C(["([)]"], "wrong order", hidden=False),
        C([""], "empty"),
        C(["("], "never closed"),
        C([")("], "closed before opened"),
        C(["f(x[0]) + {a: [1, 2]}"], "with other characters"),
        C(["()" * 2000], "long and flat"),
        C(["(" * 1000 + ")" * 999], "one short"),
    ],
    solution_py='''def balanced(text: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack
''',
    solution_java='''class Solution {
    public static boolean balanced(String text) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : text.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') stack.push(c);
            else if (c == ')' || c == ']' || c == '}') {
                char open = c == ')' ? '(' : c == ']' ? '[' : '{';
                if (stack.isEmpty() || stack.pop() != open) return false;
            }
        }
        return stack.isEmpty();
    }
}
''',
)

MISSING = fc(
    slug="missing-number", title="Missing number", difficulty="Intermediate", xp=25,
    summary="Numbers 0..n with one missing: find it without sorting.",
    statement="""`nums` contains `n` distinct numbers taken from `0, 1, ..., n`, so exactly one is missing.
Return the missing number. Try to do it in **O(n)** time and **O(1)** extra space.

Example: `[3, 0, 1]` → `2`.""",
    function="missing_number", java_method="missingNumber",
    params=[{"name": "nums", "type": "list[int]"}], returns="int",
    cases=[
        C([[3, 0, 1]], "in the middle", hidden=False),
        C([[0, 1]], "the largest is missing", hidden=False),
        C([[1]], "zero is missing"),
        C([[0]], "one element, 1 missing"),
        C([[9, 6, 4, 2, 3, 5, 7, 0, 1]], "unsorted"),
        C([[n for n in range(2001) if n != 1234]], "large input"),
    ],
    solution_py='''def missing_number(nums: list[int]) -> int:
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)
''',
    solution_java='''class Solution {
    public static int missingNumber(List<Integer> nums) {
        int n = nums.size();
        int expected = n * (n + 1) / 2;
        int actual = 0;
        for (int x : nums) actual += x;
        return expected - actual;
    }
}
''',
)

COMPRESS = fc(
    slug="string-compression", title="String compression", difficulty="Intermediate", xp=25,
    summary="Run-length encode a string: aaabcc becomes a3b1c2.",
    statement="""Replace each run of the same character with the character followed by the length of the run.

Example: `"aaabcc"` → `"a3b1c2"`; `"abc"` → `"a1b1c1"`; `""` → `""`. Runs can be longer than 9 (`"a" * 12` → `"a12"`).
Case-sensitive.""",
    function="compress", java_method="compress",
    params=[{"name": "text", "type": "str"}], returns="str",
    cases=[
        C(["aaabcc"], "runs", hidden=False),
        C(["abc"], "no runs", hidden=False),
        C([""], "empty"),
        C(["a" * 12], "run longer than 9"),
        C(["aAaa"], "case-sensitive"),
        C(["zzzzzy"], "run then a single"),
    ],
    solution_py='''def compress(text: str) -> str:
    out = []
    i = 0
    while i < len(text):
        j = i
        while j < len(text) and text[j] == text[i]:
            j += 1
        out.append(f"{text[i]}{j - i}")
        i = j
    return "".join(out)
''',
    solution_java='''class Solution {
    public static String compress(String text) {
        StringBuilder out = new StringBuilder();
        int i = 0;
        while (i < text.length()) {
            int j = i;
            while (j < text.length() && text.charAt(j) == text.charAt(i)) j++;
            out.append(text.charAt(i)).append(j - i);
            i = j;
        }
        return out.toString();
    }
}
''',
)

LONGEST_UNIQUE = fc(
    slug="longest-substring-without-repeats", title="Longest substring without repeats", difficulty="Intermediate", xp=35,
    summary="The sliding-window classic: the longest stretch with no repeated character.",
    statement="""Return the **length** of the longest substring of `text` (a contiguous run of characters) that has no
repeated characters.

Example: `"abcabcbb"` → `3` (`"abc"`); `"bbbbb"` → `1`; `"pwwkew"` → `3` (`"wke"`).
A sliding window gives **O(n)**.""",
    function="longest_unique", java_method="longestUnique",
    params=[{"name": "text", "type": "str"}], returns="int",
    cases=[
        C(["abcabcbb"], "classic", hidden=False),
        C(["bbbbb"], "all the same", hidden=False),
        C(["pwwkew"], "answer not at the start"),
        C([""], "empty"),
        C([" "], "a single space"),
        C(["abba"], "window must not move backwards"),
        C(["abcdefghijklmnopqrstuvwxyz" * 40], "long input"),
    ],
    solution_py='''def longest_unique(text: str) -> int:
    last: dict[str, int] = {}
    start = best = 0
    for i, ch in enumerate(text):
        if ch in last and last[ch] >= start:
            start = last[ch] + 1
        last[ch] = i
        best = max(best, i - start + 1)
    return best
''',
    solution_java='''class Solution {
    public static int longestUnique(String text) {
        Map<Character, Integer> last = new HashMap<>();
        int start = 0, best = 0;
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            Integer seen = last.get(c);
            if (seen != null && seen >= start) start = seen + 1;
            last.put(c, i);
            best = Math.max(best, i - start + 1);
        }
        return best;
    }
}
''',
)

# ───────────────────────────── Advanced ─────────────────────────────

MERGE_INTERVALS = fc(
    slug="merge-intervals", title="Merge overlapping intervals", difficulty="Advanced", xp=50,
    summary="Merge time windows that overlap or touch, e.g. maintenance windows or test-environment bookings.",
    statement="""Each interval is `[start, end]` with `start <= end`. Merge all intervals that **overlap or touch**
(`[1, 3]` and `[3, 5]` touch) and return the result **sorted by start**. The input isn't sorted.

Example: `[[1, 3], [8, 10], [2, 6], [15, 18]]` → `[[1, 6], [8, 10], [15, 18]]`.""",
    function="merge_intervals", java_method="mergeIntervals",
    params=[{"name": "intervals", "type": "list[list[int]]"}], returns="list[list[int]]",
    cases=[
        C([[[1, 3], [8, 10], [2, 6], [15, 18]]], "unsorted with overlaps", hidden=False),
        C([[[1, 4], [4, 5]]], "touching", hidden=False),
        C([[]], "empty"),
        C([[[5, 7]]], "one interval"),
        C([[[1, 10], [2, 3], [4, 5]]], "one swallows the others"),
        C([[[6, 8], [1, 2], [3, 4]]], "no overlaps, unsorted"),
        C([[[i, i + 1] for i in range(0, 400, 2)]], "many separate intervals"),
    ],
    solution_py='''def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    merged: list[list[int]] = []
    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
''',
    solution_java='''class Solution {
    public static List<List<Integer>> mergeIntervals(List<List<Integer>> intervals) {
        List<List<Integer>> sorted = new ArrayList<>(intervals);
        sorted.sort(Comparator.comparing((List<Integer> iv) -> iv.get(0)).thenComparing(iv -> iv.get(1)));
        List<List<Integer>> merged = new ArrayList<>();
        for (List<Integer> iv : sorted) {
            if (!merged.isEmpty() && iv.get(0) <= merged.get(merged.size() - 1).get(1)) {
                List<Integer> last = merged.get(merged.size() - 1);
                last.set(1, Math.max(last.get(1), iv.get(1)));
            } else {
                merged.add(new ArrayList<>(iv));
            }
        }
        return merged;
    }
}
''',
)

LONGEST_PALINDROME = fc(
    slug="longest-palindromic-substring", title="Longest palindromic substring", difficulty="Advanced", xp=50,
    summary="Find the longest stretch of a string that reads the same both ways.",
    statement="""Return the longest contiguous substring of `text` that is a palindrome (exact characters, case-sensitive).
If several have the same maximum length, return the one that **starts first**. For an empty string return `""`.

Example: `"babad"` → `"bab"`; `"cbbd"` → `"bb"`.
Expanding around each centre gives **O(n²)** time and **O(1)** space.""",
    function="longest_palindrome", java_method="longestPalindrome",
    params=[{"name": "text", "type": "str"}], returns="str",
    cases=[
        C(["babad"], "odd length, earliest wins", hidden=False),
        C(["cbbd"], "even length", hidden=False),
        C([""], "empty"),
        C(["a"], "single character"),
        C(["abcde"], "no repeats: first character"),
        C(["forgeeksskeegfor"], "long even palindrome inside"),
        C(["Aba"], "case-sensitive"),
        C(["ab" * 400 + "racecar" + "cd" * 400], "long input"),
    ],
    solution_py='''def longest_palindrome(text: str) -> str:
    best_start, best_len = 0, 0
    for centre in range(len(text)):
        for lo, hi in ((centre, centre), (centre, centre + 1)):
            while lo >= 0 and hi < len(text) and text[lo] == text[hi]:
                lo -= 1
                hi += 1
            length = hi - lo - 1
            if length > best_len or (length == best_len and lo + 1 < best_start):
                best_start, best_len = lo + 1, length
    return text[best_start:best_start + best_len]
''',
    solution_java='''class Solution {
    public static String longestPalindrome(String text) {
        int bestStart = 0, bestLen = 0;
        for (int centre = 0; centre < text.length(); centre++) {
            for (int k = 0; k < 2; k++) {
                int lo = centre, hi = centre + k;
                while (lo >= 0 && hi < text.length() && text.charAt(lo) == text.charAt(hi)) { lo--; hi++; }
                int length = hi - lo - 1;
                if (length > bestLen || (length == bestLen && lo + 1 < bestStart)) { bestStart = lo + 1; bestLen = length; }
            }
        }
        return text.substring(bestStart, bestStart + bestLen);
    }
}
''',
)

TOP_K = fc(
    slug="top-k-frequent-words", title="Top K frequent words", difficulty="Advanced", xp=45,
    summary="Rank words by frequency with a tie-break, like the top failing tests in a report.",
    statement="""Return the `k` most frequent words in `words`, most frequent first. Words with the **same count** are
ordered **alphabetically**. If there are fewer than `k` distinct words, return them all.

Example: `["login", "cart", "login", "search", "cart", "login"]`, `k = 2` → `["login", "cart"]`.""",
    function="top_k_words", java_method="topKWords",
    params=[{"name": "words", "type": "list[str]"}, {"name": "k", "type": "int"}], returns="list[str]",
    cases=[
        C([["login", "cart", "login", "search", "cart", "login"], 2], "clear winners", hidden=False),
        C([["b", "a", "c", "a", "b", "c"], 2], "ties go alphabetical", hidden=False),
        C([[], 3], "empty"),
        C([["only"], 5], "k larger than distinct words"),
        C([["x", "y", "z"], 0], "k is zero"),
        C([["Api", "api", "api"], 2], "case-sensitive"),
        C([[f"test_{i % 50}" for i in range(5000)], 3], "large input"),
    ],
    solution_py='''from collections import Counter


def top_k_words(words: list[str], k: int) -> list[str]:
    counts = Counter(words)
    return sorted(counts, key=lambda w: (-counts[w], w))[:k]
''',
    solution_java='''class Solution {
    public static List<String> topKWords(List<String> words, int k) {
        Map<String, Integer> counts = new HashMap<>();
        for (String w : words) counts.merge(w, 1, Integer::sum);
        List<String> distinct = new ArrayList<>(counts.keySet());
        distinct.sort((a, b) -> !counts.get(a).equals(counts.get(b)) ? counts.get(b) - counts.get(a) : a.compareTo(b));
        return new ArrayList<>(distinct.subList(0, Math.min(k, distinct.size())));
    }
}
''',
)

PRODUCT_EXCEPT_SELF = fc(
    slug="product-except-self", title="Product of array except self", difficulty="Advanced", xp=50,
    summary="For each position, multiply everything else, without using division.",
    statement="""Return a list where element `i` is the product of every number in `nums` **except** `nums[i]`.
Don't use division (it breaks when there's a zero) and aim for **O(n)** using prefix and suffix products.
All products fit in a 32-bit integer.

Example: `[1, 2, 3, 4]` → `[24, 12, 8, 6]`.""",
    function="product_except_self", java_method="productExceptSelf",
    params=[{"name": "nums", "type": "list[int]"}], returns="list[int]",
    cases=[
        C([[1, 2, 3, 4]], "simple", hidden=False),
        C([[-1, 1, 0, -3, 3]], "one zero", hidden=False),
        C([[0, 0, 2]], "two zeros"),
        C([[5, 7]], "two numbers"),
        C([[2, -2, 2, -2]], "negatives"),
        C([[1] * 3000], "long input of ones"),
    ],
    solution_py='''def product_except_self(nums: list[int]) -> list[int]:
    out = [1] * len(nums)
    prefix = 1
    for i, n in enumerate(nums):
        out[i] = prefix
        prefix *= n
    suffix = 1
    for i in range(len(nums) - 1, -1, -1):
        out[i] *= suffix
        suffix *= nums[i]
    return out
''',
    solution_java='''class Solution {
    public static List<Integer> productExceptSelf(List<Integer> nums) {
        int n = nums.size();
        int[] out = new int[n];
        int prefix = 1;
        for (int i = 0; i < n; i++) { out[i] = prefix; prefix *= nums.get(i); }
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) { out[i] *= suffix; suffix *= nums.get(i); }
        List<Integer> result = new ArrayList<>();
        for (int x : out) result.add(x);
        return result;
    }
}
''',
)

ALL = [
    PALINDROME, FIZZBUZZ, REVERSE_WORDS, ANAGRAM, DEDUPE, CHAR_COUNTS,
    TWO_SUM, FIRST_UNIQUE, BRACKETS, MISSING, COMPRESS, LONGEST_UNIQUE,
    MERGE_INTERVALS, LONGEST_PALINDROME, TOP_K, PRODUCT_EXCEPT_SELF,
]
