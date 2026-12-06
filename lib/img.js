export function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = typeof file === "string" ? file : URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = reject;
    img.src = url;
  });
}

export function canvasToBlob(canvas, type = "image/png", quality) {
  return new Promise((res) => canvas.toBlob((b) => res(b), type, quality));
}

export const prettyBytes = (n) => {
  if (n < 1024) return n + " B";
  if (n < 1048576) return (n / 1024).toFixed(0) + " KB";
  return (n / 1048576).toFixed(2) + " MB";
};
