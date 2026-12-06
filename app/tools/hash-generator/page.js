"use client";

import { useState, useEffect } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { CopyButton } from "@/components/ui/Primitives";

const ALGOS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];

export default function Page() {
  const [text, setText] = useState("");
  const [hashes, setHashes] = useState({});

  useEffect(() => {
    let active = true;
    (async () => {
      if (!text) { setHashes({}); return; }
      const data = new TextEncoder().encode(text);
      const out = {};
      for (const a of ALGOS) {
        const buf = await crypto.subtle.digest(a, data);
        out[a] = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
      }
      if (active) setHashes(out);
    })();
    return () => { active = false; };
  }, [text]);

  return (
    <ToolShell slug="hash-generator">
      <div className="max-w-3xl">
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste text to hash…"
          className="w-full h-40 p-4 rounded-2xl border border-line bg-paper font-mono text-[13px] outline-none focus:border-ink resize-none" spellCheck={false} />
        <div className="mt-5 space-y-3">
          {ALGOS.map((a) => (
            <div key={a} className="rounded-2xl border border-line p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] font-medium text-ink-soft">{a}</span>
                {hashes[a] && <CopyButton value={hashes[a]} />}
              </div>
              <p className="font-mono text-[12.5px] break-all text-ink-soft">{hashes[a] || <span className="text-muted">—</span>}</p>
            </div>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
