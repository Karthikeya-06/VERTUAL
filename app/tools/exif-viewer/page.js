"use client";

import { useState } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { FileDrop } from "@/components/ui/Primitives";
import { loadImage } from "@/lib/img";
import { readExif } from "@/lib/exif";

export default function Page() {
  const [src, setSrc] = useState(null);
  const [data, setData] = useState(null);

  const onFiles = async (files) => {
    const f = files[0];
    const { url } = await loadImage(f);
    setSrc({ file: f, url });
    setData(await readExif(f));
  };

  if (!src) return <ToolShell slug="exif-viewer"><FileDrop onFiles={onFiles} accept="image/jpeg,image/*" label="Drop a photo to read its metadata" hint="JPEG photos carry the most EXIF data." /></ToolShell>;

  const entries = data ? Object.entries(data.tags) : [];

  return (
    <ToolShell slug="exif-viewer">
      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        <div>
          <img src={src.url} alt="" className="rounded-2xl border border-line w-full object-cover" />
          <button onClick={() => setSrc(null)} className="mt-3 text-[12px] text-muted hover:text-ink">← Choose another image</button>
        </div>
        <div className="rounded-2xl border border-line p-6">
          {(!data || (!entries.length && !data.gps)) ? (
            <p className="text-sm text-muted">{data?.reason || "No metadata found — the camera data may have been stripped already."}</p>
          ) : (
            <>
              <dl className="divide-y divide-line">
                {entries.map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between py-2.5">
                    <dt className="text-[13px] text-muted">{k}</dt>
                    <dd className="text-[13px] font-medium text-right">{String(v)}</dd>
                  </div>
                ))}
              </dl>
              {data.gps && (
                <div className="mt-5 rounded-xl bg-paper-2 border border-line p-4">
                  <p className="text-[12px] text-accent font-medium mb-1">⚠ Location embedded</p>
                  <p className="text-[13px]">{data.gps.lat}, {data.gps.lon}</p>
                  <a className="text-[12px] link-sweep" target="_blank" rel="noreferrer"
                    href={`https://www.openstreetmap.org/?mlat=${data.gps.lat}&mlon=${data.gps.lon}#map=15/${data.gps.lat}/${data.gps.lon}`}>
                    View on map
                  </a>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
