"use client";

import { useState, useMemo } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { FileDrop } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { parseCSV } from "@/lib/csv";

export default function Page() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState({ col: -1, dir: 1 });

  const onFiles = async (files) => {
    const text = await files[0].text();
    setRows(parseCSV(text.trim()));
  };

  const head = rows?.[0] || [];
  const body = useMemo(() => {
    if (!rows) return [];
    let b = rows.slice(1);
    if (q) { const t = q.toLowerCase(); b = b.filter((r) => r.some((c) => c.toLowerCase().includes(t))); }
    if (sort.col >= 0) {
      b = [...b].sort((x, y) => {
        const a = x[sort.col] ?? "", c = y[sort.col] ?? "";
        const na = parseFloat(a), nc = parseFloat(c);
        const cmp = !isNaN(na) && !isNaN(nc) ? na - nc : a.localeCompare(c);
        return cmp * sort.dir;
      });
    }
    return b;
  }, [rows, q, sort]);

  if (!rows) return <ToolShell slug="csv-viewer"><FileDrop onFiles={onFiles} accept=".csv,text/csv" label="Drop a CSV to explore" hint="View it as a sortable, searchable table." /></ToolShell>;

  return (
    <ToolShell slug="csv-viewer">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="relative max-w-xs flex-1">
          <Icon name="search" className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search rows…" className="w-full h-10 pl-10 pr-4 rounded-full border border-line bg-paper text-[13px] outline-none focus:border-ink" />
        </div>
        <span className="text-[12px] text-muted">{body.length} of {rows.length - 1} rows · {head.length} cols</span>
      </div>
      <div className="rounded-2xl border border-line overflow-auto max-h-[64vh]">
        <table className="w-full text-[13px] border-collapse">
          <thead className="sticky top-0 bg-paper-2">
            <tr>
              {head.map((h, i) => (
                <th key={i} onClick={() => setSort((s) => ({ col: i, dir: s.col === i ? -s.dir : 1 }))}
                  className="text-left font-medium px-3 py-2.5 border-b border-line cursor-pointer whitespace-nowrap hover:text-accent">
                  {h} {sort.col === i ? (sort.dir === 1 ? "↑" : "↓") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((r, i) => (
              <tr key={i} className="odd:bg-paper even:bg-paper-2/30">
                {head.map((_, j) => <td key={j} className="px-3 py-2 border-b border-line/60 whitespace-nowrap">{r[j]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button onClick={() => setRows(null)} className="mt-3 text-[12px] text-muted hover:text-ink">← Open another CSV</button>
    </ToolShell>
  );
}
