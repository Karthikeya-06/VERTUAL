"use client";

import { useState, useRef } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { FileDrop, Button, Field } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { loadImage, canvasToBlob, prettyBytes } from "@/lib/img";

const FORMATS = [["image/png", "PNG", "png"], ["image/jpeg", "JPEG", "jpg"], ["image/webp", "WebP", "webp"]];

export default function Page() {
  const [src, setSrc] = useState(null);
  const [fmt, setFmt] = useState("image/webp");
  const [out, setOut] = useState(null);
  const imgRef = useRef(null);

  const onFiles = async (files) => {
    const f = files[0];
    const { img, url } = await loadImage(f);
    imgRef.current = img;
    setSrc({ file: f, url, w: img.width, h: img.height });
    setOut(null);
  };

  const convert = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = src.w; canvas.height = src.h;
    const ctx = canvas.getContext("2d");
    if (fmt === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, src.w, src.h); }
    ctx.drawImage(imgRef.current, 0, 0);
    const blob = await canvasToBlob(canvas, fmt, 0.92);
    const ext = FORMATS.find((f) => f[0] === fmt)[2];
    setOut({ url: URL.createObjectURL(blob), size: blob.size, ext });
  };

  if (!src) return <ToolShell slug="image-convert"><FileDrop onFiles={onFiles} accept="image/*" label="Drop an image to convert" hint="PNG · JPEG · WebP" /></ToolShell>;

  return (
    <ToolShell slug="image-convert">
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div>
          <div className="rounded-2xl border border-line overflow-hidden bg-paper-2 grid place-items-center min-h-[300px]">
            <img src={src.url} alt="" className="max-w-full max-h-[60vh] object-contain" />
          </div>
          <button onClick={() => setSrc(null)} className="mt-3 text-[12px] text-muted hover:text-ink">← Choose another image</button>
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl border border-line p-5">
            <Field label="Convert to">
              <div className="grid grid-cols-3 gap-2">
                {FORMATS.map(([v, l]) => (
                  <button key={v} onClick={() => { setFmt(v); setOut(null); }}
                    className={`h-10 rounded-lg text-[12px] border transition-colors ${fmt === v ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>{l}</button>
                ))}
              </div>
            </Field>
            <p className="text-[12px] text-muted mt-3">{src.w}×{src.h} · {prettyBytes(src.file.size)}</p>
          </div>
          {!out ? (
            <Button variant="accent" className="w-full" onClick={convert}>Convert</Button>
          ) : (
            <a href={out.url} download={`converted.${out.ext}`}>
              <Button variant="accent" className="w-full"><Icon name="download" className="w-4 h-4" /> Download .{out.ext} ({prettyBytes(out.size)})</Button>
            </a>
          )}
        </aside>
      </div>
    </ToolShell>
  );
}
