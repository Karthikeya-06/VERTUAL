"use client";

import { useRef, useState, useEffect } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { Button } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";

export default function Page() {
  const [bpm, setBpm] = useState(120);
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(0);
  const ctxRef = useRef(null);
  const timerRef = useRef(null);
  const nextNoteRef = useRef(0);
  const beatRef = useRef(0);
  const bpmRef = useRef(120);

  useEffect(() => { bpmRef.current = bpm; }, [bpm]);

  const click = (time, accent) => {
    const ctx = ctxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = accent ? 1500 : 1000;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.5, time + 0.001);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.06);
  };

  const scheduler = () => {
    const ctx = ctxRef.current;
    while (nextNoteRef.current < ctx.currentTime + 0.1) {
      const b = beatRef.current % 4;
      click(nextNoteRef.current, b === 0);
      const thisBeat = b;
      setTimeout(() => setBeat(thisBeat), Math.max(0, (nextNoteRef.current - ctx.currentTime) * 1000));
      nextNoteRef.current += 60 / bpmRef.current;
      beatRef.current++;
    }
  };

  const start = () => {
    const ctx = ctxRef.current || new (window.AudioContext || window.webkitAudioContext)();
    ctxRef.current = ctx;
    ctx.resume();
    beatRef.current = 0;
    nextNoteRef.current = ctx.currentTime + 0.05;
    timerRef.current = setInterval(scheduler, 25);
    setPlaying(true);
  };
  const stop = () => {
    clearInterval(timerRef.current);
    setPlaying(false);
    setBeat(0);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <ToolShell slug="metronome">
      <div className="max-w-md">
        <div className="rounded-2xl border border-line p-10 text-center">
          <div className="display text-8xl mb-2">{bpm}</div>
          <p className="eyebrow mb-8">beats per minute</p>

          <div className="flex items-center justify-center gap-3 mb-8">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`w-4 h-4 rounded-full transition-all duration-100 ${
                playing && beat === i ? (i === 0 ? "bg-accent scale-150" : "bg-ink scale-150") : "bg-line"
              }`} />
            ))}
          </div>

          <input type="range" min="30" max="260" value={bpm} onChange={(e) => setBpm(parseInt(e.target.value))} className="w-full mb-6" />
          <div className="flex items-center justify-center gap-2 mb-6">
            {[-5, -1, 1, 5].map((d) => (
              <button key={d} onClick={() => setBpm((b) => Math.max(30, Math.min(260, b + d)))}
                className="h-9 w-12 rounded-lg border border-line hover:border-ink text-[13px]">{d > 0 ? `+${d}` : d}</button>
            ))}
          </div>

          {playing ? (
            <Button variant="dark" className="w-full" onClick={stop}><Icon name="pause" className="w-4 h-4" /> Stop</Button>
          ) : (
            <Button variant="accent" className="w-full" onClick={start}><Icon name="play" className="w-4 h-4" /> Start</Button>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
