"use client";

import { getFFmpeg, fetchFile } from "@/lib/ffmpeg";

// ---- Effect catalog: ffmpeg vf fragment + CSS filter for live preview ----
export const EFFECTS = [
  { id: "none", name: "None", vf: "", css: "none" },
  { id: "grayscale", name: "B&W", vf: "hue=s=0", css: "grayscale(1)" },
  { id: "sepia", name: "Sepia", vf: "colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131", css: "sepia(0.85)" },
  { id: "vintage", name: "Vintage", vf: "curves=vintage", css: "sepia(.35) contrast(1.1) saturate(1.3) hue-rotate(-8deg)" },
  { id: "invert", name: "Invert", vf: "negate", css: "invert(1)" },
  { id: "warm", name: "Warm", vf: "colorbalance=rm=.12:bm=-.12", css: "sepia(.2) saturate(1.3) brightness(1.03)" },
  { id: "cool", name: "Cool", vf: "colorbalance=rm=-.1:bm=.12", css: "saturate(1.1) hue-rotate(14deg) brightness(1.02)" },
  { id: "bright", name: "Bright", vf: "eq=brightness=0.12", css: "brightness(1.2)" },
  { id: "contrast", name: "Punch", vf: "eq=contrast=1.3:saturation=1.2", css: "contrast(1.35) saturate(1.2)" },
  { id: "blur", name: "Soft", vf: "boxblur=2:1", css: "blur(2px)" },
  { id: "vignette", name: "Vignette", vf: "vignette=PI/5", css: "contrast(1.08) brightness(0.96)" },
];
export const effectById = (id) => EFFECTS.find((e) => e.id === id) || EFFECTS[0];

// ---- Transition catalog (ffmpeg xfade names) ----
export const TRANSITIONS = [
  { id: "none", name: "Hard cut" },
  { id: "fade", name: "Crossfade" },
  { id: "fadeblack", name: "Dip to black" },
  { id: "fadewhite", name: "Dip to white" },
  { id: "dissolve", name: "Dissolve" },
  { id: "smoothleft", name: "Smooth slide" },
  { id: "wipeleft", name: "Wipe" },
  { id: "slideleft", name: "Slide" },
  { id: "circleopen", name: "Circle" },
  { id: "circlecrop", name: "Circle crop" },
  { id: "radial", name: "Radial" },
  { id: "zoomin", name: "Zoom punch" },
  { id: "pixelize", name: "Pixelize" },
];

// ---- Trending presets: a named transition + duration, optional look applied
//      to every clip. Drives the "one-tap trending look" panel in the editor. ----
export const PRESETS = [
  { id: "clean", name: "Clean Cut", emoji: "✂️", transition: "none", dur: 0, effect: null, desc: "Straight cuts, no blending" },
  { id: "smooth", name: "Smooth", emoji: "🌊", transition: "smoothleft", dur: 0.5, effect: null, desc: "Gentle directional slide" },
  { id: "crossfade", name: "Crossfade", emoji: "🫧", transition: "fade", dur: 0.6, effect: null, desc: "Soft dissolve between clips" },
  { id: "film", name: "Film Dissolve", emoji: "🎞️", transition: "dissolve", dur: 0.8, effect: "vintage", desc: "Grainy, warm, cinematic" },
  { id: "punch", name: "Zoom Punch", emoji: "💥", transition: "zoomin", dur: 0.4, effect: "contrast", desc: "Snappy zoom with punchy color" },
  { id: "blackout", name: "Dip to Black", emoji: "🎬", transition: "fadeblack", dur: 0.5, effect: null, desc: "Classic fade through black" },
  { id: "radial", name: "Radial Sweep", emoji: "🌀", transition: "radial", dur: 0.6, effect: null, desc: "Clock-style radial wipe" },
  { id: "glitch", name: "Glitch Pixel", emoji: "👾", transition: "pixelize", dur: 0.4, effect: "cool", desc: "Pixelated, cool-toned jump" },
];
export const presetById = (id) => PRESETS.find((p) => p.id === id) || null;

