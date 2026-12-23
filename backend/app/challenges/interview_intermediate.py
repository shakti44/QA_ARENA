"""Most-asked intermediate coding-interview problems: strings, hashing, two pointers, sliding windows, stacks,
matrices, binary search, recursion and simple dynamic programming. Python and Java reference solutions."""
from ._spec import P

I = "Intermediate"

ALL = [
    # ───────────── Strings ─────────────
    P("longest-common-prefix", "Longest common prefix", I, "The longest prefix shared by all words.",
      "Return the longest string that every word in `words` starts with. Return an empty string if there is none or the list is empty.\n\nExample: `[\"flower\", \"flow\", \"flight\"]` → `\"fl\"`.",
      "common_prefix/commonPrefix(words: list[str])", "str",
      [[["flower", "flow", "flight"]], [["dog", "racecar", "car"]], [[]], [["alone"]], [["", "a"]], [["test_login", "test_logout", "test_load"]], [["same", "same"]]],
      "def common_prefix(words: list[str]) -> str:\n    if not words:\n        return ''\n    prefix = words[0]\n    for w in words[1:]:\n        while not w.startswith(prefix):\n            prefix = prefix[:-1]\n    return prefix\n",
      r'''class Solution {
    public static String commonPrefix(List<String> words) {
        if (words.isEmpty()) return "";
        String prefix = words.get(0);
        for (String w : words) while (!w.startsWith(prefix)) prefix = prefix.substring(0, prefix.length() - 1);
        return prefix;
    }
}
'''),
    P("isomorphic-strings", "Isomorphic strings", I, "Can one string's letters be consistently replaced to get the other?",
      "Two strings are isomorphic if each character in `a` can be replaced by a character to get `b`, where the same character always maps to the same character and no two characters map to the same one.\n\nExample: `\"egg\", \"add\"` → `true`; `\"foo\", \"bar\"` → `false`.",
      "is_isomorphic/isIsomorphic(a: str; b: str)", "bool",
      [["egg", "add"], ["foo", "bar"], ["paper", "title"], ["badc", "baba"], ["", ""], ["ab", "aa"], ["abc", "abcd"]],
      "def is_isomorphic(a: str, b: str) -> bool:\n    if len(a) != len(b):\n        return False\n    return len(set(a)) == len(set(b)) == len(set(zip(a, b)))\n",
      r'''class Solution {
    public static boolean isIsomorphic(String a, String b) {
        if (a.length() != b.length()) return false;
        Map<Character, Character> ab = new HashMap<>(), ba = new HashMap<>();
        for (int i = 0; i < a.length(); i++) {
            char x = a.charAt(i), y = b.charAt(i);
            if (ab.getOrDefault(x, y) != y || ba.getOrDefault(y, x) != x) return false;
            ab.put(x, y); ba.put(y, x);
        }
        return true;
    }
}
'''),
    P("word-pattern", "Word pattern", I, "Does a sentence follow a letter pattern?",
      "Return `true` if the words in `text` (separated by single spaces) follow `pattern`: each letter maps to exactly one word and each word to exactly one letter.\n\nExample: `\"abba\", \"dog cat cat dog\"` → `true`; `\"abba\", \"dog dog dog dog\"` → `false`.",
      "follows_pattern/followsPattern(pattern: str; text: str)", "bool",
      [["abba", "dog cat cat dog"], ["abba", "dog dog dog dog"], ["abba", "dog cat cat fish"], ["aaaa", "dog dog dog dog"], ["abc", "a b"], ["a", "x"]],
      "def follows_pattern(pattern: str, text: str) -> bool:\n    words = text.split(' ')\n    if len(words) != len(pattern):\n        return False\n    return len(set(pattern)) == len(set(words)) == len(set(zip(pattern, words)))\n",
      r'''class Solution {
    public static boolean followsPattern(String pattern, String text) {
        String[] words = text.split(" ");
        if (words.length != pattern.length()) return false;
        Map<Character, String> pw = new HashMap<>();
        Map<String, Character> wp = new HashMap<>();
        for (int i = 0; i < words.length; i++) {
            char c = pattern.charAt(i);
            if (pw.containsKey(c) && !pw.get(c).equals(words[i])) return false;
            if (wp.containsKey(words[i]) && wp.get(words[i]) != c) return false;
            pw.put(c, words[i]); wp.put(words[i], c);
        }
        return true;
    }
}
'''),
    P("roman-to-integer", "Roman numeral to integer", I, "Convert a Roman numeral such as MCMXCIV.",
      "Convert a valid Roman numeral (1 to 3999) to an integer. A smaller value before a larger one is subtracted (`IV` = 4, `CM` = 900).\n\nExample: `\"MCMXCIV\"` → `1994`.",
      "roman_to_int/romanToInt(s: str)", "int",
      [["MCMXCIV"], ["III"], ["IV"], ["LVIII"], ["MMMCMXCIX"], ["XL"], ["CDXLIV"]],
      "def roman_to_int(s: str) -> int:\n    v = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}\n    total = 0\n    for i, c in enumerate(s):\n        if i + 1 < len(s) and v[c] < v[s[i + 1]]:\n            total -= v[c]\n        else:\n            total += v[c]\n    return total\n",
      r'''class Solution {
    public static int romanToInt(String s) {
        Map<Character, Integer> v = Map.of('I', 1, 'V', 5, 'X', 10, 'L', 50, 'C', 100, 'D', 500, 'M', 1000);
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int cur = v.get(s.charAt(i));
            if (i + 1 < s.length() && cur < v.get(s.charAt(i + 1))) total -= cur; else total += cur;
        }
        return total;
    }
}
'''),
    P("integer-to-roman", "Integer to Roman numeral", I, "Write a number from 1 to 3999 in Roman numerals.",
      "Return the Roman numeral for `n` (1 ≤ n ≤ 3999) using the standard subtractive forms (IV, IX, XL, XC, CD, CM).\n\nExample: `1994` → `\"MCMXCIV\"`.",
      "int_to_roman/intToRoman(n: int)", "str",
      [[1994], [3], [4], [58], [3999], [40], [444]],
      "def int_to_roman(n: int) -> str:\n    table = [(1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'), (100, 'C'), (90, 'XC'),\n             (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]\n    out = ''\n    for value, sym in table:\n        while n >= value:\n            out += sym\n            n -= value\n    return out\n",
      r'''class Solution {
    public static String intToRoman(int n) {
        int[] v = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
        String[] s = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < v.length; i++) while (n >= v[i]) { out.append(s[i]); n -= v[i]; }
        return out.toString();
    }
}
'''),
    P("string-to-integer", "String to integer (atoi)", I, "Parse an integer the way C's atoi does.",
      "Parse `s`: skip leading spaces, read an optional `+` or `-`, then read digits until a non-digit. Return the number, clamped to the 32-bit range [-2147483648, 2147483647]. If no digits are read, return `0`.\n\nExample: `\"   -42abc\"` → `-42`.",
      "atoi/atoi(s: str)", "int",
      [["   -42abc"], ["42"], ["words 987"], [""], ["+1"], ["-91283472332"], ["91283472332"], ["  +0 123"], ["-"]],
      "def atoi(s: str) -> int:\n    i, n, sign, value = 0, len(s), 1, 0\n    while i < n and s[i] == ' ':\n        i += 1\n    if i < n and s[i] in '+-':\n        sign = -1 if s[i] == '-' else 1\n        i += 1\n    while i < n and s[i].isdigit():\n        value = value * 10 + int(s[i])\n        i += 1\n    return max(-2**31, min(2**31 - 1, sign * value))\n",
      r'''class Solution {
    public static int atoi(String s) {
        int i = 0, n = s.length(), sign = 1;
        long value = 0;
        while (i < n && s.charAt(i) == ' ') i++;
        if (i < n && (s.charAt(i) == '+' || s.charAt(i) == '-')) { sign = s.charAt(i) == '-' ? -1 : 1; i++; }
        while (i < n && Character.isDigit(s.charAt(i))) {
            value = value * 10 + (s.charAt(i++) - '0');
            if (value > Integer.MAX_VALUE + 1L) break;
        }
        long r = sign * value;
        return (int) Math.max(Integer.MIN_VALUE, Math.min(Integer.MAX_VALUE, r));
    }
}
'''),
    P("count-and-say", "Count and say", I, "Describe the previous term out loud.",
      "Term 1 is `\"1\"`. Each next term describes the previous one: `\"1\"` is \"one 1\" → `\"11\"`, then \"two 1s\" → `\"21\"`, then `\"1211\"`, `\"111221\"`. Return term `n` (1 ≤ n ≤ 20).\n\nExample: `4` → `\"1211\"`.",
      "count_and_say/countAndSay(n: int)", "str",
      [[4], [1], [2], [5], [10]],
      "def count_and_say(n: int) -> str:\n    s = '1'\n    for _ in range(n - 1):\n        out, i = '', 0\n        while i < len(s):\n            j = i\n            while j < len(s) and s[j] == s[i]:\n                j += 1\n            out += str(j - i) + s[i]\n            i = j\n        s = out\n    return s\n",
      r'''class Solution {
    public static String countAndSay(int n) {
        String s = "1";
        for (int k = 1; k < n; k++) {
            StringBuilder out = new StringBuilder();
            int i = 0;
            while (i < s.length()) {
                int j = i;
                while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
                out.append(j - i).append(s.charAt(i));
                i = j;
            }
            s = out.toString();
        }
        return s;
    }
}
'''),
    P("reverse-only-vowels", "Reverse only the vowels", I, "Reverse the vowels, leave everything else in place.",
      "Return `s` with its vowels (`aeiou`, either case) in reverse order and all other characters where they were.\n\nExample: `\"hello\"` → `\"holle\"`; `\"Automation\"` → `\"oitamotuAn\"`… try it: two pointers from both ends.",
      "reverse_vowels/reverseVowels(s: str)", "str",
      [["hello"], ["leetcode"], [""], ["bcd"], ["aA"], ["Automation"]],
      "def reverse_vowels(s: str) -> str:\n    chars = list(s)\n    i, j = 0, len(chars) - 1\n    while i < j:\n        if chars[i].lower() not in 'aeiou':\n            i += 1\n        elif chars[j].lower() not in 'aeiou':\n            j -= 1\n        else:\n            chars[i], chars[j] = chars[j], chars[i]\n            i += 1\n            j -= 1\n    return ''.join(chars)\n",
      r'''class Solution {
    public static String reverseVowels(String s) {
        char[] c = s.toCharArray();
        int i = 0, j = c.length - 1;
        String v = "aeiouAEIOU";
        while (i < j) {
            if (v.indexOf(c[i]) < 0) i++;
            else if (v.indexOf(c[j]) < 0) j--;
            else { char t = c[i]; c[i++] = c[j]; c[j--] = t; }
        }
        return new String(c);
    }
}
'''),
    P("palindrome-after-one-deletion", "Palindrome after one deletion", I, "Can you make a palindrome by deleting at most one character?",
      "Return `true` if `s` is a palindrome, or can become one by deleting at most one character (case-sensitive).\n\nExample: `\"abca\"` → `true` (delete `c`); `\"abc\"` → `false`.",
      "almost_palindrome/almostPalindrome(s: str)", "bool",
      [["abca"], ["abc"], ["aba"], [""], ["deeee"], ["eedede"], ["cbbcc"], ["abcdefdba"]],
      "def almost_palindrome(s: str) -> bool:\n    def pal(i, j):\n        return s[i:j + 1] == s[i:j + 1][::-1]\n    i, j = 0, len(s) - 1\n    while i < j:\n        if s[i] != s[j]:\n            return pal(i + 1, j) or pal(i, j - 1)\n        i += 1\n        j -= 1\n    return True\n",
      r'''class Solution {
    static boolean pal(String s, int i, int j) {
        while (i < j) if (s.charAt(i++) != s.charAt(j--)) return false;
        return true;
    }
    public static boolean almostPalindrome(String s) {
        int i = 0, j = s.length() - 1;
        while (i < j) {
            if (s.charAt(i) != s.charAt(j)) return pal(s, i + 1, j) || pal(s, i, j - 1);
            i++; j--;
        }
        return true;
    }
}
'''),
    P("decode-run-length", "Decode run-length encoding", I, "Expand a3b2 back to aaabb.",
      "`encoded` is a run-length string: a letter followed by a count of one or more digits, e.g. `\"a3b12\"`. Return the expanded string.\n\nExample: `\"a3b2c1\"` → `\"aaabbc\"`.",
      "decode_rle/decodeRle(encoded: str)", "str",
      [["a3b2c1"], [""], ["x1"], ["z10"], ["a1b1a1"], ["q2w12"]],
      "def decode_rle(encoded: str) -> str:\n    out, i = [], 0\n    while i < len(encoded):\n        ch = encoded[i]\n        j = i + 1\n        while j < len(encoded) and encoded[j].isdigit():\n            j += 1\n        out.append(ch * int(encoded[i + 1:j]))\n        i = j\n    return ''.join(out)\n",
      r'''class Solution {
    public static String decodeRle(String encoded) {
        StringBuilder out = new StringBuilder();
        int i = 0;
        while (i < encoded.length()) {
            char ch = encoded.charAt(i);
            int j = i + 1;
            while (j < encoded.length() && Character.isDigit(encoded.charAt(j))) j++;
            out.append(String.valueOf(ch).repeat(Integer.parseInt(encoded.substring(i + 1, j))));
            i = j;
        }
        return out.toString();
    }
}
'''),
    P("excel-column-number", "Excel column number", I, "Convert A, Z, AA, ZZ to a column number.",
      "Spreadsheet columns are named `A`–`Z`, then `AA`, `AB`, …. Return the 1-based column number for `title` (upper-case letters, at most 6).\n\nExample: `\"A\"` → `1`, `\"AB\"` → `28`, `\"ZY\"` → `701`.",
      "column_number/columnNumber(title: str)", "int",
      [["AB"], ["A"], ["Z"], ["ZY"], ["AAA"], ["FXSHRX"]],
      "def column_number(title: str) -> int:\n    n = 0\n    for c in title:\n        n = n * 26 + (ord(c) - ord('A') + 1)\n    return n\n",
      r'''class Solution {
    public static int columnNumber(String title) {
        int n = 0;
        for (char c : title.toCharArray()) n = n * 26 + (c - 'A' + 1);
        return n;
    }
}
'''),
    P("excel-column-title", "Excel column title", I, "Convert a column number to A, Z, AA, ZZ.",
      "Return the spreadsheet column name for column number `n` (1 ≤ n ≤ 2147483647).\n\nExample: `28` → `\"AB\"`, `701` → `\"ZY\"`.",
      "column_title/columnTitle(n: int)", "str",
      [[28], [1], [26], [27], [701], [702], [2147483647]],
      "def column_title(n: int) -> str:\n    out = ''\n    while n:\n        n -= 1\n        out = chr(ord('A') + n % 26) + out\n        n //= 26\n    return out\n",
      r'''class Solution {
    public static String columnTitle(int n) {
        StringBuilder out = new StringBuilder();
        long m = n;
        while (m > 0) { m--; out.append((char) ('A' + m % 26)); m /= 26; }
        return out.reverse().toString();
    }
}
'''),
    P("add-binary-strings", "Add two binary strings", I, "Add binary numbers given as text.",
      "`a` and `b` are binary strings (no leading zeros except `\"0\"`), up to 100 characters. Return their sum as a binary string, without converting the whole number.\n\nExample: `\"1010\", \"1011\"` → `\"10101\"`.",
      "add_binary/addBinary(a: str; b: str)", "str",
      [["1010", "1011"], ["0", "0"], ["1", "111"], ["11", "1"], ["1" * 64, "1"]],
      "def add_binary(a: str, b: str) -> str:\n    i, j, carry, out = len(a) - 1, len(b) - 1, 0, []\n    while i >= 0 or j >= 0 or carry:\n        total = carry + (int(a[i]) if i >= 0 else 0) + (int(b[j]) if j >= 0 else 0)\n        out.append(str(total % 2))\n        carry = total // 2\n        i -= 1\n        j -= 1\n    return ''.join(reversed(out))\n",
      r'''class Solution {
    public static String addBinary(String a, String b) {
        StringBuilder out = new StringBuilder();
        int i = a.length() - 1, j = b.length() - 1, carry = 0;
        while (i >= 0 || j >= 0 || carry > 0) {
            int t = carry + (i >= 0 ? a.charAt(i--) - '0' : 0) + (j >= 0 ? b.charAt(j--) - '0' : 0);
            out.append(t % 2); carry = t / 2;
        }
        return out.reverse().toString();
    }
}
'''),
    P("add-big-numbers", "Add two big numbers", I, "Add numbers too large for any integer type.",
      "`a` and `b` are non-negative integers written as decimal strings, up to 200 digits. Return their sum as a string, adding digit by digit.\n\nExample: `\"456\", \"77\"` → `\"533\"`.",
      "add_strings/addStrings(a: str; b: str)", "str",
      [["456", "77"], ["0", "0"], ["999", "1"], ["1", "9999"], ["123456789123456789123456789", "987654321987654321987654321"]],
      "def add_strings(a: str, b: str) -> str:\n    i, j, carry, out = len(a) - 1, len(b) - 1, 0, []\n    while i >= 0 or j >= 0 or carry:\n        t = carry + (int(a[i]) if i >= 0 else 0) + (int(b[j]) if j >= 0 else 0)\n        out.append(str(t % 10))\n        carry = t // 10\n        i -= 1\n        j -= 1\n    return ''.join(reversed(out))\n",
      r'''class Solution {
    public static String addStrings(String a, String b) {
        StringBuilder out = new StringBuilder();
        int i = a.length() - 1, j = b.length() - 1, carry = 0;
        while (i >= 0 || j >= 0 || carry > 0) {
            int t = carry + (i >= 0 ? a.charAt(i--) - '0' : 0) + (j >= 0 ? b.charAt(j--) - '0' : 0);
            out.append(t % 10); carry = t / 10;
        }
        return out.reverse().toString();
    }
}
'''),
    P("multiply-big-numbers", "Multiply two big numbers", I, "Long multiplication on strings.",
      "`a` and `b` are non-negative integers as decimal strings (up to 100 digits, no leading zeros except `\"0\"`). Return the product as a string without converting to a big-integer type.\n\nExample: `\"123\", \"45\"` → `\"5535\"`.",
      "multiply_strings/multiplyStrings(a: str; b: str)", "str",
      [["123", "45"], ["0", "999"], ["9", "9"], ["1", "1"], ["99999999999999999999", "99999999999999999999"]],
      "def multiply_strings(a: str, b: str) -> str:\n    res = [0] * (len(a) + len(b))\n    for i in range(len(a) - 1, -1, -1):\n        for j in range(len(b) - 1, -1, -1):\n            p = int(a[i]) * int(b[j]) + res[i + j + 1]\n            res[i + j + 1] = p % 10\n            res[i + j] += p // 10\n    s = ''.join(map(str, res)).lstrip('0')\n    return s or '0'\n",
      r'''class Solution {
    public static String multiplyStrings(String a, String b) {
        int[] res = new int[a.length() + b.length()];
        for (int i = a.length() - 1; i >= 0; i--)
            for (int j = b.length() - 1; j >= 0; j--) {
                int p = (a.charAt(i) - '0') * (b.charAt(j) - '0') + res[i + j + 1];
                res[i + j + 1] = p % 10;
                res[i + j] += p / 10;
            }
        StringBuilder sb = new StringBuilder();
        for (int d : res) if (!(sb.length() == 0 && d == 0)) sb.append(d);
        return sb.length() == 0 ? "0" : sb.toString();
    }
}
'''),
    P("validate-ipv4", "Validate an IPv4 address", I, "Check a dotted-quad IP address the way a form validator should.",
      "Return `true` if `ip` is a valid IPv4 address: exactly four parts separated by dots, each a number 0–255 written with digits only and **no leading zeros** (except `0` itself).\n\nExample: `\"192.168.1.1\"` → `true`; `\"256.1.1.1\"` → `false`; `\"01.2.3.4\"` → `false`.",
      "is_ipv4/isIpv4(ip: str)", "bool",
      [["192.168.1.1"], ["256.1.1.1"], ["01.2.3.4"], ["0.0.0.0"], ["1.2.3"], ["1.2.3.4.5"], ["1..2.3"], ["a.b.c.d"], ["255.255.255.255"], ["1.2.3.-4"], [""]],
      "def is_ipv4(ip: str) -> bool:\n    parts = ip.split('.')\n    if len(parts) != 4:\n        return False\n    for p in parts:\n        if not p.isdigit() or not p.isascii() or (len(p) > 1 and p[0] == '0') or int(p) > 255:\n            return False\n    return True\n",
      r'''class Solution {
    public static boolean isIpv4(String ip) {
        String[] parts = ip.split("\\.", -1);
        if (parts.length != 4) return false;
        for (String p : parts) {
            if (p.isEmpty() || p.length() > 3 || !p.matches("[0-9]+")) return false;
            if (p.length() > 1 && p.charAt(0) == '0') return false;
            if (Integer.parseInt(p) > 255) return false;
        }
        return true;
    }
}
'''),
    P("sort-versions", "Sort version numbers", I, "Order release versions like 1.10 after 1.9.",
      "`versions` are dot-separated numbers such as `\"1.10.2\"`. Return them sorted from oldest to newest, comparing each part as a number. Missing parts count as `0`, so `\"1.0\"` and `\"1\"` are equal; keep equal versions in their original order.\n\nExample: `[\"1.10\", \"1.2\", \"1.9.1\"]` → `[\"1.2\", \"1.9.1\", \"1.10\"]`.",
      "sort_versions/sortVersions(versions: list[str])", "list[str]",
      [[["1.10", "1.2", "1.9.1"]], [[]], [["2.0", "1.0.0", "1"]], [["0.1", "0.0.9", "0.1.0"]], [["10.0", "9.99.99", "10"]]],
      "def sort_versions(versions: list[str]) -> list[str]:\n    def key(v):\n        parts = [int(p) for p in v.split('.')]\n        while parts and parts[-1] == 0:\n            parts.pop()\n        return parts\n    return sorted(versions, key=key)\n",
      r'''class Solution {
    static int cmp(String a, String b) {
        String[] x = a.split("\\."), y = b.split("\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int p = i < x.length ? Integer.parseInt(x[i]) : 0, q = i < y.length ? Integer.parseInt(y[i]) : 0;
            if (p != q) return Integer.compare(p, q);
        }
        return 0;
    }
    public static List<String> sortVersions(List<String> versions) {
        List<String> out = new ArrayList<>(versions);
        out.sort(Solution::cmp);
        return out;
    }
}
'''),
    P("changed-config-keys", "Changed config keys", I, "Compare two environment configs.",
      "`before` and `after` map setting names to values. Return the names of settings that were **added, removed or changed**, sorted alphabetically. Testers do this when an environment suddenly behaves differently.\n\nExample: `{\"a\": \"1\", \"b\": \"2\"}, {\"a\": \"1\", \"b\": \"3\", \"c\": \"4\"}` → `[\"b\", \"c\"]`.",
      "changed_keys/changedKeys(before: dict[str,str]; after: dict[str,str])", "list[str]",
      [[{"a": "1", "b": "2"}, {"a": "1", "b": "3", "c": "4"}], [{}, {}], [{"x": "1"}, {}], [{"timeout": "30", "env": "qa"}, {"env": "qa", "timeout": "30"}], [{"k": ""}, {"k": "0"}]],
      "def changed_keys(before: dict[str, str], after: dict[str, str]) -> list[str]:\n    keys = set(before) | set(after)\n    return sorted(k for k in keys if before.get(k) != after.get(k))\n",
      r'''class Solution {
    public static List<String> changedKeys(Map<String, String> before, Map<String, String> after) {
        TreeSet<String> keys = new TreeSet<>(before.keySet());
        keys.addAll(after.keySet());
        List<String> out = new ArrayList<>();
        for (String k : keys) if (!Objects.equals(before.get(k), after.get(k))) out.add(k);
        return out;
    }
}
'''),
    P("frequency-sort-characters", "Sort characters by frequency", I, "Most frequent characters first.",
      "Return `s` rearranged so the most frequent characters come first, each repeated as many times as it appears. Break ties by the character's code (smaller first).\n\nExample: `\"tree\"` → `\"eert\"`.",
      "frequency_sort/frequencySort(s: str)", "str",
      [["tree"], ["cccaaa"], ["Aabb"], [""], ["z"], ["mississippi"]],
      "def frequency_sort(s: str) -> str:\n    counts = {}\n    for c in s:\n        counts[c] = counts.get(c, 0) + 1\n    order = sorted(counts, key=lambda c: (-counts[c], c))\n    return ''.join(c * counts[c] for c in order)\n",
      r'''class Solution {
    public static String frequencySort(String s) {
        Map<Character, Integer> counts = new HashMap<>();
        for (char c : s.toCharArray()) counts.merge(c, 1, Integer::sum);
        List<Character> order = new ArrayList<>(counts.keySet());
        order.sort((x, y) -> counts.get(x).equals(counts.get(y)) ? Character.compare(x, y) : counts.get(y) - counts.get(x));
        StringBuilder out = new StringBuilder();
        for (char c : order) out.append(String.valueOf(c).repeat(counts.get(c)));
        return out.toString();
    }
}
'''),

    # ───────────── Arrays and hashing ─────────────
    P("majority-element", "Majority element", I, "The value that appears more than half the time.",
      "`nums` always has a value that appears more than `len/2` times. Return it. Bonus: Boyer–Moore voting in O(1) memory.\n\nExample: `[2, 2, 1, 1, 1, 2, 2]` → `2`.",
      "majority/majority(nums: list[int])", "int",
      [[[2, 2, 1, 1, 1, 2, 2]], [[3, 2, 3]], [[7]], [[-1, -1, 5]], [[4, 4, 4, 1, 2]]],
      "def majority(nums: list[int]) -> int:\n    candidate, count = 0, 0\n    for n in nums:\n        if count == 0:\n            candidate = n\n        count += 1 if n == candidate else -1\n    return candidate\n",
      r'''class Solution {
    public static int majority(List<Integer> nums) {
        int candidate = 0, count = 0;
        for (int n : nums) { if (count == 0) candidate = n; count += n == candidate ? 1 : -1; }
        return candidate;
    }
}
'''),
    P("nearby-duplicate", "Duplicate within distance k", I, "Are two equal values at most k positions apart?",
      "Return `true` if there are two different indexes `i` and `j` with `nums[i] == nums[j]` and `|i - j| ≤ k`.\n\nExample: `[1, 2, 3, 1], 3` → `true`; `[1, 2, 3, 1, 2, 3], 2` → `false`.",
      "nearby_duplicate/nearbyDuplicate(nums: list[int]; k: int)", "bool",
      [[[1, 2, 3, 1], 3], [[1, 2, 3, 1, 2, 3], 2], [[], 1], [[1, 1], 0], [[1, 0, 1, 1], 1], [[5, 6, 7, 5], 2]],
      "def nearby_duplicate(nums: list[int], k: int) -> bool:\n    last = {}\n    for i, n in enumerate(nums):\n        if n in last and i - last[n] <= k:\n            return True\n        last[n] = i\n    return False\n",
      r'''class Solution {
    public static boolean nearbyDuplicate(List<Integer> nums, int k) {
        Map<Integer, Integer> last = new HashMap<>();
        for (int i = 0; i < nums.size(); i++) {
            Integer j = last.get(nums.get(i));
            if (j != null && i - j <= k) return true;
            last.put(nums.get(i), i);
        }
        return false;
    }
}
'''),
    P("best-time-to-buy-and-sell", "Best time to buy and sell stock", I, "Maximum profit from one buy and one sell.",
      "`prices[i]` is a stock's price on day `i`. Choose one day to buy and a later day to sell. Return the maximum profit, or `0` if no profit is possible.\n\nExample: `[7, 1, 5, 3, 6, 4]` → `5` (buy at 1, sell at 6).",
      "max_profit/maxProfit(prices: list[int])", "int",
      [[[7, 1, 5, 3, 6, 4]], [[7, 6, 4, 3, 1]], [[]], [[5]], [[2, 4, 1]], [[3, 3, 5, 0, 0, 3, 1, 4]]],
      "def max_profit(prices: list[int]) -> int:\n    best, low = 0, float('inf')\n    for p in prices:\n        low = min(low, p)\n        best = max(best, p - low)\n    return best\n",
      r'''class Solution {
    public static int maxProfit(List<Integer> prices) {
        int best = 0, low = Integer.MAX_VALUE;
        for (int p : prices) { low = Math.min(low, p); best = Math.max(best, p - low); }
        return best;
    }
}
'''),
    P("maximum-subarray-sum", "Maximum subarray sum", I, "Kadane's algorithm: the best contiguous sum.",
      "Return the largest sum of any non-empty contiguous part of `nums`.\n\nExample: `[-2, 1, -3, 4, -1, 2, 1, -5, 4]` → `6` (the part `[4, -1, 2, 1]`).",
      "max_subarray/maxSubarray(nums: list[int])", "int",
      [[[-2, 1, -3, 4, -1, 2, 1, -5, 4]], [[1]], [[-3, -1, -2]], [[5, 4, -1, 7, 8]], [[0, 0, 0]], [[-1, 3, -1, 3]]],
      "def max_subarray(nums: list[int]) -> int:\n    best = cur = nums[0]\n    for n in nums[1:]:\n        cur = max(n, cur + n)\n        best = max(best, cur)\n    return best\n",
      r'''class Solution {
    public static int maxSubarray(List<Integer> nums) {
        int best = nums.get(0), cur = nums.get(0);
        for (int i = 1; i < nums.size(); i++) { cur = Math.max(nums.get(i), cur + nums.get(i)); best = Math.max(best, cur); }
        return best;
    }
}
'''),
    P("three-sum", "Three numbers that sum to zero", I, "Find every unique triplet with sum 0.",
      "Return all unique triplets `[a, b, c]` from `nums` with `a + b + c = 0`. Each triplet is in ascending order; the triplets can be in any order. No duplicate triplets.\n\nExample: `[-1, 0, 1, 2, -1, -4]` → `[[-1, -1, 2], [-1, 0, 1]]`.",
      "three_sum/threeSum(nums: list[int])", "list[list[int]]",
      [[[-1, 0, 1, 2, -1, -4]], [[0, 1, 1]], [[0, 0, 0, 0]], [[]], [[-2, 0, 1, 1, 2]], [[3, -2, 1, 0, -1, 2, -3]]],
      "def three_sum(nums: list[int]) -> list[list[int]]:\n    nums = sorted(nums)\n    out = []\n    for i in range(len(nums) - 2):\n        if i and nums[i] == nums[i - 1]:\n            continue\n        lo, hi = i + 1, len(nums) - 1\n        while lo < hi:\n            s = nums[i] + nums[lo] + nums[hi]\n            if s < 0:\n                lo += 1\n            elif s > 0:\n                hi -= 1\n            else:\n                out.append([nums[i], nums[lo], nums[hi]])\n                while lo < hi and nums[lo] == nums[lo + 1]:\n                    lo += 1\n                lo += 1\n                hi -= 1\n    return out\n",
      r'''class Solution {
    public static List<List<Integer>> threeSum(List<Integer> input) {
        List<Integer> nums = new ArrayList<>(input);
        Collections.sort(nums);
        List<List<Integer>> out = new ArrayList<>();
        for (int i = 0; i + 2 < nums.size(); i++) {
            if (i > 0 && nums.get(i).equals(nums.get(i - 1))) continue;
            int lo = i + 1, hi = nums.size() - 1;
            while (lo < hi) {
                int s = nums.get(i) + nums.get(lo) + nums.get(hi);
                if (s < 0) lo++;
                else if (s > 0) hi--;
                else {
                    out.add(List.of(nums.get(i), nums.get(lo), nums.get(hi)));
                    while (lo < hi && nums.get(lo).equals(nums.get(lo + 1))) lo++;
                    lo++; hi--;
                }
            }
        }
        return out;
    }
}
''', unordered=True),
    P("container-with-most-water", "Container with most water", I, "Two lines that hold the most water.",
      "`heights[i]` is the height of a vertical line at position `i`. Pick two lines; together with the x-axis they hold water of area `min(h1, h2) × distance`. Return the largest possible area.\n\nExample: `[1, 8, 6, 2, 5, 4, 8, 3, 7]` → `49`.",
      "max_area/maxArea(heights: list[int])", "int",
      [[[1, 8, 6, 2, 5, 4, 8, 3, 7]], [[1, 1]], [[4, 3, 2, 1, 4]], [[1, 2, 1]], [[2, 3, 10, 5, 7, 8, 9]]],
      "def max_area(heights: list[int]) -> int:\n    i, j, best = 0, len(heights) - 1, 0\n    while i < j:\n        best = max(best, min(heights[i], heights[j]) * (j - i))\n        if heights[i] < heights[j]:\n            i += 1\n        else:\n            j -= 1\n    return best\n",
      r'''class Solution {
    public static int maxArea(List<Integer> h) {
        int i = 0, j = h.size() - 1, best = 0;
        while (i < j) {
            best = Math.max(best, Math.min(h.get(i), h.get(j)) * (j - i));
            if (h.get(i) < h.get(j)) i++; else j--;
        }
        return best;
    }
}
'''),
    P("sort-colors", "Sort 0s, 1s and 2s", I, "The Dutch national flag problem in one pass.",
      "`nums` contains only `0`, `1` and `2`. Return them sorted. The interview answer is a single pass with three pointers, without a sort function.\n\nExample: `[2, 0, 2, 1, 1, 0]` → `[0, 0, 1, 1, 2, 2]`.",
      "sort_colors/sortColors(nums: list[int])", "list[int]",
      [[[2, 0, 2, 1, 1, 0]], [[2, 0, 1]], [[]], [[1]], [[2, 2, 2, 0]], [[1, 0, 1, 0, 2, 1]]],
      "def sort_colors(nums: list[int]) -> list[int]:\n    a = list(nums)\n    lo, mid, hi = 0, 0, len(a) - 1\n    while mid <= hi:\n        if a[mid] == 0:\n            a[lo], a[mid] = a[mid], a[lo]\n            lo += 1\n            mid += 1\n        elif a[mid] == 1:\n            mid += 1\n        else:\n            a[mid], a[hi] = a[hi], a[mid]\n            hi -= 1\n    return a\n",
      r'''class Solution {
    public static List<Integer> sortColors(List<Integer> nums) {
        List<Integer> a = new ArrayList<>(nums);
        int lo = 0, mid = 0, hi = a.size() - 1;
        while (mid <= hi) {
            if (a.get(mid) == 0) Collections.swap(a, lo++, mid++);
            else if (a.get(mid) == 1) mid++;
            else Collections.swap(a, mid, hi--);
        }
        return a;
    }
}
'''),
    P("subarray-sum-equals-k", "Subarrays that sum to k", I, "Count contiguous parts with a given sum.",
      "Return how many contiguous, non-empty parts of `nums` add up to exactly `k`. Numbers can be negative, so use prefix sums.\n\nExample: `[1, 1, 1], 2` → `2`.",
      "count_subarrays/countSubarrays(nums: list[int]; k: int)", "int",
      [[[1, 1, 1], 2], [[1, 2, 3], 3], [[], 0], [[1, -1, 0], 0], [[3, 4, 7, 2, -3, 1, 4, 2], 7], [[0, 0, 0], 0]],
      "def count_subarrays(nums: list[int], k: int) -> int:\n    seen, total, count = {0: 1}, 0, 0\n    for n in nums:\n        total += n\n        count += seen.get(total - k, 0)\n        seen[total] = seen.get(total, 0) + 1\n    return count\n",
      r'''class Solution {
    public static int countSubarrays(List<Integer> nums, int k) {
        Map<Integer, Integer> seen = new HashMap<>();
        seen.put(0, 1);
        int total = 0, count = 0;
        for (int n : nums) { total += n; count += seen.getOrDefault(total - k, 0); seen.merge(total, 1, Integer::sum); }
        return count;
    }
}
'''),
    P("longest-consecutive-sequence", "Longest consecutive sequence", I, "Longest run of consecutive values, in O(n).",
      "Return the length of the longest run of consecutive integers that can be formed from `nums` (order in the list doesn't matter).\n\nExample: `[100, 4, 200, 1, 3, 2]` → `4` (1, 2, 3, 4).",
      "longest_run/longestRun(nums: list[int])", "int",
      [[[100, 4, 200, 1, 3, 2]], [[]], [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], [[1, 2, 0, 1]], [[9]], [[-2, -1, 5, 6, 7, 8]]],
      "def longest_run(nums: list[int]) -> int:\n    values, best = set(nums), 0\n    for n in values:\n        if n - 1 not in values:\n            length = 1\n            while n + length in values:\n                length += 1\n            best = max(best, length)\n    return best\n",
      r'''class Solution {
    public static int longestRun(List<Integer> nums) {
        Set<Integer> values = new HashSet<>(nums);
        int best = 0;
        for (int n : values) {
            if (values.contains(n - 1)) continue;
            int len = 1;
            while (values.contains(n + len)) len++;
            best = Math.max(best, len);
        }
        return best;
    }
}
'''),
    P("kth-largest-element", "Kth largest element", I, "The k-th largest value (counting duplicates).",
      "Return the `k`-th largest element of `nums` in sorted order (duplicates count separately). 1 ≤ k ≤ len(nums). A min-heap of size k is the classic answer.\n\nExample: `[3, 2, 1, 5, 6, 4], 2` → `5`.",
      "kth_largest/kthLargest(nums: list[int]; k: int)", "int",
      [[[3, 2, 1, 5, 6, 4], 2], [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], [[1], 1], [[7, 7, 7], 2], [[-1, -5, 0], 3]],
      "import heapq\n\ndef kth_largest(nums: list[int], k: int) -> int:\n    heap = []\n    for n in nums:\n        heapq.heappush(heap, n)\n        if len(heap) > k:\n            heapq.heappop(heap)\n    return heap[0]\n",
      r'''class Solution {
    public static int kthLargest(List<Integer> nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int n : nums) { heap.add(n); if (heap.size() > k) heap.poll(); }
        return heap.peek();
    }
}
'''),
    P("top-k-frequent-numbers", "Top k frequent numbers", I, "The k numbers that appear most often.",
      "Return the `k` most frequent numbers in `nums`, most frequent first. Break ties by the smaller number first.\n\nExample: `[1, 1, 1, 2, 2, 3], 2` → `[1, 2]`.",
      "top_k/topK(nums: list[int]; k: int)", "list[int]",
      [[[1, 1, 1, 2, 2, 3], 2], [[1], 1], [[4, 4, 5, 5, 6], 2], [[3, 1, 2], 3], [[-1, -1, 2, 2, 2, 0], 1]],
      "def top_k(nums: list[int], k: int) -> list[int]:\n    counts = {}\n    for n in nums:\n        counts[n] = counts.get(n, 0) + 1\n    return sorted(counts, key=lambda n: (-counts[n], n))[:k]\n",
      r'''class Solution {
    public static List<Integer> topK(List<Integer> nums, int k) {
        Map<Integer, Integer> counts = new HashMap<>();
        for (int n : nums) counts.merge(n, 1, Integer::sum);
        List<Integer> order = new ArrayList<>(counts.keySet());
        order.sort((a, b) -> counts.get(a).equals(counts.get(b)) ? Integer.compare(a, b) : counts.get(b) - counts.get(a));
        return order.subList(0, k);
    }
}
'''),
    P("remove-duplicates-from-sorted-list", "Remove duplicates from a sorted list", I, "In-place de-duplication with two pointers.",
      "`nums` is sorted ascending. Return the list with each value kept once, using the two-pointer technique (write index + read index) in the interview version.\n\nExample: `[0, 0, 1, 1, 1, 2, 2, 3]` → `[0, 1, 2, 3]`.",
      "dedupe_sorted/dedupeSorted(nums: list[int])", "list[int]",
      [[[0, 0, 1, 1, 1, 2, 2, 3]], [[]], [[1]], [[2, 2, 2]], [[-3, -3, -1, 0, 0, 5]]],
      "def dedupe_sorted(nums: list[int]) -> list[int]:\n    a = list(nums)\n    w = 0\n    for r in range(len(a)):\n        if r == 0 or a[r] != a[w - 1]:\n            a[w] = a[r]\n            w += 1\n    return a[:w]\n",
      r'''class Solution {
    public static List<Integer> dedupeSorted(List<Integer> nums) {
        List<Integer> out = new ArrayList<>();
        for (int n : nums) if (out.isEmpty() || out.get(out.size() - 1) != n) out.add(n);
        return out;
    }
}
'''),
    P("find-the-missing-and-repeated", "Missing and repeated number", I, "One number from 1..n is missing and one appears twice.",
      "`nums` should contain each number from `1` to `n` exactly once (n = its length), but one number is missing and another appears twice. Return `[repeated, missing]`.\n\nExample: `[3, 1, 2, 5, 3]` → `[3, 4]`.",
      "missing_and_repeated/missingAndRepeated(nums: list[int])", "list[int]",
      [[[3, 1, 2, 5, 3]], [[1, 1]], [[2, 2]], [[4, 3, 6, 2, 1, 1]], [[1, 2, 3, 4, 4]]],
      "def missing_and_repeated(nums: list[int]) -> list[int]:\n    seen = set()\n    repeated = 0\n    for n in nums:\n        if n in seen:\n            repeated = n\n        seen.add(n)\n    missing = next(i for i in range(1, len(nums) + 1) if i not in seen)\n    return [repeated, missing]\n",
      r'''class Solution {
    public static List<Integer> missingAndRepeated(List<Integer> nums) {
        boolean[] seen = new boolean[nums.size() + 1];
        int repeated = 0, missing = 0;
        for (int n : nums) { if (seen[n]) repeated = n; seen[n] = true; }
        for (int i = 1; i <= nums.size(); i++) if (!seen[i]) { missing = i; break; }
        return List.of(repeated, missing);
    }
}
'''),
    P("leaders-in-an-array", "Leaders in an array", I, "Elements greater than everything to their right.",
      "An element is a leader if it is strictly greater than every element to its right. The last element is always a leader. Return the leaders in their original order.\n\nExample: `[16, 17, 4, 3, 5, 2]` → `[17, 5, 2]`.",
      "leaders/leaders(nums: list[int])", "list[int]",
      [[[16, 17, 4, 3, 5, 2]], [[1, 2, 3]], [[]], [[5, 5, 5]], [[9, 8, 7]]],
      "def leaders(nums: list[int]) -> list[int]:\n    out, best = [], None\n    for n in reversed(nums):\n        if best is None or n > best:\n            out.append(n)\n            best = n\n    return out[::-1]\n",
      r'''class Solution {
    public static List<Integer> leaders(List<Integer> nums) {
        LinkedList<Integer> out = new LinkedList<>();
        Integer best = null;
        for (int i = nums.size() - 1; i >= 0; i--) {
            int n = nums.get(i);
            if (best == null || n > best) { out.addFirst(n); best = n; }
        }
        return out;
    }
}
'''),
    P("pairs-with-difference", "Pairs with a given difference", I, "Count unique pairs whose difference is k.",
      "Return how many **unique** pairs of values `(a, b)` from `nums` satisfy `b - a = k` (k ≥ 0). For `k = 0`, a value counts if it appears at least twice.\n\nExample: `[3, 1, 4, 1, 5], 2` → `2` (pairs (1,3) and (3,5)).",
      "pairs_with_diff/pairsWithDiff(nums: list[int]; k: int)", "int",
      [[[3, 1, 4, 1, 5], 2], [[1, 2, 3, 4, 5], 1], [[1, 3, 1, 5, 4], 0], [[], 1], [[1, 1, 1], 0], [[-1, -3, 1], 2]],
      "def pairs_with_diff(nums: list[int], k: int) -> int:\n    counts = {}\n    for n in nums:\n        counts[n] = counts.get(n, 0) + 1\n    if k == 0:\n        return sum(1 for c in counts.values() if c > 1)\n    return sum(1 for n in counts if n + k in counts)\n",
      r'''class Solution {
    public static int pairsWithDiff(List<Integer> nums, int k) {
        Map<Integer, Integer> counts = new HashMap<>();
        for (int n : nums) counts.merge(n, 1, Integer::sum);
        int total = 0;
        for (Map.Entry<Integer, Integer> e : counts.entrySet()) {
            if (k == 0 ? e.getValue() > 1 : counts.containsKey(e.getKey() + k)) total++;
        }
        return total;
    }
}
'''),

    # ───────────── Sliding window ─────────────
    P("max-sum-of-k-consecutive", "Max sum of k consecutive numbers", I, "Fixed-size sliding window.",
      "Return the largest sum of any `k` consecutive numbers in `nums` (1 ≤ k ≤ len(nums)).\n\nExample: `[2, 1, 5, 1, 3, 2], 3` → `9` (5 + 1 + 3).",
      "max_window_sum/maxWindowSum(nums: list[int]; k: int)", "int",
      [[[2, 1, 5, 1, 3, 2], 3], [[5], 1], [[-1, -2, -3], 2], [[1, 2, 3, 4], 4], [[4, -1, 4, -1, 4], 2]],
      "def max_window_sum(nums: list[int], k: int) -> int:\n    window = sum(nums[:k])\n    best = window\n    for i in range(k, len(nums)):\n        window += nums[i] - nums[i - k]\n        best = max(best, window)\n    return best\n",
      r'''class Solution {
    public static int maxWindowSum(List<Integer> nums, int k) {
        int window = 0;
        for (int i = 0; i < k; i++) window += nums.get(i);
        int best = window;
        for (int i = k; i < nums.size(); i++) { window += nums.get(i) - nums.get(i - k); best = Math.max(best, window); }
        return best;
    }
}
'''),
    P("shortest-subarray-with-sum", "Shortest subarray with a minimum sum", I, "Smallest window whose sum reaches a target.",
      "All numbers in `nums` are positive. Return the length of the shortest contiguous part whose sum is **at least** `target`, or `0` if none exists.\n\nExample: `7, [2, 3, 1, 2, 4, 3]` → `2` ([4, 3]).",
      "min_window_len/minWindowLen(target: int; nums: list[int])", "int",
      [[7, [2, 3, 1, 2, 4, 3]], [4, [1, 4, 4]], [11, [1, 1, 1, 1, 1]], [1, []], [15, [5, 1, 3, 5, 10, 7, 4, 9, 2, 8]]],
      "def min_window_len(target: int, nums: list[int]) -> int:\n    best, total, left = 0, 0, 0\n    for right, n in enumerate(nums):\n        total += n\n        while total >= target:\n            size = right - left + 1\n            best = size if best == 0 else min(best, size)\n            total -= nums[left]\n            left += 1\n    return best\n",
      r'''class Solution {
    public static int minWindowLen(int target, List<Integer> nums) {
        int best = 0, total = 0, left = 0;
        for (int right = 0; right < nums.size(); right++) {
            total += nums.get(right);
            while (total >= target) {
                int size = right - left + 1;
                best = best == 0 ? size : Math.min(best, size);
                total -= nums.get(left++);
            }
        }
        return best;
    }
}
'''),
    P("character-replacement", "Longest repeating character replacement", I, "Longest same-letter run after k changes.",
      "`s` has upper-case letters. You may change at most `k` characters to any other letter. Return the length of the longest substring that can become all the same letter.\n\nExample: `\"AABABBA\", 1` → `4`.",
      "longest_replace/longestReplace(s: str; k: int)", "int",
      [["AABABBA", 1], ["ABAB", 2], ["", 2], ["AAAA", 0], ["ABCDE", 1], ["ABBB", 0]],
      "def longest_replace(s: str, k: int) -> int:\n    counts, best_count, left, best = {}, 0, 0, 0\n    for right, c in enumerate(s):\n        counts[c] = counts.get(c, 0) + 1\n        best_count = max(best_count, counts[c])\n        while right - left + 1 - best_count > k:\n            counts[s[left]] -= 1\n            left += 1\n        best = max(best, right - left + 1)\n    return best\n",
      r'''class Solution {
    public static int longestReplace(String s, int k) {
        int[] counts = new int[26];
        int bestCount = 0, left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            bestCount = Math.max(bestCount, ++counts[s.charAt(right) - 'A']);
            while (right - left + 1 - bestCount > k) counts[s.charAt(left++) - 'A']--;
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}
'''),
    P("find-all-anagrams", "Find all anagram positions", I, "Where do anagrams of a word start?",
      "Return the starting indexes of every substring of `s` that is an anagram of `p` (lower-case letters), in ascending order.\n\nExample: `\"cbaebabacd\", \"abc\"` → `[0, 6]`.",
      "anagram_starts/anagramStarts(s: str; p: str)", "list[int]",
      [["cbaebabacd", "abc"], ["abab", "ab"], ["", "a"], ["a", "ab"], ["aaaa", "aa"], ["testtset", "tset"]],
      "def anagram_starts(s: str, p: str) -> list[int]:\n    if len(p) > len(s):\n        return []\n    need = [0] * 26\n    have = [0] * 26\n    for c in p:\n        need[ord(c) - 97] += 1\n    out = []\n    for i, c in enumerate(s):\n        have[ord(c) - 97] += 1\n        if i >= len(p):\n            have[ord(s[i - len(p)]) - 97] -= 1\n        if have == need:\n            out.append(i - len(p) + 1)\n    return out\n",
      r'''class Solution {
    public static List<Integer> anagramStarts(String s, String p) {
        List<Integer> out = new ArrayList<>();
        if (p.length() > s.length()) return out;
        int[] need = new int[26], have = new int[26];
        for (char c : p.toCharArray()) need[c - 'a']++;
        for (int i = 0; i < s.length(); i++) {
            have[s.charAt(i) - 'a']++;
            if (i >= p.length()) have[s.charAt(i - p.length()) - 'a']--;
            if (Arrays.equals(have, need)) out.add(i - p.length() + 1);
        }
        return out;
    }
}
'''),
    P("requests-over-rate-limit", "Requests over a rate limit", I, "How many requests would a sliding-window rate limiter reject?",
      "An API allows at most `limit` requests in any window of `window` seconds: a request at time `t` is accepted if fewer than `limit` **accepted** requests happened in `(t - window, t]`. `times` are request times in seconds, in ascending order. Return how many requests are rejected.\n\nExample: `[1, 2, 3, 4, 11], 3, 10` → `1` (the request at 4).",
      "rejected_requests/rejectedRequests(times: list[int]; limit: int; window: int)", "int",
      [[[1, 2, 3, 4, 11], 3, 10], [[], 5, 10], [[1, 1, 1, 1], 2, 1], [[0, 5, 10, 15], 1, 5], [[1, 2, 3, 11, 12, 13, 14], 3, 10]],
      "from collections import deque\n\ndef rejected_requests(times: list[int], limit: int, window: int) -> int:\n    accepted, rejected = deque(), 0\n    for t in times:\n        while accepted and accepted[0] <= t - window:\n            accepted.popleft()\n        if len(accepted) < limit:\n            accepted.append(t)\n        else:\n            rejected += 1\n    return rejected\n",
      r'''class Solution {
    public static int rejectedRequests(List<Integer> times, int limit, int window) {
        ArrayDeque<Integer> accepted = new ArrayDeque<>();
        int rejected = 0;
        for (int t : times) {
            while (!accepted.isEmpty() && accepted.peekFirst() <= t - window) accepted.pollFirst();
            if (accepted.size() < limit) accepted.addLast(t); else rejected++;
        }
        return rejected;
    }
}
'''),

    # ───────────── Stacks ─────────────
    P("evaluate-reverse-polish", "Evaluate reverse Polish notation", I, "Calculate 2 1 + 3 * with a stack.",
      "`tokens` is an expression in reverse Polish notation using `+ - * /` and integers. Division truncates toward zero. Return the result.\n\nExample: `[\"2\", \"1\", \"+\", \"3\", \"*\"]` → `9`.",
      "eval_rpn/evalRpn(tokens: list[str])", "int",
      [[["2", "1", "+", "3", "*"]], [["4", "13", "5", "/", "+"]], [["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]], [["7"]], [["3", "-4", "-"]], [["-7", "2", "/"]]],
      "def eval_rpn(tokens: list[str]) -> int:\n    stack = []\n    for t in tokens:\n        if t in ('+', '-', '*', '/'):\n            b, a = stack.pop(), stack.pop()\n            if t == '+':\n                stack.append(a + b)\n            elif t == '-':\n                stack.append(a - b)\n            elif t == '*':\n                stack.append(a * b)\n            else:\n                stack.append(int(a / b))\n        else:\n            stack.append(int(t))\n    return stack[0]\n",
      r'''class Solution {
    public static int evalRpn(List<String> tokens) {
        Deque<Integer> stack = new ArrayDeque<>();
        for (String t : tokens) {
            switch (t) {
                case "+" -> { int b = stack.pop(), a = stack.pop(); stack.push(a + b); }
                case "-" -> { int b = stack.pop(), a = stack.pop(); stack.push(a - b); }
                case "*" -> { int b = stack.pop(), a = stack.pop(); stack.push(a * b); }
                case "/" -> { int b = stack.pop(), a = stack.pop(); stack.push(a / b); }
                default -> stack.push(Integer.parseInt(t));
            }
        }
        return stack.pop();
    }
}
'''),
    P("daily-temperatures", "Days until a warmer day", I, "Monotonic stack: wait time for a higher value.",
      "For each day in `temps`, return how many days you have to wait for a strictly warmer day, or `0` if none comes.\n\nExample: `[73, 74, 75, 71, 69, 72, 76, 73]` → `[1, 1, 4, 2, 1, 1, 0, 0]`.",
      "days_until_warmer/daysUntilWarmer(temps: list[int])", "list[int]",
      [[[73, 74, 75, 71, 69, 72, 76, 73]], [[30, 40, 50, 60]], [[30, 60, 90]], [[]], [[50, 50, 50]], [[90, 80, 70, 100]]],
      "def days_until_warmer(temps: list[int]) -> list[int]:\n    out = [0] * len(temps)\n    stack = []\n    for i, t in enumerate(temps):\n        while stack and temps[stack[-1]] < t:\n            j = stack.pop()\n            out[j] = i - j\n        stack.append(i)\n    return out\n",
      r'''class Solution {
    public static List<Integer> daysUntilWarmer(List<Integer> temps) {
        Integer[] out = new Integer[temps.size()];
        Arrays.fill(out, 0);
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < temps.size(); i++) {
            while (!stack.isEmpty() && temps.get(stack.peek()) < temps.get(i)) { int j = stack.pop(); out[j] = i - j; }
            stack.push(i);
        }
        return new ArrayList<>(Arrays.asList(out));
    }
}
'''),
    P("next-greater-element", "Next greater element", I, "The first bigger value to the right.",
      "For each element of `nums`, return the first element to its right that is strictly greater, or `-1` if there is none.\n\nExample: `[4, 5, 2, 25]` → `[5, 25, 25, -1]`.",
      "next_greater/nextGreater(nums: list[int])", "list[int]",
      [[[4, 5, 2, 25]], [[13, 7, 6, 12]], [[]], [[1]], [[3, 3, 3]], [[1, 3, 2, 4]]],
      "def next_greater(nums: list[int]) -> list[int]:\n    out = [-1] * len(nums)\n    stack = []\n    for i, n in enumerate(nums):\n        while stack and nums[stack[-1]] < n:\n            out[stack.pop()] = n\n        stack.append(i)\n    return out\n",
      r'''class Solution {
    public static List<Integer> nextGreater(List<Integer> nums) {
        Integer[] out = new Integer[nums.size()];
        Arrays.fill(out, -1);
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < nums.size(); i++) {
            while (!stack.isEmpty() && nums.get(stack.peek()) < nums.get(i)) out[stack.pop()] = nums.get(i);
            stack.push(i);
        }
        return new ArrayList<>(Arrays.asList(out));
    }
}
'''),
    P("simplify-file-path", "Simplify a file path", I, "Resolve . and .. in a Unix path.",
      "Return the simplest absolute path for the Unix-style absolute `path`: `.` means the current folder, `..` the parent (staying at `/` if already there), and repeated slashes count as one. No trailing slash except for root.\n\nExample: `\"/home//user/./docs/../tests/\"` → `\"/home/user/tests\"`.",
      "simplify_path/simplifyPath(path: str)", "str",
      [["/home//user/./docs/../tests/"], ["/../"], ["/"], ["/a/./b/../../c/"], ["/.../a/../b/c/../d/./"], ["//x//y//"]],
      "def simplify_path(path: str) -> str:\n    stack = []\n    for part in path.split('/'):\n        if part == '..':\n            if stack:\n                stack.pop()\n        elif part and part != '.':\n            stack.append(part)\n    return '/' + '/'.join(stack)\n",
      r'''class Solution {
    public static String simplifyPath(String path) {
        Deque<String> stack = new ArrayDeque<>();
        for (String part : path.split("/")) {
            if (part.equals("..")) { if (!stack.isEmpty()) stack.pollLast(); }
            else if (!part.isEmpty() && !part.equals(".")) stack.addLast(part);
        }
        return "/" + String.join("/", stack);
    }
}
'''),
    P("decode-nested-string", "Decode a nested string", I, "Expand 3[a2[c]] into accaccacc.",
      "`s` uses the rule `k[text]`, meaning `text` repeated `k` times; brackets can be nested. Letters outside brackets stay as they are. Return the decoded string.\n\nExample: `\"3[a2[c]]\"` → `\"accaccacc\"`.",
      "decode_string/decodeString(s: str)", "str",
      [["3[a2[c]]"], ["3[a]2[bc]"], ["2[abc]3[cd]ef"], ["abc"], [""], ["10[x]"]],
      "def decode_string(s: str) -> str:\n    stack, cur, num = [], '', 0\n    for c in s:\n        if c.isdigit():\n            num = num * 10 + int(c)\n        elif c == '[':\n            stack.append((cur, num))\n            cur, num = '', 0\n        elif c == ']':\n            prev, k = stack.pop()\n            cur = prev + cur * k\n        else:\n            cur += c\n    return cur\n",
      r'''class Solution {
    public static String decodeString(String s) {
        Deque<StringBuilder> strs = new ArrayDeque<>();
        Deque<Integer> nums = new ArrayDeque<>();
        StringBuilder cur = new StringBuilder();
        int num = 0;
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) num = num * 10 + (c - '0');
            else if (c == '[') { strs.push(cur); nums.push(num); cur = new StringBuilder(); num = 0; }
            else if (c == ']') { StringBuilder prev = strs.pop(); prev.append(cur.toString().repeat(nums.pop())); cur = prev; }
            else cur.append(c);
        }
        return cur.toString();
    }
}
'''),
    P("remove-adjacent-duplicates", "Remove adjacent duplicates", I, "Repeatedly delete pairs of equal neighbours.",
      "Repeatedly remove two adjacent equal characters from `s` until none are left. Return the final string.\n\nExample: `\"abbaca\"` → `\"ca\"`.",
      "remove_pairs/removePairs(s: str)", "str",
      [["abbaca"], ["azxxzy"], [""], ["aa"], ["abc"], ["aabbccdd"]],
      "def remove_pairs(s: str) -> str:\n    stack = []\n    for c in s:\n        if stack and stack[-1] == c:\n            stack.pop()\n        else:\n            stack.append(c)\n    return ''.join(stack)\n",
      r'''class Solution {
    public static String removePairs(String s) {
        StringBuilder stack = new StringBuilder();
        for (char c : s.toCharArray()) {
            int n = stack.length();
            if (n > 0 && stack.charAt(n - 1) == c) stack.deleteCharAt(n - 1); else stack.append(c);
        }
        return stack.toString();
    }
}
'''),

    # ───────────── Matrices ─────────────
    P("rotate-matrix", "Rotate a matrix 90°", I, "Rotate a square matrix clockwise.",
      "Return the square `matrix` rotated 90 degrees clockwise. The interview version does it in place: transpose, then reverse each row.\n\nExample: `[[1,2],[3,4]]` → `[[3,1],[4,2]]`.",
      "rotate_matrix/rotateMatrix(matrix: list[list[int]])", "list[list[int]]",
      [[[[1, 2], [3, 4]]], [[[1]]], [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]]],
      "def rotate_matrix(matrix: list[list[int]]) -> list[list[int]]:\n    return [list(row)[::-1] for row in zip(*matrix)]\n",
      r'''class Solution {
    public static List<List<Integer>> rotateMatrix(List<List<Integer>> m) {
        int n = m.size();
        List<List<Integer>> out = new ArrayList<>();
        for (int j = 0; j < n; j++) {
            List<Integer> row = new ArrayList<>();
            for (int i = n - 1; i >= 0; i--) row.add(m.get(i).get(j));
            out.add(row);
        }
        return out;
    }
}
'''),
    P("spiral-order", "Spiral order", I, "Read a matrix in a clockwise spiral.",
      "Return all elements of `matrix` in clockwise spiral order, starting at the top-left. The matrix may be rectangular.\n\nExample: `[[1,2,3],[4,5,6],[7,8,9]]` → `[1, 2, 3, 6, 9, 8, 7, 4, 5]`.",
      "spiral/spiral(matrix: list[list[int]])", "list[int]",
      [[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], [[[1]]], [[[1], [2], [3]]], [[[1, 2], [3, 4], [5, 6]]]],
      "def spiral(matrix: list[list[int]]) -> list[int]:\n    out = []\n    m = [list(r) for r in matrix]\n    while m:\n        out += m.pop(0)\n        m = [list(r) for r in zip(*m)][::-1]\n    return out\n",
      r'''class Solution {
    public static List<Integer> spiral(List<List<Integer>> m) {
        List<Integer> out = new ArrayList<>();
        int top = 0, bottom = m.size() - 1, left = 0, right = m.get(0).size() - 1;
        while (top <= bottom && left <= right) {
            for (int j = left; j <= right; j++) out.add(m.get(top).get(j));
            top++;
            for (int i = top; i <= bottom; i++) out.add(m.get(i).get(right));
            right--;
            if (top <= bottom) { for (int j = right; j >= left; j--) out.add(m.get(bottom).get(j)); bottom--; }
            if (left <= right) { for (int i = bottom; i >= top; i--) out.add(m.get(i).get(left)); left++; }
        }
        return out;
    }
}
'''),
    P("set-matrix-zeroes", "Set matrix zeroes", I, "Zero the whole row and column of every 0.",
      "If an element of `matrix` is `0`, set its entire row and column to `0`. Use the original zeros only (zeros you create don't spread). Return the result.\n\nExample: `[[1,1,1],[1,0,1],[1,1,1]]` → `[[1,0,1],[0,0,0],[1,0,1]]`.",
      "set_zeroes/setZeroes(matrix: list[list[int]])", "list[list[int]]",
      [[[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], [[[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]], [[[1]]], [[[0]]], [[[1, 2], [3, 0], [5, 6]]]],
      "def set_zeroes(matrix: list[list[int]]) -> list[list[int]]:\n    rows = {i for i, r in enumerate(matrix) for v in r if v == 0}\n    cols = {j for r in matrix for j, v in enumerate(r) if v == 0}\n    return [[0 if i in rows or j in cols else v for j, v in enumerate(r)] for i, r in enumerate(matrix)]\n",
      r'''class Solution {
    public static List<List<Integer>> setZeroes(List<List<Integer>> m) {
        Set<Integer> rows = new HashSet<>(), cols = new HashSet<>();
        for (int i = 0; i < m.size(); i++)
            for (int j = 0; j < m.get(i).size(); j++) if (m.get(i).get(j) == 0) { rows.add(i); cols.add(j); }
        List<List<Integer>> out = new ArrayList<>();
        for (int i = 0; i < m.size(); i++) {
            List<Integer> row = new ArrayList<>();
            for (int j = 0; j < m.get(i).size(); j++) row.add(rows.contains(i) || cols.contains(j) ? 0 : m.get(i).get(j));
            out.add(row);
        }
        return out;
    }
}
'''),
    P("search-a-sorted-matrix", "Search a sorted matrix", I, "Find a value in a row- and column-sorted grid.",
      "Each row of `matrix` is sorted left to right and each column top to bottom. Return `true` if `target` is in it. Start at the top-right corner and move left or down.\n\nExample: `[[1,4,7],[2,5,8],[3,6,9]], 5` → `true`.",
      "search_matrix/searchMatrix(matrix: list[list[int]]; target: int)", "bool",
      [[[[1, 4, 7], [2, 5, 8], [3, 6, 9]], 5], [[[1, 4, 7], [2, 5, 8], [3, 6, 9]], 10], [[[1]], 1], [[[1, 3]], 2], [[[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]], 20]],
      "def search_matrix(matrix: list[list[int]], target: int) -> bool:\n    i, j = 0, len(matrix[0]) - 1\n    while i < len(matrix) and j >= 0:\n        v = matrix[i][j]\n        if v == target:\n            return True\n        if v > target:\n            j -= 1\n        else:\n            i += 1\n    return False\n",
      r'''class Solution {
    public static boolean searchMatrix(List<List<Integer>> m, int target) {
        int i = 0, j = m.get(0).size() - 1;
        while (i < m.size() && j >= 0) {
            int v = m.get(i).get(j);
            if (v == target) return true;
            if (v > target) j--; else i++;
        }
        return false;
    }
}
'''),
    P("count-islands", "Count islands", I, "Count groups of connected land cells.",
      "`grid` is a list of strings of `'1'` (land) and `'0'` (water). Land cells connected horizontally or vertically form one island. Return the number of islands.\n\nExample: `[\"11000\", \"11000\", \"00100\", \"00011\"]` → `3`.",
      "count_islands/countIslands(grid: list[str])", "int",
      [[["11000", "11000", "00100", "00011"]], [["11110", "11010", "11000", "00000"]], [["0"]], [["1"]], [["101", "010", "101"]], [["111", "101", "111"]]],
      "def count_islands(grid: list[str]) -> int:\n    seen = set()\n    rows, cols = len(grid), len(grid[0])\n    def sink(r, c):\n        stack = [(r, c)]\n        while stack:\n            r, c = stack.pop()\n            if 0 <= r < rows and 0 <= c < cols and grid[r][c] == '1' and (r, c) not in seen:\n                seen.add((r, c))\n                stack += [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]\n    count = 0\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] == '1' and (r, c) not in seen:\n                count += 1\n                sink(r, c)\n    return count\n",
      r'''class Solution {
    public static int countIslands(List<String> grid) {
        int rows = grid.size(), cols = grid.get(0).length(), count = 0;
        boolean[][] seen = new boolean[rows][cols];
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) {
                if (grid.get(r).charAt(c) != '1' || seen[r][c]) continue;
                count++;
                Deque<int[]> stack = new ArrayDeque<>();
                stack.push(new int[]{r, c});
                while (!stack.isEmpty()) {
                    int[] p = stack.pop();
                    int i = p[0], j = p[1];
                    if (i < 0 || j < 0 || i >= rows || j >= cols || seen[i][j] || grid.get(i).charAt(j) != '1') continue;
                    seen[i][j] = true;
                    stack.push(new int[]{i + 1, j}); stack.push(new int[]{i - 1, j});
                    stack.push(new int[]{i, j + 1}); stack.push(new int[]{i, j - 1});
                }
            }
        return count;
    }
}
'''),
    P("valid-sudoku", "Valid Sudoku", I, "Check a partly filled Sudoku board for rule breaks.",
      "`board` is 9 strings of 9 characters: digits `1`–`9` or `.` for empty. Return `true` if no row, column or 3×3 box contains the same digit twice. (The board doesn't need to be solvable.)\n\nExample: a board with two `5`s in the first row → `false`.",
      "valid_sudoku/validSudoku(board: list[str])", "bool",
      [[["53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"]],
       [["53..7..5.", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"]],
       [["........."] * 9],
       [["83..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"]],
       [["5........", ".5.......", "........."] + ["........."] * 6]],
      "def valid_sudoku(board: list[str]) -> bool:\n    seen = set()\n    for r in range(9):\n        for c in range(9):\n            v = board[r][c]\n            if v == '.':\n                continue\n            keys = [('row', r, v), ('col', c, v), ('box', r // 3, c // 3, v)]\n            if any(k in seen for k in keys):\n                return False\n            seen.update(keys)\n    return True\n",
      r'''class Solution {
    public static boolean validSudoku(List<String> board) {
        Set<String> seen = new HashSet<>();
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++) {
                char v = board.get(r).charAt(c);
                if (v == '.') continue;
                if (!seen.add("r" + r + v) || !seen.add("c" + c + v) || !seen.add("b" + r / 3 + c / 3 + v)) return false;
            }
        return true;
    }
}
'''),

    # ───────────── Binary search ─────────────
    P("search-rotated-sorted-list", "Search a rotated sorted list", I, "Binary search after an unknown rotation.",
      "`nums` was sorted ascending with distinct values, then rotated at an unknown point (e.g. `[4,5,6,7,0,1,2]`). Return the index of `target`, or `-1`, in O(log n).\n\nExample: `[4, 5, 6, 7, 0, 1, 2], 0` → `4`.",
      "search_rotated/searchRotated(nums: list[int]; target: int)", "int",
      [[[4, 5, 6, 7, 0, 1, 2], 0], [[4, 5, 6, 7, 0, 1, 2], 3], [[1], 0], [[1], 1], [[3, 1], 1], [[5, 1, 3], 5], [[6, 7, 1, 2, 3, 4, 5], 7]],
      "def search_rotated(nums: list[int], target: int) -> int:\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[lo] <= nums[mid]:\n            if nums[lo] <= target < nums[mid]:\n                hi = mid - 1\n            else:\n                lo = mid + 1\n        else:\n            if nums[mid] < target <= nums[hi]:\n                lo = mid + 1\n            else:\n                hi = mid - 1\n    return -1\n",
      r'''class Solution {
    public static int searchRotated(List<Integer> a, int target) {
        int lo = 0, hi = a.size() - 1;
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1;
            if (a.get(mid) == target) return mid;
            if (a.get(lo) <= a.get(mid)) {
                if (a.get(lo) <= target && target < a.get(mid)) hi = mid - 1; else lo = mid + 1;
            } else {
                if (a.get(mid) < target && target <= a.get(hi)) lo = mid + 1; else hi = mid - 1;
            }
        }
        return -1;
    }
}
'''),
    P("first-and-last-position", "First and last position", I, "Where does a value start and end in a sorted list?",
      "`nums` is sorted ascending. Return `[first, last]` indexes of `target`, or `[-1, -1]` if it's absent. Use two binary searches.\n\nExample: `[5, 7, 7, 8, 8, 10], 8` → `[3, 4]`.",
      "search_range/searchRange(nums: list[int]; target: int)", "list[int]",
      [[[5, 7, 7, 8, 8, 10], 8], [[5, 7, 7, 8, 8, 10], 6], [[], 0], [[1], 1], [[2, 2, 2, 2], 2], [[1, 2, 3], 3]],
      "from bisect import bisect_left, bisect_right\n\ndef search_range(nums: list[int], target: int) -> list[int]:\n    lo = bisect_left(nums, target)\n    if lo == len(nums) or nums[lo] != target:\n        return [-1, -1]\n    return [lo, bisect_right(nums, target) - 1]\n",
      r'''class Solution {
    static int bound(List<Integer> a, int target, boolean upper) {
        int lo = 0, hi = a.size();
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a.get(mid) < target || (upper && a.get(mid) == target)) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
    public static List<Integer> searchRange(List<Integer> nums, int target) {
        int lo = bound(nums, target, false);
        if (lo == nums.size() || nums.get(lo) != target) return List.of(-1, -1);
        return List.of(lo, bound(nums, target, true) - 1);
    }
}
'''),
    P("peak-of-a-mountain", "Peak of a mountain list", I, "Binary search for the top of a rise-then-fall list.",
      "`nums` strictly increases to a single peak, then strictly decreases (at least 3 elements). Return the index of the peak in O(log n).\n\nExample: `[0, 2, 5, 3, 1]` → `2`.",
      "peak_index/peakIndex(nums: list[int])", "int",
      [[[0, 2, 5, 3, 1]], [[0, 1, 0]], [[0, 10, 5, 2]], [[3, 5, 3, 2, 0]], [[1, 2, 3, 4, 5, 6, 1]]],
      "def peak_index(nums: list[int]) -> int:\n    lo, hi = 0, len(nums) - 1\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if nums[mid] < nums[mid + 1]:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo\n",
      r'''class Solution {
    public static int peakIndex(List<Integer> nums) {
        int lo = 0, hi = nums.size() - 1;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (nums.get(mid) < nums.get(mid + 1)) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
}
'''),
    P("minimum-in-rotated-list", "Minimum in a rotated sorted list", I, "Find the rotation point in O(log n).",
      "`nums` is a sorted list of distinct values rotated at an unknown point. Return the smallest value.\n\nExample: `[3, 4, 5, 1, 2]` → `1`.",
      "find_min/findMin(nums: list[int])", "int",
      [[[3, 4, 5, 1, 2]], [[4, 5, 6, 7, 0, 1, 2]], [[11, 13, 15, 17]], [[1]], [[2, 1]], [[5, 1, 2, 3, 4]]],
      "def find_min(nums: list[int]) -> int:\n    lo, hi = 0, len(nums) - 1\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if nums[mid] > nums[hi]:\n            lo = mid + 1\n        else:\n            hi = mid\n    return nums[lo]\n",
      r'''class Solution {
    public static int findMin(List<Integer> nums) {
        int lo = 0, hi = nums.size() - 1;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (nums.get(mid) > nums.get(hi)) lo = mid + 1; else hi = mid;
        }
        return nums.get(lo);
    }
}
'''),

    # ───────────── Recursion and backtracking ─────────────
    P("generate-parentheses", "Generate balanced parentheses", I, "Every valid combination of n pairs.",
      "Return every string of `n` pairs of parentheses that is correctly balanced, in any order (1 ≤ n ≤ 8).\n\nExample: `3` → `[\"((()))\", \"(()())\", \"(())()\", \"()(())\", \"()()()\"]`.",
      "generate_parens/generateParens(n: int)", "list[str]",
      [[3], [1], [2], [4], [6]],
      "def generate_parens(n: int) -> list[str]:\n    out = []\n    def build(s, opened, closed):\n        if len(s) == 2 * n:\n            out.append(s)\n            return\n        if opened < n:\n            build(s + '(', opened + 1, closed)\n        if closed < opened:\n            build(s + ')', opened, closed + 1)\n    build('', 0, 0)\n    return out\n",
      r'''class Solution {
    static void build(List<String> out, String s, int open, int close, int n) {
        if (s.length() == 2 * n) { out.add(s); return; }
        if (open < n) build(out, s + "(", open + 1, close, n);
        if (close < open) build(out, s + ")", open, close + 1, n);
    }
    public static List<String> generateParens(int n) {
        List<String> out = new ArrayList<>();
        build(out, "", 0, 0, n);
        return out;
    }
}
''', unordered=True),
    P("phone-letter-combinations", "Phone keypad letter combinations", I, "All words a phone number could spell.",
      "Each digit `2`–`9` maps to letters as on a phone keypad (2 = abc, 3 = def, 4 = ghi, 5 = jkl, 6 = mno, 7 = pqrs, 8 = tuv, 9 = wxyz). Return every letter combination `digits` could represent, in any order. Empty input gives an empty list.\n\nExample: `\"23\"` → `[\"ad\", \"ae\", \"af\", \"bd\", …, \"cf\"]` (9 combinations).",
      "letter_combinations/letterCombinations(digits: str)", "list[str]",
      [["23"], [""], ["2"], ["79"], ["234"]],
      "def letter_combinations(digits: str) -> list[str]:\n    if not digits:\n        return []\n    keys = {'2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'}\n    out = ['']\n    for d in digits:\n        out = [p + c for p in out for c in keys[d]]\n    return out\n",
      r'''class Solution {
    public static List<String> letterCombinations(String digits) {
        List<String> out = new ArrayList<>();
        if (digits.isEmpty()) return out;
        String[] keys = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
        out.add("");
        for (char d : digits.toCharArray()) {
            List<String> next = new ArrayList<>();
            for (String p : out) for (char c : keys[d - '0'].toCharArray()) next.add(p + c);
            out = next;
        }
        return out;
    }
}
''', unordered=True),
    P("all-subsets", "All subsets", I, "The power set of a list of distinct numbers.",
      "Return every subset of `nums` (distinct values), including the empty set. Each subset lists its numbers in ascending order; the subsets can be in any order.\n\nExample: `[1, 2, 3]` → `[[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]`.",
      "subsets/subsets(nums: list[int])", "list[list[int]]",
      [[[1, 2, 3]], [[]], [[0]], [[3, 1]], [[4, 2, 9, 7]]],
      "def subsets(nums: list[int]) -> list[list[int]]:\n    out = [[]]\n    for n in sorted(nums):\n        out += [s + [n] for s in out]\n    return out\n",
      r'''class Solution {
    public static List<List<Integer>> subsets(List<Integer> nums) {
        List<Integer> sorted = new ArrayList<>(nums);
        Collections.sort(sorted);
        List<List<Integer>> out = new ArrayList<>();
        out.add(new ArrayList<>());
        for (int n : sorted) {
            int size = out.size();
            for (int i = 0; i < size; i++) { List<Integer> s = new ArrayList<>(out.get(i)); s.add(n); out.add(s); }
        }
        return out;
    }
}
''', unordered=True),
    P("all-permutations", "All permutations", I, "Every ordering of a list of distinct numbers.",
      "Return every permutation of `nums` (distinct values, up to 7 of them), in any order.\n\nExample: `[1, 2, 3]` → `[[1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]]`.",
      "permutations/permutations(nums: list[int])", "list[list[int]]",
      [[[1, 2, 3]], [[0, 1]], [[1]], [[]], [[4, 5, 6, 7]]],
      "def permutations(nums: list[int]) -> list[list[int]]:\n    if not nums:\n        return [[]]\n    out = []\n    for i, n in enumerate(nums):\n        for rest in permutations(nums[:i] + nums[i + 1:]):\n            out.append([n] + rest)\n    return out\n",
      r'''class Solution {
    public static List<List<Integer>> permutations(List<Integer> nums) {
        List<List<Integer>> out = new ArrayList<>();
        if (nums.isEmpty()) { out.add(new ArrayList<>()); return out; }
        for (int i = 0; i < nums.size(); i++) {
            List<Integer> rest = new ArrayList<>(nums);
            int n = rest.remove(i);
            for (List<Integer> p : permutations(rest)) { List<Integer> q = new ArrayList<>(); q.add(n); q.addAll(p); out.add(q); }
        }
        return out;
    }
}
''', unordered=True),
    P("combination-sum", "Combination sum", I, "Combinations of numbers (reusable) that hit a target.",
      "`candidates` are distinct positive numbers. Return every combination of them (each number may be used any number of times) that adds up to `target`. Each combination is in ascending order; combinations can be in any order.\n\nExample: `[2, 3, 6, 7], 7` → `[[2, 2, 3], [7]]`.",
      "combination_sum/combinationSum(candidates: list[int]; target: int)", "list[list[int]]",
      [[[2, 3, 6, 7], 7], [[2, 3, 5], 8], [[2], 1], [[1], 2], [[7, 3, 2], 18]],
      "def combination_sum(candidates: list[int], target: int) -> list[list[int]]:\n    cands = sorted(candidates)\n    out = []\n    def go(start, remaining, path):\n        if remaining == 0:\n            out.append(list(path))\n            return\n        for i in range(start, len(cands)):\n            if cands[i] > remaining:\n                break\n            path.append(cands[i])\n            go(i, remaining - cands[i], path)\n            path.pop()\n    go(0, target, [])\n    return out\n",
      r'''class Solution {
    static void go(List<Integer> c, int start, int remaining, Deque<Integer> path, List<List<Integer>> out) {
        if (remaining == 0) { out.add(new ArrayList<>(path)); return; }
        for (int i = start; i < c.size() && c.get(i) <= remaining; i++) {
            path.addLast(c.get(i));
            go(c, i, remaining - c.get(i), path, out);
            path.removeLast();
        }
    }
    public static List<List<Integer>> combinationSum(List<Integer> candidates, int target) {
        List<Integer> c = new ArrayList<>(candidates);
        Collections.sort(c);
        List<List<Integer>> out = new ArrayList<>();
        go(c, 0, target, new ArrayDeque<>(), out);
        return out;
    }
}
''', unordered=True),
    P("power-function", "Power function", I, "Compute x to the n fast, with exponentiation by squaring.",
      "Return `base` raised to the whole-number power `exp` (exp ≥ 0), modulo `1_000_000_007`. Use exponentiation by squaring so large exponents are fast.\n\nExample: `2, 10` → `1024`.",
      "power_mod/powerMod(base: int; exp: int)", "int",
      [[2, 10], [3, 0], [0, 5], [7, 1], [2, 1000000000], [123456, 789]],
      "def power_mod(base: int, exp: int) -> int:\n    mod, result, b = 1_000_000_007, 1, base % 1_000_000_007\n    while exp:\n        if exp & 1:\n            result = result * b % mod\n        b = b * b % mod\n        exp >>= 1\n    return result\n",
      r'''class Solution {
    public static int powerMod(int base, int exp) {
        long mod = 1_000_000_007L, result = 1, b = base % mod;
        while (exp > 0) {
            if ((exp & 1) == 1) result = result * b % mod;
            b = b * b % mod;
            exp >>= 1;
        }
        return (int) result;
    }
}
'''),

    # ───────────── Dynamic programming and greedy ─────────────
    P("climbing-stairs", "Climbing stairs", I, "Ways to climb n stairs taking 1 or 2 steps.",
      "You can climb 1 or 2 steps at a time. Return how many distinct ways there are to reach the top of `n` stairs (1 ≤ n ≤ 45).\n\nExample: `3` → `3` (1+1+1, 1+2, 2+1).",
      "climb_stairs/climbStairs(n: int)", "int",
      [[3], [1], [2], [5], [10], [45]],
      "def climb_stairs(n: int) -> int:\n    a, b = 1, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a\n",
      r'''class Solution {
    public static int climbStairs(int n) {
        int a = 1, b = 1;
        for (int i = 0; i < n; i++) { int t = a + b; a = b; b = t; }
        return a;
    }
}
'''),
    P("house-robber", "House robber", I, "Maximum sum with no two adjacent picks.",
      "`values[i]` is money in house `i`. You can't take from two neighbouring houses. Return the most money you can collect.\n\nExample: `[2, 7, 9, 3, 1]` → `12` (2 + 9 + 1).",
      "rob/rob(values: list[int])", "int",
      [[[2, 7, 9, 3, 1]], [[1, 2, 3, 1]], [[]], [[5]], [[2, 1, 1, 2]], [[10, 1, 1, 10, 1, 1, 10]]],
      "def rob(values: list[int]) -> int:\n    take, skip = 0, 0\n    for v in values:\n        take, skip = skip + v, max(take, skip)\n    return max(take, skip)\n",
      r'''class Solution {
    public static int rob(List<Integer> values) {
        int take = 0, skip = 0;
        for (int v : values) { int t = skip + v; skip = Math.max(take, skip); take = t; }
        return Math.max(take, skip);
    }
}
'''),
    P("minimum-coins", "Fewest coins for an amount", I, "Coin change: the minimum number of coins.",
      "Return the fewest coins from `coins` (unlimited supply of each) that add up to `amount`, or `-1` if it can't be done.\n\nExample: `[1, 2, 5], 11` → `3` (5 + 5 + 1).",
      "min_coins/minCoins(coins: list[int]; amount: int)", "int",
      [[[1, 2, 5], 11], [[2], 3], [[1], 0], [[186, 419, 83, 408], 6249], [[3, 7], 5], [[1, 3, 4], 6]],
      "def min_coins(coins: list[int], amount: int) -> int:\n    best = [0] + [amount + 1] * amount\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a:\n                best[a] = min(best[a], best[a - c] + 1)\n    return best[amount] if best[amount] <= amount else -1\n",
      r'''class Solution {
    public static int minCoins(List<Integer> coins, int amount) {
        int[] best = new int[amount + 1];
        Arrays.fill(best, amount + 1);
        best[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins) if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);
        return best[amount] > amount ? -1 : best[amount];
    }
}
'''),
    P("unique-grid-paths", "Unique grid paths", I, "Paths from top-left to bottom-right moving right or down.",
      "A robot starts at the top-left of an `rows × cols` grid and can only move right or down. Return how many different paths reach the bottom-right corner (answers fit in a 32-bit int).\n\nExample: `3, 7` → `28`.",
      "unique_paths/uniquePaths(rows: int; cols: int)", "int",
      [[3, 7], [3, 2], [1, 1], [1, 10], [10, 10], [16, 16]],
      "def unique_paths(rows: int, cols: int) -> int:\n    row = [1] * cols\n    for _ in range(1, rows):\n        for j in range(1, cols):\n            row[j] += row[j - 1]\n    return row[-1]\n",
      r'''class Solution {
    public static int uniquePaths(int rows, int cols) {
        int[] row = new int[cols];
        Arrays.fill(row, 1);
        for (int i = 1; i < rows; i++) for (int j = 1; j < cols; j++) row[j] += row[j - 1];
        return row[cols - 1];
    }
}
'''),
    P("jump-game", "Can you reach the end?", I, "Greedy reachability with jump lengths.",
      "`jumps[i]` is the maximum jump length from position `i`. Starting at index 0, return `true` if you can reach the last index.\n\nExample: `[2, 3, 1, 1, 4]` → `true`; `[3, 2, 1, 0, 4]` → `false`.",
      "can_reach_end/canReachEnd(jumps: list[int])", "bool",
      [[[2, 3, 1, 1, 4]], [[3, 2, 1, 0, 4]], [[0]], [[1, 0]], [[0, 1]], [[2, 0, 0]], [[1, 1, 0, 1]]],
      "def can_reach_end(jumps: list[int]) -> bool:\n    reach = 0\n    for i, j in enumerate(jumps):\n        if i > reach:\n            return False\n        reach = max(reach, i + j)\n    return True\n",
      r'''class Solution {
    public static boolean canReachEnd(List<Integer> jumps) {
        int reach = 0;
        for (int i = 0; i < jumps.size(); i++) {
            if (i > reach) return false;
            reach = Math.max(reach, i + jumps.get(i));
        }
        return true;
    }
}
'''),
    P("gas-station", "Gas station loop", I, "Where to start a circular trip without running out.",
      "Station `i` gives `gas[i]` fuel; driving to the next station costs `cost[i]`. Return the starting station index from which you can drive around the circle once, or `-1`. If there is a solution, it is unique.\n\nExample: `[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]` → `3`.",
      "start_station/startStation(gas: list[int]; cost: list[int])", "int",
      [[[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]], [[2, 3, 4], [3, 4, 3]], [[5], [4]], [[3, 1, 1], [1, 2, 2]], [[5, 1, 2, 3, 4], [4, 4, 1, 5, 1]]],
      "def start_station(gas: list[int], cost: list[int]) -> int:\n    if sum(gas) < sum(cost):\n        return -1\n    start, tank = 0, 0\n    for i in range(len(gas)):\n        tank += gas[i] - cost[i]\n        if tank < 0:\n            start, tank = i + 1, 0\n    return start\n",
      r'''class Solution {
    public static int startStation(List<Integer> gas, List<Integer> cost) {
        int total = 0, tank = 0, start = 0;
        for (int i = 0; i < gas.size(); i++) {
            int d = gas.get(i) - cost.get(i);
            total += d; tank += d;
            if (tank < 0) { start = i + 1; tank = 0; }
        }
        return total < 0 ? -1 : start;
    }
}
'''),
    P("happy-number", "Happy number", I, "Does summing squared digits reach 1?",
      "Repeatedly replace `n` by the sum of the squares of its digits. If this reaches `1`, the number is happy; if it loops forever, it isn't. Return `true` for happy numbers (n ≥ 1).\n\nExample: `19` → `true` (1 + 81 = 82 → 68 → 100 → 1).",
      "is_happy/isHappy(n: int)", "bool",
      [[19], [2], [1], [7], [4], [100], [1111111]],
      "def is_happy(n: int) -> bool:\n    seen = set()\n    while n != 1 and n not in seen:\n        seen.add(n)\n        n = sum(int(d) ** 2 for d in str(n))\n    return n == 1\n",
      r'''class Solution {
    public static boolean isHappy(int n) {
        Set<Integer> seen = new HashSet<>();
        while (n != 1 && seen.add(n)) {
            int s = 0;
            while (n > 0) { int d = n % 10; s += d * d; n /= 10; }
            n = s;
        }
        return n == 1;
    }
}
'''),
    P("count-primes", "Count primes below n", I, "Sieve of Eratosthenes.",
      "Return how many prime numbers are strictly less than `n` (0 ≤ n ≤ 5,000,000). Use the Sieve of Eratosthenes.\n\nExample: `10` → `4` (2, 3, 5, 7).",
      "count_primes/countPrimes(n: int)", "int",
      [[10], [0], [1], [2], [3], [100], [5000000]],
      "def count_primes(n: int) -> int:\n    if n < 3:\n        return 0\n    sieve = bytearray([1]) * n\n    sieve[0] = sieve[1] = 0\n    for i in range(2, int(n ** 0.5) + 1):\n        if sieve[i]:\n            sieve[i * i::i] = bytearray(len(range(i * i, n, i)))\n    return sum(sieve)\n",
      r'''class Solution {
    public static int countPrimes(int n) {
        if (n < 3) return 0;
        boolean[] composite = new boolean[n];
        int count = 0;
        for (int i = 2; i < n; i++) {
            if (composite[i]) continue;
            count++;
            for (long j = (long) i * i; j < n; j += i) composite[(int) j] = true;
        }
        return count;
    }
}
'''),

    # ───────────── Intervals ─────────────
    P("insert-an-interval", "Insert an interval", I, "Add a new interval to a sorted, non-overlapping list.",
      "`intervals` are sorted by start and don't overlap. Insert `added` (`[start, end]`), merging any overlaps (touching intervals like `[1,2]` and `[2,3]` merge). Return the resulting list.\n\nExample: `[[1,3],[6,9]], [2,5]` → `[[1,5],[6,9]]`.",
      "insert_interval/insertInterval(intervals: list[list[int]]; added: list[int])", "list[list[int]]",
      [[[[1, 3], [6, 9]], [2, 5]], [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], [[], [5, 7]], [[[1, 5]], [6, 8]], [[[3, 5]], [1, 2]], [[[1, 5]], [2, 3]]],
      "def insert_interval(intervals: list[list[int]], added: list[int]) -> list[list[int]]:\n    out = []\n    s, e = added\n    placed = False\n    for a, b in intervals:\n        if b < s:\n            out.append([a, b])\n        elif a > e:\n            if not placed:\n                out.append([s, e])\n                placed = True\n            out.append([a, b])\n        else:\n            s, e = min(s, a), max(e, b)\n    if not placed:\n        out.append([s, e])\n    return out\n",
      r'''class Solution {
    public static List<List<Integer>> insertInterval(List<List<Integer>> intervals, List<Integer> added) {
        List<List<Integer>> out = new ArrayList<>();
        int s = added.get(0), e = added.get(1);
        boolean placed = false;
        for (List<Integer> iv : intervals) {
            int a = iv.get(0), b = iv.get(1);
            if (b < s) out.add(List.of(a, b));
            else if (a > e) { if (!placed) { out.add(List.of(s, e)); placed = true; } out.add(List.of(a, b)); }
            else { s = Math.min(s, a); e = Math.max(e, b); }
        }
        if (!placed) out.add(List.of(s, e));
        return out;
    }
}
'''),
    P("can-attend-all-meetings", "Can attend all meetings?", I, "Do any meetings overlap?",
      "Each meeting is `[start, end)`. Return `true` if a person can attend all of them, i.e. no two overlap. A meeting ending at 10 and one starting at 10 don't overlap.\n\nExample: `[[0,30],[5,10],[15,20]]` → `false`.",
      "can_attend/canAttend(meetings: list[list[int]])", "bool",
      [[[[0, 30], [5, 10], [15, 20]]], [[[7, 10], [2, 4]]], [[]], [[[1, 5], [5, 8]]], [[[9, 12], [1, 3], [2, 4]]]],
      "def can_attend(meetings: list[list[int]]) -> bool:\n    ordered = sorted(meetings)\n    return all(ordered[i][1] <= ordered[i + 1][0] for i in range(len(ordered) - 1))\n",
      r'''class Solution {
    public static boolean canAttend(List<List<Integer>> meetings) {
        List<List<Integer>> m = new ArrayList<>(meetings);
        m.sort(Comparator.comparing(x -> x.get(0)));
        for (int i = 1; i < m.size(); i++) if (m.get(i - 1).get(1) > m.get(i).get(0)) return false;
        return true;
    }
}
'''),
    P("retry-backoff-delays", "Retry back-off delays", I, "The wait times an exponential back-off would use.",
      "A test helper retries a flaky call with exponential back-off. Return the delay before each retry: `base`, `base × factor`, `base × factor²`, …, for `retries` retries, never exceeding `cap` (any larger value becomes `cap`).\n\nExample: `100, 2, 5, 1000` → `[100, 200, 400, 800, 1000]`.",
      "backoff/backoff(base: int; factor: int; retries: int; cap: int)", "list[int]",
      [[100, 2, 5, 1000], [50, 3, 0, 500], [10, 1, 3, 100], [1, 10, 6, 1000000], [500, 2, 4, 300]],
      "def backoff(base: int, factor: int, retries: int, cap: int) -> list[int]:\n    out, delay = [], base\n    for _ in range(retries):\n        out.append(min(delay, cap))\n        delay = min(delay * factor, cap)\n    return out\n",
      r'''class Solution {
    public static List<Integer> backoff(int base, int factor, int retries, int cap) {
        List<Integer> out = new ArrayList<>();
        long delay = base;
        for (int i = 0; i < retries; i++) { out.add((int) Math.min(delay, cap)); delay = Math.min(delay * factor, cap); }
        return out;
    }
}
'''),
]
