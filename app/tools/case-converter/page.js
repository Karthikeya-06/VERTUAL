"use client";

import { useState } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { CopyButton } from "@/components/ui/Primitives";

const words = (s) => s.match(/[A-Za-z0-9]+/g) || [];

const T = {
  "UPPERCASE": (s) => s.toUpperCase(),
  "lowercase": (s) => s.toLowerCase(),
  "Title Case": (s) => s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()),
  "Sentence case": (s) => s.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase()),
  "camelCase": (s) => words(s).map((w, i) => i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()).join(""),
  "PascalCase": (s) => words(s).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(""),
  "snake_case": (s) => words(s).map((w) => w.toLowerCase()).join("_"),
  "kebab-case": (s) => words(s).map((w) => w.toLowerCase()).join("-"),
  "CONSTANT_CASE": (s) => words(s).map((w) => w.toUpperCase()).join("_"),
};

export default function Page() {
  const [text, setText] = useState("");
  const [active, setActive] = useState("Title Case");
  const output = text ? T[active](text) : "";

  return (
    <ToolShell slug="case-converter">
      <div className="max-w-3xl">
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste text…"
          className="w-full h-36 p-4 rounded-2xl border border-line bg-paper text-[15px] outline-none focus:border-ink resize-none" />
        <div className="flex flex-wrap gap-2 mt-4">
          {Object.keys(T).map((k) => (
            <button key={k} onClick={() => setActive(k)} className={`h-9 px-4 rounded-full text-[12.5px] border transition-colors ${active === k ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>{k}</button>
          ))}
        </div>
        <div className="mt-5 rounded-2xl border border-line p-5">
          <div className="flex items-center justify-between mb-3"><span className="text-[12px] font-medium text-ink-soft">{active}</span>{output && <CopyButton value={output} />}</div>
          <p className="text-[15px] break-words whitespace-pre-wrap min-h-[2em]">{output || <span className="text-muted">Result appears here</span>}</p>
        </div>
      </div>
    </ToolShell>
  );
}
