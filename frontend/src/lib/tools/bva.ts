/** Boundary value analysis and equivalence partitions for a numeric range or a text length. */
import { pascal, snake } from "./registry";

export type BvaKind = "integer" | "decimal" | "length";
export type BvaInput = { field: string; kind: BvaKind; min: number; max: number; step?: number; twoValue?: boolean };
export type BvaCase = { value: number; label: string; partition: "below" | "valid" | "above"; expected: boolean };
export type Partition = { name: string; range: string; expected: boolean; representative: number | null };
export type BvaResult = { cases: BvaCase[]; partitions: Partition[]; error?: string };

const decimals = (n: number) => { const s = String(n); return s.includes("e-") ? Number(s.split("e-")[1]) : (s.split(".")[1] ?? "").length; };

export function analyse(input: BvaInput): BvaResult {
  const { kind, min, max } = input;
  const step = kind === "decimal" ? (input.step && input.step > 0 ? input.step : 0.01) : 1;
  const empty = { cases: [], partitions: [] };
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { ...empty, error: "Enter a number for both the minimum and the maximum." };
  if (min > max) return { ...empty, error: "The minimum is larger than the maximum." };
  if (kind !== "decimal" && (!Number.isInteger(min) || !Number.isInteger(max))) return { ...empty, error: kind === "length" ? "Lengths are whole numbers." : "Whole-number fields need whole-number limits. Choose Decimal for fractions." };
  if (kind === "length" && min < 0) return { ...empty, error: "A length can't be negative." };
  if (kind === "length" && max > 100000) return { ...empty, error: "Keep the maximum length under 100,000 characters." };
  const dp = Math.max(decimals(step), decimals(min), decimals(max));
  const fix = (n: number) => Number(n.toFixed(dp));
  const raw: [number, string][] = input.twoValue
    ? [[min - step, "min − step"], [min, "min"], [max, "max"], [max + step, "max + step"]]
    : [[min - step, "min − step"], [min, "min"], [min + step, "min + step"], [fix((min + max) / 2), "nominal"], [max - step, "max − step"], [max, "max"], [max + step, "max + step"]];
  const seen = new Map<number, BvaCase>();
  for (const [v0, label] of raw) {
    const value = fix(kind === "decimal" ? v0 : Math.round(v0));
    if (kind === "length" && value < 0) continue; // a length below zero doesn't exist
    const partition = value < min ? "below" : value > max ? "above" : "valid";
    const prev = seen.get(value);
    if (prev) { if (!prev.label.includes(label)) prev.label += ` = ${label}`; continue; }
    seen.set(value, { value, label, partition, expected: partition === "valid" });
  }
  const cases = [...seen.values()].sort((a, b) => a.value - b.value);
  const unit = kind === "length" ? " characters" : "";
  const partitions: Partition[] = [
    { name: "Too small", range: kind === "length" && min === 0 ? "none (a length can't be negative)" : `< ${min}${unit}`, expected: false, representative: kind === "length" && min === 0 ? null : fix(min - step) },
    { name: "Valid", range: `${min} to ${max}${unit}`, expected: true, representative: fix((min + max) / 2) },
    { name: "Too large", range: `> ${max}${unit}`, expected: false, representative: fix(max + step) },
  ];
  if (kind === "decimal") for (const c of cases) c.value = fix(c.value);
  if (kind === "integer" || kind === "length") for (const p of partitions) if (p.representative !== null) p.representative = Math.round(p.representative);
  return { cases, partitions };
}

const pyArg = (kind: BvaKind, v: number) => (kind === "length" ? `"a" * ${v}` : kind === "decimal" ? String(v).includes(".") ? String(v) : `${v}.0` : String(v));
const javaArg = (kind: BvaKind, v: number) => (kind === "length" ? `"a".repeat(${v})` : kind === "decimal" ? (String(v).includes(".") ? String(v) : `${v}.0`) : String(v));

export function pytestCode(input: BvaInput, r: BvaResult) {
  const fn = `is_valid_${snake(input.field)}`;
  const what = input.kind === "length" ? `text of ${input.min} to ${input.max} characters` : `${input.min} to ${input.max}`;
  const rows = r.cases.map((c) => `    pytest.param(${pyArg(input.kind, c.value)}, ${c.expected ? "True" : "False"}, id=${JSON.stringify(`${c.label} (${c.value})`)}),`).join("\n");
  return `import pytest


def ${fn}(value):
    """Replace this with a call to the system under test. Valid: ${what}."""
    raise NotImplementedError("call your system here")


@pytest.mark.parametrize("value, expected", [
${rows}
])
def test_${snake(input.field)}_boundaries(value, expected):
    assert ${fn}(value) == expected
`;
}

export function junitCode(input: BvaInput, r: BvaResult) {
  const name = pascal(input.field);
  const type = input.kind === "length" ? "String" : input.kind === "decimal" ? "double" : "int";
  const rows = r.cases.map((c) => `            Arguments.of(${javaArg(input.kind, c.value)}, ${c.expected})`).join(",\n");
  return `import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

class ${name}BoundaryTest {

    // Replace this with a call to the system under test.
    static boolean isValid${name}(${type} value) {
        throw new UnsupportedOperationException("call your system here");
    }

    static Stream<Arguments> boundaries() {
        return Stream.of(
${rows}
        );
    }

    @ParameterizedTest
    @MethodSource("boundaries")
    void ${name[0].toLowerCase() + name.slice(1)}Boundaries(${type} value, boolean expected) {
        assertEquals(expected, isValid${name}(value));
    }
}
`;
}
