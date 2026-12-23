"""Most-asked beginner coding-interview problems (QA/SDET rounds), each with Python and Java reference solutions.
Expected outputs come from the reference solutions; tests run both languages through the sandbox."""
from ._spec import P

B = "Beginner"

ALL = [
    P("reverse-a-string", "Reverse a string", B, "Return the characters of a string in reverse order.",
      "Return `text` reversed. Don't use a built-in reverse helper in the interview version, but any correct solution passes.\n\nExample: `\"Selenium\"` → `\"muineleS\"`.",
      "reverse_string/reverseString(text: str)", "str",
      [["Selenium"], ["a"], [""], ["racecar"], ["Hello, World!"], ["12345"], ["  spaces  "]],
      "def reverse_string(text: str) -> str:\n    return text[::-1]\n",
      r'''class Solution {
    public static String reverseString(String text) {
        return new StringBuilder(text).reverse().toString();
    }
}
'''),
    P("count-vowels", "Count vowels", B, "Count the vowels (a, e, i, o, u) in a string, ignoring case.",
      "Return how many characters of `text` are vowels: `a e i o u`, upper or lower case. `y` is not a vowel.\n\nExample: `\"Automation\"` → `6`.",
      "count_vowels/countVowels(text: str)", "int",
      [["Automation"], ["rhythm"], [""], ["AEIOU"], ["Quality Assurance"], ["xyz123"], ["aAaA"]],
      "def count_vowels(text: str) -> int:\n    return sum(1 for c in text.lower() if c in 'aeiou')\n",
      r'''class Solution {
    public static int countVowels(String text) {
        int n = 0;
        for (char c : text.toLowerCase().toCharArray()) if ("aeiou".indexOf(c) >= 0) n++;
        return n;
    }
}
'''),
    P("is-prime", "Prime number check", B, "Decide whether a number is prime.",
      "Return `true` if `n` is a prime number (greater than 1 with no divisors other than 1 and itself).\n\nExample: `7` → `true`, `9` → `false`, `1` → `false`.",
      "is_prime/isPrime(n: int)", "bool",
      [[7], [9], [1], [2], [0], [-5], [97], [100], [7919], [1000000]],
      "def is_prime(n: int) -> bool:\n    if n < 2:\n        return False\n    i = 2\n    while i * i <= n:\n        if n % i == 0:\n            return False\n        i += 1\n    return True\n",
      r'''class Solution {
    public static boolean isPrime(int n) {
        if (n < 2) return false;
        for (long i = 2; i * i <= n; i++) if (n % i == 0) return false;
        return true;
    }
}
'''),
    P("factorial", "Factorial", B, "Compute n! for 0 ≤ n ≤ 20.",
      "Return `n!` (the product 1 × 2 × … × n). `0!` is `1`. `n` is between 0 and 20, so the result fits in a 64-bit integer, but use `long` in Java.\n\nExample: `5` → `120`.",
      "factorial/factorial(n: int)", "long",
      [[5], [0], [1], [10], [15], [20]],
      "def factorial(n: int) -> int:\n    result = 1\n    for i in range(2, n + 1):\n        result *= i\n    return result\n",
      r'''class Solution {
    public static long factorial(int n) {
        long result = 1;
        for (int i = 2; i <= n; i++) result *= i;
        return result;
    }
}
'''),
    P("nth-fibonacci", "Nth Fibonacci number", B, "Return the nth Fibonacci number without slow recursion.",
      "The Fibonacci sequence starts `0, 1` and each next number is the sum of the previous two: `0, 1, 1, 2, 3, 5, 8, …`. Return the number at position `n` (0-based), for 0 ≤ n ≤ 90.\n\nExample: `n = 6` → `8`.",
      "fibonacci/fibonacci(n: int)", "long",
      [[6], [0], [1], [2], [10], [50], [90]],
      "def fibonacci(n: int) -> int:\n    a, b = 0, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a\n",
      r'''class Solution {
    public static long fibonacci(int n) {
        long a = 0, b = 1;
        for (int i = 0; i < n; i++) { long t = a + b; a = b; b = t; }
        return a;
    }
}
'''),
    P("sum-of-digits", "Sum of digits", B, "Add up the digits of a number.",
      "Return the sum of the decimal digits of `n`. Ignore the sign of negative numbers.\n\nExample: `1234` → `10`, `-56` → `11`.",
      "sum_of_digits/sumOfDigits(n: int)", "int",
      [[1234], [-56], [0], [9], [1000000], [987654321]],
      "def sum_of_digits(n: int) -> int:\n    return sum(int(d) for d in str(abs(n)))\n",
      r'''class Solution {
    public static int sumOfDigits(int n) {
        long m = Math.abs((long) n);
        int s = 0;
        while (m > 0) { s += m % 10; m /= 10; }
        return s;
    }
}
'''),
    P("reverse-an-integer", "Reverse an integer", B, "Reverse the digits of a number, keeping its sign.",
      "Return `n` with its digits reversed, keeping the sign. Leading zeros disappear.\n\nExample: `123` → `321`, `-450` → `-54`.",
      "reverse_integer/reverseInteger(n: int)", "int",
      [[123], [-450], [0], [7], [1000], [-1], [120034]],
      "def reverse_integer(n: int) -> int:\n    r = int(str(abs(n))[::-1])\n    return -r if n < 0 else r\n",
      r'''class Solution {
    public static int reverseInteger(int n) {
        int sign = n < 0 ? -1 : 1, m = Math.abs(n), r = 0;
        while (m > 0) { r = r * 10 + m % 10; m /= 10; }
        return sign * r;
    }
}
'''),
    P("palindrome-number", "Palindrome number", B, "Does a number read the same forwards and backwards?",
      "Return `true` if `n` reads the same from both ends. Negative numbers are never palindromes (the minus sign only appears on one side).\n\nExample: `121` → `true`, `-121` → `false`, `10` → `false`.",
      "is_palindrome_number/isPalindromeNumber(n: int)", "bool",
      [[121], [-121], [10], [0], [7], [12321], [123321], [1000021]],
      "def is_palindrome_number(n: int) -> bool:\n    return n >= 0 and str(n) == str(n)[::-1]\n",
      r'''class Solution {
    public static boolean isPalindromeNumber(int n) {
        if (n < 0) return false;
        String s = Integer.toString(n);
        return new StringBuilder(s).reverse().toString().equals(s);
    }
}
'''),
    P("armstrong-number", "Armstrong number", B, "Is a number equal to the sum of its digits raised to the number of digits?",
      "An Armstrong number equals the sum of its digits, each raised to the power of how many digits it has. `153 = 1³ + 5³ + 3³`. Return `true` if `n` (n ≥ 0) is one.\n\nExample: `153` → `true`, `154` → `false`.",
      "is_armstrong/isArmstrong(n: int)", "bool",
      [[153], [154], [0], [9], [370], [9474], [9475], [10]],
      "def is_armstrong(n: int) -> bool:\n    digits = str(n)\n    return n == sum(int(d) ** len(digits) for d in digits)\n",
      r'''class Solution {
    public static boolean isArmstrong(int n) {
        String s = Integer.toString(n);
        long sum = 0;
        for (char c : s.toCharArray()) sum += (long) Math.pow(c - '0', s.length());
        return sum == n;
    }
}
'''),
    P("greatest-common-divisor", "Greatest common divisor", B, "Find the GCD of two positive numbers.",
      "Return the greatest common divisor of `a` and `b` (both ≥ 1). Euclid's algorithm is the classic answer.\n\nExample: `12, 18` → `6`.",
      "gcd/gcd(a: int; b: int)", "int",
      [[12, 18], [7, 13], [100, 10], [1, 1], [270, 192], [17, 17], [1000000, 999999]],
      "def gcd(a: int, b: int) -> int:\n    while b:\n        a, b = b, a % b\n    return a\n",
      r'''class Solution {
    public static int gcd(int a, int b) {
        while (b != 0) { int t = a % b; a = b; b = t; }
        return a;
    }
}
'''),
    P("least-common-multiple", "Least common multiple", B, "Find the LCM of two positive numbers.",
      "Return the smallest positive number divisible by both `a` and `b` (1 ≤ a, b ≤ 100000). Use a 64-bit type in Java.\n\nExample: `4, 6` → `12`.",
      "lcm/lcm(a: int; b: int)", "long",
      [[4, 6], [3, 5], [10, 10], [1, 9], [21, 6], [99991, 100000]],
      "def lcm(a: int, b: int) -> int:\n    x, y = a, b\n    while y:\n        x, y = y, x % y\n    return a // x * b\n",
      r'''class Solution {
    public static long lcm(int a, int b) {
        long x = a, y = b;
        while (y != 0) { long t = x % y; x = y; y = t; }
        return (long) a / x * b;
    }
}
'''),
    P("leap-year", "Leap year", B, "Apply the Gregorian leap-year rules.",
      "Return `true` if `year` is a leap year: divisible by 4, except years divisible by 100, unless also divisible by 400.\n\nExample: `2024` → `true`, `1900` → `false`, `2000` → `true`.",
      "is_leap_year/isLeapYear(year: int)", "bool",
      [[2024], [1900], [2000], [2023], [2100], [2400], [4], [1]],
      "def is_leap_year(year: int) -> bool:\n    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)\n",
      r'''class Solution {
    public static boolean isLeapYear(int year) {
        return year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
    }
}
'''),
    P("largest-in-a-list", "Largest number in a list", B, "Find the maximum without using max().",
      "Return the largest number in `nums` (it has at least one element).\n\nExample: `[3, 9, 2]` → `9`.",
      "largest/largest(nums: list[int])", "int",
      [[[3, 9, 2]], [[-5, -2, -9]], [[7]], [[1, 1, 1]], [[0, -1, 100, 99]], [[2, 8, 8, 3]]],
      "def largest(nums: list[int]) -> int:\n    best = nums[0]\n    for n in nums:\n        if n > best:\n            best = n\n    return best\n",
      r'''class Solution {
    public static int largest(List<Integer> nums) {
        int best = nums.get(0);
        for (int n : nums) if (n > best) best = n;
        return best;
    }
}
'''),
    P("second-largest-number", "Second largest number", B, "Find the second largest distinct value in one pass.",
      "Return the second largest **distinct** value in `nums`. If there isn't one (fewer than two distinct values), return `-1`.\n\nExample: `[10, 5, 10, 8]` → `8`.",
      "second_largest/secondLargest(nums: list[int])", "int",
      [[[10, 5, 10, 8]], [[4, 4, 4]], [[1]], [[1, 2]], [[-3, -1, -2]], [[5, 9, 7, 9, 6]], [[100, 99, 98, 97]]],
      "def second_largest(nums: list[int]) -> int:\n    distinct = sorted(set(nums))\n    return distinct[-2] if len(distinct) >= 2 else -1\n",
      r'''class Solution {
    public static int secondLargest(List<Integer> nums) {
        Integer first = null, second = null;
        for (int n : nums) {
            if (first == null || n > first) { if (first != null) second = first; first = n; }
            else if (n != first && (second == null || n > second)) second = n;
        }
        return second == null ? -1 : second;
    }
}
'''),
    P("count-even-and-odd", "Count even and odd numbers", B, "Return how many numbers are even and how many are odd.",
      "Return `[evenCount, oddCount]` for the numbers in `nums`. Zero and negative even numbers count as even.\n\nExample: `[1, 2, 3, 4, 5]` → `[2, 3]`.",
      "count_even_odd/countEvenOdd(nums: list[int])", "list[int]",
      [[[1, 2, 3, 4, 5]], [[]], [[0]], [[-2, -3]], [[2, 4, 6]], [[7, 9, 11, 13]]],
      "def count_even_odd(nums: list[int]) -> list[int]:\n    even = sum(1 for n in nums if n % 2 == 0)\n    return [even, len(nums) - even]\n",
      r'''class Solution {
    public static List<Integer> countEvenOdd(List<Integer> nums) {
        int even = 0;
        for (int n : nums) if (n % 2 == 0) even++;
        return List.of(even, nums.size() - even);
    }
}
'''),
    P("average-of-a-list", "Average of a list", B, "Compute the mean of a list of numbers.",
      "Return the average of `nums` as a decimal number. For an empty list, return `0`.\n\nExample: `[1, 2, 3, 4]` → `2.5`.",
      "average/average(nums: list[int])", "float",
      [[[1, 2, 3, 4]], [[]], [[5]], [[-1, 1]], [[10, 20, 25]], [[1, 1, 1, 2]]],
      "def average(nums: list[int]) -> float:\n    return sum(nums) / len(nums) if nums else 0.0\n",
      r'''class Solution {
    public static double average(List<Integer> nums) {
        if (nums.isEmpty()) return 0;
        long sum = 0;
        for (int n : nums) sum += n;
        return (double) sum / nums.size();
    }
}
'''),
    P("count-words", "Count words", B, "Count the words in a sentence with messy spacing.",
      "Return how many words `text` contains. Words are separated by one or more spaces; leading and trailing spaces don't count.\n\nExample: `\"  run   smoke tests \"` → `3`.",
      "count_words/countWords(text: str)", "int",
      [["  run   smoke tests "], [""], ["   "], ["one"], ["a b c d e"], ["Hello,  world!"]],
      "def count_words(text: str) -> int:\n    return len(text.split())\n",
      r'''class Solution {
    public static int countWords(String text) {
        String t = text.trim();
        return t.isEmpty() ? 0 : t.split(" +").length;
    }
}
'''),
    P("capitalize-each-word", "Capitalize each word", B, "Uppercase the first letter of every word.",
      "Return `text` with the first character of each space-separated word in upper case and the rest in lower case. Keep the original spacing.\n\nExample: `\"hello qa  WORLD\"` → `\"Hello Qa  World\"`.",
      "capitalize_words/capitalizeWords(text: str)", "str",
      [["hello qa  WORLD"], [""], ["a"], ["  leading space"], ["already Capital"], ["mIxEd cAsE text"]],
      "def capitalize_words(text: str) -> str:\n    return ' '.join(w[:1].upper() + w[1:].lower() for w in text.split(' '))\n",
      r'''class Solution {
    public static String capitalizeWords(String text) {
        String[] parts = text.split(" ", -1);
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < parts.length; i++) {
            String w = parts[i];
            if (i > 0) out.append(' ');
            if (!w.isEmpty()) out.append(Character.toUpperCase(w.charAt(0))).append(w.substring(1).toLowerCase());
        }
        return out.toString();
    }
}
'''),
    P("remove-all-whitespace", "Remove all whitespace", B, "Strip every space, tab and newline from a string.",
      "Return `text` with all whitespace characters (spaces, tabs, newlines) removed.\n\nExample: `\" a b\\tc\\n\"` → `\"abc\"`.",
      "remove_whitespace/removeWhitespace(text: str)", "str",
      [[" a b\tc\n"], [""], ["   "], ["no-spaces"], ["line one\nline two"], ["\t\tx\t"]],
      "def remove_whitespace(text: str) -> str:\n    return ''.join(text.split())\n",
      r'''class Solution {
    public static String removeWhitespace(String text) {
        return text.replaceAll("\\s+", "");
    }
}
'''),
    P("count-a-character", "Count a character", B, "How many times does a character appear?",
      "Return how many times the single character `ch` appears in `text` (case-sensitive).\n\nExample: `\"banana\", \"a\"` → `3`.",
      "count_char/countChar(text: str; ch: str)", "int",
      [["banana", "a"], ["banana", "z"], ["", "a"], ["AaAa", "a"], ["mississippi", "s"], ["!!!", "!"]],
      "def count_char(text: str, ch: str) -> int:\n    return text.count(ch)\n",
      r'''class Solution {
    public static int countChar(String text, String ch) {
        int n = 0;
        for (char c : text.toCharArray()) if (c == ch.charAt(0)) n++;
        return n;
    }
}
'''),
    P("swap-case", "Swap case", B, "Turn upper case into lower case and vice versa.",
      "Return `text` with every upper-case letter made lower case and every lower-case letter made upper case. Other characters stay the same. Inputs are ASCII.\n\nExample: `\"QA Arena 2026\"` → `\"qa aRENA 2026\"`.",
      "swap_case/swapCase(text: str)", "str",
      [["QA Arena 2026"], [""], ["abc"], ["ABC"], ["MiXeD-123!"]],
      "def swap_case(text: str) -> str:\n    return text.swapcase()\n",
      r'''class Solution {
    public static String swapCase(String text) {
        StringBuilder out = new StringBuilder();
        for (char c : text.toCharArray()) {
            if (Character.isUpperCase(c)) out.append(Character.toLowerCase(c));
            else if (Character.isLowerCase(c)) out.append(Character.toUpperCase(c));
            else out.append(c);
        }
        return out.toString();
    }
}
'''),
    P("first-repeated-character", "First repeated character", B, "Find the first character that appears a second time.",
      "Scan `text` from the left and return the first character whose **second** occurrence comes earliest. Return an empty string if no character repeats.\n\nExample: `\"abcbad\"` → `\"b\"` (the second `b` comes before the second `a`).",
      "first_repeated/firstRepeated(text: str)", "str",
      [["abcbad"], ["abc"], [""], ["aa"], ["abba"], ["selenium"], ["Aa"]],
      "def first_repeated(text: str) -> str:\n    seen = set()\n    for c in text:\n        if c in seen:\n            return c\n        seen.add(c)\n    return ''\n",
      r'''class Solution {
    public static String firstRepeated(String text) {
        Set<Character> seen = new HashSet<>();
        for (char c : text.toCharArray()) {
            if (!seen.add(c)) return String.valueOf(c);
        }
        return "";
    }
}
'''),
    P("remove-vowels", "Remove vowels", B, "Delete every vowel from a string.",
      "Return `text` without any vowels (`a e i o u`, either case).\n\nExample: `\"Playwright Tests\"` → `\"Plywrght Tsts\"`.",
      "remove_vowels/removeVowels(text: str)", "str",
      [["Playwright Tests"], [""], ["aeiouAEIOU"], ["rhythm"], ["Quality"]],
      "def remove_vowels(text: str) -> str:\n    return ''.join(c for c in text if c.lower() not in 'aeiou')\n",
      r'''class Solution {
    public static String removeVowels(String text) {
        return text.replaceAll("[aeiouAEIOU]", "");
    }
}
'''),
    P("reverse-each-word", "Reverse each word", B, "Reverse the letters of each word but keep word order.",
      "Return `text` with each space-separated word reversed, keeping the words in their original order and keeping single spaces between them. The input has single spaces and no leading or trailing spaces.\n\nExample: `\"hello qa world\"` → `\"olleh aq dlrow\"`.",
      "reverse_each_word/reverseEachWord(text: str)", "str",
      [["hello qa world"], [""], ["a"], ["ab cd"], ["Selenium WebDriver 4"]],
      "def reverse_each_word(text: str) -> str:\n    return ' '.join(w[::-1] for w in text.split(' '))\n",
      r'''class Solution {
    public static String reverseEachWord(String text) {
        String[] words = text.split(" ", -1);
        for (int i = 0; i < words.length; i++) words[i] = new StringBuilder(words[i]).reverse().toString();
        return String.join(" ", words);
    }
}
'''),
    P("longest-word", "Longest word", B, "Find the longest word in a sentence.",
      "Return the longest word in `text` (words are separated by single spaces). If several words share the longest length, return the first one. Return an empty string for empty input.\n\nExample: `\"I love automation testing\"` → `\"automation\"`.",
      "longest_word/longestWord(text: str)", "str",
      [["I love automation testing"], [""], ["one two six"], ["a bb cc"], ["supercalifragilistic"]],
      "def longest_word(text: str) -> str:\n    best = ''\n    for w in text.split(' '):\n        if len(w) > len(best):\n            best = w\n    return best\n",
      r'''class Solution {
    public static String longestWord(String text) {
        String best = "";
        for (String w : text.split(" ")) if (w.length() > best.length()) best = w;
        return best;
    }
}
'''),
    P("is-pangram", "Pangram check", B, "Does a sentence use every letter of the alphabet?",
      "Return `true` if `text` contains every letter `a` to `z` at least once, ignoring case.\n\nExample: `\"The quick brown fox jumps over the lazy dog\"` → `true`.",
      "is_pangram/isPangram(text: str)", "bool",
      [["The quick brown fox jumps over the lazy dog"], ["Hello world"], [""], ["abcdefghijklmnopqrstuvwxyz"], ["ABCDEFGHIJKLMNOPQRSTUVWXY"], ["Pack my box with five dozen liquor jugs."]],
      "def is_pangram(text: str) -> bool:\n    return set('abcdefghijklmnopqrstuvwxyz') <= set(text.lower())\n",
      r'''class Solution {
    public static boolean isPangram(String text) {
        boolean[] seen = new boolean[26];
        for (char c : text.toLowerCase().toCharArray()) if (c >= 'a' && c <= 'z') seen[c - 'a'] = true;
        for (boolean b : seen) if (!b) return false;
        return true;
    }
}
'''),
    P("digits-only", "Digits only", B, "Check that a string contains only digits.",
      "Return `true` if `text` is non-empty and every character is a digit `0`–`9` (no signs, spaces or dots). Testers write this check for things like OTP fields.\n\nExample: `\"004213\"` → `true`, `\"12a\"` → `false`.",
      "is_digits_only/isDigitsOnly(text: str)", "bool",
      [["004213"], ["12a"], [""], ["-12"], ["1.5"], [" 12"], ["9"]],
      "def is_digits_only(text: str) -> bool:\n    return text != '' and all('0' <= c <= '9' for c in text)\n",
      r'''class Solution {
    public static boolean isDigitsOnly(String text) {
        return text.matches("[0-9]+");
    }
}
'''),
    P("sum-of-even-numbers", "Sum of even numbers", B, "Add up only the even numbers in a list.",
      "Return the sum of the even numbers in `nums`.\n\nExample: `[1, 2, 3, 4, 6]` → `12`.",
      "sum_evens/sumEvens(nums: list[int])", "int",
      [[[1, 2, 3, 4, 6]], [[]], [[1, 3, 5]], [[-2, -4, 3]], [[0, 0, 2]]],
      "def sum_evens(nums: list[int]) -> int:\n    return sum(n for n in nums if n % 2 == 0)\n",
      r'''class Solution {
    public static int sumEvens(List<Integer> nums) {
        int s = 0;
        for (int n : nums) if (n % 2 == 0) s += n;
        return s;
    }
}
'''),
    P("linear-search", "Linear search", B, "Return the index of a value, or -1.",
      "Return the index of the first occurrence of `target` in `nums`, or `-1` if it isn't there.\n\nExample: `[4, 2, 7, 2], 2` → `1`.",
      "find_index/findIndex(nums: list[int]; target: int)", "int",
      [[[4, 2, 7, 2], 2], [[1, 2, 3], 9], [[], 1], [[5], 5], [[3, 3, 3], 3], [[-1, 0, 1], 1]],
      "def find_index(nums: list[int], target: int) -> int:\n    for i, n in enumerate(nums):\n        if n == target:\n            return i\n    return -1\n",
      r'''class Solution {
    public static int findIndex(List<Integer> nums, int target) {
        for (int i = 0; i < nums.size(); i++) if (nums.get(i) == target) return i;
        return -1;
    }
}
'''),
    P("move-zeros-to-end", "Move zeros to the end", B, "Push all zeros to the end, keeping the order of other numbers.",
      "Return `nums` with every `0` moved to the end while the non-zero numbers keep their relative order.\n\nExample: `[0, 1, 0, 3, 12]` → `[1, 3, 12, 0, 0]`.",
      "move_zeros/moveZeros(nums: list[int])", "list[int]",
      [[[0, 1, 0, 3, 12]], [[0]], [[]], [[1, 2, 3]], [[0, 0, 1]], [[4, 0, -2, 0, 5]]],
      "def move_zeros(nums: list[int]) -> list[int]:\n    non_zero = [n for n in nums if n != 0]\n    return non_zero + [0] * (len(nums) - len(non_zero))\n",
      r'''class Solution {
    public static List<Integer> moveZeros(List<Integer> nums) {
        List<Integer> out = new ArrayList<>();
        for (int n : nums) if (n != 0) out.add(n);
        while (out.size() < nums.size()) out.add(0);
        return out;
    }
}
'''),
    P("rotate-a-list", "Rotate a list", B, "Rotate a list to the right by k steps.",
      "Return `nums` rotated to the right by `k` steps (`k` ≥ 0 and may be larger than the list).\n\nExample: `[1, 2, 3, 4, 5], 2` → `[4, 5, 1, 2, 3]`.",
      "rotate_right/rotateRight(nums: list[int]; k: int)", "list[int]",
      [[[1, 2, 3, 4, 5], 2], [[1, 2], 3], [[], 4], [[7], 0], [[1, 2, 3], 3], [[1, 2, 3, 4], 7]],
      "def rotate_right(nums: list[int], k: int) -> list[int]:\n    if not nums:\n        return []\n    k %= len(nums)\n    return nums[-k:] + nums[:-k] if k else list(nums)\n",
      r'''class Solution {
    public static List<Integer> rotateRight(List<Integer> nums, int k) {
        int n = nums.size();
        List<Integer> out = new ArrayList<>();
        if (n == 0) return out;
        k %= n;
        for (int i = 0; i < n; i++) out.add(nums.get((i - k + n) % n));
        return out;
    }
}
'''),
    P("merge-two-sorted-lists", "Merge two sorted lists", B, "Merge two sorted lists into one sorted list.",
      "`a` and `b` are each sorted in ascending order. Return one ascending list with all their elements, without calling a sort function.\n\nExample: `[1, 4, 7], [2, 3, 9]` → `[1, 2, 3, 4, 7, 9]`.",
      "merge_sorted/mergeSorted(a: list[int]; b: list[int])", "list[int]",
      [[[1, 4, 7], [2, 3, 9]], [[], [1, 2]], [[], []], [[1, 1], [1]], [[5, 6], [1, 2, 3]], [[-3, 0, 2], [-2, 2, 8]]],
      "def merge_sorted(a: list[int], b: list[int]) -> list[int]:\n    i = j = 0\n    out = []\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            out.append(a[i]); i += 1\n        else:\n            out.append(b[j]); j += 1\n    return out + a[i:] + b[j:]\n",
      r'''class Solution {
    public static List<Integer> mergeSorted(List<Integer> a, List<Integer> b) {
        List<Integer> out = new ArrayList<>();
        int i = 0, j = 0;
        while (i < a.size() && j < b.size()) out.add(a.get(i) <= b.get(j) ? a.get(i++) : b.get(j++));
        while (i < a.size()) out.add(a.get(i++));
        while (j < b.size()) out.add(b.get(j++));
        return out;
    }
}
'''),
    P("remove-a-value", "Remove a value", B, "Remove every occurrence of a value.",
      "Return `nums` without any element equal to `val`, keeping the order of the rest.\n\nExample: `[3, 2, 2, 3, 4], 3` → `[2, 2, 4]`.",
      "remove_value/removeValue(nums: list[int]; val: int)", "list[int]",
      [[[3, 2, 2, 3, 4], 3], [[1, 1], 1], [[], 0], [[1, 2, 3], 9], [[0, -1, 0], 0]],
      "def remove_value(nums: list[int], val: int) -> list[int]:\n    return [n for n in nums if n != val]\n",
      r'''class Solution {
    public static List<Integer> removeValue(List<Integer> nums, int val) {
        List<Integer> out = new ArrayList<>();
        for (int n : nums) if (n != val) out.add(n);
        return out;
    }
}
'''),
    P("find-duplicate-numbers", "Find duplicate numbers", B, "List the values that appear more than once.",
      "Return each value that appears **more than once** in `nums`, once each, in ascending order.\n\nExample: `[4, 3, 2, 7, 8, 2, 3, 1]` → `[2, 3]`.",
      "find_duplicates/findDuplicates(nums: list[int])", "list[int]",
      [[[4, 3, 2, 7, 8, 2, 3, 1]], [[1, 2, 3]], [[]], [[5, 5, 5]], [[-1, 2, -1, 2, 3]], [[9, 1, 9, 1, 9]]],
      "def find_duplicates(nums: list[int]) -> list[int]:\n    seen, dupes = set(), set()\n    for n in nums:\n        (dupes if n in seen else seen).add(n)\n    return sorted(dupes)\n",
      r'''class Solution {
    public static List<Integer> findDuplicates(List<Integer> nums) {
        Set<Integer> seen = new HashSet<>();
        TreeSet<Integer> dupes = new TreeSet<>();
        for (int n : nums) if (!seen.add(n)) dupes.add(n);
        return new ArrayList<>(dupes);
    }
}
'''),
    P("intersection-of-two-lists", "Intersection of two lists", B, "Values present in both lists.",
      "Return the values that appear in both `a` and `b`, each once, in ascending order.\n\nExample: `[1, 2, 2, 5], [2, 5, 7]` → `[2, 5]`.",
      "intersection/intersection(a: list[int]; b: list[int])", "list[int]",
      [[[1, 2, 2, 5], [2, 5, 7]], [[1, 2], [3, 4]], [[], [1]], [[4, 4], [4]], [[3, 1, 2], [2, 3, 1]]],
      "def intersection(a: list[int], b: list[int]) -> list[int]:\n    return sorted(set(a) & set(b))\n",
      r'''class Solution {
    public static List<Integer> intersection(List<Integer> a, List<Integer> b) {
        TreeSet<Integer> out = new TreeSet<>(a);
        out.retainAll(new HashSet<>(b));
        return new ArrayList<>(out);
    }
}
'''),
    P("is-list-sorted", "Is the list sorted?", B, "Check whether numbers are in non-decreasing order.",
      "Return `true` if every element of `nums` is greater than or equal to the one before it. Empty and single-element lists are sorted.\n\nExample: `[1, 2, 2, 5]` → `true`, `[3, 1]` → `false`.",
      "is_sorted/isSorted(nums: list[int])", "bool",
      [[[1, 2, 2, 5]], [[3, 1]], [[]], [[7]], [[1, 2, 3, 2]], [[-5, -5, 0]]],
      "def is_sorted(nums: list[int]) -> bool:\n    return all(nums[i] <= nums[i + 1] for i in range(len(nums) - 1))\n",
      r'''class Solution {
    public static boolean isSorted(List<Integer> nums) {
        for (int i = 1; i < nums.size(); i++) if (nums.get(i) < nums.get(i - 1)) return false;
        return true;
    }
}
'''),
    P("diagonal-sum", "Matrix diagonal sum", B, "Add up both diagonals of a square matrix.",
      "Return the sum of the primary diagonal and the secondary diagonal of the square `matrix`. Count the centre element only once when the size is odd.\n\nExample: `[[1,2,3],[4,5,6],[7,8,9]]` → `25`.",
      "diagonal_sum/diagonalSum(matrix: list[list[int]])", "int",
      [[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[[5]]], [[[1, 2], [3, 4]]], [[[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]]]],
      "def diagonal_sum(matrix: list[list[int]]) -> int:\n    n = len(matrix)\n    total = sum(matrix[i][i] + matrix[i][n - 1 - i] for i in range(n))\n    return total - (matrix[n // 2][n // 2] if n % 2 else 0)\n",
      r'''class Solution {
    public static int diagonalSum(List<List<Integer>> matrix) {
        int n = matrix.size(), total = 0;
        for (int i = 0; i < n; i++) total += matrix.get(i).get(i) + matrix.get(i).get(n - 1 - i);
        if (n % 2 == 1) total -= matrix.get(n / 2).get(n / 2);
        return total;
    }
}
'''),
    P("transpose-a-matrix", "Transpose a matrix", B, "Turn rows into columns.",
      "Return the transpose of `matrix`: row `i`, column `j` becomes row `j`, column `i`. The matrix has at least one row and all rows have the same length.\n\nExample: `[[1,2,3],[4,5,6]]` → `[[1,4],[2,5],[3,6]]`.",
      "transpose/transpose(matrix: list[list[int]])", "list[list[int]]",
      [[[[1, 2, 3], [4, 5, 6]]], [[[1]]], [[[1, 2], [3, 4]]], [[[1], [2], [3]]]],
      "def transpose(matrix: list[list[int]]) -> list[list[int]]:\n    return [list(col) for col in zip(*matrix)]\n",
      r'''class Solution {
    public static List<List<Integer>> transpose(List<List<Integer>> matrix) {
        List<List<Integer>> out = new ArrayList<>();
        for (int j = 0; j < matrix.get(0).size(); j++) {
            List<Integer> row = new ArrayList<>();
            for (List<Integer> r : matrix) row.add(r.get(j));
            out.add(row);
        }
        return out;
    }
}
'''),
    P("multiplication-table", "Multiplication table", B, "The first ten multiples of a number.",
      "Return `[n×1, n×2, …, n×10]`.\n\nExample: `3` → `[3, 6, 9, …, 30]`.",
      "times_table/timesTable(n: int)", "list[int]",
      [[3], [0], [1], [-2], [12]],
      "def times_table(n: int) -> list[int]:\n    return [n * i for i in range(1, 11)]\n",
      r'''class Solution {
    public static List<Integer> timesTable(int n) {
        List<Integer> out = new ArrayList<>();
        for (int i = 1; i <= 10; i++) out.add(n * i);
        return out;
    }
}
'''),
    P("celsius-to-fahrenheit", "Celsius to Fahrenheit", B, "Convert a temperature.",
      "Return the Fahrenheit value of `celsius`: `F = C × 9 / 5 + 32`.\n\nExample: `100` → `212.0`.",
      "to_fahrenheit/toFahrenheit(celsius: float)", "float",
      [[100.0], [0.0], [-40.0], [37.0], [21.5]],
      "def to_fahrenheit(celsius: float) -> float:\n    return celsius * 9 / 5 + 32\n",
      r'''class Solution {
    public static double toFahrenheit(double celsius) {
        return celsius * 9 / 5 + 32;
    }
}
'''),
    P("binary-to-decimal", "Binary to decimal", B, "Convert a binary string to a number.",
      "`bits` is a non-empty string of `0`s and `1`s (at most 30 characters). Return its decimal value without a built-in base conversion in the interview version.\n\nExample: `\"1011\"` → `11`.",
      "binary_to_decimal/binaryToDecimal(bits: str)", "int",
      [["1011"], ["0"], ["1"], ["11111111"], ["1000000000"], ["0000101"]],
      "def binary_to_decimal(bits: str) -> int:\n    value = 0\n    for b in bits:\n        value = value * 2 + (b == '1')\n    return value\n",
      r'''class Solution {
    public static int binaryToDecimal(String bits) {
        int value = 0;
        for (char b : bits.toCharArray()) value = value * 2 + (b == '1' ? 1 : 0);
        return value;
    }
}
'''),
    P("decimal-to-binary", "Decimal to binary", B, "Convert a number to its binary string.",
      "Return the binary representation of `n` (n ≥ 0) without leading zeros. `0` becomes `\"0\"`.\n\nExample: `11` → `\"1011\"`.",
      "decimal_to_binary/decimalToBinary(n: int)", "str",
      [[11], [0], [1], [2], [255], [1024]],
      "def decimal_to_binary(n: int) -> str:\n    if n == 0:\n        return '0'\n    bits = ''\n    while n:\n        bits = str(n % 2) + bits\n        n //= 2\n    return bits\n",
      r'''class Solution {
    public static String decimalToBinary(int n) {
        if (n == 0) return "0";
        StringBuilder bits = new StringBuilder();
        while (n > 0) { bits.append(n % 2); n /= 2; }
        return bits.reverse().toString();
    }
}
'''),
    P("count-digits", "Count digits", B, "How many digits does a number have?",
      "Return the number of decimal digits in `n`, ignoring the sign. `0` has one digit.\n\nExample: `-4521` → `4`.",
      "count_digits/countDigits(n: int)", "int",
      [[-4521], [0], [7], [10], [1000000], [-1]],
      "def count_digits(n: int) -> int:\n    return len(str(abs(n)))\n",
      r'''class Solution {
    public static int countDigits(int n) {
        return Long.toString(Math.abs((long) n)).length();
    }
}
'''),
    P("perfect-number", "Perfect number", B, "Is a number equal to the sum of its proper divisors?",
      "A perfect number equals the sum of its divisors other than itself: `28 = 1 + 2 + 4 + 7 + 14`. Return `true` if `n` (n ≥ 1) is perfect.\n\nExample: `6` → `true`, `12` → `false`.",
      "is_perfect/isPerfect(n: int)", "bool",
      [[6], [12], [1], [28], [496], [8128], [100]],
      "def is_perfect(n: int) -> bool:\n    if n < 2:\n        return False\n    total, i = 1, 2\n    while i * i <= n:\n        if n % i == 0:\n            total += i\n            if i != n // i:\n                total += n // i\n        i += 1\n    return total == n\n",
      r'''class Solution {
    public static boolean isPerfect(int n) {
        if (n < 2) return false;
        int total = 1;
        for (int i = 2; (long) i * i <= n; i++) {
            if (n % i == 0) { total += i; if (i != n / i) total += n / i; }
        }
        return total == n;
    }
}
'''),
    P("power-of-two", "Power of two", B, "Is a number an exact power of two?",
      "Return `true` if `n` equals 2 raised to some whole power (1, 2, 4, 8, …).\n\nExample: `16` → `true`, `18` → `false`, `0` → `false`.",
      "is_power_of_two/isPowerOfTwo(n: int)", "bool",
      [[16], [18], [0], [1], [-8], [1073741824], [1073741823]],
      "def is_power_of_two(n: int) -> bool:\n    return n > 0 and n & (n - 1) == 0\n",
      r'''class Solution {
    public static boolean isPowerOfTwo(int n) {
        return n > 0 && (n & (n - 1)) == 0;
    }
}
'''),
    P("word-frequency", "Word frequency", B, "Count how often each word appears.",
      "Return a map from each word to how many times it appears in `text`. Compare words in lower case and split on single spaces; ignore empty words.\n\nExample: `\"Test the test\"` → `{\"test\": 2, \"the\": 1}`.",
      "word_frequency/wordFrequency(text: str)", "dict[str,int]",
      [["Test the test"], [""], ["one"], ["a A a b"], ["pass fail pass skip pass"]],
      "def word_frequency(text: str) -> dict[str, int]:\n    counts = {}\n    for w in text.lower().split(' '):\n        if w:\n            counts[w] = counts.get(w, 0) + 1\n    return counts\n",
      r'''class Solution {
    public static Map<String, Integer> wordFrequency(String text) {
        Map<String, Integer> counts = new HashMap<>();
        for (String w : text.toLowerCase().split(" ")) if (!w.isEmpty()) counts.merge(w, 1, Integer::sum);
        return counts;
    }
}
'''),
    P("max-consecutive-ones", "Max consecutive ones", B, "Longest run of 1s in a list of 0s and 1s.",
      "`nums` contains only `0` and `1`. Return the length of the longest unbroken run of `1`s.\n\nExample: `[1, 1, 0, 1, 1, 1]` → `3`.",
      "max_ones/maxOnes(nums: list[int])", "int",
      [[[1, 1, 0, 1, 1, 1]], [[0, 0]], [[]], [[1]], [[1, 0, 1, 0, 1]], [[0, 1, 1, 1, 1, 0]]],
      "def max_ones(nums: list[int]) -> int:\n    best = run = 0\n    for n in nums:\n        run = run + 1 if n == 1 else 0\n        best = max(best, run)\n    return best\n",
      r'''class Solution {
    public static int maxOnes(List<Integer> nums) {
        int best = 0, run = 0;
        for (int n : nums) { run = n == 1 ? run + 1 : 0; best = Math.max(best, run); }
        return best;
    }
}
'''),
    P("single-number", "The number that appears once", B, "Every number appears twice except one: find it.",
      "In `nums`, every value appears exactly twice except one, which appears once. Return that value. Bonus: do it with XOR and no extra memory.\n\nExample: `[4, 1, 2, 1, 2]` → `4`.",
      "single_number/singleNumber(nums: list[int])", "int",
      [[[4, 1, 2, 1, 2]], [[7]], [[2, 2, 1]], [[-3, 5, 5]], [[0, 9, 9, 8, 8]]],
      "def single_number(nums: list[int]) -> int:\n    x = 0\n    for n in nums:\n        x ^= n\n    return x\n",
      r'''class Solution {
    public static int singleNumber(List<Integer> nums) {
        int x = 0;
        for (int n : nums) x ^= n;
        return x;
    }
}
'''),
    P("plus-one", "Plus one", B, "Add one to a number stored as a list of digits.",
      "`digits` holds a non-negative number, most significant digit first, with no leading zeros (except the number 0 itself). Return the digits of that number plus one.\n\nExample: `[1, 2, 9]` → `[1, 3, 0]`; `[9, 9]` → `[1, 0, 0]`.",
      "plus_one/plusOne(digits: list[int])", "list[int]",
      [[[1, 2, 9]], [[9, 9]], [[0]], [[4, 3, 2, 1]], [[9]], [[8, 9, 9]]],
      "def plus_one(digits: list[int]) -> list[int]:\n    out = list(digits)\n    for i in range(len(out) - 1, -1, -1):\n        if out[i] < 9:\n            out[i] += 1\n            return out\n        out[i] = 0\n    return [1] + out\n",
      r'''class Solution {
    public static List<Integer> plusOne(List<Integer> digits) {
        List<Integer> out = new ArrayList<>(digits);
        for (int i = out.size() - 1; i >= 0; i--) {
            if (out.get(i) < 9) { out.set(i, out.get(i) + 1); return out; }
            out.set(i, 0);
        }
        out.add(0, 1);
        return out;
    }
}
'''),
    P("length-of-last-word", "Length of the last word", B, "How long is the final word in a sentence?",
      "Return the length of the last word in `text`. Words are separated by spaces, and there may be trailing spaces. Return `0` if there are no words.\n\nExample: `\"fly me   to   the moon  \"` → `4`.",
      "last_word_length/lastWordLength(text: str)", "int",
      [["fly me   to   the moon  "], ["Hello World"], [""], ["   "], ["a"], ["regression "]],
      "def last_word_length(text: str) -> int:\n    words = text.split()\n    return len(words[-1]) if words else 0\n",
      r'''class Solution {
    public static int lastWordLength(String text) {
        String t = text.trim();
        if (t.isEmpty()) return 0;
        return t.length() - t.lastIndexOf(' ') - 1;
    }
}
'''),
    P("mask-an-email", "Mask an email address", B, "Hide most of an email's local part in logs.",
      "Test logs shouldn't show full emails. Return `email` with the part before `@` replaced by its **first character followed by `***`**. The domain stays the same. Inputs contain exactly one `@` with at least one character before it.\n\nExample: `\"priya.s@example.com\"` → `\"p***@example.com\"`.",
      "mask_email/maskEmail(email: str)", "str",
      [["priya.s@example.com"], ["a@b.co"], ["QA.Team@corp.example"], ["x1@test.local"]],
      "def mask_email(email: str) -> str:\n    local, _, domain = email.partition('@')\n    return local[0] + '***@' + domain\n",
      r'''class Solution {
    public static String maskEmail(String email) {
        int at = email.indexOf('@');
        return email.charAt(0) + "***" + email.substring(at);
    }
}
'''),
    P("remove-duplicate-characters", "Remove duplicate characters", B, "Keep only the first occurrence of each character.",
      "Return `text` keeping only the first occurrence of each character, in the original order (case-sensitive).\n\nExample: `\"programming\"` → `\"progamin\"`.",
      "dedupe_chars/dedupeChars(text: str)", "str",
      [["programming"], [""], ["aaaa"], ["abc"], ["AaAa"], ["mississippi"]],
      "def dedupe_chars(text: str) -> str:\n    seen = set()\n    out = []\n    for c in text:\n        if c not in seen:\n            seen.add(c)\n            out.append(c)\n    return ''.join(out)\n",
      r'''class Solution {
    public static String dedupeChars(String text) {
        Set<Character> seen = new LinkedHashSet<>();
        for (char c : text.toCharArray()) seen.add(c);
        StringBuilder out = new StringBuilder();
        for (char c : seen) out.append(c);
        return out.toString();
    }
}
'''),
    P("count-a-substring", "Count a substring", B, "How many times does a substring appear (no overlaps)?",
      "Return how many non-overlapping times `sub` (non-empty) appears in `text`, scanning left to right.\n\nExample: `\"abababa\", \"aba\"` → `2`.",
      "count_substring/countSubstring(text: str; sub: str)", "int",
      [["abababa", "aba"], ["hello", "l"], ["", "a"], ["aaaa", "aa"], ["test test test", "test"], ["abc", "abcd"]],
      "def count_substring(text: str, sub: str) -> int:\n    return text.count(sub)\n",
      r'''class Solution {
    public static int countSubstring(String text, String sub) {
        int n = 0, i = text.indexOf(sub);
        while (i >= 0) { n++; i = text.indexOf(sub, i + sub.length()); }
        return n;
    }
}
'''),
    P("string-rotation", "String rotation", B, "Is one string a rotation of another?",
      "Return `true` if `b` can be made by rotating `a` (moving some characters from the front to the back). Strings of different lengths are never rotations; two empty strings are.\n\nExample: `\"waterbottle\", \"erbottlewat\"` → `true`.",
      "is_rotation/isRotation(a: str; b: str)", "bool",
      [["waterbottle", "erbottlewat"], ["abc", "acb"], ["", ""], ["a", "a"], ["ab", "aba"], ["aab", "aba"]],
      "def is_rotation(a: str, b: str) -> bool:\n    return len(a) == len(b) and b in a + a\n",
      r'''class Solution {
    public static boolean isRotation(String a, String b) {
        return a.length() == b.length() && (a + a).contains(b);
    }
}
'''),
    P("even-numbers-in-a-range", "Even numbers in a range", B, "List the even numbers between two values.",
      "Return every even number from `low` to `high` inclusive, in ascending order. If `low > high`, return an empty list.\n\nExample: `3, 10` → `[4, 6, 8, 10]`.",
      "evens_between/evensBetween(low: int; high: int)", "list[int]",
      [[3, 10], [5, 5], [10, 3], [-3, 3], [0, 0], [1, 1]],
      "def evens_between(low: int, high: int) -> list[int]:\n    return [n for n in range(low, high + 1) if n % 2 == 0]\n",
      r'''class Solution {
    public static List<Integer> evensBetween(int low, int high) {
        List<Integer> out = new ArrayList<>();
        for (int n = low; n <= high; n++) if (n % 2 == 0) out.add(n);
        return out;
    }
}
'''),
    P("pascals-triangle-row", "Pascal's triangle row", B, "Return one row of Pascal's triangle.",
      "Return row `n` (0-based) of Pascal's triangle, for 0 ≤ n ≤ 30. Row 0 is `[1]`, row 1 is `[1, 1]`, row 2 is `[1, 2, 1]`.\n\nExample: `4` → `[1, 4, 6, 4, 1]`.",
      "pascal_row/pascalRow(n: int)", "list[int]",
      [[4], [0], [1], [2], [10], [30]],
      "def pascal_row(n: int) -> list[int]:\n    row = [1]\n    for _ in range(n):\n        row = [a + b for a, b in zip([0] + row, row + [0])]\n    return row\n",
      r'''class Solution {
    public static List<Integer> pascalRow(int n) {
        List<Integer> row = new ArrayList<>(List.of(1));
        for (int i = 0; i < n; i++) {
            List<Integer> next = new ArrayList<>();
            next.add(1);
            for (int j = 1; j < row.size(); j++) next.add(row.get(j - 1) + row.get(j));
            next.add(1);
            row = next;
        }
        return row;
    }
}
'''),
    P("integer-square-root", "Integer square root", B, "Floor of the square root, without a library call.",
      "Return the largest integer `r` with `r × r ≤ n` (n ≥ 0). Don't call a square-root function in the interview version.\n\nExample: `8` → `2`, `16` → `4`.",
      "int_sqrt/intSqrt(n: int)", "int",
      [[8], [16], [0], [1], [2], [99], [2147395599], [2147483647]],
      "def int_sqrt(n: int) -> int:\n    lo, hi = 0, n\n    while lo < hi:\n        mid = (lo + hi + 1) // 2\n        if mid * mid <= n:\n            lo = mid\n        else:\n            hi = mid - 1\n    return lo\n",
      r'''class Solution {
    public static int intSqrt(int n) {
        long lo = 0, hi = n;
        while (lo < hi) {
            long mid = (lo + hi + 1) / 2;
            if (mid * mid <= n) lo = mid; else hi = mid - 1;
        }
        return (int) lo;
    }
}
'''),
    P("count-upper-and-lower", "Count upper- and lower-case letters", B, "Count capitals and small letters.",
      "Return `[upperCount, lowerCount]` for the ASCII letters in `text`. Digits and symbols don't count.\n\nExample: `\"Hello QA!\"` → `[3, 4]`.",
      "count_cases/countCases(text: str)", "list[int]",
      [["Hello QA!"], [""], ["123"], ["ABC"], ["abc"], ["aBcDeF"]],
      "def count_cases(text: str) -> list[int]:\n    return [sum(c.isupper() for c in text), sum(c.islower() for c in text)]\n",
      r'''class Solution {
    public static List<Integer> countCases(String text) {
        int up = 0, low = 0;
        for (char c : text.toCharArray()) { if (Character.isUpperCase(c)) up++; else if (Character.isLowerCase(c)) low++; }
        return List.of(up, low);
    }
}
'''),
    P("binary-search", "Binary search", B, "Find a value in a sorted list in O(log n).",
      "`nums` is sorted ascending with distinct values. Return the index of `target`, or `-1` if it's missing. Use binary search.\n\nExample: `[-1, 0, 3, 5, 9, 12], 9` → `4`.",
      "binary_search/binarySearch(nums: list[int]; target: int)", "int",
      [[[-1, 0, 3, 5, 9, 12], 9], [[-1, 0, 3, 5, 9, 12], 2], [[], 5], [[5], 5], [[1, 3], 1], [[1, 3], 3], [[1, 3, 5, 7, 9, 11, 13], 13]],
      "def binary_search(nums: list[int], target: int) -> int:\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\n",
      r'''class Solution {
    public static int binarySearch(List<Integer> nums, int target) {
        int lo = 0, hi = nums.size() - 1;
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1;
            int v = nums.get(mid);
            if (v == target) return mid;
            if (v < target) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }
}
'''),
    P("valid-password-rules", "Password rule check", B, "Validate a password against simple rules.",
      "Return `true` if `password` follows all rules: 8 to 20 characters, at least one upper-case letter, one lower-case letter and one digit, and no spaces. Inputs are ASCII.\n\nExample: `\"Secret123\"` → `true`, `\"secret123\"` → `false`.",
      "is_valid_password/isValidPassword(password: str)", "bool",
      [["Secret123"], ["secret123"], ["Sh0rt"], ["ALLUPPER123"], ["NoDigitsHere"], ["Has Space1"], ["Abcdefgh12345678901x"], ["Abcdefgh123456789012x"], ["aB3aB3aB"]],
      "def is_valid_password(password: str) -> bool:\n    return (8 <= len(password) <= 20 and ' ' not in password\n            and any(c.isupper() for c in password)\n            and any(c.islower() for c in password)\n            and any(c.isdigit() for c in password))\n",
      r'''class Solution {
    public static boolean isValidPassword(String p) {
        if (p.length() < 8 || p.length() > 20 || p.contains(" ")) return false;
        boolean up = false, low = false, dig = false;
        for (char c : p.toCharArray()) {
            if (Character.isUpperCase(c)) up = true;
            else if (Character.isLowerCase(c)) low = true;
            else if (Character.isDigit(c)) dig = true;
        }
        return up && low && dig;
    }
}
'''),
    P("star-pyramid", "Star pyramid", B, "Build a centred pyramid of stars, line by line.",
      "Return the lines of a pyramid with `n` rows (1 ≤ n ≤ 10). Row `i` (1-based) has `n - i` leading spaces and `2i - 1` stars, with no trailing spaces.\n\nExample: `3` → `[\"  *\", \" ***\", \"*****\"]`.",
      "pyramid/pyramid(n: int)", "list[str]",
      [[3], [1], [2], [5]],
      "def pyramid(n: int) -> list[str]:\n    return [' ' * (n - i) + '*' * (2 * i - 1) for i in range(1, n + 1)]\n",
      r'''class Solution {
    public static List<String> pyramid(int n) {
        List<String> out = new ArrayList<>();
        for (int i = 1; i <= n; i++) out.add(" ".repeat(n - i) + "*".repeat(2 * i - 1));
        return out;
    }
}
'''),
    P("frequency-of-each-digit", "Most frequent digit", B, "Which digit appears most often in a number?",
      "Return the digit (0–9) that appears most often in `n` (ignore the sign). If several digits tie, return the smallest.\n\nExample: `1223334` → `3`.",
      "most_frequent_digit/mostFrequentDigit(n: long)", "int",
      [[1223334], [0], [-11220], [9876543210], [5555], [121]],
      "def most_frequent_digit(n: int) -> int:\n    counts = [0] * 10\n    for d in str(abs(n)):\n        counts[int(d)] += 1\n    return counts.index(max(counts))\n",
      r'''class Solution {
    public static int mostFrequentDigit(long n) {
        int[] counts = new int[10];
        for (char c : Long.toString(Math.abs(n)).toCharArray()) counts[c - '0']++;
        int best = 0;
        for (int d = 1; d < 10; d++) if (counts[d] > counts[best]) best = d;
        return best;
    }
}
'''),
    P("swap-two-numbers", "Swap without a temp variable", B, "Return two numbers swapped, using arithmetic or XOR.",
      "A classic warm-up: return `[b, a]`. In the interview version, swap the values without a third variable (e.g. with `a = a ^ b`).\n\nExample: `3, 7` → `[7, 3]`.",
      "swap/swap(a: int; b: int)", "list[int]",
      [[3, 7], [0, 0], [-5, 5], [100, 1]],
      "def swap(a: int, b: int) -> list[int]:\n    a, b = b, a\n    return [a, b]\n",
      r'''class Solution {
    public static List<Integer> swap(int a, int b) {
        a = a ^ b; b = a ^ b; a = a ^ b;
        return List.of(a, b);
    }
}
'''),
]
