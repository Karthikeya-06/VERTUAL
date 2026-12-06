"use client";

import { useState } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { Button, CopyButton } from "@/components/ui/Primitives";
import { parseCSV, rowsToObjects, objectsToCSV } from "@/lib/csv";

export default function Page() {
  const [dir, setDir] = useState("c2j");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [err, setErr] = useState("");

  const run = () => {
    setErr("");
    try {
      if (dir === "c2j") {
        setOutput(JSON.stringify(rowsToObjects(parseCSV(input.trim())), null, 2));
      } else {
        const data = JSON.parse(input);
        if (!Array.isArray(data)) throw new Error("Expected a JSON array of objects.");
        setOutput(objectsToCSV(data));
      }
    } catch (e) { setErr(e.message); setOutput(""); }
  };

  return (
    <ToolShell slug="csv-to-json">
      <div className="flex gap-2 mb-4">
        <button onClick={() => { setDir("c2j"); setOutput(""); }} className={`h-9 px-4 rounded-full text-[13px] border ${dir === "c2j" ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>CSV → JSON</button>
        <button onClick={() => { setDir("j2c"); setOutput(""); }} className={`h-9 px-4 rounded-full text-[13px] border ${dir === "j2c" ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>JSON → CSV</button>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-medium text-ink-soft">{dir === "c2j" ? "CSV" : "JSON"} input</span>
            <label className="text-[12px] text-accent cursor-pointer">Upload<input type="file" accept=".csv,.json,text/*" className="hidden" onChange={async (e) => setInput(await e.target.files[0].text())} /></label>
          </div>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={dir === "c2j" ? "name,age\nAda,36" : '[{"name":"Ada","age":36}]'}
            className="w-full h-[50vh] p-4 rounded-2xl border border-line bg-paper font-mono text-[13px] outline-none focus:border-ink resize-none" spellCheck={false} />
          <Button variant="accent" className="mt-3" onClick={run}>Convert</Button>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2 h-6">
            <span className="text-[12px] font-medium text-ink-soft">Output</span>
            {output && <CopyButton value={output} />}
          </div>
          <pre className="w-full h-[50vh] p-4 rounded-2xl border border-line bg-paper-2/40 font-mono text-[13px] overflow-auto whitespace-pre-wrap break-words">{output}</pre>
          {err && <p className="mt-3 text-[13px] text-accent">✕ {err}</p>}
        </div>
      </div>
    </ToolShell>
  );
}
