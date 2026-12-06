"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { FileDrop, Button, Field } from "@/components/ui/Primitives";
import Icon from "@/components/ui/Icon";
import { EFFECTS, effectById, TRANSITIONS, RESOLUTIONS, resById, exportVideo, probeHasAudio } from "@/lib/videoExport";

let _id = 0;
const uid = () => ++_id;
const FONTS = ["Inter", "Georgia", "Impact", "Courier New", "Fraunces"];

function loadClip(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.preload = "metadata"; v.muted = true; v.src = url;
    v.onloadedmetadata = () => {
      const duration = isFinite(v.duration) ? v.duration : 5;
      v.currentTime = Math.min(0.1, duration / 2);
      v.onseeked = () => {
        const c = document.createElement("canvas");
        const scale = 160 / (v.videoWidth || 160);
        c.width = 160; c.height = Math.max(1, Math.round((v.videoHeight || 90) * scale));
        try { c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); } catch {}
        resolve({ id: uid(), file, url, name: file.name, duration, start: 0, end: duration, effect: "none", muted: false, thumb: c.toDataURL("image/jpeg", 0.6), hasAudio: undefined });
      };
    };
    v.onerror = () => resolve({ id: uid(), file, url, name: file.name, duration: 5, start: 0, end: 5, effect: "none", muted: false, thumb: null });
  });
}
const fmt = (s) => { if (!isFinite(s)) return "0:00"; const m = Math.floor(s / 60); return `${m}:${Math.floor(s % 60).toString().padStart(2, "0")}`; };

