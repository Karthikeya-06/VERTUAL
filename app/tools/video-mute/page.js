"use client";

import ToolShell from "@/components/ui/ToolShell";
import SingleMediaTool from "@/components/tools/SingleMediaTool";

export default function Page() {
  return (
    <ToolShell slug="video-mute">
      <SingleMediaTool
        accept="video/*"
        kind="video"
        dropLabel="Drop a video to mute"
        dropHint="Strip the audio track and keep the picture untouched."
        renderControls={() => (
          <p className="text-[13px] text-ink-soft">This removes the audio track with no re-encoding of the video — fast and lossless.</p>
        )}
        buildArgs={({ inputName }) => ({
          args: ["-i", inputName, "-c", "copy", "-an", "output.mp4"],
          outputName: "output.mp4", outputMime: "video/mp4",
        })}
        resultKind="video"
        downloadBase="muted"
      />
    </ToolShell>
  );
}
