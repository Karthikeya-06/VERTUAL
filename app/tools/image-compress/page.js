"use client";

import { useState, useRef, useEffect } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { FileDrop, Button, Field } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { loadImage, canvasToBlob, prettyBytes } from "@/lib/img";

export default function Page() {
  const [src, setSrc] = useState(null);
  const [quality, setQuality] = useState(0.7);
  const [out, setOut] = useState(null);
  const imgRef = useRef(null);

  const onFiles = async (files) => {
    const f = files[0];
    const { img, url } = await loadImage(f);
    imgRef.current = img;
    setSrc({ file: f, url, w: img.width, h: img.height });
  };

  useEffect(() => {
    if (!src) return;
    const t = setTimeout(async () => {
      const canvas = document.createElement("canvas");
      canvas.width = src.w;
      canvas.height = src.h;
      canvas.getContext("2d").drawImage(imgRef.current, 0, 0);
      const blob = await canvasToBlob(canvas, "image/jpeg", quality);
      setOut({ url: URL.createObjectURL(blob), size: blob.size });
    }, 120);
    return () => clearTimeout(t);
  }, [src, quality]);

  if (!src) return <ToolShell slug="image-compress"><FileDrop onFiles={onFiles} accept="image/*" label="Drop an image to compress" hint="PNG or JPEG — watch the size drop live." /></ToolShell>;

  const saved = out ? Math.max(0, Math.round((1 - out.size / src.file.size) * 100)) : 0;

  return (
    <ToolShell slug="image-compress">
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div>
          <div className="rounded-2xl border border-line overflow-hidden bg-paper-2 grid place-items-center min-h-[300px]">
            <img src={out?.url || src.url} alt="" className="max-w-full max-h-[60vh] object-contain" />
          </div>
          <button onClick={() => { setSrc(null); setOut(null); }} className="mt-3 text-[12px] text-muted hover:text-ink">← Choose another image</button>
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl border border-line p-5">
            <Field label="Quality" hint={`${Math.round(quality * 100)}%`}>
              <input type="range" min="0.1" max="1" step="0.05" value={quality} onChange={(e) => setQuality(parseFloat(e.target.value))} className="w-full" />
            </Field>
            <div className="mt-5 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-paper-2 p-3">
                <div className="text-[11px] text-muted">Original</div>
                <div className="font-medium">{prettyBytes(src.file.size)}</div>
              </div>
              <div className="rounded-xl bg-paper-2 p-3">
                <div className="text-[11px] text-muted">Compressed</div>
                <div className="font-medium text-accent">{out ? prettyBytes(out.size) : "…"}</div>
              </div>
            </div>
            {out && <p className="text-center text-[13px] mt-3">You save <strong className="text-accent">{saved}%</strong></p>}
          </div>
          {out && (
            <a href={out.url} download={`compressed-${src.file.name.replace(/\.[^.]+$/, "")}.jpg`}>
              <Button variant="accent" className="w-full"><Icon name="download" className="w-4 h-4" /> Download JPEG</Button>
            </a>
          )}
        </aside>
      </div>
    </ToolShell>
  );
}
