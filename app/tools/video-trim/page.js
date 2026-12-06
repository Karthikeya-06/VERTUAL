"use client";

import ToolShell from "@/components/ui/ToolShell";
import SingleMediaTool from "@/components/tools/SingleMediaTool";
import { Field } from "@/components/ui/Primitives";

export default function Page() {
  return (
    <ToolShell slug="video-trim">
      <SingleMediaTool
        slug="video-trim"
        accept="video/*"
        kind="video"
        dropLabel="Drop a video to trim"
        dropHint="Set the in and out points, then export just that part."
        defaultOpts={{ start: 0, end: 0 }}
        renderControls={(opts, setOpts, meta, fmt) => {
          const dur = meta?.duration || 0;
          const end = opts.end || dur;
          return (
            <>
              <Field label="Start" hint={fmt(opts.start)}>
                <input type="range" min="0" max={dur} step="0.1" value={opts.start}
                  onChange={(e) => setOpts((o) => ({ ...o, start: Math.min(parseFloat(e.target.value), end - 0.2) }))} className="w-full" />
              </Field>
              <Field label="End" hint={fmt(end)}>
                <input type="range" min="0" max={dur} step="0.1" value={end}
                  onChange={(e) => setOpts((o) => ({ ...o, end: Math.max(parseFloat(e.target.value), o.start + 0.2) }))} className="w-full" />
              </Field>
              <p className="text-[12px] text-muted">Keeping {fmt((end) - opts.start)} of {fmt(dur)}</p>
            </>
          );
        }}
        buildArgs={({ inputName, opts, meta }) => {
          const end = opts.end || meta?.duration || 0;
          const dur = Math.max(0.2, end - opts.start);
          return {
            args: ["-ss", String(opts.start), "-i", inputName, "-t", String(dur),
              "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-c:a", "aac", "-b:a", "128k", "output.mp4"],
            outputName: "output.mp4", outputMime: "video/mp4",
          };
        }}
        resultKind="video"
        downloadBase="trimmed"
      />
    </ToolShell>
  );
}
