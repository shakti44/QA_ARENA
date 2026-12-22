"use client";
import Editor, { loader, type OnMount } from "@monaco-editor/react";
import { useEffect, useRef, useState } from "react";

let configured: Promise<void> | null = null;
/** Load Monaco from our own bundle (no CDN), with its editor worker. */
function configure() {
  configured ??= (async () => {
    const monaco = await import("monaco-editor");
    (self as unknown as { MonacoEnvironment: unknown }).MonacoEnvironment = {
      getWorker: () => new Worker(new URL("monaco-editor/editor/editor.worker.js", import.meta.url), { type: "module" }),
    };
    monaco.editor.defineTheme("qa-arena", {
      base: "vs-dark", inherit: true,
      rules: [{ token: "comment", foreground: "71717a", fontStyle: "italic" }, { token: "keyword", foreground: "34d399" }, { token: "string", foreground: "fbbf24" }],
      colors: { "editor.background": "#0b0b0d", "editor.lineHighlightBackground": "#18181b", "editorLineNumber.foreground": "#3f3f46",
        "editorLineNumber.activeForeground": "#a1a1aa", "editor.selectionBackground": "#10b98140", "editorCursor.foreground": "#34d399" },
    });
    loader.config({ monaco });
  })();
  return configured;
}

export function CodeEditor({ value, language, onChange, onRun, readOnly }: {
  value: string; language: string; onChange?: (v: string) => void; onRun?: (current: string) => void; readOnly?: boolean;
}) {
  const [ready, setReady] = useState(false);
  // The keyboard command is registered once, at mount, so it calls the latest onRun through a ref, and passes the
  // editor's text as it is right now (a shortcut pressed straight after typing can beat React's re-render).
  const runRef = useRef(onRun);
  useEffect(() => { runRef.current = onRun; }, [onRun]);
  useEffect(() => { configure().then(() => setReady(true)); }, []);

  const mount: OnMount = (editor, monaco) => {
    if (onRun) editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current?.(editor.getValue()));
  };

  if (!ready) return <div className="h-full w-full animate-pulse bg-[#0b0b0d]" aria-label="Loading editor" />;
  return (
    <Editor
      value={value} language={language} theme="qa-arena" onChange={(v) => onChange?.(v ?? "")} onMount={mount}
      options={{
        readOnly, minimap: { enabled: false }, fontSize: 13.5, fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
        lineHeight: 21, scrollBeyondLastLine: false, tabSize: 4, insertSpaces: true, renderLineHighlight: "line",
        padding: { top: 12, bottom: 12 }, smoothScrolling: true, automaticLayout: true, wordWrap: "off",
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
      }}
    />
  );
}
