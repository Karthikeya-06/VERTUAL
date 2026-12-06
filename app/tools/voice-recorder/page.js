"use client";

import { useRef, useState, useEffect } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { Button } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";

export default function Page() {
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [err, setErr] = useState("");
  const recRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  const start = async () => {
    setErr("");
    setUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        setUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      rec.start();
      recRef.current = rec;
      setRecording(true);
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } catch (e) {
      setErr("Microphone access was blocked. Allow it in your browser to record.");
    }
  };
  const stop = () => {
    recRef.current?.stop();
    clearInterval(timerRef.current);
    setRecording(false);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const mm = Math.floor(elapsed / 60).toString().padStart(2, "0");
  const ss = (elapsed % 60).toString().padStart(2, "0");

  return (
    <ToolShell slug="voice-recorder">
      <div className="max-w-md">
        <div className="rounded-2xl border border-line p-10 text-center">
          <div className="relative mx-auto w-28 h-28 mb-6">
            <span className={`absolute inset-0 rounded-full ${recording ? "bg-accent/20 animate-ping" : ""}`} />
            <span className={`absolute inset-0 rounded-full grid place-items-center ${recording ? "bg-accent text-paper" : "bg-paper-2 text-ink-soft"}`}>
              <Icon name="audio" className="w-10 h-10" />
            </span>
          </div>
          <div className="display text-5xl mb-8">{mm}:{ss}</div>

          {recording ? (
            <Button variant="dark" className="w-full" onClick={stop}><Icon name="pause" className="w-4 h-4" /> Stop</Button>
          ) : (
            <Button variant="accent" className="w-full" onClick={start}><Icon name="play" className="w-4 h-4" /> {url ? "Record again" : "Start recording"}</Button>
          )}
          {err && <p className="text-[12px] text-accent mt-4">{err}</p>}
        </div>

        {url && (
          <div className="rounded-2xl border border-line p-5 mt-5">
            <audio src={url} controls className="w-full mb-3" />
            <a href={url} download="recording.webm">
              <Button variant="ghost" className="w-full"><Icon name="download" className="w-4 h-4" /> Download recording</Button>
            </a>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