export default function VideoEditor() {
  const [clips, setClips] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [overlays, setOverlays] = useState([]);
  const [selOv, setSelOv] = useState(null);
  const [tab, setTab] = useState("media");
  const [options, setOptions] = useState({ res: "720", fps: 30, transition: "fade", transitionDur: 0.6, keepAudio: true });
  const [exporting, setExporting] = useState(false);
  const [stage, setStage] = useState("");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [resultSize, setResultSize] = useState(0);
  const [err, setErr] = useState("");
  const videoRef = useRef(null);
  const stageRef = useRef(null);
  const drag = useRef(null);

  const active = clips.find((c) => c.id === activeId) || null;
  const total = clips.reduce((a, c) => a + (c.end - c.start), 0);
  const res = resById(options.res);

  const addFiles = useCallback(async (files) => {
    const loaded = await Promise.all(files.map(loadClip));
    setClips((p) => [...p, ...loaded]);
    setActiveId((cur) => cur ?? loaded[0]?.id ?? null);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !active) return;
    v.src = active.url; v.currentTime = active.start; v.play().catch(() => {});
  }, [activeId]); // eslint-disable-line
  const onTime = () => {
    const v = videoRef.current; if (!v || !active) return;
    if (v.currentTime >= active.end || v.currentTime < active.start - 0.1) v.currentTime = active.start;
  };

  const updClip = (id, patch) => setClips((p) => p.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const removeClip = (id) => { setClips((p) => p.filter((c) => c.id !== id)); if (activeId === id) setActiveId((cur) => clips.find((c) => c.id !== id)?.id ?? null); };
  const moveClip = (id, d) => setClips((p) => { const i = p.findIndex((c) => c.id === id); const j = i + d; if (j < 0 || j >= p.length) return p; const n = [...p]; [n[i], n[j]] = [n[j], n[i]]; return n; });

  // overlays
  const addText = () => { const id = uid(); setOverlays((p) => [...p, { id, type: "text", x: 0.5, y: 0.5, size: 0.09, text: "Your text", color: "#ffffff", bg: true, bgColor: "#191714", font: "Inter", weight: 700, start: 0, end: Math.max(2, total) }]); setSelOv(id); setTab("text"); };
  const addShape = (shape) => { const id = uid(); setOverlays((p) => [...p, { id, type: shape, x: 0.5, y: 0.5, w: 0.3, h: 0.2, color: "#b4512e", opacity: 1, start: 0, end: Math.max(2, total) }]); setSelOv(id); setTab("shapes"); };
  const updOv = (id, patch) => setOverlays((p) => p.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  const delOv = (id) => { setOverlays((p) => p.filter((o) => o.id !== id)); if (selOv === id) setSelOv(null); };
  const ov = overlays.find((o) => o.id === selOv) || null;

  const onOvDown = (e, id, mode) => {
    e.preventDefault(); e.stopPropagation(); setSelOv(id);
    const rect = stageRef.current.getBoundingClientRect();
    const o = overlays.find((x) => x.id === id);
    drag.current = { id, mode, rect, sx: e.clientX, sy: e.clientY, o: { ...o } };
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp);
  };
  const onMove = (e) => {
    const d = drag.current; if (!d) return;
    const dx = (e.clientX - d.sx) / d.rect.width, dy = (e.clientY - d.sy) / d.rect.height;
    if (d.mode === "move") updOv(d.id, { x: Math.min(1, Math.max(0, d.o.x + dx)), y: Math.min(1, Math.max(0, d.o.y + dy)) });
    else if (d.o.type === "text") updOv(d.id, { size: Math.max(0.02, d.o.size + dx * 0.25) });
    else updOv(d.id, { w: Math.max(0.03, d.o.w + dx), h: Math.max(0.03, d.o.h + dy) });
  };
  const onUp = () => { drag.current = null; window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
  useEffect(() => () => onUp(), []); // eslint-disable-line

  const doExport = async () => {
    if (!clips.length) return;
    setErr(""); setExporting(true); setProgress(0); setResult(null);
    setStage("Loading engine (first run ~32 MB, then cached)…");
    try {
      const prepared = [];
      for (const c of clips) {
        let hasAudio = c.hasAudio;
        if (options.keepAudio && hasAudio === undefined) { setStage(`Checking audio in ${c.name}…`); hasAudio = await probeHasAudio(c.file); updClip(c.id, { hasAudio }); }
        prepared.push({ ...c, hasAudio });
      }
      const blob = await exportVideo({ clips: prepared, options: { ...options, overlays }, onStage: setStage, onProgress: setProgress });
      setResult(URL.createObjectURL(blob)); setResultSize(blob.size); setStage("Done"); setProgress(1);
    } catch (e) { console.error(e); setErr(e?.message || "Export failed. Try fewer clips or a lower resolution."); }
    finally { setExporting(false); }
  };

  if (!clips.length) {
    return (
      <div>
        <FileDrop onFiles={addFiles} accept="video/*" multiple label="Drop video clips to start editing" hint="MP4, WebM, MOV — build a timeline, add text & graphics, export MP4. Nothing is uploaded." />
        <div className="grid sm:grid-cols-4 gap-3 mt-8">
          {[["16:9 stage", "A clean, framed canvas like the pros use."], ["Text & shapes", "Drag captions, titles, boxes and lines onto the frame."], ["Effects & transitions", "Per-clip filters plus crossfades and wipes."], ["Export MP4", "Baked in your browser with ffmpeg.wasm."]].map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-line p-4"><h3 className="font-medium text-[14px] mb-1">{t}</h3><p className="text-[12px] text-muted leading-relaxed">{d}</p></div>
          ))}
        </div>
      </div>
    );
  }

  const RAIL = [["media", "Media", "video"], ["text", "Text", "text"], ["shapes", "Shapes", "design"], ["adjust", "Style", "sparkle"]];

  return (
    <div className="grid lg:grid-cols-[66px_1fr_320px] gap-4">
      {/* Left rail */}
      <div className="flex lg:flex-col gap-2">
        {RAIL.map(([id, label, icon]) => (
          <button key={id} onClick={() => setTab(id)} className={`flex-1 lg:flex-none h-16 rounded-xl border grid place-items-center gap-1 text-[10px] transition-colors ${tab === id ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>
            <Icon name={icon} className="w-5 h-5" /> {label}
          </button>
        ))}
      </div>

      {/* Center: toolbar + stage + timeline */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-[12px] text-muted">{clips.length} clip{clips.length > 1 ? "s" : ""} · {fmt(total)} · {res.name}</p>
          <span className="text-[11px] text-muted hidden sm:block">16:9 preview stage</span>
        </div>

        {/* 16:9 stage */}
        <div className="bg-film rounded-2xl p-3 grid place-items-center">
          <div ref={stageRef} className="relative w-full bg-black rounded-lg overflow-hidden select-none" style={{ aspectRatio: `${res.w} / ${res.h}`, maxHeight: "60vh" }}
            onPointerDown={() => setSelOv(null)}>
            {active && <video ref={videoRef} onTimeUpdate={onTime} playsInline muted autoPlay loop className="absolute inset-0 w-full h-full object-contain" style={{ filter: effectById(active.effect).css }} />}
            {overlays.map((o) => (
              <div key={o.id} onPointerDown={(e) => onOvDown(e, o.id, "move")}
                className={`absolute cursor-move ${selOv === o.id ? "outline outline-2 outline-accent" : ""}`}
                style={o.type === "text"
                  ? { left: `${o.x * 100}%`, top: `${o.y * 100}%`, transform: "translate(-50%,-50%)", whiteSpace: "nowrap" }
                  : { left: `${(o.x - o.w / 2) * 100}%`, top: `${(o.y - o.h / 2) * 100}%`, width: `${o.w * 100}%`, height: `${o.h * 100}%` }}>
                {o.type === "text" ? (
                  <span style={{ fontSize: `${o.size * (stageRef.current?.clientHeight || 360)}px`, fontFamily: o.font, fontWeight: o.weight, color: o.color, background: o.bg ? o.bgColor : "transparent", padding: o.bg ? "0.08em 0.3em" : 0, borderRadius: "0.18em" }}>{o.text}</span>
                ) : (
                  <div style={{ width: "100%", height: "100%", background: o.type === "line" ? "transparent" : o.color, opacity: o.opacity, borderRadius: o.type === "ellipse" ? "50%" : 0, borderTop: o.type === "line" ? `4px solid ${o.color}` : "none", marginTop: o.type === "line" ? "50%" : 0 }} />
                )}
                {selOv === o.id && <span onPointerDown={(e) => onOvDown(e, o.id, "resize")} className="absolute -right-1.5 -bottom-1.5 w-3.5 h-3.5 bg-accent rounded-full border-2 border-paper cursor-se-resize" />}
              </div>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="mt-4">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {clips.map((c, i) => (
              <div key={c.id} onClick={() => setActiveId(c.id)}
                className={`relative shrink-0 w-32 rounded-lg overflow-hidden border-2 cursor-pointer ${activeId === c.id ? "border-accent" : "border-line"}`}>
                {c.thumb ? <img src={c.thumb} alt="" className="w-full h-16 object-cover" /> : <div className="w-full h-16 bg-film" />}
                <div className="px-2 py-1 bg-paper flex items-center justify-between">
                  <span className="text-[10px] text-muted">{fmt(c.end - c.start)}</span>
                  <span className="flex items-center gap-0.5 text-muted">
                    <button onClick={(e) => { e.stopPropagation(); moveClip(c.id, -1); }} disabled={i === 0} className="px-0.5 hover:text-ink disabled:opacity-30">‹</button>
                    <button onClick={(e) => { e.stopPropagation(); moveClip(c.id, 1); }} disabled={i === clips.length - 1} className="px-0.5 hover:text-ink disabled:opacity-30">›</button>
                    <button onClick={(e) => { e.stopPropagation(); removeClip(c.id); }} className="px-0.5 hover:text-accent">×</button>
                  </span>
                </div>
                {i < clips.length - 1 && options.transition !== "none" && <span className="absolute -right-1 top-1/2 -translate-y-1/2 z-10 w-4 h-4 rounded-full bg-accent text-paper grid place-items-center text-[9px]">⇄</span>}
              </div>
            ))}
            <label className="shrink-0 w-32 h-[90px] rounded-lg border-2 border-dashed border-line hover:border-ink grid place-items-center cursor-pointer text-muted hover:text-ink">
              <div className="text-center"><Icon name="plus" className="w-5 h-5 mx-auto mb-0.5" /><span className="text-[10px]">Add clip</span></div>
              <input type="file" accept="video/*" multiple className="hidden" onChange={(e) => addFiles(Array.from(e.target.files))} />
            </label>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <aside className="space-y-4">
        {/* Contextual tab panel */}
        {tab === "media" && active && (
          <div className="rounded-2xl border border-line p-5 space-y-4">
            <h3 className="font-medium text-[14px] truncate">{active.name}</h3>
            <Field label="Trim in" hint={fmt(active.start)}><input type="range" min="0" max={active.duration} step="0.1" value={active.start} onChange={(e) => updClip(active.id, { start: Math.min(parseFloat(e.target.value), active.end - 0.2) })} className="w-full" /></Field>
            <Field label="Trim out" hint={fmt(active.end)}><input type="range" min="0" max={active.duration} step="0.1" value={active.end} onChange={(e) => updClip(active.id, { end: Math.max(parseFloat(e.target.value), active.start + 0.2) })} className="w-full" /></Field>
            <label className="flex items-center gap-2 text-[13px] cursor-pointer"><input type="checkbox" checked={active.muted} onChange={(e) => updClip(active.id, { muted: e.target.checked })} /> Mute this clip</label>
          </div>
        )}
        {tab === "text" && (
          <div className="rounded-2xl border border-line p-5 space-y-4">
            <Button variant="accent" className="w-full" onClick={addText}><Icon name="plus" className="w-4 h-4" /> Add text</Button>
            {ov && ov.type === "text" && (
              <div className="space-y-3">
                <textarea value={ov.text} onChange={(e) => updOv(ov.id, { text: e.target.value })} className="w-full h-14 p-2 rounded-lg border border-line bg-paper text-[13px] resize-none" />
                <Slider label="Size" value={Math.round(ov.size * 100)} min={2} max={28} onChange={(v) => updOv(ov.id, { size: v / 100 })} />
                <select value={ov.font} onChange={(e) => updOv(ov.id, { font: e.target.value })} className="w-full h-9 px-2 rounded-lg border border-line bg-paper text-[12px]">{FONTS.map((f) => <option key={f}>{f}</option>)}</select>
                <div className="flex items-center gap-3 flex-wrap">
                  <label className="text-[12px] flex items-center gap-1.5">Color<input type="color" value={ov.color} onChange={(e) => updOv(ov.id, { color: e.target.value })} className="w-8 h-8 rounded border border-line" /></label>
                  <label className="text-[12px] flex items-center gap-1.5"><input type="checkbox" checked={ov.bg} onChange={(e) => updOv(ov.id, { bg: e.target.checked })} /> BG</label>
                  {ov.bg && <input type="color" value={ov.bgColor} onChange={(e) => updOv(ov.id, { bgColor: e.target.value })} className="w-8 h-8 rounded border border-line" />}
                </div>
                <TimeRange ov={ov} total={total} updOv={updOv} />
                <button onClick={() => delOv(ov.id)} className="text-[12px] text-accent">Delete element</button>
              </div>
            )}
            {!ov && overlays.length === 0 && <p className="text-[12px] text-muted">Add a title or caption and drag it onto the frame.</p>}
          </div>
        )}
        {tab === "shapes" && (
          <div className="rounded-2xl border border-line p-5 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <Button variant="ghost" onClick={() => addShape("rect")}>▭</Button>
              <Button variant="ghost" onClick={() => addShape("ellipse")}>⬭</Button>
              <Button variant="ghost" onClick={() => addShape("line")}>━</Button>
            </div>
            {ov && ov.type !== "text" && (
              <div className="space-y-3">
                <label className="text-[12px] flex items-center gap-2">Color<input type="color" value={ov.color} onChange={(e) => updOv(ov.id, { color: e.target.value })} className="w-8 h-8 rounded border border-line" /></label>
                <Slider label="Opacity" value={Math.round(ov.opacity * 100)} min={10} max={100} onChange={(v) => updOv(ov.id, { opacity: v / 100 })} />
                <TimeRange ov={ov} total={total} updOv={updOv} />
                <button onClick={() => delOv(ov.id)} className="text-[12px] text-accent">Delete element</button>
              </div>
            )}
          </div>
        )}
        {tab === "adjust" && active && (
          <div className="rounded-2xl border border-line p-5">
            <p className="text-[12px] font-medium text-ink-soft mb-2.5">Effect · {active.name}</p>
            <div className="flex flex-wrap gap-2">
              {EFFECTS.map((e) => (
                <button key={e.id} onClick={() => updClip(active.id, { effect: e.id })} className={`h-8 px-3 rounded-full text-[12px] border ${active.effect === e.id ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"}`}>{e.name}</button>
              ))}
            </div>
          </div>
        )}

        {/* Output + transition */}
        <div className="rounded-2xl border border-line p-5 space-y-4">
          <Field label="Resolution"><select value={options.res} onChange={(e) => setOptions((o) => ({ ...o, res: e.target.value }))} className="w-full h-10 px-3 rounded-lg border border-line bg-paper text-[13px]">{RESOLUTIONS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="FPS"><select value={options.fps} onChange={(e) => setOptions((o) => ({ ...o, fps: parseInt(e.target.value) }))} className="w-full h-10 px-3 rounded-lg border border-line bg-paper text-[13px]">{[24, 30, 60].map((f) => <option key={f} value={f}>{f}</option>)}</select></Field>
            <Field label="Transition"><select value={options.transition} onChange={(e) => setOptions((o) => ({ ...o, transition: e.target.value }))} className="w-full h-10 px-2 rounded-lg border border-line bg-paper text-[12px]">{TRANSITIONS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
          </div>
          <label className="flex items-center gap-2 text-[13px] cursor-pointer"><input type="checkbox" checked={options.keepAudio} onChange={(e) => setOptions((o) => ({ ...o, keepAudio: e.target.checked }))} /> Keep original audio</label>
        </div>

        {/* Export */}
        <div className="rounded-2xl border border-ink bg-ink text-paper p-5">
          {!exporting && !result && <><Button variant="accent" className="w-full" onClick={doExport}>Export MP4</Button><p className="text-[11px] text-paper/50 mt-3 text-center">Rendered in your browser. First run loads the engine (~32 MB), then cached.</p></>}
          {exporting && (<div><p className="text-[13px] mb-3">{stage}</p><div className="h-1.5 rounded-full bg-paper/20 overflow-hidden"><div className="h-full bg-accent transition-all" style={{ width: `${Math.round(progress * 100)}%` }} /></div><p className="text-[11px] text-paper/50 mt-2">{Math.round(progress * 100)}%</p></div>)}
          {result && !exporting && (<div><video src={result} controls className="w-full rounded-lg mb-3" /><a href={result} download="vertual-edit.mp4"><Button variant="accent" className="w-full"><Icon name="download" className="w-4 h-4" /> Download MP4 ({(resultSize / 1e6).toFixed(1)} MB)</Button></a><button onClick={() => setResult(null)} className="w-full mt-2 text-[12px] text-paper/60 hover:text-paper">Make another export</button></div>)}
          {err && <p className="text-[12px] text-accent-soft mt-3">{err}</p>}
        </div>
      </aside>
    </div>
  );
}

function Slider({ label, value, min, max, onChange }) {
  return (<div><div className="flex justify-between text-[12px] text-ink-soft mb-1.5"><span>{label}</span><span>{value}</span></div><input type="range" min={min} max={max} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="w-full" /></div>);
}
function TimeRange({ ov, total, updOv }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="text-[11px] text-muted">Show from<input type="number" min="0" step="0.5" value={ov.start} onChange={(e) => updOv(ov.id, { start: parseFloat(e.target.value) || 0 })} className="w-full h-8 px-2 rounded border border-line bg-paper text-[12px] mt-1" /></label>
      <label className="text-[11px] text-muted">to (s)<input type="number" min="0" step="0.5" value={ov.end} onChange={(e) => updOv(ov.id, { end: parseFloat(e.target.value) || 0 })} className="w-full h-8 px-2 rounded border border-line bg-paper text-[12px] mt-1" /></label>
    </div>
  );
}