// ---- Caption style presets (trending look for dynamic captions) ----
export const CAPTION_STYLES = [
  { id: "tiktok", name: "TikTok Bold", font: "Impact", weight: 900, color: "#ffffff", bg: true, bgColor: "rgba(0,0,0,0.0)", size: 0.075, y: 0.82, stroke: "#000000", anim: "pop" },
  { id: "yellow", name: "Yellow Pop", font: "Impact", weight: 900, color: "#ffe14d", bg: false, bgColor: "rgba(0,0,0,0)", size: 0.08, y: 0.8, stroke: "#000000", anim: "pop" },
  { id: "bar", name: "Subtitle Bar", font: "Inter", weight: 600, color: "#ffffff", bg: true, bgColor: "rgba(20,17,13,0.72)", size: 0.05, y: 0.86, stroke: null, anim: "fade" },
  { id: "headline", name: "Headline", font: "Fraunces", weight: 700, color: "#ffffff", bg: false, bgColor: "rgba(0,0,0,0)", size: 0.1, y: 0.2, stroke: "#000000", anim: "rise" },
  { id: "minimal", name: "Minimal", font: "Inter", weight: 500, color: "#ffffff", bg: false, bgColor: "rgba(0,0,0,0)", size: 0.05, y: 0.88, stroke: "#000000", anim: "fade" },
];
export const captionStyleById = (id) => CAPTION_STYLES.find((c) => c.id === id) || CAPTION_STYLES[0];

export const RESOLUTIONS = [
  { id: "480", name: "480p", w: 854, h: 480 },
  { id: "720", name: "720p (HD)", w: 1280, h: 720 },
  { id: "1080", name: "1080p (Full HD)", w: 1920, h: 1080 },
  { id: "vertical", name: "1080×1920 (Reels)", w: 1080, h: 1920 },
  { id: "square", name: "1080×1080 (Square)", w: 1080, h: 1080 },
];
export const resById = (id) => RESOLUTIONS.find((r) => r.id === id) || RESOLUTIONS[1];

// Probe a clip for an audio stream by reading ffmpeg's log output.
export async function probeHasAudio(file) {
  const ff = await getFFmpeg();
  let log = "";
  const handler = ({ message }) => (log += message + "\n");
  ff.on("log", handler);
  const name = `probe_${Date.now()}.bin`;
  try {
    await ff.writeFile(name, await fetchFile(file));
    try { await ff.exec(["-i", name]); } catch {}
    await ff.deleteFile(name);
  } catch {}
  ff.off("log", handler);
  return /Stream #\d+:\d+.*Audio:/i.test(log);
}

