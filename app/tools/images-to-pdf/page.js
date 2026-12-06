"use client";

import { useState } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { FileDrop, Button, Field } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { prettyBytes } from "@/lib/img";

export default function Page() {
  const [files, setFiles] = useState([]);
  const [fit, setFit] = useState("fit"); // fit | full
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState(null);
  const [err, setErr] = useState("");

  const add = (list) => setFiles((p) => [...p, ...list.filter((f) => f.type.startsWith("image/"))]);
  const move = (i, d) => setFiles((p) => { const j = i + d; if (j < 0 || j >= p.length) return p; const n = [...p]; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const remove = (i) => setFiles((p) => p.filter((_, idx) => idx !== i));

  const build = async () => {
    setBusy(true); setErr(""); setOut(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      for (const f of files) {
        const bytes = new Uint8Array(await f.arrayBuffer());
        const img = f.type.includes("png") ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        if (fit === "full") {
          const page = doc.addPage([img.width, img.height]);
          page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        } else {
          const page = doc.addPage([595.28, 841.89]); // A4
          const scale = Math.min((page.getWidth() - 40) / img.width, (page.getHeight() - 40) / img.height);
          const w = img.width * scale, h = img.height * scale;
          page.drawImage(img, { x: (page.getWidth() - w) / 2, y: (page.getHeight() - h) / 2, width: w, height: h });
        }
      }
      const bytes = await doc.save();
      setOut({ url: URL.createObjectURL(new Blob([bytes], { type: "application/pdf" })), size: bytes.length });
    } catch (e) {
      setErr("Only JPEG and PNG images can be embedded. Convert WebP first.");
    } finally { setBusy(false); }
  };

  return (
    <ToolShell slug="images-to-pdf">
      {files.length === 0 ? (
        <FileDrop onFiles={add} accept="image/jpeg,image/png" multiple label="Drop images to build a PDF" hint="JPEG & PNG — each image becomes one page." />
      ) : (
        <div className="grid lg:grid-cols-[1fr_300px] gap-6">
          <div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {files.map((f, i) => (
                <div key={i} className="relative rounded-xl overflow-hidden border border-line group">
                  <img src={URL.createObjectURL(f)} alt="" className="w-full h-24 object-cover" />
                  <span className="absolute top-1 left-1 w-5 h-5 rounded-full bg-ink text-paper text-[10px] grid place-items-center">{i + 1}</span>
                  <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 bg-ink/60 opacity-0 group-hover:opacity-100 transition-opacity py-1 text-paper text-xs">
                    <button onClick={() => move(i, -1)} className="px-1">←</button>
                    <button onClick={() => move(i, 1)} className="px-1">→</button>
                    <button onClick={() => remove(i)} className="px-1">×</button>
                  </div>
                </div>
              ))}
              <label className="rounded-xl border-2 border-dashed border-line hover:border-ink grid place-items-center h-24 cursor-pointer text-muted">
                <Icon name="plus" className="w-5 h-5" />
                <input type="file" accept="image/jpeg,image/png" multiple className="hidden" onChange={(e) => add(Array.from(e.target.files))} />
              </label>
            </div>
          </div>
          <aside className="space-y-5">
            <div className="rounded-2xl border border-line p-5">
              <Field label="Page size">
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setFit("fit")} className={`h-10 rounded-lg text-[12px] border ${fit === "fit" ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>A4 centered</button>
                  <button onClick={() => setFit("full")} className={`h-10 rounded-lg text-[12px] border ${fit === "full" ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>Match image</button>
                </div>
              </Field>
            </div>
            {!out ? (
              <Button variant="accent" className="w-full" onClick={build} disabled={busy}>{busy ? "Building…" : "Create PDF"}</Button>
            ) : (
              <a href={out.url} download="images.pdf">
                <Button variant="accent" className="w-full"><Icon name="download" className="w-4 h-4" /> Download PDF ({prettyBytes(out.size)})</Button>
              </a>
            )}
            {err && <p className="text-[12px] text-accent">{err}</p>}
          </aside>
        </div>
      )}
    </ToolShell>
  );
}
