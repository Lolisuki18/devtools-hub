export type OutputMime = "image/webp" | "image/avif" | "image/jpeg" | "image/png";

export const OUTPUT_FORMATS: { mime: OutputMime; label: string; ext: string; lossy: boolean }[] = [
  { mime: "image/webp", label: "WebP", ext: "webp", lossy: true },
  { mime: "image/avif", label: "AVIF", ext: "avif", lossy: true },
  { mime: "image/jpeg", label: "JPEG", ext: "jpg", lossy: true },
  { mime: "image/png", label: "PNG", ext: "png", lossy: false },
];

export interface CompressOptions {
  mime: OutputMime;
  /** 1–100 */
  quality: number;
  /** Longest side in px; 0 keeps the original size. */
  maxDimension: number;
}

export interface CompressResult {
  blob: Blob;
  width: number;
  height: number;
  /** True when the browser could not encode `requested` and silently produced another type. */
  fellBackFrom?: OutputMime;
}

export function computeTargetSize(width: number, height: number, maxDimension: number) {
  if (maxDimension <= 0 || Math.max(width, height) <= maxDimension) return { width, height };
  const scale = maxDimension / Math.max(width, height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

/** Negative = smaller than the original. */
export function savingsPercent(originalBytes: number, newBytes: number): number {
  if (originalBytes <= 0) return 0;
  return Math.round(((newBytes - originalBytes) / originalBytes) * 100);
}

export function outputFileName(originalName: string, mime: OutputMime): string {
  const ext = OUTPUT_FORMATS.find((f) => f.mime === mime)?.ext ?? "bin";
  const base = originalName.replace(/\.[^./\\]+$/, "") || "image";
  return `${base}-compressed.${ext}`;
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: OutputMime, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
}

/** Decodes → resizes on a canvas → re-encodes. Everything stays in the browser. */
export async function compressImage(file: File, options: CompressOptions): Promise<CompressResult> {
  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = computeTargetSize(bitmap.width, bitmap.height, options.maxDimension);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context is unavailable");
    if (options.mime === "image/jpeg") {
      // JPEG has no alpha: paint white so transparent pixels don't turn black.
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await canvasToBlob(canvas, options.mime, options.quality / 100);
    if (!blob) throw new Error("Encoding failed");
    return {
      blob,
      width,
      height,
      // Browsers fall back to PNG when they can't encode the requested type.
      fellBackFrom: blob.type !== options.mime ? options.mime : undefined,
    };
  } finally {
    bitmap.close();
  }
}
