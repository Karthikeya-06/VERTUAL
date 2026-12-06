"use client";

import { useState } from "react";
import { FileDrop, Button } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { CONVERTERS } from "@/lib/convert";
import { prettyBytes } from "@/lib/img";

export default function ConverterTool({ converter, accept, fromLabel, toLabel, note, dropHint }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [out, setOut] = useState(null);
  const [err, setErr] = useState("");

  const cfg = CONVERTERS[converter];

  const run = async () => {
    setBusy(true); setErr(""); setOut(null); setStage("Loading engine…");
    try {
      const blob = await cfg.fn(file, setStage);
      setOut({ url: URL.createObjectURL(blob), size: blob.size });
      setStage("Done");
    } catch (e) {
      console.error(e);
      setErr("Could not convert this file. It may be password-protected, scanned (image-only), or in an unexpected format.");
    } finally { setBusy(false); }
  };

  const baseName = file ? file.name.replace(/\.[^.]+$/, "") : "converted";

  if (!file) {
    return (
      <FileDrop onFiles={(f) => { setFile(f[0]); setOut(null); setErr(""); }} accept={accept}
        label={`Drop a ${fromLabel} file`} hint={dropHint || `Converts ${fromLabel} → ${toLabel}, entirely on your device.`} />
    );
  }

  return (
    <div className="max-w-xl">
      <div className="rounded-2xl border border-line p-6 flex items-center gap-4">
        <span className="w-12 h-12 rounded-xl bg-paper-2 border border-line grid place-items-center text-ink-soft shrink-0">
          <Icon name="pdf" className="w-6 h-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium truncate">{file.name}</p>
          <p className="text-[12px] text-muted">{prettyBytes(file.size)} · {fromLabel} → {toLabel}</p>
        </div>
        <button onClick={() => { setFile(null); setOut(null); }} className="text-[12px] text-muted hover:text-ink shrink-0">Change</button>
      </div>

      {note && (
        <div className="mt-4 flex items-start gap-2 text-[12px] text-ink-soft bg-paper-2/60 border border-line rounded-xl px-4 py-3">
          <Icon name="sparkle" className="w-4 h-4 text-accent shrink-0 mt-0.5" /> {note}
        </div>
      )}

      <div className="mt-5">
        {!busy && !out && <Button variant="accent" className="w-full" onClick={run}>Convert to {toLabel}</Button>}
        {busy && (
          <div className="rounded-2xl border border-ink bg-ink text-paper p-5">
            <p className="text-[13px] mb-3">{stage}</p>
            <div className="h-1.5 rounded-full bg-paper/20 overflow-hidden"><div className="h-full w-1/2 bg-accent spin-bar" /></div>
          </div>
        )}
        {out && !busy && (
          <div className="rounded-2xl border border-ok/30 bg-ok/5 p-5">
            <div className="flex items-center gap-2 text-ok text-[13px] mb-3"><Icon name="check" className="w-4 h-4" /> Converted ({prettyBytes(out.size)})</div>
            <a href={out.url} download={`${baseName}.${cfg.ext}`}>
              <Button variant="accent" className="w-full"><Icon name="download" className="w-4 h-4" /> Download .{cfg.ext}</Button>
            </a>
            <button onClick={() => setOut(null)} className="w-full mt-2 text-[12px] text-muted hover:text-ink">Convert again</button>
          </div>
        )}
        {err && <p className="text-[13px] text-accent mt-3">{err}</p>}
      </div>
    </div>
  );
}
