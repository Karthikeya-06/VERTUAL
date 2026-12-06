"use client";

import { useState } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { CopyButton } from "@/components/ui/Primitives";

function b64urlDecode(str) {
  str = str.replace(/-/g, "+").replace(/_/g, "/");
  while (str.length % 4) str += "=";
  return decodeURIComponent(escape(atob(str)));
}

export default function Page() {
  const [token, setToken] = useState("");
  const [parts, setParts] = useState(null);
  const [err, setErr] = useState("");

  const decode = (val) => {
    setToken(val); setErr("");
    if (!val.trim()) { setParts(null); return; }
    try {
      const [h, p] = val.trim().split(".");
      const header = JSON.parse(b64urlDecode(h));
      const payload = JSON.parse(b64urlDecode(p));
      setParts({ header, payload });
    } catch { setErr("Not a valid JWT (expected header.payload.signature)."); setParts(null); }
  };

  const expInfo = parts?.payload?.exp
    ? (() => { const d = new Date(parts.payload.exp * 1000); return { d: d.toLocaleString(), expired: d < new Date() }; })()
    : null;

  return (
    <ToolShell slug="jwt-decoder">
      <div className="max-w-3xl">
        <textarea value={token} onChange={(e) => decode(e.target.value)} placeholder="Paste a JWT…"
          className="w-full h-28 p-4 rounded-2xl border border-line bg-paper font-mono text-[13px] outline-none focus:border-ink resize-none break-all" spellCheck={false} />
        {err && <p className="mt-3 text-[13px] text-accent">✕ {err}</p>}
        {parts && (
          <div className="grid sm:grid-cols-2 gap-4 mt-5">
            {[["Header", parts.header], ["Payload", parts.payload]].map(([title, obj]) => (
              <div key={title} className="rounded-2xl border border-line p-4">
                <div className="flex items-center justify-between mb-2"><span className="text-[12px] font-medium text-ink-soft">{title}</span><CopyButton value={JSON.stringify(obj, null, 2)} /></div>
                <pre className="font-mono text-[12.5px] overflow-auto whitespace-pre-wrap break-words">{JSON.stringify(obj, null, 2)}</pre>
              </div>
            ))}
            {expInfo && (
              <div className={`sm:col-span-2 rounded-xl p-4 text-[13px] border ${expInfo.expired ? "border-accent/40 bg-accent/5 text-accent" : "border-ok/30 bg-ok/5 text-ok"}`}>
                {expInfo.expired ? "⚠ Expired" : "✓ Valid"} — expires {expInfo.d}
              </div>
            )}
          </div>
        )}
        <p className="mt-4 text-[12px] text-muted">Decoding only — the signature is not verified. Nothing is sent anywhere.</p>
      </div>
    </ToolShell>
  );
}
