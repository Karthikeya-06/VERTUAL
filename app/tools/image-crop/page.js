"use client";

import { useState, useRef, useEffect } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { FileDrop, Button, Field } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { loadImage, canvasToBlob, prettyBytes } from "@/lib/img";

const RATIOS = [["free", "Free", 0], ["1:1", "1:1", 1], ["4:5", "4:5", 4 / 5], ["16:9", "16:9", 16 / 9], ["9:16", "9:16", 9 / 16]];

export default function Page() {
  const [src, setSrc] = useState(null);
  const [box, setBox] = useState({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 }); // normalized 0..1
  const [ratio, setRatio] = useState(0);
  const [out, setOut] = useState(null);
  const imgRef = useRef(null);
  const wrapRef = useRef(null);
  const drag = useRef(null);

  const onFiles = async (files) => {
    const f = files[0];
    const { img, url } = await loadImage(f);
    imgRef.current = img;
    setSrc({ file: f, url, w: img.width, h: img.height });
    setBox({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
    setOut(null);
  };

  const applyRatio = (r) => {
    setRatio(r);
    if (!r || !src) return;
    // fit a centered box of ratio r within image
    const imgR = src.w / src.h;
    let w = 0.8, h = 0.8;
    const boxR = (w * src.w) / (h * src.h);
    if (boxR > r) w = (h * src.h * r) / src.w;
    else h = (w * src.w / r) / src.h;
    setBox({ x: (1 - w) / 2, y: (1 - h) / 2, w, h });
    setOut(null);
  };

  const onDown = (e, mode) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = wrapRef.current.getBoundingClientRect();
    drag.current = { mode, startX: e.clientX, startY: e.clientY, rect, box: { ...box } };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.startX) / d.rect.width;
    const dy = (e.clientY - d.startY) / d.rect.height;
    let nb = { ...d.box };
    if (d.mode === "move") {
      nb.x = Math.min(Math.max(0, d.box.x + dx), 1 - d.box.w);
      nb.y = Math.min(Math.max(0, d.box.y + dy), 1 - d.box.h);
    } else {
      nb.w = Math.min(Math.max(0.05, d.box.w + dx), 1 - d.box.x);
      if (ratio) nb.h = (nb.w * src.w / ratio) / src.h;
      else nb.h = Math.min(Math.max(0.05, d.box.h + dy), 1 - d.box.y);
      nb.h = Math.min(nb.h, 1 - d.box.y);
    }
    setBox(nb);
    setOut(null);
  };
  const onUp = () => {
    drag.current = null;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
  };
  useEffect(() => () => onUp(), []);

  const crop = async () => {
    const sx = box.x * src.w, sy = box.y * src.h, sw = box.w * src.w, sh = box.h * src.h;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(sw); canvas.height = Math.round(sh);
    canvas.getContext("2d").drawImage(imgRef.current, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    const type = src.file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await canvasToBlob(canvas, type, 0.92);
    setOut({ url: URL.createObjectURL(blob), size: blob.size, ext: type === "image/png" ? "png" : "jpg", w: canvas.width, h: canvas.height });
  };

  if (!src) return <ToolShell slug="image-crop"><FileDrop onFiles={onFiles} accept="image/*" label="Drop an image to crop" hint="Drag the frame, or pick a fixed ratio." /></ToolShell>;

  return (
    <ToolShell slug="image-crop">
      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        <div>
          <div ref={wrapRef} className="relative inline-block rounded-2xl overflow-hidden border border-line select-none max-w-full">
            <img src={src.url} alt="" className="block max-w-full max-h-[60vh] pointer-events-none" draggable={false} />
            <div className="absolute inset-0 bg-ink/40" style={{
              clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 ${box.y * 100}%, ${box.x * 100}% ${box.y * 100}%, ${box.x * 100}% ${(box.y + box.h) * 100}%, ${(box.x + box.w) * 100}% ${(box.y + box.h) * 100}%, ${(box.x + box.w) * 100}% ${box.y * 100}%, 0 ${box.y * 100}%)`,
            }} />
            <div className="absolute border-2 border-paper cursor-move"
              style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }}
              onPointerDown={(e) => onDown(e, "move")}>
              <span className="absolute -right-2 -bottom-2 w-4 h-4 bg-accent rounded-full cursor-se-resize border-2 border-paper"
                onPointerDown={(e) => onDown(e, "resize")} />
            </div>
          </div>
          <button onClick={() => setSrc(null)} className="mt-3 text-[12px] text-muted hover:text-ink block">← Choose another image</button>
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl border border-line p-5">
            <Field label="Aspect ratio">
              <div className="flex flex-wrap gap-2">
                {RATIOS.map(([k, l, r]) => (
                  <button key={k} onClick={() => applyRatio(r)}
                    className={`h-8 px-3 rounded-full text-[12px] border transition-colors ${ratio === r ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>{l}</button>
                ))}
              </div>
            </Field>
            <p className="text-[12px] text-muted mt-4">Crop: {Math.round(box.w * src.w)}×{Math.round(box.h * src.h)}</p>
          </div>
          {!out ? (
            <Button variant="accent" className="w-full" onClick={crop}>Crop</Button>
          ) : (
            <a href={out.url} download={`cropped-${out.w}x${out.h}.${out.ext}`}>
              <Button variant="accent" className="w-full"><Icon name="download" className="w-4 h-4" /> Download ({prettyBytes(out.size)})</Button>
            </a>
          )}
        </aside>
      </div>
    </ToolShell>
  );
}
