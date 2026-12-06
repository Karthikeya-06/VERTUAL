"use client";

import { useState, useRef } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { FileDrop, Button } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { loadImage, canvasToBlob, prettyBytes } from "@/lib/img";

export default function Page() {
  const [src, setSrc] = useState(null);
  const [rot, setRot] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [out, setOut] = useState(null);
  const imgRef = useRef(null);

  const onFiles = async (files) => {
    const f = files[0];
    const { img, url } = await loadImage(f);
    imgRef.current = img;
    setSrc({ file: f, url });
    setRot(0); setFlipH(false); setFlipV(false); setOut(null);
  };

  const render = async () => {
    const img = imgRef.current;
    const rad = (rot * Math.PI) / 180;
    const swap = rot % 180 !== 0;
    const canvas = document.createElement("canvas");
    canvas.width = swap ? img.height : img.width;
    canvas.height = swap ? img.width : img.height;
    const ctx = canvas.getContext("2d");
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rad);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    const type = src.file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await canvasToBlob(canvas, type, 0.92);
    setOut({ url: URL.createObjectURL(blob), size: blob.size, ext: type === "image/png" ? "png" : "jpg" });
  };

  if (!src) return <ToolShell slug="image-rotate"><FileDrop onFiles={onFiles} accept="image/*" label="Drop an image to rotate or flip" hint="90° steps, horizontal and vertical flip." /></ToolShell>;

  return (
    <ToolShell slug="image-rotate">
      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        <div>
          <div className="rounded-2xl border border-line overflow-hidden bg-paper-2 grid place-items-center min-h-[320px] p-6">
            <img src={src.url} alt="" className="max-w-full max-h-[55vh] object-contain transition-transform"
              style={{ transform: `rotate(${rot}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})` }} />
          </div>
          <button onClick={() => setSrc(null)} className="mt-3 text-[12px] text-muted hover:text-ink">← Choose another image</button>
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl border border-line p-5 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Button variant="ghost" onClick={() => { setRot((r) => (r + 270) % 360); setOut(null); }}>↺ Left</Button>
              <Button variant="ghost" onClick={() => { setRot((r) => (r + 90) % 360); setOut(null); }}>↻ Right</Button>
              <Button variant="ghost" onClick={() => { setFlipH((v) => !v); setOut(null); }}>⇆ Flip H</Button>
              <Button variant="ghost" onClick={() => { setFlipV((v) => !v); setOut(null); }}>⇅ Flip V</Button>
            </div>
            <p className="text-[12px] text-muted text-center">Rotation {rot}°</p>
          </div>
          {!out ? (
            <Button variant="accent" className="w-full" onClick={render}>Apply</Button>
          ) : (
            <a href={out.url} download={`rotated.${out.ext}`}>
              <Button variant="accent" className="w-full"><Icon name="download" className="w-4 h-4" /> Download ({prettyBytes(out.size)})</Button>
            </a>
          )}
        </aside>
      </div>
    </ToolShell>
  );
}
