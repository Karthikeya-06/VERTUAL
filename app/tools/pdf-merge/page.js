"use client";

import { useState } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { FileDrop, Button } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { prettyBytes } from "@/lib/img";

export default function Page() {
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState(null);
  const [err, setErr] = useState("");

  const add = (list) => setFiles((p) => [...p, ...list.filter((f) => f.type === "application/pdf" || f.name.endsWith(".pdf"))]);
  const move = (i, d) => setFiles((p) => {
    const j = i + d; if (j < 0 || j >= p.length) return p;
    const n = [...p]; [n[i], n[j]] = [n[j], n[i]]; return n;
  });
  const remove = (i) => setFiles((p) => p.filter((_, idx) => idx !== i));

  const merge = async () => {
    setBusy(true); setErr(""); setOut(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const merged = await PDFDocument.create();
      for (const f of files) {
        const doc = await PDFDocument.load(await f.arrayBuffer());
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach((pg) => merged.addPage(pg));
      }
      const bytes = await merged.save();
      setOut({ url: URL.createObjectURL(new Blob([bytes], { type: "application/pdf" })), size: bytes.length });
    } catch (e) {
      setErr("Could not merge — one file may be encrypted or damaged.");
    } finally { setBusy(false); }
  };

  return (
    <ToolShell slug="pdf-merge">
      {files.length === 0 ? (
        <FileDrop onFiles={add} accept="application/pdf" multiple label="Drop PDFs to merge" hint="Add two or more — drag to reorder before merging." />
      ) : (
        <div className="grid lg:grid-cols-[1fr_300px] gap-6">
          <div>
            <ul className="space-y-2">
              {files.map((f, i) => (
                <li key={i} className="flex items-center gap-3 rounded-xl border border-line p-3 bg-paper">
                  <span className="serif text-muted text-sm w-6">{String(i + 1).padStart(2, "0")}</span>
                  <Icon name="pdf" className="w-5 h-5 text-ink-soft" />
                  <span className="flex-1 min-w-0 truncate text-[13px]">{f.name}</span>
                  <span className="text-[11px] text-muted">{prettyBytes(f.size)}</span>
                  <div className="flex items-center gap-1 text-muted">
                    <button onClick={() => move(i, -1)} disabled={i === 0} className="hover:text-ink px-1 disabled:opacity-30">↑</button>
                    <button onClick={() => move(i, 1)} disabled={i === files.length - 1} className="hover:text-ink px-1 disabled:opacity-30">↓</button>
                    <button onClick={() => remove(i)} className="hover:text-accent px-1">×</button>
                  </div>
                </li>
              ))}
            </ul>
            <label className="mt-3 inline-flex items-center gap-2 text-[13px] text-accent cursor-pointer">
              <Icon name="plus" className="w-4 h-4" /> Add more
              <input type="file" accept="application/pdf" multiple className="hidden" onChange={(e) => add(Array.from(e.target.files))} />
            </label>
          </div>
          <aside className="space-y-4">
            <div className="rounded-2xl border border-line p-5 text-[13px] text-muted">
              {files.length} file{files.length > 1 ? "s" : ""} · merges in order shown.
            </div>
            {!out ? (
              <Button variant="accent" className="w-full" onClick={merge} disabled={busy || files.length < 1}>
                {busy ? "Merging…" : "Merge PDFs"}
              </Button>
            ) : (
              <a href={out.url} download="merged.pdf">
                <Button variant="accent" className="w-full"><Icon name="download" className="w-4 h-4" /> Download ({prettyBytes(out.size)})</Button>
              </a>
            )}
            {err && <p className="text-[12px] text-accent">{err}</p>}
          </aside>
        </div>
      )}
    </ToolShell>
  );
}
