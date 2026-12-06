"use client";

import { useState, useRef } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { FileDrop, Button } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { loadImage, canvasToBlob, prettyBytes } from "@/lib/img";

export default function Page() {
  const [src, setSrc] = useState(null);
  const [out, setOut] = useState(null);
  const imgRef = useRef(null);

  const onFiles = async (files) => {
    const f = files[0];
    const { img, url } = await loadImage(f);
    imgRef.current = img;
    setSrc({ file: f, url, w: img.width, h: img.height });
    // Re-draw through a canvas: the re-encoded image carries no EXIF/GPS.
    const canvas = document.createElement("canvas");
    canvas.width = img.width; canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    const type = f.type === "image/png" ? "image/png" : "image/jpeg";
    if (type === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, img.width, img.height); }
    ctx.drawImage(img, 0, 0);
    const blob = await canvasToBlob(canvas, type, 0.95);
    setOut({ url: URL.createObjectURL(blob), size: blob.size, ext: type === "image/png" ? "png" : "jpg" });
  };

  if (!src) return <ToolShell slug="remove-metadata"><FileDrop onFiles={onFiles} accept="image/*" label="Drop a photo to strip its metadata" hint="Removes EXIF, GPS and camera data by re-encoding." /></ToolShell>;

  return (
    <ToolShell slug="remove-metadata">
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div>
          <img src={out?.url || src.url} alt="" className="rounded-2xl border border-line max-w-full max-h-[60vh] object-contain" />
          <button onClick={() => { setSrc(null); setOut(null); }} className="mt-3 text-[12px] text-muted hover:text-ink">← Choose another image</button>
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl border border-line p-5">
            <div className="flex items-center gap-2 text-[13px] text-ok mb-2">
              <Icon name="check" className="w-4 h-4" /> Metadata removed
            </div>
            <p className="text-[13px] text-muted">The image was re-drawn to a fresh canvas and re-encoded, so no EXIF, GPS or camera tags remain.</p>
            {out && <p className="text-[12px] text-muted mt-3">{src.w}×{src.h} · {prettyBytes(out.size)}</p>}
          </div>
          {out && (
            <a href={out.url} download={`clean-${src.file.name.replace(/\.[^.]+$/, "")}.${out.ext}`}>
              <Button variant="accent" className="w-full"><Icon name="download" className="w-4 h-4" /> Download clean copy</Button>
            </a>
          )}
        </aside>
      </div>
    </ToolShell>
  );
}
