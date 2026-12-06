"use client";

// pdf.js loader. Worker is served same-origin from /public/pdfjs (no CDN, no key).
let pdfjsLib = null;

export async function getPdfjs() {
  if (pdfjsLib) return pdfjsLib;
  const lib = await import("pdfjs-dist");
  lib.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
  pdfjsLib = lib;
  return lib;
}

export async function loadPdf(file) {
  const lib = await getPdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  return lib.getDocument({ data }).promise;
}

// Render one page to a PNG data URL at the given scale.
export async function pageToDataURL(doc, pageNum, scale = 2) {
  const page = await doc.getPage(pageNum);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext("2d");
  await page.render({ canvasContext: ctx, viewport }).promise;
  return { dataURL: canvas.toDataURL("image/png"), w: canvas.width, h: canvas.height };
}

// Extract text items with positions for a page.
export async function pageTextItems(doc, pageNum) {
  const page = await doc.getPage(pageNum);
  const tc = await page.getTextContent();
  const vp = page.getViewport({ scale: 1 });
  return tc.items
    .filter((i) => i.str !== undefined)
    .map((i) => ({
      str: i.str,
      x: i.transform[4],
      y: vp.height - i.transform[5], // flip to top-down
      w: i.width,
      h: i.height || Math.abs(i.transform[3]),
    }));
}

// Group text items into lines (by y), then order each line by x.
export function itemsToLines(items, yTol = 4) {
  const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
  const lines = [];
  let cur = null;
  for (const it of sorted) {
    if (!it.str.trim() && cur) { continue; }
    if (!cur || Math.abs(it.y - cur.y) > yTol) {
      cur = { y: it.y, items: [] };
      lines.push(cur);
    }
    cur.items.push(it);
  }
  return lines.map((l) => ({ y: l.y, items: l.items.sort((a, b) => a.x - b.x) }));
}
