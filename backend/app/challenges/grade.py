"""Turns a learner's code into sandbox jobs and the sandbox's output into per-case results.

Visible cases report input, expected, actual and output. Hidden cases report only pass/fail and what kind of
case it was: their inputs and expected values never leave the server.
"""
import ast
import asyncio
import re
from dataclasses import dataclass, field

from ..execution import run_job
from ..lab.automation import CONFTEST
from .browser import run_files as browser_files
from ..models import Challenge, ChallengeTestCase
from .harness import java_job, java_signature, parse_report, python_job
from .types import same

ALLOWED_TEST_IMPORTS = {"pytest", "math", "decimal", "fractions", "re", "itertools", "functools", "collections",
                        "dataclasses", "typing", "string", "datetime", "json", "random"}
FORBIDDEN_NAMES = {"open", "eval", "exec", "compile", "__import__", "globals", "vars", "locals", "getattr", "setattr",
                   "delattr", "breakpoint", "input", "memoryview"}


@dataclass
class CaseResult:
    ordinal: int
    hidden: bool
    passed: bool
    status: str  # passed | wrong_answer | error | timeout | not_run
    note: str | None = None
    input: list | None = None
    expected: object = None
    actual: object = None
    output: str | None = None
    error: str | None = None
    test_case_id: int | None = None


@dataclass
class Outcome:
    status: str  # passed | failed | error | compile_error | timeout | invalid
    results: list[CaseResult] = field(default_factory=list)
    log: str = ""
    duration_ms: int = 0
    message: str | None = None

    @property
    def passed(self) -> int:
        return sum(r.passed for r in self.results)

    @property
    def score(self) -> int:
        return round(100 * self.passed / len(self.results)) if self.results else 0


def _sanitize_compile_errors(stderr: str, spec: dict) -> str:
    """javac errors inside the generated Main.java quote its lines (which hold the case inputs): keep only
    the learner's own file and replace the rest with a plain hint."""
    own = [b for b in re.split(r"\n(?=\S+\.java:\d+: )", stderr) if b.startswith("Solution.java")]
    if own:
        return "\n".join(own)
    return f"Your Solution class doesn't match the expected method. It should be:\n    {java_signature(spec)}"


async def grade_function(ch: Challenge, cases: list[ChallengeTestCase], language: str, code: str) -> Outcome:
    spec = ch.spec
    builder = python_job if language == "python" else java_job
    job, marker = builder(code, spec, [c.input for c in cases])
    res = await run_job(job)
    report, own_output = parse_report(res["stdout"], marker)
    any_hidden = any(c.hidden for c in cases)
    outcome = Outcome(status="failed", duration_ms=res["duration_ms"])

    if res["status"] == "compile_error":
        outcome.status, outcome.log = "compile_error", _sanitize_compile_errors(res["stderr"], spec)
        return outcome
    if report is None or "load_error" in (report or {}):
        if res["status"] in ("timeout", "memory", "output_limit"):
            outcome.status = "timeout" if res["status"] == "timeout" else "error"
            outcome.message = {"timeout": "Your code ran out of time.", "memory": "Your code used too much memory.",
                               "output_limit": "Your code printed too much output."}[res["status"]]
        else:
            outcome.status = "error"
            outcome.message = "Your code crashed before the tests could run."
        load_error = (report or {}).get("load_error")
        # Without a report we can't tell which input caused it, so only show output when every case is visible.
        outcome.log = load_error or ("" if any_hidden else (own_output + "\n" + res["stderr"]).strip())
        outcome.results = [CaseResult(c.ordinal, c.hidden, False, "not_run", c.note, test_case_id=c.id,
                                      input=None if c.hidden else c.input, expected=None if c.hidden else c.expected) for c in cases]
        return outcome

    for c, r in zip(cases, report["cases"]):
        ok = r["status"] == "ok" and same(c.expected, r.get("value"), spec.get("unordered", False))
        status = "passed" if ok else ("wrong_answer" if r["status"] == "ok" else r["status"])
        cr = CaseResult(c.ordinal, c.hidden, ok, status, c.note, test_case_id=c.id)
        if not c.hidden:
            cr.input, cr.expected, cr.actual = c.input, c.expected, r.get("value")
            cr.output, cr.error = r.get("out") or None, r.get("error")
        outcome.results.append(cr)
    outcome.log = "" if any_hidden else own_output
    outcome.status = "passed" if all(r.passed for r in outcome.results) else "failed"
    return outcome


