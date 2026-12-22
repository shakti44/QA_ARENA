// SQL lab runner: SQLite (sql.js, WebAssembly) in a Web Worker, so a runaway query can be stopped by terminating
// the worker. Every run starts from a fresh copy of the practice database, so nothing a learner runs sticks.
/* global importScripts, initSqlJs */
importScripts("/sqljs/sql-wasm.js");
const ready = initSqlJs({ locateFile: (f) => "/sqljs/" + f });
let base = "";
const MAX_ROWS = 500;

self.onmessage = async (e) => {
  const { id, type, sql } = e.data;
  try {
    const SQL = await ready;
    if (type === "load") { base = sql; self.postMessage({ id, ok: true }); return; }
    const db = new SQL.Database();
    try {
      db.exec(base);
      const started = performance.now();
      const results = db.exec(sql).map((r) => ({ columns: r.columns, rows: r.values.slice(0, MAX_ROWS), total: r.values.length }));
      const changes = db.getRowsModified();
      self.postMessage({ id, ok: true, results, changes, ms: Math.round(performance.now() - started) });
    } finally {
      db.close();
    }
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err && err.message ? err.message : err) });
  }
};
