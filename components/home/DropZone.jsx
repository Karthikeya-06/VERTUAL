"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/ui/Icon";

// Map a detected file kind to the best landing tool.
function routeFor(file) {
  const type = file.type || "";
  const name = file.name.toLowerCase();
  if (type.startsWith("video/") || /\.(mp4|webm|mov|mkv|avi)$/.test(name)) return "/tools/video-editor";
  if (type.startsWith("audio/") || /\.(mp3|wav|m4a|ogg|flac)$/.test(name)) return "/tools/audio-trim";
  if (type.startsWith("image/") || /\.(png|jpe?g|webp|gif|avif)$/.test(name)) return "/tools/image-compress";
  if (type === "application/pdf" || name.endsWith(".pdf")) return "/tools/pdf-merge";
  if (/\.csv$/.test(name)) return "/tools/csv-viewer";
  if (/\.json$/.test(name) || type === "application/json") return "/tools/json-formatter";
  return "/tools";
}

function kindLabel(file) {
  const t = file.type || "";
  if (t.startsWith("video/")) return "Video";
  if (t.startsWith("audio/")) return "Audio";
  if (t.startsWith("image/")) return "Image";
  if (t === "application/pdf") return "PDF";
  if (/\.csv$/i.test(file.name)) return "CSV";
  if (/\.json$/i.test(file.name)) return "JSON";
  return "File";
}

export default function DropZone() {
  const [over, setOver] = useState(false);
  const [detected, setDetected] = useState(null);
  const router = useRouter();

  const handle = useCallback(
    (files) => {
      const file = files?.[0];
      if (!file) return;
      setDetected(kindLabel(file));
      // Stash so the destination tool could pick it up if desired (same-tab).
      try {
        window.__vertualHandoff = file;
      } catch {}
      setTimeout(() => router.push(routeFor(file)), 450);
    },
    [router]
  );

  return (
    <section className="mx-auto max-w-[1400px] px-5 sm:px-8 py-14">
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files); }}
        className={`relative rounded-3xl border-2 border-dashed transition-all duration-300 px-6 py-16 sm:py-20 text-center ${
          over ? "border-accent bg-accent/5 scale-[1.005]" : "border-line bg-paper-2/30"
        }`}
      >
        <div className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-paper border border-line grid place-items-center text-ink-soft">
          <Icon name="sparkle" className="w-6 h-6 text-accent" />
        </div>
        <h2 className="display text-4xl sm:text-5xl">Drop anything.</h2>
        <p className="mt-4 text-ink-soft max-w-md mx-auto text-[15px]">
          {detected
            ? `Detected a ${detected} — taking you to the right tool…`
            : "A video, image, PDF, audio clip, CSV or JSON — we'll figure out what it is and open the right tool."}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] text-muted">
          {["Video", "Image", "PDF", "Audio", "CSV", "JSON"].map((k) => (
            <span key={k} className="px-2.5 py-1 rounded-full border border-line bg-paper">{k}</span>
          ))}
        </div>
        <label className="mt-7 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-ink text-paper text-sm font-medium cursor-pointer hover:bg-accent transition-colors">
          <Icon name="upload" className="w-4 h-4" /> Choose a file
          <input type="file" className="hidden" onChange={(e) => handle(e.target.files)} />
        </label>
        <p className="mt-4 text-[11px] text-muted">Nothing leaves this device.</p>
      </div>
    </section>
  );
}
