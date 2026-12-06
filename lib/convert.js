"use client";

import { loadPdf, pageToDataURL, pageTextItems, itemsToLines } from "@/lib/pdfjs";

// ---------------------------------------------------------------------------
// WORD (.docx) -> PDF   (mammoth -> HTML -> jsPDF.html)
// ---------------------------------------------------------------------------
export async function wordToPdf(file, onStage = () => {}) {
  onStage("Reading document…");
  const mammoth = await import("mammoth");
  const { value: html } = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });

  const holder = document.createElement("div");
  holder.style.cssText =
    "position:fixed;left:-9999px;top:0;width:760px;padding:48px;background:#fff;color:#111;" +
    "font-family:Georgia,serif;font-size:13px;line-height:1.6;";
  holder.innerHTML = `<style>
    h1{font-size:24px;margin:0 0 12px} h2{font-size:19px;margin:18px 0 8px}
    h3{font-size:16px;margin:14px 0 6px} p{margin:0 0 10px}
    table{border-collapse:collapse;width:100%} td,th{border:1px solid #999;padding:5px;font-size:12px}
    img{max-width:100%} ul,ol{margin:0 0 10px 22px}</style>${html}`;
  document.body.appendChild(holder);

  onStage("Rendering pages…");
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF("p", "pt", "a4");
  await pdf.html(holder, {
    x: 0, y: 0, width: 595, windowWidth: 760,
    autoPaging: "text", margin: [24, 0, 24, 0],
  });
  document.body.removeChild(holder);
  return pdf.output("blob");
}

// ---------------------------------------------------------------------------
// EXCEL (.xlsx/.csv) -> PDF   (SheetJS -> jspdf-autotable)
// ---------------------------------------------------------------------------
export async function excelToPdf(file, onStage = () => {}) {
  onStage("Reading spreadsheet…");
  const XLSX = await import("xlsx");
  const wb = XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: "array" });
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const pdf = new jsPDF("l", "pt", "a4");

  wb.SheetNames.forEach((name, i) => {
    onStage(`Sheet: ${name}`);
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, blankrows: false });
    if (i > 0) pdf.addPage();
    pdf.setFontSize(13);
    pdf.text(name, 40, 34);
    const head = rows.length ? [rows[0].map((c) => (c == null ? "" : String(c)))] : [];
    const body = rows.slice(1).map((r) => r.map((c) => (c == null ? "" : String(c))));
    autoTable(pdf, {
      head, body, startY: 46,
      styles: { fontSize: 8, cellPadding: 3, overflow: "linebreak" },
      headStyles: { fillColor: [25, 23, 20] },
      margin: { left: 40, right: 40 },
    });
  });
  return pdf.output("blob");
}

// ---------------------------------------------------------------------------
// PDF -> WORD (.docx)   (pdf.js text -> docx paragraphs)
// ---------------------------------------------------------------------------
export async function pdfToWord(file, onStage = () => {}) {
  onStage("Opening PDF…");
  const doc = await loadPdf(file);
  const { Document, Packer, Paragraph, TextRun, PageBreak } = await import("docx");
  const children = [];
  for (let p = 1; p <= doc.numPages; p++) {
    onStage(`Extracting page ${p} of ${doc.numPages}…`);
    const items = await pageTextItems(doc, p);
    const lines = itemsToLines(items);
    for (const line of lines) {
      const text = line.items.map((i) => i.str).join(" ").replace(/\s+/g, " ").trim();
      if (text) children.push(new Paragraph({ children: [new TextRun(text)] }));
    }
    if (p < doc.numPages) children.push(new Paragraph({ children: [new PageBreak()] }));
  }
  const d = new Document({ sections: [{ children }] });
  return Packer.toBlob(d);
}

