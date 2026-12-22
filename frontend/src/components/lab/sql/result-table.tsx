import type { Cell } from "@/lib/sqllab";

export function ResultTable({ columns, rows, total, label }: { columns: string[]; rows: Cell[][]; total?: number; label?: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <div className="max-h-80 overflow-auto">
        <table className="w-full border-collapse font-mono text-[12.5px]" aria-label={label ?? "Query result"}>
          <thead className="sticky top-0 bg-bg-2">
            <tr>{columns.map((c, i) => <th key={i} scope="col" className="border-b border-line px-3 py-2 text-left font-medium text-fg-mid">{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="odd:bg-bg-1 even:bg-bg-0">
                {r.map((v, j) => (
                  <td key={j} className="whitespace-pre border-b border-line/50 px-3 py-1.5 text-fg-hi">
                    {v === null ? <span className="italic text-fg-lo">NULL</span> : v === "" ? <span className="italic text-fg-lo">(empty)</span> : String(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-line bg-bg-1 px-3 py-1.5 text-[12px] text-fg-lo">
        {(total ?? rows.length) === 1 ? "1 row" : `${total ?? rows.length} rows`}
        {total !== undefined && total > rows.length ? ` (showing the first ${rows.length})` : ""}
      </p>
    </div>
  );
}
