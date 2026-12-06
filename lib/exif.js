// Minimal EXIF reader for JPEG (APP1 / TIFF). No dependencies.
const TAGS = {
  0x010f: "Make", 0x0110: "Model", 0x0112: "Orientation", 0x0131: "Software",
  0x0132: "Date/Time", 0x013b: "Artist", 0x8298: "Copyright",
  0x829a: "Exposure", 0x829d: "F-Number", 0x8827: "ISO",
  0x9003: "Taken (original)", 0x920a: "Focal length",
  0xa002: "Width (px)", 0xa003: "Height (px)",
};
const GPS_TAGS = { 0x0001: "LatRef", 0x0002: "Lat", 0x0003: "LonRef", 0x0004: "Lon" };

export async function readExif(file) {
  const buf = await file.arrayBuffer();
  const view = new DataView(buf);
  if (view.getUint16(0) !== 0xffd8) return { ok: false, reason: "Not a JPEG (EXIF lives in JPEG/TIFF).", tags: {} };

  let offset = 2;
  let app1 = -1;
  while (offset < view.byteLength) {
    const marker = view.getUint16(offset);
    const size = view.getUint16(offset + 2);
    if (marker === 0xffe1) { app1 = offset + 4; break; }
    if ((marker & 0xff00) !== 0xff00) break;
    offset += 2 + size;
  }
  if (app1 < 0) return { ok: false, reason: "No EXIF metadata found in this image.", tags: {} };

  // "Exif\0\0"
  if (view.getUint32(app1) !== 0x45786966) return { ok: false, reason: "No EXIF metadata found.", tags: {} };
  const tiff = app1 + 6;
  const little = view.getUint16(tiff) === 0x4949;
  const g16 = (o) => view.getUint16(o, little);
  const g32 = (o) => view.getUint32(o, little);

  const readIFD = (start, map, out) => {
    const count = g16(start);
    for (let i = 0; i < count; i++) {
      const entry = start + 2 + i * 12;
      const tag = g16(entry);
      const type = g16(entry + 2);
      const num = g32(entry + 4);
      const valOff = entry + 8;
      const name = map[tag];
      if (tag === 0x8769 && out.__exifPtr === undefined) out.__exifPtr = tiff + g32(valOff);
      if (tag === 0x8825 && out.__gpsPtr === undefined) out.__gpsPtr = tiff + g32(valOff);
      if (!name) continue;
      out[name] = decode(type, num, valOff, tiff, g16, g32, view, little);
    }
  };

  const tags = {};
  readIFD(tiff + g32(tiff + 4), TAGS, tags);
  if (tags.__exifPtr) readIFD(tags.__exifPtr, TAGS, tags);
  const gps = {};
  if (tags.__gpsPtr) readIFD(tags.__gpsPtr, GPS_TAGS, gps);
  delete tags.__exifPtr; delete tags.__gpsPtr;

  let gpsCoord = null;
  if (gps.Lat && gps.Lon) {
    const dms = (a) => a[0] + a[1] / 60 + a[2] / 3600;
    let lat = dms(gps.Lat), lon = dms(gps.Lon);
    if (gps.LatRef === "S") lat = -lat;
    if (gps.LonRef === "W") lon = -lon;
    gpsCoord = { lat: lat.toFixed(6), lon: lon.toFixed(6) };
  }

  return { ok: Object.keys(tags).length > 0 || !!gpsCoord, tags, gps: gpsCoord };
}

function decode(type, num, valOff, tiff, g16, g32, view, little) {
  const sizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
  const total = (sizes[type] || 1) * num;
  const base = total > 4 ? tiff + g32(valOff) : valOff;
  if (type === 2) {
    let s = "";
    for (let i = 0; i < num - 1; i++) s += String.fromCharCode(view.getUint8(base + i));
    return s.trim();
  }
  if (type === 3) return g16(base);
  if (type === 4) return g32(base);
  if (type === 5 || type === 10) {
    const out = [];
    for (let i = 0; i < num; i++) {
      const n = g32(base + i * 8), d = g32(base + i * 8 + 4);
      out.push(d ? +(n / d).toFixed(4) : 0);
    }
    return num === 1 ? out[0] : out;
  }
  return g16(base);
}
