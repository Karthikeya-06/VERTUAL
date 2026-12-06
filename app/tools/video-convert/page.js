"use client";

import ToolShell from "@/components/ui/ToolShell";
import SingleMediaTool from "@/components/tools/SingleMediaTool";
import { Field } from "@/components/ui/Primitives";

export default function Page() {
  return (
    <ToolShell slug="video-convert">
      <SingleMediaTool
        accept="video/*"
        kind="video"
        dropLabel="Drop a video to convert"
        dropHint="Switch between MP4 (H.264) and WebM (VP8)."
        defaultOpts={{ target: "webm" }}
        renderControls={(opts, setOpts) => (
          <Field label="Convert to">
            <div className="grid grid-cols-2 gap-2">
              {[["mp4", "MP4 · H.264"], ["webm", "WebM · VP8"]].map(([v, l]) => (
                <button key={v} onClick={() => setOpts((o) => ({ ...o, target: v }))}
                  className={`h-10 rounded-lg text-[12px] border transition-colors ${
                    opts.target === v ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"
                  }`}>{l}</button>
              ))}
            </div>
          </Field>
        )}
        buildArgs={({ inputName, opts }) =>
          opts.target === "webm"
            ? { args: ["-i", inputName, "-c:v", "libvpx", "-b:v", "1M", "-c:a", "libvorbis", "output.webm"], outputName: "output.webm", outputMime: "video/webm" }
            : { args: ["-i", inputName, "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-c:a", "aac", "-b:a", "128k", "output.mp4"], outputName: "output.mp4", outputMime: "video/mp4" }
        }
        resultKind="video"
        downloadBase="converted"
      />
    </ToolShell>
  );
}
