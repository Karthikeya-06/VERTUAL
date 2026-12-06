"use client";

import ToolShell from "@/components/ui/ToolShell";
import SingleMediaTool from "@/components/tools/SingleMediaTool";
import { Field } from "@/components/ui/Primitives";

export default function Page() {
  return (
    <ToolShell slug="audio-trim">
      <SingleMediaTool
        accept="audio/*"
        kind="audio"
        dropLabel="Drop an audio file to trim"
        dropHint="MP3, WAV, M4A, OGG — set in/out and export WAV."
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
              <p className="text-[12px] text-muted">Keeping {fmt(end - opts.start)}</p>
            </>
          );
        }}
        buildArgs={({ inputName, opts, meta }) => {
          const end = opts.end || meta?.duration || 0;
          const dur = Math.max(0.2, end - opts.start);
          return {
            args: ["-ss", String(opts.start), "-i", inputName, "-t", String(dur), "-ac", "2", "-ar", "44100", "output.wav"],
            outputName: "output.wav", outputMime: "audio/wav",
          };
        }}
        resultKind="audio"
        downloadBase="trimmed"
      />
    </ToolShell>
  );
}
