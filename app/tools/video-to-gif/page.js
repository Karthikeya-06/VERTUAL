"use client";

import ToolShell from "@/components/ui/ToolShell";
import SingleMediaTool from "@/components/tools/SingleMediaTool";
import { Field } from "@/components/ui/Primitives";

export default function Page() {
  return (
    <ToolShell slug="video-to-gif">
      <SingleMediaTool
        accept="video/*"
        kind="video"
        dropLabel="Drop a video to turn into a GIF"
        dropHint="Pick a frame rate and width — longer clips make bigger GIFs."
        defaultOpts={{ fps: 12, width: 480, start: 0, dur: 4 }}
        renderControls={(opts, setOpts, meta, fmt) => {
          const dur = meta?.duration || 0;
          return (
            <>
              <Field label="Frame rate" hint={`${opts.fps} fps`}>
                <input type="range" min="5" max="24" step="1" value={opts.fps}
                  onChange={(e) => setOpts((o) => ({ ...o, fps: parseInt(e.target.value) }))} className="w-full" />
              </Field>
              <Field label="Width" hint={`${opts.width}px`}>
                <input type="range" min="160" max="720" step="20" value={opts.width}
                  onChange={(e) => setOpts((o) => ({ ...o, width: parseInt(e.target.value) }))} className="w-full" />
              </Field>
              <Field label="Start" hint={fmt(opts.start)}>
                <input type="range" min="0" max={Math.max(0, dur - 0.5)} step="0.1" value={opts.start}
                  onChange={(e) => setOpts((o) => ({ ...o, start: parseFloat(e.target.value) }))} className="w-full" />
              </Field>
              <Field label="Length" hint={`${opts.dur.toFixed(1)}s`}>
                <input type="range" min="0.5" max={Math.min(10, dur || 10)} step="0.5" value={opts.dur}
                  onChange={(e) => setOpts((o) => ({ ...o, dur: parseFloat(e.target.value) }))} className="w-full" />
              </Field>
            </>
          );
        }}
        buildArgs={({ inputName, opts }) => ({
          args: ["-ss", String(opts.start), "-t", String(opts.dur), "-i", inputName,
            "-filter_complex", `fps=${opts.fps},scale=${opts.width}:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse`,
            "output.gif"],
          outputName: "output.gif", outputMime: "image/gif",
        })}
        resultKind="image"
        downloadBase="clip"
      />
    </ToolShell>
  );
}