// Build a transparent full-frame PNG for one overlay (text or shape) placed at
// normalized coordinates (x,y are the element centre in 0..1 of W,H).
function overlayPng(ov, W, H) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  const cx = (ov.x ?? 0.5) * W;
  const cy = (ov.y ?? 0.5) * H;

  if (ov.type === "rect" || ov.type === "ellipse" || ov.type === "line") {
    ctx.globalAlpha = ov.opacity ?? 1;
    ctx.fillStyle = ov.color || "#b4512e";
    const w = (ov.w ?? 0.3) * W, h = (ov.h ?? 0.2) * H;
    if (ov.type === "rect") ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
    else if (ov.type === "ellipse") { ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.strokeStyle = ov.color || "#b4512e"; ctx.lineWidth = Math.max(2, h * 0.3); ctx.beginPath(); ctx.moveTo(cx - w / 2, cy); ctx.lineTo(cx + w / 2, cy); ctx.stroke(); }
    ctx.globalAlpha = 1;
    return new Promise((res) => canvas.toBlob((b) => res(b), "image/png"));
  }

  // text (titles + dynamic captions)
  const size = Math.round(H * (ov.size || 0.08));
  ctx.font = `${ov.weight || 700} ${size}px ${ov.font || "Inter"}, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const text = (ov.text || "").toUpperCase && ov.upper ? (ov.text || "").toUpperCase() : (ov.text || "");
  if (ov.bg && ov.bgColor && ov.bgColor !== "transparent") {
    const m = ctx.measureText(text);
    const padX = size * 0.5, padY = size * 0.35;
    ctx.fillStyle = ov.bgColor || "rgba(20,17,13,0.65)";
    roundRect(ctx, cx - m.width / 2 - padX, cy - size / 2 - padY, m.width + padX * 2, size + padY * 2, size * 0.22);
    ctx.fill();
  }
  if (ov.stroke) {
    ctx.lineJoin = "round";
    ctx.strokeStyle = ov.stroke;
    ctx.lineWidth = Math.max(2, size * 0.14);
    ctx.strokeText(text, cx, cy);
  }
  ctx.fillStyle = ov.color || "#f4f1ea";
  ctx.fillText(text, cx, cy);
  return new Promise((res) => canvas.toBlob((b) => res(b), "image/png"));
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const ENC_V = ["-c:v", "libx264", "-preset", "ultrafast", "-crf", "26", "-pix_fmt", "yuv420p"];
const ENC_A = ["-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-ac", "2"];

/**
 * Full export pipeline. Returns a Blob (video/mp4).
 * clips: [{ file, start, end, effect, muted, hasAudio, name }]
 * options: { res, fps, transition, transitionDur, captions:[{text,pos,color,size,start,end}], keepAudio }
 */
export async function exportVideo({ clips, options, onStage = () => {}, onProgress = () => {}, onLog }) {
  const ff = await getFFmpeg(onLog);
  const { w: W, h: H } = resById(options.res);
  const FPS = options.fps || 30;
  const n = clips.length;
  const segFiles = [];

  // Per-clip trimmed durations
  const durs = clips.map((c) => Math.max(0.2, (c.end ?? 0) - (c.start ?? 0)));

  // ---- 1. Normalize each clip into a uniform segment ----
  for (let i = 0; i < n; i++) {
    const c = clips[i];
    onStage(`Rendering clip ${i + 1} of ${n}…`);
    const inName = `in_${i}.bin`;
    const outName = `seg_${i}.mp4`;
    await ff.writeFile(inName, await fetchFile(c.file));

    const eff = effectById(c.effect).vf;
    const vchain =
      (eff ? eff + "," : "") +
      `scale=${W}:${H}:force_original_aspect_ratio=decrease,` +
      `pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=${FPS},format=yuv420p`;

    const vol = c.muted ? 0 : (c.volume == null ? 1 : c.volume);
    const useRealAudio = options.keepAudio && c.hasAudio && vol > 0;
    const args = ["-ss", String(c.start ?? 0), "-t", String(durs[i]), "-i", inName];

    const filter = [`[0:v]${vchain}[v]`];
    let amap;
    if (useRealAudio) {
      const volFilter = vol !== 1 ? `,volume=${vol.toFixed(2)}` : "";
      filter.push(`[0:a]aresample=44100,aformat=channel_layouts=stereo${volFilter}[a]`);
      amap = "[a]";
    } else {
      // guaranteed silent stereo track of the right length
      args.push("-f", "lavfi", "-t", String(durs[i]), "-i", "anullsrc=r=44100:cl=stereo");
      amap = "1:a";
    }
    args.push(
      "-filter_complex", filter.join(";"),
      "-map", "[v]", "-map", amap,
      ...ENC_V, ...ENC_A, "-shortest", outName
    );

    ff.on("progress", segProg(i, n, onProgress));
    await ff.exec(args);
    ff.off("progress", segProg(i, n, onProgress));
    await ff.deleteFile(inName);
    segFiles.push(outName);
  }

  // ---- 2. Join segments (transition or hard cut) ----
  let joined = "joined.mp4";
  if (n === 1) {
    joined = segFiles[0];
  } else if (options.transition === "none") {
    onStage("Joining clips…");
    const list = segFiles.map((s) => `file '${s}'`).join("\n");
    await ff.writeFile("list.txt", new TextEncoder().encode(list));
    await ff.exec(["-f", "concat", "-safe", "0", "-i", "list.txt", "-c", "copy", joined]);
  } else {
    onStage("Blending transitions…");
    const Td = Math.min(
      options.transitionDur || 0.6,
      0.9 * Math.min(...durs)
    );
    const inputs = [];
    segFiles.forEach((s) => inputs.push("-i", s));
    const vf = [];
    const af = [];
    let vPrev = "[0:v]";
    let aPrev = "[0:a]";
    let cum = durs[0];
    for (let i = 1; i < n; i++) {
      const offset = (cum - Td).toFixed(3);
      const vOut = `[vx${i}]`;
      const aOut = `[ax${i}]`;
      vf.push(`${vPrev}[${i}:v]xfade=transition=${options.transition}:duration=${Td}:offset=${offset}${vOut}`);
      af.push(`${aPrev}[${i}:a]acrossfade=d=${Td}${aOut}`);
      vPrev = vOut;
      aPrev = aOut;
      cum = cum + durs[i] - Td;
    }
    const fc = [...vf, ...af].join(";");
    ff.on("progress", ({ progress }) => onProgress(Math.min(1, progress)));
    await ff.exec([
      ...inputs,
      "-filter_complex", fc,
      "-map", vPrev, "-map", aPrev,
      ...ENC_V, ...ENC_A, joined,
    ]);
  }

  // ---- 3. Burn overlays (text + shapes as overlay PNGs) ----
  let final = joined;
  const caps = (options.overlays || options.captions || []).filter(
    (c) => c.type !== "text" ? true : (c.text && c.text.trim())
  );
  if (caps.length) {
    onStage("Adding text & graphics…");
    const capInputs = [];
    for (let i = 0; i < caps.length; i++) {
      const png = await overlayPng(caps[i], W, H);
      const pn = `cap_${i}.png`;
      await ff.writeFile(pn, await fetchFile(png));
      capInputs.push("-i", pn);
    }
    const fc = [];
    let prev = "[0:v]";
    for (let i = 0; i < caps.length; i++) {
      const out = i === caps.length - 1 ? "[vout]" : `[vc${i}]`;
      const start = caps[i].start ?? 0;
      const end = caps[i].end ?? 9999;
      fc.push(`${prev}[${i + 1}:v]overlay=0:0:enable='between(t\\,${start}\\,${end})'${out}`);
      prev = `[vc${i}]`;
    }
    final = "final.mp4";
    await ff.exec([
      "-i", joined, ...capInputs,
      "-filter_complex", fc.join(";"),
      "-map", "[vout]", "-map", "0:a?",
      ...ENC_V, "-c:a", "copy", final,
    ]);
  }

  // ---- 4. Mix a background-music track (optional) ----
  if (options.music && options.music.file) {
    onStage("Mixing music…");
    const mname = "music.bin";
    await ff.writeFile(mname, await fetchFile(options.music.file));
    const vol = options.music.volume ?? 0.5;
    const withMusic = "withmusic.mp4";
    // volume-scale the music, pad it so it never ends the mix early, then blend
    // with the existing track WITHOUT auto-normalising (keeps the voice level).
    try {
      await ff.exec([
        "-i", final, "-i", mname,
        "-filter_complex",
        `[1:a]volume=${vol},apad[m];[0:a][m]amix=inputs=2:duration=first:dropout_transition=3:normalize=0[aout]`,
        "-map", "0:v", "-map", "[aout]",
        "-c:v", "copy", ...ENC_A, "-shortest", withMusic,
      ]);
      final = withMusic;
    } catch (e) {
      // if the mix fails (e.g. odd audio), fall back to the un-mixed video
      if (onLog) onLog({ message: "music mix skipped: " + (e?.message || e) });
    }
  }

  onStage("Finishing…");
  const data = await ff.readFile(final);
  return new Blob([data.buffer], { type: "video/mp4" });
}

function segProg(i, n, onProgress) {
  return ({ progress }) => {
    const base = i / n;
    onProgress(Math.min(1, base + Math.min(1, progress) / n));
  };
}
