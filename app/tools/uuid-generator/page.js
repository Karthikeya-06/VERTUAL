"use client";

import { useState, useCallback } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { Button, CopyButton, Field } from "@/components/ui/Primitives";

export default function Page() {
  const [count, setCount] = useState(5);
  const [list, setList] = useState([]);

  const gen = useCallback(() => {
    const out = [];
    for (let i = 0; i < count; i++) out.push(crypto.randomUUID());
    setList(out);
  }, [count]);

  return (
    <ToolShell slug="uuid-generator">
      <div className="max-w-2xl">
        <div className="rounded-2xl border border-line p-5 flex items-end gap-4">
          <div className="flex-1">
            <Field label="How many" hint={`${count}`}>
              <input type="range" min="1" max="50" value={count} onChange={(e) => setCount(parseInt(e.target.value))} className="w-full" />
            </Field>
          </div>
          <Button variant="accent" onClick={gen}>Generate</Button>
        </div>
        {list.length > 0 && (
          <div className="mt-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[12px] text-muted">{list.length} v4 UUIDs</span>
              <CopyButton value={list.join("\n")} label="Copy all" />
            </div>
            <div className="rounded-2xl border border-line divide-y divide-line">
              {list.map((u, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-2.5 font-mono text-[13px]">
                  <span>{u}</span>
                  <CopyButton value={u} label="" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
