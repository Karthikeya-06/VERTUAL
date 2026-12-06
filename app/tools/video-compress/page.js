"use client";

import ToolShell from "@/components/ui/ToolShell";
import SingleMediaTool from "@/components/tools/SingleMediaTool";
import { Field } from "@/components/ui/Primitives";

const LEVELS = { High: 22, Balanced: 27, Small: 32 };

export default function Page() {
  return (
    <ToolShell slug="video-compress">
      <SingleMediaTool
        accept="video/*"
        kind="video"
        dropLabel="Drop a video to compress"
        dropHint="Shrink the file size while keeping it watchable."
        defaultOpts={{ level: "Balanced" }}
        renderControls={(opts, setOpts) => (
          <>
            <Field label="Quality target">
              <div className="grid grid-cols-3 gap-2">
                {Object.keys(LEVELS).map((l) => (
                  <button key={l} onClick={() => setOpts((o) => ({ ...o, level: l }))}
                    className={`h-9 rounded-lg text-[12px] border transition-colors ${
                      opts.level === l ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"
                    }`}>{l}</button>
                ))}
              </div>
            </Field>
            <p className="text-[12px] text-muted">
              {opts.level === "High" && "Barely-visible loss, modest savings."}
              {opts.level === "Balanced" && "A good trade of size and quality."}
              {opts.level === "Small" && "Smallest file, softer picture."}
            </p>
          </>
        )}
        buildArgs={({ inputName, opts }) => ({
          args: ["-i", inputName, "-c:v", "libx264", "-preset", "veryfast", "-crf", String(LEVELS[opts.level]),
            "-c:a", "aac", "-b:a", "128k", "output.mp4"],
          outputName: "output.mp4", outputMime: "video/mp4",
        })}
        resultKind="video"
        downloadBase="compressed"
      />
    </ToolShell>
  );
}
