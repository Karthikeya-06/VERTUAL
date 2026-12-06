"use client";

// Load ffmpeg.wasm from the vendored UMD build at runtime so the bundler never
// has to analyze its dynamic Worker URL. Single-threaded core, served
// same-origin from /public/ffmpeg — no COOP/COEP, no CDN, no API keys.

const BASE = "/ffmpeg";

let ffmpeg = null;
let loadPromise = null;
let scriptPromise = null;

function loadUmd() {
  if (typeof window !== "undefined" && window.FFmpegWASM) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `${BASE}/ffmpeg.js`;
    s.onload = resolve;
    s.onerror = () => reject(new Error("Failed to load the ffmpeg engine script."));
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export async function toBlobURL(url, mime) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not fetch ${url}`);
  const buf = await res.arrayBuffer();
  return URL.createObjectURL(new Blob([buf], { type: mime }));
}

export async function fetchFile(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (typeof input === "string") {
    const res = await fetch(input);
    return new Uint8Array(await res.arrayBuffer());
  }
  // File or Blob
  return new Uint8Array(await input.arrayBuffer());
}

export async function getFFmpeg(onLog) {
  if (ffmpeg && ffmpeg.loaded) return ffmpeg;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    await loadUmd();
    const { FFmpeg } = window.FFmpegWASM;
    const instance = new FFmpeg();
    if (onLog) instance.on("log", ({ message }) => onLog(message));
    // No classWorkerURL: the UMD auto-loads its worker chunk (814.ffmpeg.js)
    // from the same /ffmpeg/ path where ffmpeg.js was served.
    await instance.load({
      coreURL: await toBlobURL(`${BASE}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(`${BASE}/ffmpeg-core.wasm`, "application/wasm"),
    });
    ffmpeg = instance;
    return instance;
  })();

  return loadPromise;
}

export async function runFFmpeg({ inputFile, inputName, args, outputName, outputMime, onProgress, onLog }) {
  const ff = await getFFmpeg(onLog);
  let progHandler;
  if (onProgress) {
    progHandler = ({ progress }) => onProgress(Math.min(1, Math.max(0, progress)));
    ff.on("progress", progHandler);
  }
  try {
    await ff.writeFile(inputName, await fetchFile(inputFile));
    await ff.exec(args);
    const data = await ff.readFile(outputName);
    try { await ff.deleteFile(inputName); } catch {}
    try { await ff.deleteFile(outputName); } catch {}
    return new Blob([data.buffer], { type: outputMime });
  } finally {
    if (progHandler) ff.off("progress", progHandler);
  }
}
