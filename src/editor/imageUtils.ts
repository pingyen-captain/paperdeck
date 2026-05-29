/**
 * Browser-side image helpers — used by ImageLayout and ImageGridLayout
 * for upload, URL fetch, clipboard paste, and compression.
 */

const MAX_LONG_EDGE = 1920;
const JPEG_QUALITY = 0.85;

function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Resize an image so its longest edge is <= maxLongEdge.
 * Returns a JPEG data URL (or PNG if alpha is detected — TODO).
 *
 * If the image is already small enough, returns the original data URL
 * unchanged to avoid quality loss.
 */
export async function compressDataUrl(
  dataUrl: string,
  maxLongEdge = MAX_LONG_EDGE,
  quality = JPEG_QUALITY,
): Promise<string> {
  const img = await loadImage(dataUrl);
  const longest = Math.max(img.width, img.height);
  if (longest <= maxLongEdge) return dataUrl;

  const scale = maxLongEdge / longest;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

/** Read a File / Blob → compressed data URL */
export async function fileToCompressedDataUrl(file: Blob): Promise<string> {
  const raw = await fileToDataUrl(file);
  return compressDataUrl(raw);
}

/** Fetch an external URL → compressed data URL (best effort, may CORS-fail) */
export async function urlToCompressedDataUrl(url: string): Promise<string> {
  try {
    const resp = await fetch(url, { mode: "cors" });
    const blob = await resp.blob();
    return fileToCompressedDataUrl(blob);
  } catch {
    // CORS or network fail — store the URL as-is so the browser fetches at render time
    return url;
  }
}

/** Find image from a paste / drop DataTransfer */
export function extractImageFromTransfer(
  dt: DataTransfer | null,
): File | null {
  if (!dt) return null;
  for (const item of Array.from(dt.items)) {
    if (item.kind === "file" && item.type.startsWith("image/")) {
      const f = item.getAsFile();
      if (f) return f;
    }
  }
  for (const f of Array.from(dt.files)) {
    if (f.type.startsWith("image/")) return f;
  }
  return null;
}

/** Build CSS filter from filter spec */
export function filterCss(
  filter:
    | { brightness?: number; contrast?: number; saturate?: number }
    | undefined,
): string | undefined {
  if (!filter) return undefined;
  const parts: string[] = [];
  if (filter.brightness != null && filter.brightness !== 1)
    parts.push(`brightness(${filter.brightness})`);
  if (filter.contrast != null && filter.contrast !== 1)
    parts.push(`contrast(${filter.contrast})`);
  if (filter.saturate != null && filter.saturate !== 1)
    parts.push(`saturate(${filter.saturate})`);
  return parts.length > 0 ? parts.join(" ") : undefined;
}
