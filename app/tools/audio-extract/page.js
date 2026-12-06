"use client";

import ToolShell from "@/components/ui/ToolShell";
import SingleMediaTool from "@/components/tools/SingleMediaTool";

export default function Page() {
  return (
    <ToolShell slug="audio-extract">
      <SingleMediaTool
        accept="video/*"
        kind="video"
        dropLabel="Drop a video to extract its audio"
        dropHint="Pulls a clean WAV track out of the video."
        renderControls={() => (
          <p className="text-[13px] text-ink-soft">The audio is exported as 44.1 kHz stereo WAV — lossless and ready to edit.</p>
        )}
        buildArgs={({ inputName }) => ({
          args: ["-i", inputName, "-vn", "-ac", "2", "-ar", "44100", "output.wav"],
          outputName: "output.wav", outputMime: "audio/wav",
        })}
        resultKind="audio"
        downloadBase="audio"
      />
    </ToolShell>
  );
}
