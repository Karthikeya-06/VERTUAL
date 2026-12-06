"use client";

import { useState } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { Button, CopyButton } from "@/components/ui/Primitives";

export default function Page() {
  const [mode, setMode] = useState("enc");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [err, setErr] = useState("");

  const run = () => {
    setErr("");
    try {
      if (mode === "enc") {
        setOutput(btoa(unescape(encodeURIComponent(input))));
      } else {
        setOutput(decodeURIComponent(escape(atob(input.trim()))));
      }
    } catch { setErr("That doesn't look like valid Base64."); setOutput(""); }
  };

  return (
    <ToolShell slug="base64">
      <div className="flex gap-2 mb-4">
        {[["enc", "Encode"], ["dec", "Decode"]].map(([v, l]) => (
          <button key={v} onClick={() => { setMode(v); setOutput(""); }} className={`h-9 px-4 rounded-full text-[13px] border ${mode === v ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>{l}</button>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div>
          <span className="text-[12px] font-medium text-ink-soft block mb-2">{mode === "enc" ? "Text" : "Base64"}</span>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} className="w-full h-[46vh] p-4 rounded-2xl border border-line bg-paper font-mono text-[13px] outline-none focus:border-ink resize-none" spellCheck={false} />
          <Button variant="accent" className="mt-3" onClick={run}>{mode === "enc" ? "Encode" : "Decode"}</Button>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2 h-6"><span className="text-[12px] font-medium text-ink-soft">Result</span>{output && <CopyButton value={output} />}</div>
          <pre className="w-full h-[46vh] p-4 rounded-2xl border border-line bg-paper-2/40 font-mono text-[13px] overflow-auto whitespace-pre-wrap break-all">{output}</pre>
          {err && <p className="mt-3 text-[13px] text-accent">✕ {err}</p>}
        </div>
      </div>
    </ToolShell>
  );
}
