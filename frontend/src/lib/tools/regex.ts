/** Run a JavaScript regex, and translate it for Python's re and Java's java.util.regex. */
import { pascal, quote } from "./registry";

export type Flags = { i: boolean; m: boolean; s: boolean };
export type Match = { index: number; text: string; groups: (string | undefined)[]; named: Record<string, string | undefined> };

export function run(pattern: string, flags: Flags, text: string, limit = 1000): { matches: Match[]; error?: string } {
  let re: RegExp;
  try { re = new RegExp(pattern, "g" + (flags.i ? "i" : "") + (flags.m ? "m" : "") + (flags.s ? "s" : "")); }
  catch (e) { return { matches: [], error: (e as Error).message.replace(/^Invalid regular expression: /, "") }; }
  const matches: Match[] = [];
  for (const m of text.matchAll(re)) {
    matches.push({ index: m.index!, text: m[0], groups: m.slice(1), named: { ...(m.groups ?? {}) } });
    if (matches.length >= limit) break;
  }
  return { matches };
}

/** Differences worth knowing for this pattern. */
export function notes(pattern: string): { python: string[]; java: string[] } {
  const python: string[] = [], java: string[] = [];
  if (/\(\?<[A-Za-z_$]/.test(pattern)) python.push("Named groups are written (?P<name>…) in Python; the code below already converts them.");
  if (/\\k</.test(pattern)) python.push("Back-references to a named group become (?P=name) in Python (converted below).");
  if (/\(\?<[^=!>]*[_$][^>]*>/.test(pattern)) java.push("Java group names may contain only letters and digits; rename groups with _ or $.");
  if (/\\[pP]\{/.test(pattern)) python.push("Python's built-in re has no \\p{…} classes; install the third-party regex module, or use a character range.");
  if (/\\d|\\w|\\b/.test(pattern)) python.push("In Python 3, \\d and \\w also match non-ASCII digits and letters (e.g. Arabic-Indic digits). Add re.ASCII to match JavaScript.");
  if (/\\d|\\w/.test(pattern)) java.push("Java's \\d and \\w are ASCII-only, like JavaScript's.");
  if (/\$/.test(pattern)) python.push("Without re.MULTILINE, Python's $ also matches just before a final newline; JavaScript's doesn't.");
  if (/\(\?<[=!]/.test(pattern)) java.push("Java needs lookbehind to have a bounded length (no * or + inside it).");
  python.push("re.match only checks the start of the text, re.fullmatch the whole text; re.search and re.finditer look anywhere (that's what this tester does).");
  java.push("matcher.matches() needs the whole text to match; matcher.find() looks anywhere (that's what this tester does).");
  return { python, java };
}

const pyPattern = (p: string) => p.replace(/\(\?<([A-Za-z_][A-Za-z0-9_]*)>/g, "(?P<$1>").replace(/\\k<([A-Za-z_][A-Za-z0-9_]*)>/g, "(?P=$1)");

/** A Python literal for a pattern: raw string when that is safe, so it reads like the original. */
function pyRaw(p: string) {
  const trailing = p.match(/\\*$/)![0].length;
  if (!/["\n\r]/.test(p) && trailing % 2 === 0) return `r"${p}"`;
  if (!/['\n\r]/.test(p) && trailing % 2 === 0) return `r'${p}'`;
  return quote(p);
}

export function pythonCode(pattern: string, flags: Flags, text: string, expected: string[], name = "pattern") {
  const f = [flags.i && "re.IGNORECASE", flags.m && "re.MULTILINE", flags.s && "re.DOTALL"].filter(Boolean).join(" | ");
  return `import re

PATTERN = re.compile(${pyRaw(pyPattern(pattern))}${f ? `, ${f}` : ""})


def test_${name}():
    text = ${quote(text)}
    found = [m.group(0) for m in PATTERN.finditer(text)]
    assert found == [${expected.map(quote).join(", ")}]
`;
}

export function javaCode(pattern: string, flags: Flags, text: string, expected: string[], name = "pattern") {
  const f = [flags.i && "Pattern.CASE_INSENSITIVE", flags.m && "Pattern.MULTILINE", flags.s && "Pattern.DOTALL"].filter(Boolean).join(" | ");
  const cls = pascal(name);
  return `import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;

class ${cls}Test {

    static final Pattern PATTERN = Pattern.compile(${quote(pattern)}${f ? `, ${f}` : ""});

    @Test
    void findsExpectedMatches() {
        String text = ${quote(text)};
        List<String> found = new ArrayList<>();
        Matcher m = PATTERN.matcher(text);
        while (m.find()) found.add(m.group());
        assertEquals(List.of(${expected.map(quote).join(", ")}), found);
    }
}
`;
}

/** Ready-made patterns testers reach for. */
export const PRESETS: { name: string; pattern: string; flags: Flags; text: string }[] = [
  { name: "Email address", pattern: "[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+", flags: { i: false, m: false, s: false }, text: "Contact ana.silva+qa@example.com or ops@test.example.org, not bob@ or @nowhere." },
  { name: "Order ID", pattern: "\\bORD-(?<year>\\d{4})-(?<seq>\\d{5})\\b", flags: { i: false, m: false, s: false }, text: "Shipped ORD-2026-00042 and ORD-2026-00107; ORD-26-1 is malformed." },
  { name: "ISO date", pattern: "\\b\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])\\b", flags: { i: false, m: false, s: false }, text: "Created 2026-03-14, updated 2026-13-01 (bad month), due 2026-12-31." },
  { name: "Log errors", pattern: "^\\S+ ERROR (.+)$", flags: { i: false, m: true, s: false }, text: "10:01:02 INFO started\n10:01:05 ERROR timeout calling /payments\n10:01:09 WARN retrying\n10:01:12 ERROR card declined" },
  { name: "Price", pattern: "\\$\\d{1,3}(?:,\\d{3})*(?:\\.\\d{2})?", flags: { i: false, m: false, s: false }, text: "Was $1,299.00, now $999.99; shipping $5 and a $0.5 typo." },
  { name: "HTTP status", pattern: "\\bHTTP/\\d(?:\\.\\d)? (?<status>[1-5]\\d\\d)\\b", flags: { i: false, m: false, s: false }, text: "HTTP/1.1 200 OK ... HTTP/2 404 ... HTTP/1.1 503 Service Unavailable" },
];
