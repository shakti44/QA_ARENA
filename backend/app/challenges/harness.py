"""Builds the program the sandbox runs for a function challenge, and reads its results back.

The learner's code is imported by a harness that calls their function once per case and prints a JSON
report after a random marker. Expected values never enter the sandbox: comparison happens here.
"""
import json
import secrets

from .types import TYPES, java_literal

PY_HARNESS = r'''
import contextlib, io, json, os, signal, sys, traceback
_here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, _here)
def _clean(text):
    return text.replace(_here + os.sep, "")
_data = json.loads(sys.stdin.read())
_marker, _name, _cases = _data["marker"], _data["function"], _data["cases"]
_real_out = sys.stdout
class _Slow(Exception):
    pass
def _alarm(*_):
    raise _Slow()
signal.signal(signal.SIGALRM, _alarm)
_report = []
try:
    import solution
    _fn = getattr(solution, _name)
except Exception:
    _real_out.write(_marker + json.dumps({"load_error": _clean(traceback.format_exc())[-2000:]}) + "\n")
    sys.exit(0)
for _args in _cases:
    _buf = io.StringIO()
    try:
        signal.setitimer(signal.ITIMER_REAL, 2.0)
        with contextlib.redirect_stdout(_buf):
            _value = _fn(*_args)
        signal.setitimer(signal.ITIMER_REAL, 0)
        json.dumps(_value)
        _report.append({"status": "ok", "value": _value, "out": _buf.getvalue()[-2000:]})
    except _Slow:
        _report.append({"status": "timeout", "out": _buf.getvalue()[-2000:]})
    except BaseException as _e:
        signal.setitimer(signal.ITIMER_REAL, 0)
        if isinstance(_e, (TypeError, ValueError)) and "JSON serializable" in str(_e):
            _report.append({"status": "error", "error": "Returned a value that isn't " + "a number, string, bool, list or dict: " + type(_value).__name__, "out": _buf.getvalue()[-2000:]})
        else:
            _report.append({"status": "error", "error": _clean("".join(traceback.format_exception_only(type(_e), _e)).strip())[-1000:], "out": _buf.getvalue()[-2000:]})
_real_out.write("\n" + _marker + json.dumps({"cases": _report}) + "\n")
'''

JAVA_HELPERS = r'''
final class H {
    @SafeVarargs static <T> List<T> list(T... xs) { return new ArrayList<>(Arrays.asList(xs)); }
    static <V> Map<String, V> map(Object... kv) {
        Map<String, V> m = new LinkedHashMap<>();
        for (int i = 0; i < kv.length; i += 2) { @SuppressWarnings("unchecked") V v = (V) kv[i + 1]; m.put((String) kv[i], v); }
        return m;
    }
    static String json(Object o) {
        if (o == null) return "null";
        if (o instanceof String s) return str(s);
        if (o instanceof Character c) return str(c.toString());
        if (o instanceof Boolean || o instanceof Integer || o instanceof Long || o instanceof Short || o instanceof Byte) return o.toString();
        if (o instanceof Number n) { double d = n.doubleValue(); return Double.isFinite(d) ? Double.toString(d) : "null"; }
        if (o instanceof Map<?, ?> m) {
            StringBuilder b = new StringBuilder("{"); boolean first = true;
            for (Map.Entry<?, ?> e : m.entrySet()) { if (!first) b.append(','); first = false; b.append(str(String.valueOf(e.getKey()))).append(':').append(json(e.getValue())); }
            return b.append('}').toString();
        }
        if (o instanceof Iterable<?> it) { StringBuilder b = new StringBuilder("["); boolean first = true; for (Object x : it) { if (!first) b.append(','); first = false; b.append(json(x)); } return b.append(']').toString(); }
        if (o.getClass().isArray()) { StringBuilder b = new StringBuilder("["); int n = java.lang.reflect.Array.getLength(o); for (int i = 0; i < n; i++) { if (i > 0) b.append(','); b.append(json(java.lang.reflect.Array.get(o, i))); } return b.append(']').toString(); }
        return str(o.toString());
    }
    static String str(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            switch (c) { case '"' -> b.append("\\\""); case '\\' -> b.append("\\\\"); case '\n' -> b.append("\\n"); case '\r' -> b.append("\\r"); case '\t' -> b.append("\\t");
                default -> { if (c < 0x20 || c > 0x7e) b.append(String.format("\\u%04x", (int) c)); else b.append(c); } }
        }
        return b.append('"').toString();
    }
    static String tail(String s, int n) { return s.length() <= n ? s : s.substring(s.length() - n); }
}
'''

JAVA_IMPORTS = "import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n"


def python_job(code: str, spec: dict, cases: list[list]) -> tuple[dict, str]:
    marker = f"@@QA-{secrets.token_hex(12)}@@"
    payload = json.dumps({"marker": marker, "function": spec["function"], "cases": cases})
    files = {"solution.py": code, "main.py": PY_HARNESS}
    return {"kind": "python", "files": files, "main": "main.py", "stdin": payload}, marker


def java_job(code: str, spec: dict, cases: list[list]) -> tuple[dict, str]:
    marker = f"@@QA-{secrets.token_hex(12)}@@"
    method = spec["java_method"]
    calls = []
    for i, args in enumerate(cases):
        lits = ", ".join(java_literal(a, p["type"]) for a, p in zip(args, spec["params"]))
        calls.append(f"""
        {{ ByteArrayOutputStream buf = new ByteArrayOutputStream(); System.setOut(new PrintStream(buf, true, "UTF-8"));
          try {{ Object v = Solution.{method}({lits}); System.setOut(real);
                 parts.add("{{\\"status\\":\\"ok\\",\\"value\\":" + H.json(v) + ",\\"out\\":" + H.str(H.tail(buf.toString("UTF-8"), 2000)) + "}}"); }}
          catch (Throwable e) {{ System.setOut(real);
                 parts.add("{{\\"status\\":\\"error\\",\\"error\\":" + H.str(H.tail(e.toString(), 1000)) + ",\\"out\\":" + H.str(H.tail(buf.toString("UTF-8"), 2000)) + "}}"); }} }}""")
    main = (JAVA_IMPORTS + "import java.io.*;\n" + JAVA_HELPERS + f"""
public class Main {{
    public static void main(String[] args) throws Exception {{
        PrintStream real = System.out;
        List<String> parts = new ArrayList<>();
        {''.join(calls)}
        real.println();
        real.println("{marker}" + "{{\\"cases\\":[" + String.join(",", parts) + "]}}");
    }}
}}
""")
    solution = code if "import java.util" in code else JAVA_IMPORTS + code
    return {"kind": "java", "files": {"Solution.java": solution, "Main.java": main}, "main": "Main.java"}, marker


def parse_report(stdout: str, marker: str) -> tuple[dict | None, str]:
    """Returns (report or None, the program's own output before the report)."""
    idx = stdout.rfind(marker)
    if idx < 0:
        return None, stdout
    try:
        report = json.loads(stdout[idx + len(marker):].strip().splitlines()[0])
    except (ValueError, IndexError):
        return None, stdout
    return report, stdout[:idx].rstrip()


def python_signature(spec: dict) -> str:
    params = ", ".join(f"{p['name']}: {TYPES[p['type']][0]}" for p in spec["params"])
    return f"def {spec['function']}({params}) -> {TYPES[spec['returns']][0]}:"


def java_signature(spec: dict) -> str:
    params = ", ".join(f"{TYPES[p['type']][1]} {p['java_name'] if 'java_name' in p else p['name']}" for p in spec["params"])
    return f"public static {TYPES[spec['returns']][1]} {spec['java_method']}({params})"
