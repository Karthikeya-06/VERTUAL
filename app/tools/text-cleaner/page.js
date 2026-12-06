"use client";

import { useState, useMemo } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { CopyButton } from "@/components/ui/Primitives";

const OPTS = [
  ["trim", "Trim each line"],
  ["blanks", "Remove blank lines"],
  ["dupes", "Remove duplicate lines"],
  ["collapse", "Collapse extra spaces"],
  ["sort", "Sort A → Z"],
  ["lower", "Lowercase everything"],
];

export default function Page() {
  const [text, setText] = useState("");
  const [on, setOn] = useState({ trim: true, blanks: true, collapse: true });

  const output = useMemo(() => {
    let lines = text.split("\n");
    if (on.trim) lines = lines.map((l) => l.trim());
    if (on.collapse) lines = lines.map((l) => l.replace(/[ \t]{2,}/g, " "));
    if (on.lower) lines = lines.map((l) => l.toLowerCase());
    if (on.blanks) lines = lines.filter((l) => l.trim() !== "");
    if (on.dupes) lines = [...new Set(lines)];
    if (on.sort) lines = [...lines].sort((a, b) => a.localeCompare(b));
    return lines.join("\n");
  }, [text, on]);

  return (
    <ToolShell slug="text-cleaner">
      <div className="grid lg:grid-cols-[1fr_260px] gap-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <span className="text-[12px] font-medium text-ink-soft block mb-2">Input</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste messy text…"
              className="w-full h-[52vh] p-4 rounded-2xl border border-line bg-paper font-mono text-[13px] outline-none focus:border-ink resize-none" spellCheck={false} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2 h-6"><span className="text-[12px] font-medium text-ink-soft">Cleaned</span>{output && <CopyButton value={output} />}</div>
            <pre className="w-full h-[52vh] p-4 rounded-2xl border border-line bg-paper-2/40 font-mono text-[13px] overflow-auto whitespace-pre-wrap">{output}</pre>
          </div>
        </div>
        <aside className="rounded-2xl border border-line p-5 space-y-3 h-fit">
          <p className="text-[12px] font-medium text-ink-soft">Operations</p>
          {OPTS.map(([k, l]) => (
            <label key={k} className="flex items-center gap-2.5 text-[13px] cursor-pointer">
              <input type="checkbox" checked={!!on[k]} onChange={(e) => setOn((o) => ({ ...o, [k]: e.target.checked }))} />
              {l}
            </label>
          ))}
        </aside>
      </div>
    </ToolShell>
  );
}
