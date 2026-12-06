"use client";

import { useState, useRef } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { FileDrop, Button, Field } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { loadImage, canvasToBlob, prettyBytes } from "@/lib/img";

export default function Page() {
  const [src, setSrc] = useState(null);
  const [w, setW] = useState(0);
  const [h, setH] = useState(0);
  const [lock, setLock] = useState(true);
  const [out, setOut] = useState(null);
  const imgRef = useRef(null);
  const ratio = useRef(1);

  const onFiles = async (files) => {
    const f = files[0];
    const { img, url } = await loadImage(f);
    imgRef.current = img;
    ratio.current = img.width / img.height;
    setSrc({ file: f, url, w: img.width, h: img.height });
    setW(img.width); setH(img.height); setOut(null);
  };

  const setWidth = (val) => { setW(val); if (lock) setH(Math.round(val / ratio.current)); setOut(null); };
  const setHeight = (val) => { setH(val); if (lock) setW(Math.round(val * ratio.current)); setOut(null); };

  const resize = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, w); canvas.height = Math.max(1, h);
    canvas.getContext("2d").drawImage(imgRef.current, 0, 0, canvas.width, canvas.height);
    const type = src.file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await canvasToBlob(canvas, type, 0.92);
    setOut({ url: URL.createObjectURL(blob), size: blob.size, ext: type === "image/png" ? "png" : "jpg" });
  };

  if (!src) return <ToolShell slug="image-resize"><FileDrop onFiles={onFiles} accept="image/*" label="Drop an image to resize" hint="Keeps the aspect ratio by default." /></ToolShell>;

  return (
    <ToolShell slug="image-resize">
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div>
          <div className="rounded-2xl border border-line overflow-hidden bg-paper-2 grid place-items-center min-h-[300px]">
            <img src={out?.url || src.url} alt="" className="max-w-full max-h-[60vh] object-contain" />
          </div>
          <button onClick={() => setSrc(null)} className="mt-3 text-[12px] text-muted hover:text-ink">← Choose another image</button>
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl border border-line p-5 space-y-4">
            <p className="text-[12px] text-muted">Original {src.w}×{src.h}</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Width"><input type="number" value={w} onChange={(e) => setWidth(parseInt(e.target.value) || 0)} className="w-full h-10 px-3 rounded-lg border border-line bg-paper text-[13px]" /></Field>
              <Field label="Height"><input type="number" value={h} onChange={(e) => setHeight(parseInt(e.target.value) || 0)} className="w-full h-10 px-3 rounded-lg border border-line bg-paper text-[13px]" /></Field>
            </div>
            <label className="flex items-center gap-2 text-[13px] cursor-pointer">
              <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} /> Lock aspect ratio
            </label>
            <div className="flex flex-wrap gap-2">
              {[25, 50, 75].map((p) => (
                <button key={p} onClick={() => { setW(Math.round(src.w * p / 100)); setH(Math.round(src.h * p / 100)); setOut(null); }}
                  className="h-8 px-3 rounded-full border border-line hover:border-ink text-[12px]">{p}%</button>
              ))}
            </div>
          </div>
          {!out ? (
            <Button variant="accent" className="w-full" onClick={resize}>Resize</Button>
          ) : (
            <a href={out.url} download={`resized-${w}x${h}.${out.ext}`}>
              <Button variant="accent" className="w-full"><Icon name="download" className="w-4 h-4" /> Download ({prettyBytes(out.size)})</Button>
            </a>
          )}
        </aside>
      </div>
    </ToolShell>
  );
}
