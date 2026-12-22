"""Admin-written function challenges. Expected outputs are never typed by hand: they come from running the
admin's reference solution in the sandbox (like the seed does for built-in challenges), and an optional Java
reference must agree with it on every case."""
import keyword
import re

from ..execution import run_job
from .harness import java_job, parse_report, python_job
from .types import TYPES, same

IDENT = re.compile(r"^[A-Za-z_][A-Za-z0-9_]{0,40}$")
JAVA_RESERVED = {"abstract", "assert", "boolean", "break", "byte", "case", "catch", "char", "class", "const", "continue", "default",
                 "do", "double", "else", "enum", "extends", "final", "finally", "float", "for", "goto", "if", "implements", "import",
                 "instanceof", "int", "interface", "long", "native", "new", "package", "private", "protected", "public", "return",
                 "short", "static", "strictfp", "super", "switch", "synchronized", "this", "throw", "throws", "transient", "try",
                 "void", "volatile", "while", "true", "false", "null", "var", "record"}


def conforms(value, t: str) -> bool:
    """Does a JSON value fit a challenge type?"""
    if t == "int":
        return isinstance(value, int) and not isinstance(value, bool) and -2**31 <= value < 2**31
    if t == "float":
        return isinstance(value, (int, float)) and not isinstance(value, bool)
    if t == "bool":
        return isinstance(value, bool)
    if t == "str":
        return isinstance(value, str)
    if t == "str?":
        return value is None or isinstance(value, str)
    if t.startswith("list[") and t.endswith("]"):
        inner = t[5:-1]
        return isinstance(value, list) and all(conforms(v, inner) for v in value)
    if t.startswith("dict[str,"):
        vt = t[len("dict[str,"):-1]
        return isinstance(value, dict) and all(isinstance(k, str) and conforms(v, vt) for k, v in value.items())
    return False


def check_definition(d: dict) -> list[str]:
    """Problems with a draft that make it unsafe or unrunnable, before anything is executed."""
    problems = []
    names = [p["name"] for p in d["params"]]
    for n in [d["function"], *names]:
        if not IDENT.match(n) or keyword.iskeyword(n) or n in JAVA_RESERVED:
            problems.append(f"{n!r} can't be used as a name in both Python and Java.")
    if not IDENT.match(d["java_method"]) or d["java_method"] in JAVA_RESERVED:
        problems.append(f"{d['java_method']!r} isn't a valid Java method name.")
    if len(set(names)) != len(names):
        problems.append("Parameter names must be different.")
    for p in d["params"]:
        if p["type"] not in TYPES:
            problems.append(f"Unknown type {p['type']!r} for {p['name']}.")
    if d["returns"] not in TYPES:
        problems.append(f"Unknown return type {d['returns']!r}.")
    if d["unordered"] and not d["returns"].startswith("list["):
        problems.append("“Any order” only applies to list results.")
    if not any(not c["hidden"] for c in d["cases"]):
        problems.append("Add at least one visible example case.")
    if not any(c["hidden"] for c in d["cases"]):
        problems.append("Add at least one hidden case, so learners can't just hard-code the examples.")
    for i, c in enumerate(d["cases"], 1):
        if len(c["args"]) != len(d["params"]):
            problems.append(f"Case {i}: expected {len(d['params'])} argument(s), got {len(c['args'])}.")
            continue
        for v, p in zip(c["args"], d["params"]):
            if p["type"] in TYPES and not conforms(v, p["type"]):
                problems.append(f"Case {i}: {p['name']} should be {p['type']}, got {v!r}.")
    return problems


def spec_of(d: dict) -> dict:
    return {"function": d["function"], "java_method": d["java_method"], "params": d["params"], "returns": d["returns"],
            "unordered": d["unordered"]}


async def run_references(d: dict) -> dict:
    """Runs the reference solution(s) in the sandbox over every case. Returns expected values or problems."""
    spec = spec_of(d)
    inputs = [c["args"] for c in d["cases"]]
    job, marker = python_job(d["solution_py"], spec, inputs)
    res = await run_job(job)
    report, output = parse_report(res["stdout"], marker)
    problems, cases = [], []
    if report is None or "load_error" in report:
        msg = (report or {}).get("load_error") or (output + "\n" + res["stderr"]).strip()[-2000:] or res["status"]
        return {"ok": False, "problems": [f"The Python reference didn't run: {msg}"], "cases": []}
    for i, r in enumerate(report["cases"], 1):
        if r["status"] != "ok":
            problems.append(f"Case {i}: the Python reference failed ({r.get('error') or r['status']}).")
            cases.append({"expected": None, "error": r.get("error") or r["status"]})
        elif not conforms(r.get("value"), d["returns"]):
            problems.append(f"Case {i}: the Python reference returned {r.get('value')!r}, which isn't {d['returns']}.")
            cases.append({"expected": r.get("value"), "error": "wrong type"})
        else:
            cases.append({"expected": r.get("value"), "error": None})
    java = None
    if d.get("solution_java", "").strip() and not problems:
        job, marker = java_job(d["solution_java"], spec, inputs)
        jres = await run_job(job)
        jreport, _ = parse_report(jres["stdout"], marker)
        if jres["status"] == "compile_error":
            java = {"ok": False, "message": jres["stderr"][-2000:]}
        elif jreport is None:
            java = {"ok": False, "message": (jres["stderr"] or jres["status"])[-2000:]}
        else:
            bad = [i for i, (c, r) in enumerate(zip(cases, jreport["cases"]), 1)
                   if r["status"] != "ok" or not same(c["expected"], r.get("value"), d["unordered"])]
            java = {"ok": not bad, "message": f"The Java reference disagrees with Python on case(s) {', '.join(map(str, bad))}." if bad else None}
        if not java["ok"]:
            problems.append(java["message"])
    return {"ok": not problems, "problems": problems, "cases": cases, "java": java}
