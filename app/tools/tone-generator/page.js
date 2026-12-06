"use client";

import { useRef, useState } from "react";
import ToolShell from "@/components/ui/ToolShell";
import { Button, Field } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { encodeWav } from "@/lib/wav";

const WAVES = ["sine", "square", "sawtooth", "triangle"];

export default function Page() {
  const [freq, setFreq] = useState(440);
  const [wave, setWave] = useState("sine");
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef(null);
  const oscRef = useRef(null);
  const gainRef = useRef(null);

  const start = () => {
    const ctx = ctxRef.current || new (window.AudioContext || window.webkitAudioContext)();
    ctxRef.current = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.value = 0.15;
    osc.type = wave;
    osc.frequency.value = freq;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    oscRef.current = osc;
    gainRef.current = gain;
    setPlaying(true);
  };
  const stop = () => {
    oscRef.current?.stop();
    oscRef.current = null;
    setPlaying(false);
  };
  const setLive = (f) => {
    setFreq(f);
    if (oscRef.current) oscRef.current.frequency.value = f;
  };
  const setWaveLive = (w) => {
    setWave(w);
    if (oscRef.current) oscRef.current.type = w;
  };

  const download = async () => {
    const dur = 3;
    const sr = 44100;
    const off = new OfflineAudioContext(1, sr * dur, sr);
    const osc = off.createOscillator();
    const gain = off.createGain();
    gain.gain.value = 0.3;
    osc.type = wave;
    osc.frequency.value = freq;
    osc.connect(gain).connect(off.destination);
    osc.start();
    osc.stop(dur);
    const buf = await off.startRendering();
    const url = URL.createObjectURL(encodeWav(buf));
    const a = document.createElement("a");
    a.href = url;
    a.download = `tone-${freq}hz-${wave}.wav`;
    a.click();
  };

  return (
    <ToolShell slug="tone-generator">
      <div className="max-w-xl">
        <div className="rounded-2xl border border-line p-8">
          <div className="text-center mb-8">
            <div className="display text-7xl">{freq}<span className="text-2xl text-muted ml-1">Hz</span></div>
            <p className="eyebrow mt-2">{wave}</p>
          </div>

          <Field label="Frequency" hint={`${freq} Hz`}>
            <input type="range" min="20" max="2000" step="1" value={freq} onChange={(e) => setLive(parseInt(e.target.value))} className="w-full" />
          </Field>

          <div className="mt-6">
            <p className="text-[12px] font-medium text-ink-soft mb-2.5">Waveform</p>
            <div className="grid grid-cols-4 gap-2">
              {WAVES.map((w) => (
                <button key={w} onClick={() => setWaveLive(w)}
                  className={`h-9 rounded-lg text-[12px] border capitalize transition-colors ${
                    wave === w ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"
                  }`}>{w}</button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            {playing ? (
              <Button variant="dark" className="flex-1" onClick={stop}><Icon name="pause" className="w-4 h-4" /> Stop</Button>
            ) : (
              <Button variant="accent" className="flex-1" onClick={start}><Icon name="play" className="w-4 h-4" /> Play</Button>
            )}
            <Button variant="ghost" onClick={download}><Icon name="download" className="w-4 h-4" /> 3s WAV</Button>
          </div>
        </div>
        <p className="text-[12px] text-muted mt-4">Generated with the Web Audio API. Turn your volume down before playing.</p>
      </div>
    </ToolShell>
  );
}