// ---------------------------------------------------------------------------
// PDF -> EXCEL (.xlsx)   (pdf.js positioned text -> rows/cols heuristic)
// ---------------------------------------------------------------------------
export async function pdfToExcel(file, onStage = () => {}) {
  onStage("Opening PDF…");
  const doc = await loadPdf(file);
  const XLSX = await import("xlsx");
  const wb = XLSX.utils.book_new();
  for (let p = 1; p <= doc.numPages; p++) {
    onStage(`Reading page ${p} of ${doc.numPages}…`);
    const items = await pageTextItems(doc, p);
    const lines = itemsToLines(items);
    const aoa = lines.map((line) => {
      // split into cells where the x-gap between items is large
      const cells = [];
      let buf = "";
      let prevEnd = null;
      for (const it of line.items) {
        if (prevEnd != null && it.x - prevEnd > Math.max(14, it.h * 1.2)) {
          cells.push(buf.trim()); buf = "";
        }
        buf += (buf ? " " : "") + it.str;
        prevEnd = it.x + it.w;
      }
      if (buf.trim()) cells.push(buf.trim());
      return cells;
    }).filter((r) => r.length);
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    XLSX.utils.book_append_sheet(wb, ws, `Page ${p}`.slice(0, 31));
  }
  const out = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  return new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

// ---------------------------------------------------------------------------
// PDF -> PPTX   (render each page to an image, one per 16:9 slide)
// ---------------------------------------------------------------------------
export async function pdfToPptx(file, onStage = () => {}) {
  onStage("Opening PDF…");
  const doc = await loadPdf(file);
  const PptxGen = (await import("pptxgenjs")).default;
  const pptx = new PptxGen();
  pptx.defineLayout({ name: "A", width: 10, height: 5.625 });
  pptx.layout = "A";
  for (let p = 1; p <= doc.numPages; p++) {
    onStage(`Rendering page ${p} of ${doc.numPages}…`);
    const { dataURL, w, h } = await pageToDataURL(doc, p, 2);
    const slide = pptx.addSlide();
    // fit the page image within the 16:9 slide, centered
    const slideR = 10 / 5.625, imgR = w / h;
    let dw = 10, dh = 5.625;
    if (imgR > slideR) dh = 10 / imgR; else dw = 5.625 * imgR;
    slide.addImage({ data: dataURL, x: (10 - dw) / 2, y: (5.625 - dh) / 2, w: dw, h: dh });
  }
  const blob = await pptx.write({ outputType: "blob" });
  return blob;
}

// ---------------------------------------------------------------------------
// PPTX -> PDF   (extract text + images per slide onto PDF pages)
// ---------------------------------------------------------------------------
export async function pptToPdf(file, onStage = () => {}) {
  onStage("Opening presentation…");
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF("l", "pt", [720, 405]); // 16:9 points

  const slideNames = Object.keys(zip.files)
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => (+a.match(/(\d+)/)[1]) - (+b.match(/(\d+)/)[1]));

  const parser = new DOMParser();
  for (let si = 0; si < slideNames.length; si++) {
    onStage(`Slide ${si + 1} of ${slideNames.length}…`);
    const name = slideNames[si];
    if (si > 0) pdf.addPage([720, 405], "l");
    const xml = await zip.file(name).async("string");
    const sdoc = parser.parseFromString(xml, "application/xml");
    const texts = [...sdoc.getElementsByTagName("a:t")].map((n) => n.textContent).filter(Boolean);

    // Resolve first image via slide rels
    let imgPlaced = false;
    const relName = name.replace("slides/", "slides/_rels/") + ".rels";
    const relFile = zip.file(relName);
    if (relFile) {
      const rxml = await relFile.async("string");
      const rdoc = parser.parseFromString(rxml, "application/xml");
      const rel = [...rdoc.getElementsByTagName("Relationship")].find((r) => /image/i.test(r.getAttribute("Type") || ""));
      if (rel) {
        let target = rel.getAttribute("Target").replace("../", "ppt/");
        const mediaFile = zip.file(target);
        if (mediaFile) {
          try {
            const b64 = await mediaFile.async("base64");
            const ext = target.split(".").pop().toLowerCase();
            const mime = ext === "png" ? "png" : "jpeg";
            pdf.addImage(`data:image/${mime};base64,${b64}`, mime.toUpperCase(), 380, 60, 300, 285, undefined, "FAST");
            imgPlaced = true;
          } catch {}
        }
      }
    }

    pdf.setFontSize(10);
    pdf.setTextColor(25, 23, 20);
    const maxW = imgPlaced ? 320 : 640;
    let y = 50;
    texts.forEach((t, idx) => {
      pdf.setFontSize(idx === 0 ? 18 : 11);
      const wrapped = pdf.splitTextToSize(t, maxW);
      wrapped.forEach((ln) => {
        if (y > 390) return;
        pdf.text(ln, 40, y);
        y += idx === 0 ? 24 : 16;
      });
    });
    pdf.setFontSize(8);
    pdf.setTextColor(150);
    pdf.text(`Slide ${si + 1}`, 40, 398);
  }
  return pdf.output("blob");
}

export const CONVERTERS = {
  "word-to-pdf": { fn: wordToPdf, out: "application/pdf", ext: "pdf" },
  "excel-to-pdf": { fn: excelToPdf, out: "application/pdf", ext: "pdf" },
  "ppt-to-pdf": { fn: pptToPdf, out: "application/pdf", ext: "pdf" },
  "pdf-to-word": { fn: pdfToWord, out: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ext: "docx" },
  "pdf-to-excel": { fn: pdfToExcel, out: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ext: "xlsx" },
  "pdf-to-ppt": { fn: pdfToPptx, out: "application/vnd.openxmlformats-officedocument.presentationml.presentation", ext: "pptx" },
};
