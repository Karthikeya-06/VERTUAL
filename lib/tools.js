// Central tool registry. Every tool is independent and lives at /tools/<slug>.
// `live: true` tools have a working page; others render a tasteful "In the works" state.

export const CATEGORIES = [
  { id: "video", name: "Video", blurb: "Edit, cut, convert and animate footage — entirely in your browser." },
  { id: "audio", name: "Audio", blurb: "Trim, convert, generate and reshape sound." },
  { id: "image", name: "Image", blurb: "Compress, convert, resize and clean up photos." },
  { id: "pdf", name: "PDF", blurb: "Merge, split and assemble documents." },
  { id: "documents", name: "Documents", blurb: "Convert between PDF, Word, Excel and PowerPoint — in your browser." },
  { id: "data", name: "Data", blurb: "Clean, convert and read CSV and JSON." },
  { id: "developer", name: "Developer", blurb: "Encode, hash, decode and inspect." },
  { id: "text", name: "Text", blurb: "Count, transform and tidy writing." },
  { id: "design", name: "Design", blurb: "Colors, gradients and CSS niceties." },
  { id: "utilities", name: "Utilities", blurb: "Everyday converters and generators." },
];

export const TOOLS = [
  // ---------------- VIDEO ----------------
  { slug: "video-editor", name: "Video Editor", category: "video", live: true, featured: true,
    blurb: "A real timeline editor: cut clips, add captions, apply filters & transitions, export to MP4.",
    tags: ["timeline", "effects", "transitions", "ffmpeg"] },
  { slug: "video-trim", name: "Trim Video", category: "video", live: true,
    blurb: "Keep just the part you want. Precise in/out, re-encode or copy.", tags: ["cut", "clip"] },
  { slug: "video-to-gif", name: "Video to GIF", category: "video", live: true,
    blurb: "Turn a clip into a looping GIF with size & framerate control.", tags: ["gif", "loop"] },
  { slug: "video-compress", name: "Compress Video", category: "video", live: true,
    blurb: "Shrink file size with a target quality. MP4 in, MP4 out.", tags: ["size", "bitrate"] },
  { slug: "video-convert", name: "Video Converter", category: "video", live: true,
    blurb: "Convert between MP4 and WebM with whatever your browser can encode.", tags: ["mp4", "webm"] },
  { slug: "video-mute", name: "Remove Audio", category: "video", live: true,
    blurb: "Strip the audio track from any video.", tags: ["mute", "silence"] },
  { slug: "video-speed", name: "Change Speed", category: "video", live: false,
    blurb: "Speed up or slow down footage.", tags: ["slow-mo", "timelapse"] },
  { slug: "video-resize", name: "Resize Video", category: "video", live: false,
    blurb: "Scale video to a new resolution.", tags: ["scale"] },

  // ---------------- AUDIO ----------------
  { slug: "audio-extract", name: "Extract Audio", category: "audio", live: true,
    blurb: "Pull a clean audio track out of any video as WAV.", tags: ["wav", "rip"] },
  { slug: "audio-trim", name: "Trim Audio", category: "audio", live: true,
    blurb: "Clip audio to an exact in/out and export WAV.", tags: ["cut"] },
  { slug: "tone-generator", name: "Tone Generator", category: "audio", live: true,
    blurb: "Generate sine, square, saw & triangle tones at any frequency.", tags: ["signal", "test"] },
  { slug: "metronome", name: "Metronome", category: "audio", live: true,
    blurb: "A precise click from 30–260 BPM.", tags: ["bpm", "tempo"] },
  { slug: "voice-recorder", name: "Voice Recorder", category: "audio", live: true,
    blurb: "Record from your mic and download the clip.", tags: ["record", "mic"] },
  { slug: "audio-convert", name: "Audio to WAV", category: "audio", live: false,
    blurb: "Convert MP3/M4A/OGG into clean WAV.", tags: ["wav"] },

  // ---------------- IMAGE ----------------
  { slug: "photo-editor", name: "Photo Editor", category: "image", live: true, featured: true,
    blurb: "A Canva-style studio: adjust, filter, crop, add text, shapes & stickers, export.",
    tags: ["edit", "filters", "text", "studio"] },
  { slug: "image-compress", name: "Compress Image", category: "image", live: true, featured: true,
    blurb: "Live quality preview with a before/after size readout.", tags: ["jpeg", "size"] },
  { slug: "image-convert", name: "Image Converter", category: "image", live: true,
    blurb: "Convert between PNG, JPEG and WebP instantly.", tags: ["png", "webp"] },
  { slug: "image-resize", name: "Resize Image", category: "image", live: true,
    blurb: "Resize by pixels or percent, keeping aspect ratio.", tags: ["scale"] },
  { slug: "image-crop", name: "Crop Image", category: "image", live: true,
    blurb: "Crop to a free or fixed ratio with a draggable frame.", tags: ["ratio"] },
  { slug: "image-rotate", name: "Rotate & Flip", category: "image", live: true,
    blurb: "Rotate 90°, flip horizontal or vertical.", tags: ["orientation"] },
  { slug: "exif-viewer", name: "EXIF Viewer", category: "image", live: true,
    blurb: "Read the hidden metadata inside a photo.", tags: ["metadata", "gps"] },
  { slug: "remove-metadata", name: "Remove Metadata", category: "image", live: true,
    blurb: "Strip EXIF and re-save a clean copy.", tags: ["privacy"] },

  // ---------------- PDF ----------------
  { slug: "pdf-merge", name: "Merge PDF", category: "pdf", live: true, featured: true,
    blurb: "Combine several PDFs into one, drag to reorder.", tags: ["combine"] },
  { slug: "pdf-split", name: "Split PDF", category: "pdf", live: true,
    blurb: "Pull out page ranges into separate files.", tags: ["pages"] },
  { slug: "images-to-pdf", name: "Images to PDF", category: "pdf", live: true,
    blurb: "Turn a set of images into a paged PDF.", tags: ["jpg", "scan"] },
  { slug: "pdf-rotate", name: "Rotate PDF", category: "pdf", live: false,
    blurb: "Rotate every page or a range.", tags: ["orientation"] },

  // ---------------- DOCUMENTS (Office conversions) ----------------
  { slug: "word-to-pdf", name: "Word to PDF", category: "documents", live: true, featured: true,
    blurb: "Turn a .docx into a shareable PDF, right in your browser.", tags: ["docx", "convert"] },
  { slug: "pdf-to-word", name: "PDF to Word", category: "documents", live: true,
    blurb: "Extract a PDF's text into an editable .docx.", tags: ["docx", "convert"] },
  { slug: "excel-to-pdf", name: "Excel to PDF", category: "documents", live: true,
    blurb: "Lay out .xlsx or .csv sheets as clean PDF tables.", tags: ["xlsx", "convert"] },
  { slug: "pdf-to-excel", name: "PDF to Excel", category: "documents", live: true,
    blurb: "Pull tables and rows out of a PDF into .xlsx.", tags: ["xlsx", "convert"] },
  { slug: "ppt-to-pdf", name: "PowerPoint to PDF", category: "documents", live: true,
    blurb: "Flatten a .pptx deck's slides into a PDF.", tags: ["pptx", "convert"] },
  { slug: "pdf-to-ppt", name: "PDF to PowerPoint", category: "documents", live: true,
    blurb: "Drop each PDF page onto its own 16:9 slide.", tags: ["pptx", "convert"] },

  // ---------------- DATA ----------------
  { slug: "csv-viewer", name: "CSV Viewer", category: "data", live: true,
    blurb: "Open a CSV as a sortable, searchable table.", tags: ["table"] },
  { slug: "csv-to-json", name: "CSV ⇄ JSON", category: "data", live: true,
    blurb: "Convert CSV to JSON and back.", tags: ["convert"] },
  { slug: "json-formatter", name: "JSON Formatter", category: "data", live: true, featured: true,
    blurb: "Pretty-print, minify and validate JSON.", tags: ["pretty", "validate"] },

  // ---------------- DEVELOPER ----------------
  { slug: "base64", name: "Base64 Encode/Decode", category: "developer", live: true,
    blurb: "Encode and decode text or files as Base64.", tags: ["encode"] },
  { slug: "hash-generator", name: "Hash Generator", category: "developer", live: true,
    blurb: "SHA-1/256/384/512 of text, right in the browser.", tags: ["sha", "checksum"] },
  { slug: "uuid-generator", name: "UUID Generator", category: "developer", live: true,
    blurb: "Generate v4 UUIDs in bulk.", tags: ["id", "random"] },
  { slug: "jwt-decoder", name: "JWT Decoder", category: "developer", live: true,
    blurb: "Decode a JSON Web Token's header and payload.", tags: ["token"] },
  { slug: "url-encode", name: "URL Encode/Decode", category: "developer", live: true,
    blurb: "Percent-encode and decode URLs.", tags: ["uri"] },
  { slug: "regex-tester", name: "Regex Tester", category: "developer", live: false,
    blurb: "Test patterns against sample text live.", tags: ["pattern"] },

  // ---------------- TEXT ----------------
  { slug: "word-counter", name: "Word Counter", category: "text", live: true,
    blurb: "Words, characters, sentences and reading time.", tags: ["count"] },
  { slug: "case-converter", name: "Case Converter", category: "text", live: true,
    blurb: "UPPER, lower, Title, camelCase, snake_case and more.", tags: ["transform"] },
  { slug: "text-cleaner", name: "Text Cleaner", category: "text", live: true,
    blurb: "Trim lines, drop blanks, remove duplicates, sort.", tags: ["tidy"] },

  // ---------------- DESIGN ----------------
  { slug: "color-picker", name: "Color Picker", category: "design", live: true,
    blurb: "Pick a color and copy HEX, RGB, HSL and OKLCH.", tags: ["hex", "oklch"] },
  { slug: "gradient-generator", name: "Gradient Generator", category: "design", live: true,
    blurb: "Build linear & radial CSS gradients visually.", tags: ["css"] },
  { slug: "shadow-generator", name: "Shadow Generator", category: "design", live: false,
    blurb: "Craft CSS box-shadows with a live preview.", tags: ["css"] },

  // ---------------- UTILITIES ----------------
  { slug: "qr-generator", name: "QR Code Generator", category: "utilities", live: true, featured: true,
    blurb: "Make a QR for a link or text, export PNG or SVG.", tags: ["qr"] },
  { slug: "unit-converter", name: "Unit Converter", category: "utilities", live: true,
    blurb: "Length, weight, temperature, speed and data.", tags: ["convert"] },
  { slug: "aspect-ratio", name: "Aspect Ratio", category: "utilities", live: false,
    blurb: "Solve for width or height at a ratio.", tags: ["ratio"] },
];

export const LIVE_TOOLS = TOOLS.filter((t) => t.live);

export function getTool(slug) {
  return TOOLS.find((t) => t.slug === slug);
}
export function toolsByCategory(catId) {
  return TOOLS.filter((t) => t.category === catId);
}
export function categoryMeta(catId) {
  return CATEGORIES.find((c) => c.id === catId);
}
export function categoryCount(catId) {
  return TOOLS.filter((t) => t.category === catId).length;
}
export const TOTAL_TOOLS = TOOLS.length;
export const FEATURED = TOOLS.filter((t) => t.featured);
