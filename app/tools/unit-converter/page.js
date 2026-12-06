"use client";

import { useState } from "react";
import ToolShell from "@/components/ui/ToolShell";

// All factors relative to a base unit per category.
const CATS = {
  Length: { base: "m", units: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 } },
  Weight: { base: "kg", units: { mg: 1e-6, g: 0.001, kg: 1, t: 1000, oz: 0.0283495, lb: 0.453592, st: 6.35029 } },
  Speed: { base: "m/s", units: { "m/s": 1, "km/h": 0.277778, mph: 0.44704, knot: 0.514444, "ft/s": 0.3048 } },
  Data: { base: "B", units: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1.0995e12, Mb: 131072, Gb: 134217728 } },
  Area: { base: "m²", units: { "cm²": 0.0001, "m²": 1, "km²": 1e6, "ft²": 0.092903, acre: 4046.86, ha: 10000 } },
};

function convertTemp(v, from, to) {
  let c = from === "°C" ? v : from === "°F" ? (v - 32) * 5 / 9 : v - 273.15;
  if (to === "°C") return c;
  if (to === "°F") return c * 9 / 5 + 32;
  return c + 273.15;
}

export default function Page() {
  const [cat, setCat] = useState("Length");
  const [val, setVal] = useState(1);
  const isTemp = cat === "Temperature";
  const units = isTemp ? ["°C", "°F", "K"] : Object.keys(CATS[cat].units);
  const [from, setFrom] = useState(units[0]);
  const [to, setTo] = useState(units[1]);

  const changeCat = (c) => {
    setCat(c);
    const u = c === "Temperature" ? ["°C", "°F", "K"] : Object.keys(CATS[c].units);
    setFrom(u[0]); setTo(u[1]);
  };

  let result;
  if (isTemp) result = convertTemp(parseFloat(val) || 0, from, to);
  else {
    const f = CATS[cat].units[from], t = CATS[cat].units[to];
    result = ((parseFloat(val) || 0) * f) / t;
  }
  const pretty = Number.isFinite(result) ? parseFloat(result.toPrecision(7)).toString() : "—";

  return (
    <ToolShell slug="unit-converter">
      <div className="max-w-2xl">
        <div className="flex flex-wrap gap-2 mb-6">
          {["Length", "Weight", "Temperature", "Speed", "Data", "Area"].map((c) => (
            <button key={c} onClick={() => changeCat(c)} className={`h-9 px-4 rounded-full text-[13px] border transition-colors ${cat === c ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>{c}</button>
          ))}
        </div>
        <div className="rounded-2xl border border-line p-6">
          <div className="grid sm:grid-cols-[1fr_auto_1fr] gap-4 items-end">
            <div>
              <label className="text-[12px] text-ink-soft block mb-2">From</label>
              <input type="number" value={val} onChange={(e) => setVal(e.target.value)} className="w-full h-12 px-3 rounded-lg border border-line bg-paper text-lg mb-2" />
              <select value={from} onChange={(e) => setFrom(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-line bg-paper text-[13px]">
                {units.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
            <button onClick={() => { setFrom(to); setTo(from); }} className="h-12 w-12 rounded-full border border-line hover:border-ink grid place-items-center mb-[42px]">⇄</button>
            <div>
              <label className="text-[12px] text-ink-soft block mb-2">To</label>
              <div className="w-full h-12 px-3 rounded-lg border border-line bg-paper-2 text-lg grid items-center font-medium text-accent mb-2 overflow-hidden">{pretty}</div>
              <select value={to} onChange={(e) => setTo(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-line bg-paper text-[13px]">
                {units.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>
          <p className="mt-6 text-center text-[14px] text-ink-soft">{val} {from} = <strong>{pretty} {to}</strong></p>
        </div>
      </div>
    </ToolShell>
  );
}
