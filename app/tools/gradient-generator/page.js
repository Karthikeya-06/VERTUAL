"use client";

import { useState } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { CopyButton } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";

export default function Page() {
  const [type, setType] = useState("linear");
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState([
    { id: 1, color: "#b4512e", pos: 0 },
    { id: 2, color: "#14110d", pos: 100 },
  ]);

  const sorted = [...stops].sort((a, b) => a.pos - b.pos);
  const stopStr = sorted.map((s) => `${s.color} ${s.pos}%`).join(", ");
  const css = type === "linear" ? `linear-gradient(${angle}deg, ${stopStr})` : `radial-gradient(circle, ${stopStr})`;

  const upd = (id, patch) => setStops((p) => p.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const add = () => setStops((p) => [...p, { id: Date.now(), color: "#d98c5f", pos: 50 }]);
  const del = (id) => stops.length > 2 && setStops((p) => p.filter((s) => s.id !== id));

  return (
    <ToolShell slug="gradient-generator">
      <div className="grid lg:grid-cols-[1fr_340px] gap-6">
        <div>
          <div className="rounded-2xl border border-line h-80 lg:h-[60vh]" style={{ background: css }} />
          <div className="mt-4 rounded-2xl border border-line p-4 flex items-start justify-between gap-4">
            <code className="font-mono text-[12.5px] break-all">background: {css};</code>
            <CopyButton value={`background: ${css};`} />
          </div>
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl border border-line p-5 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {["linear", "radial"].map((t) => (
                <button key={t} onClick={() => setType(t)} className={`h-10 rounded-lg text-[12px] border capitalize ${type === t ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>{t}</button>
              ))}
            </div>
            {type === "linear" && (
              <div>
                <div className="flex justify-between text-[12px] text-ink-soft mb-2"><span>Angle</span><span>{angle}°</span></div>
                <input type="range" min="0" max="360" value={angle} onChange={(e) => setAngle(parseInt(e.target.value))} className="w-full" />
              </div>
            )}
          </div>
          <div className="rounded-2xl border border-line p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[12px] font-medium text-ink-soft">Color stops</span>
              <button onClick={add} className="text-[12px] text-accent flex items-center gap-1"><Icon name="plus" className="w-3.5 h-3.5" /> Add</button>
            </div>
            <div className="space-y-3">
              {stops.map((s) => (
                <div key={s.id} className="flex items-center gap-3">
                  <input type="color" value={s.color} onChange={(e) => upd(s.id, { color: e.target.value })} className="w-9 h-9 rounded border border-line bg-paper" />
                  <input value={s.color} onChange={(e) => upd(s.id, { color: e.target.value })} className="w-24 h-9 px-2 rounded border border-line bg-paper font-mono text-[12px]" />
                  <input type="range" min="0" max="100" value={s.pos} onChange={(e) => upd(s.id, { pos: parseInt(e.target.value) })} className="flex-1" />
                  <span className="text-[11px] text-muted w-8">{s.pos}%</span>
                  {stops.length > 2 && <button onClick={() => del(s.id)} className="text-muted hover:text-accent">×</button>}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </ToolShell>
  );
}