def check_test_file(code: str, module: str, extra_allowed: list[str] | None = None) -> str | None:
    """Tests may only exercise the module's behaviour: no reading files, introspection or dynamic code."""
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        return f"Syntax error on line {e.lineno}: {e.msg}"
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            names = [a.name.split(".")[0] for a in node.names]
        elif isinstance(node, ast.ImportFrom):
            names = [(node.module or "").split(".")[0]]
        else:
            names = []
        for n in names:
            if n != module and n not in ALLOWED_TEST_IMPORTS and n not in (extra_allowed or []):
                return f"Line {node.lineno}: importing {n!r} isn't allowed here. Use pytest, {module} and standard maths/text modules."
        if isinstance(node, ast.Name) and node.id in FORBIDDEN_NAMES:
            return f"Line {node.lineno}: {node.id}() isn't allowed in these tests."
        if isinstance(node, ast.Attribute) and node.attr.startswith("__") and node.attr not in ("__name__", "__init__", "__call__"):
            return f"Line {node.lineno}: {node.attr} isn't allowed in these tests."
    if not any(isinstance(n, ast.FunctionDef) and n.name.startswith("test") for n in ast.walk(tree)):
        return "Write at least one test function whose name starts with test_."
    return None


def _count(pytest_out: str) -> tuple[int, int]:
    passed = sum(int(n) for n in re.findall(r"(\d+) passed", pytest_out))
    failed = sum(int(n) for n in re.findall(r"(\d+) (?:failed|error)", pytest_out))
    return passed, failed


def _pytest_job(module: str, module_code: str, test_file: str, tests: str, extra: dict | None = None) -> dict:
    return {"kind": "pytest", "files": {f"{module}.py": module_code, **(extra or {}), test_file: tests}, "main": test_file,
            "limits": {"wall_s": 15, "cpu_s": 12}}


def _browser_job(pages_source: str, test_file: str, tests: str) -> dict:
    """Selenium/Playwright tests against one version of a practice site, in headless Chromium, offline."""
    return {"kind": "browser", "files": browser_files(pages_source, test_file, tests), "main": test_file,
            "limits": {"wall_s": 30, "cpu_s": 25, "mem_mb": 1024}}


async def grade_pytest(ch: Challenge, cases: list[ChallengeTestCase], code: str, submit: bool) -> Outcome:
    spec = ch.spec
    # lab challenges test over HTTP or through a browser: they never import the module under test itself
    lab = spec.get("lab")
    allow = spec.get("allow") or []
    problem = check_test_file(code, {"shoplite": "requests", "browser": allow[0] if allow else ""}.get(lab or "", spec["module"]), allow)
    extra = {"conftest.py": CONFTEST} if lab == "shoplite" else None
    if problem:
        return Outcome(status="invalid", message=problem)

    def job(target: str) -> dict:
        if lab == "browser":
            return _browser_job(target, spec["test_file"], code)
        return _pytest_job(spec["module"], target, spec["test_file"], code, extra)

    reference = next(c for c in cases if c.kind == "reference")
    ref = await run_job(job(reference.code))
    passed, failed = _count(ref["stdout"])
    outcome = Outcome(status="failed", duration_ms=ref["duration_ms"], log=(ref["stdout"] + ref["stderr"]).strip()[-8000:])
    if ref["status"] != "ok" or failed:
        outcome.status = "failed" if ref["status"] in ("ok", "error") else ref["status"]
        outcome.message = ("Your tests must all pass against the correct site first. See the output." if lab == "browser"
                           else "Your tests must all pass against the correct module first. See the output.")
    elif passed < spec["min_tests"]:
        outcome.status = "invalid"
        outcome.message = f"Your tests pass, but write at least {spec['min_tests']} before submitting (you have {passed})."
    if not submit or outcome.message:
        if not submit and not outcome.message:
            target = "site" if lab == "browser" else "module"
            outcome.status, outcome.message = "passed", f"All {passed} tests pass against the correct {target}. Submit to see how many bugs they catch."
        return outcome

    mutants = [c for c in cases if c.kind == "mutant"]
    runs = await asyncio.gather(*[run_job(job(m.code)) for m in mutants])
    for m, r in zip(mutants, runs):
        caught = r["status"] != "ok"  # any failing test, crash or hang means the bug was noticed
        outcome.results.append(CaseResult(m.ordinal, True, caught, "passed" if caught else "wrong_answer",
                                          note=m.note if caught else None, test_case_id=m.id))
        outcome.duration_ms += r["duration_ms"]
    outcome.status = "passed" if all(r.passed for r in outcome.results) else "failed"
    outcome.message = f"Your {passed} tests caught {outcome.passed} of {len(mutants)} planted bugs."
    return outcome
