/** All-pairs (pairwise) test generation with a deterministic greedy algorithm. */
import { snake } from "./registry";

export type Factor = { name: string; values: string[] };
export type PairwiseResult = { factors: Factor[]; rows: string[][]; exhaustive: number; pairs: number; error?: string };

export const MAX_PAIRS = 5000;

/** "Browser: Chrome, Firefox" per line → factors. */
export function parseFactors(text: string): { factors: Factor[]; error?: string } {
  const factors: Factor[] = [];
  for (const [i, line] of text.split("\n").entries()) {
    if (!line.trim()) continue;
    const at = line.indexOf(":");
    if (at < 1) return { factors, error: `Line ${i + 1}: write it as  Name: value 1, value 2` };
    const name = line.slice(0, at).trim();
    const values = [...new Set(line.slice(at + 1).split(",").map((v) => v.trim()).filter(Boolean))];
    if (!values.length) return { factors, error: `Line ${i + 1}: "${name}" has no values.` };
    if (factors.some((f) => f.name === name)) return { factors, error: `"${name}" is listed twice.` };
    factors.push({ name, values });
  }
  if (factors.length < 2) return { factors, error: "Add at least two factors, one per line." };
  if (factors.length > 20) return { factors, error: "Keep it to 20 factors or fewer." };
  if (factors.some((f) => f.values.length > 30)) return { factors, error: "Keep each factor to 30 values or fewer." };
  const pairs = factors.reduce((t, f, i) => t + factors.slice(i + 1).reduce((u, g) => u + f.values.length * g.values.length, 0), 0);
  if (pairs > MAX_PAIRS) return { factors, error: `That's ${pairs.toLocaleString("en-US")} value pairs to cover. Keep it under ${MAX_PAIRS.toLocaleString("en-US")} (fewer values per factor) so it stays quick in your browser.` };
  return { factors };
}

export function generate(factors: Factor[]): PairwiseResult {
  const n = factors.length;
  const key = (a: number, va: number, b: number, vb: number) => `${a}:${va}|${b}:${vb}`;
  const uncovered = new Set<string>();
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++)
    for (let va = 0; va < factors[a].values.length; va++) for (let vb = 0; vb < factors[b].values.length; vb++) uncovered.add(key(a, va, b, vb));
  const pairs = uncovered.size;
  const rows: number[][] = [];
  // AETG-style: build several candidate runs, each seeded with a missing pair and filled greedily in a
  // shuffled factor order, then keep the one that covers the most missing pairs. A fixed seed keeps it repeatable.
  let seed = 0x9e3779b9;
  const rand = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gainOf = (row: number[]) => { let g = 0; for (let x = 0; x < n; x++) for (let y = x + 1; y < n; y++) if (uncovered.has(key(x, row[x], y, row[y]))) g++; return g; };
  while (uncovered.size) {
    const missing = [...uncovered]; // once per run; candidates sample from it
    let best: number[] | null = null, bestGain = -1;
    for (let c = 0; c < 40; c++) {
      const pick = missing[c === 0 ? 0 : Math.floor(rand() * missing.length)];
      const [[a, va], [b, vb]] = pick.split("|").map((p) => p.split(":").map(Number));
      const row: number[] = Array(n).fill(-1);
      row[a] = va; row[b] = vb;
      const order = [...factors.keys()].filter((f) => f !== a && f !== b);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      for (const f of order) {
        let pickV = 0, pickGain = -1;
        const start = Math.floor(rand() * factors[f].values.length); // break ties differently in each candidate
        for (let k = 0; k < factors[f].values.length; k++) {
          const v = (start + k) % factors[f].values.length;
          let gain = 0;
          for (let g = 0; g < n; g++) {
            if (g === f || row[g] === -1) continue;
            if (uncovered.has(g < f ? key(g, row[g], f, v) : key(f, v, g, row[g]))) gain++;
          }
          if (gain > pickGain) { pickV = v; pickGain = gain; }
        }
        row[f] = pickV;
      }
      const gain = gainOf(row);
      if (gain > bestGain) { best = row; bestGain = gain; }
    }
    for (let x = 0; x < n; x++) for (let y = x + 1; y < n; y++) uncovered.delete(key(x, best![x], y, best![y]));
    rows.push(best!);
  }
  const exhaustive = factors.reduce((p, f) => p * f.values.length, 1);
  return { factors, rows: rows.map((r) => r.map((v, i) => factors[i].values[v])), exhaustive, pairs };
}

const csvCell = (s: string) => (/[",\n\r]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
export function toCsv(r: PairwiseResult) {
  return [r.factors.map((f) => csvCell(f.name)), ...r.rows.map((row) => row.map(csvCell))].map((l) => l.join(",")).join("\n") + "\n";
}

export function pytestCode(r: PairwiseResult) {
  const names = r.factors.map((f, i) => {
    let s = snake(f.name);
    if (["pytest", "def", "class", "return", "assert", "import", "from", "in", "is", "not", "and", "or", "if", "else", "for", "while", "with", "as", "pass", "lambda", "none", "true", "false"].includes(s)) s += "_";
    return r.factors.slice(0, i).some((g) => snake(g.name) === snake(f.name)) ? `${s}_${i + 1}` : s;
  });
  const rows = r.rows.map((row) => `    (${row.map((v) => JSON.stringify(v)).join(", ")}${row.length === 1 ? "," : ""}),`).join("\n");
  return `import pytest

# ${r.rows.length} runs cover all ${r.pairs} pairs (all combinations would be ${r.exhaustive}).
COMBINATIONS = [
${rows}
]


@pytest.mark.parametrize("${names.join(", ")}", COMBINATIONS)
def test_combination(${names.join(", ")}):
    # Replace with your test: set up the system with these options and check it works.
    assert ${names.map((n) => `${n}`).join(" and ")}
`;
}
