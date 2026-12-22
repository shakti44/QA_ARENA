// Python runner Web Worker. Runs learner code with Pyodide inside the learner's own browser.
// Isolation: a dedicated worker (no DOM access). The page terminates it on timeout.
import { loadPyodide } from "/pyodide/pyodide.mjs";

const ready = loadPyodide({ indexURL: "/pyodide/" }).then((py) => {
  py.runPython(HARNESS);
  return py;
});

ready.then(() => postMessage({ type: "ready" })).catch((e) => postMessage({ type: "load-error", error: String(e) }));

self.onmessage = async (ev) => {
  const { id, code, stdin } = ev.data;
  const started = performance.now();
  try {
    const py = await ready;
    const run = py.globals.get("_qa_run");
    const result = run(code, stdin ?? "").toJs();
    run.destroy();
    const [stdout, stderr, ok] = result;
    postMessage({ type: "result", id, stdout, stderr, ok, ms: Math.round(performance.now() - started) });
  } catch (e) {
    postMessage({ type: "result", id, stdout: "", stderr: String(e), ok: false, ms: Math.round(performance.now() - started) });
  }
};

const HARNESS = `
import builtins, io, linecache, sys, traceback

def _qa_run(code, stdin_text):
    out, err = io.StringIO(), io.StringIO()
    stdin = io.StringIO(stdin_text)
    real = (sys.stdout, sys.stderr, sys.stdin, builtins.input)

    def _input(prompt=""):
        # Behave like a terminal: show the prompt and echo what the "user" typed.
        out.write(str(prompt))
        line = stdin.readline()
        if line == "":
            raise EOFError("input() needed a value - type it in the Input box, one value per line")
        value = line.rstrip("\\n")
        out.write(value + "\\n")
        return value

    sys.stdout, sys.stderr, sys.stdin, builtins.input = out, err, stdin, _input
    # Register the source so tracebacks can show the offending line, like real Python.
    linecache.cache["main.py"] = (len(code), None, code.splitlines(True), "main.py")
    ok = True
    try:
        compiled = compile(code, "main.py", "exec")
        exec(compiled, {"__name__": "__main__", "__builtins__": builtins})
    except SystemExit:
        pass
    except SyntaxError as e:
        ok = False
        err.write("".join(traceback.format_exception_only(type(e), e)))
    except BaseException as e:
        ok = False
        # Keep only the learner's own frames; hide the runner's internals.
        frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "main.py"]
        if frames:
            err.write("Traceback (most recent call last):\\n" +"".join(traceback.format_list(frames)))
        err.write("".join(traceback.format_exception_only(type(e), e)))
    finally:
        sys.stdout, sys.stderr, sys.stdin, builtins.input = real
    return [out.getvalue(), err.getvalue(), ok]
`;
