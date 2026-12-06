"use client";

import { useState } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { FileDrop, Button, Field } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { prettyBytes } from "@/lib/img";

function parseRanges(str, max) {
  const set = new Set();
  str.split(",").forEach((part) => {
    part = part.trim();
    if (!part) return;
    const m = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) return;
    const a = parseInt(m[1]);
    const b = m[2] ? parseInt(m[2]) : a;
    for (let i = Math.min(a, b); i <= Math.max(a, b); i++) if (i >= 1 && i <= max) set.add(i - 1);
  });
  return [...set].sort((x, y) => x - y);
}

export default function Page() {
  const [file, setFile] = useState(null);
  const [pages, setPages] = useState(0);
  const [ranges, setRanges] = useState("");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState(null);
  const [err, setErr] = useState("");

  const onFiles = async (files) => {
    const f = files[0];
    setFile(f); setOut(null); setErr("");
    const { PDFDocument } = await import("pdf-lib");
    const doc = await PDFDocument.load(await f.arrayBuffer());
    const n = doc.getPageCount();
    setPages(n);
    setRanges(`1-${n}`);
  };

  const split = async () => {
    setBusy(true); setErr(""); setOut(null);
    try {
      const idx = parseRanges(ranges, pages);
      if (!idx.length) { setErr("Enter valid page numbers, e.g. 1-3, 5."); setBusy(false); return; }
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(doc, idx);
      copied.forEach((p) => outDoc.addPage(p));
      const bytes = await outDoc.save();
      setOut({ url: URL.createObjectURL(new Blob([bytes], { type: "application/pdf" })), size: bytes.length, count: idx.length });
    } catch (e) {
      setErr("Could not process this PDF.");
    } finally { setBusy(false); }
  };

  if (!file) return <ToolShell slug="pdf-split"><FileDrop onFiles={onFiles} accept="application/pdf" label="Drop a PDF to split" hint="Then pick the pages you want to keep." /></ToolShell>;

  return (
    <ToolShell slug="pdf-split">
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="rounded-2xl border border-line p-8 bg-paper-2/40">
          <Icon name="pdf" className="w-10 h-10 text-ink-soft mb-4" />
          <p className="font-medium">{file.name}</p>
          <p className="text-[13px] text-muted mt-1">{pages} page{pages > 1 ? "s" : ""}</p>
          <button onClick={() => setFile(null)} className="mt-4 text-[12px] text-muted hover:text-ink">← Choose another PDF</button>
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl border border-line p-5">
            <Field label="Pages to keep" hint={`1–${pages}`}>
              <input value={ranges} onChange={(e) => { setRanges(e.target.value); setOut(null); }} placeholder="e.g. 1-3, 5, 8-10"
                className="w-full h-10 px-3 rounded-lg border border-line bg-paper text-[13px]" />
            </Field>
          </div>
          {!out ? (
            <Button variant="accent" className="w-full" onClick={split} disabled={busy}>{busy ? "Working…" : "Extract pages"}</Button>
          ) : (
            <a href={out.url} download="split.pdf">
              <Button variant="accent" className="w-full"><Icon name="download" className="w-4 h-4" /> Download {out.count} pages ({prettyBytes(out.size)})</Button>
            </a>
          )}
          {err && <p className="text-[12px] text-accent">{err}</p>}
        </aside>
      </div>
    </ToolShell>
  );
}
