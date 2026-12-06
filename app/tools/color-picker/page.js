"use client";

import { useState } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { CopyButton } from "@/components/ui/Primitives";

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}
function rgbToOklch(r, g, b) {
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const R = lin(r), G = lin(g), B = lin(b);
  const l = 0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B;
  const m = 0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B;
  const s = 0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B;
  const l_ = Math.cbrt(l), m_ = Math.cbrt(m), s_ = Math.cbrt(s);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const Bb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const C = Math.sqrt(A * A + Bb * Bb);
  let H = (Math.atan2(Bb, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return [Math.round(L * 100), C.toFixed(3), Math.round(H)];
}

export default function Page() {
  const [hex, setHex] = useState("#b4512e");
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const [L, C, H] = rgbToOklch(r, g, b);

  const values = [
    ["HEX", hex.toUpperCase()],
    ["RGB", `rgb(${r}, ${g}, ${b})`],
    ["HSL", `hsl(${h}, ${s}%, ${l}%)`],
    ["OKLCH", `oklch(${L}% ${C} ${H})`],
  ];

  return (
    <ToolShell slug="color-picker">
      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="rounded-2xl border border-line overflow-hidden">
          <div className="h-72" style={{ background: hex }} />
          <div className="p-5 flex items-center gap-4">
            <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="w-14 h-14 rounded-lg border border-line cursor-pointer bg-paper" />
            <input value={hex} onChange={(e) => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && setHex(e.target.value)}
              className="h-11 px-3 rounded-lg border border-line bg-paper font-mono text-[14px] w-36" />
          </div>
        </div>
        <div className="space-y-3">
          {values.map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-line p-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-muted">{k}</div>
                <div className="font-mono text-[14px] mt-0.5">{v}</div>
              </div>
              <CopyButton value={v} label="" />
            </div>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
