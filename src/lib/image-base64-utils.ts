/** Pure helpers for the Image ↔ Base64 tool (no DOM access, so they are unit-testable). */

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const SIGNATURES: { mime: string; test: (b: Uint8Array) => boolean }[] = [
  { mime: "image/png", test: (b) => startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) },
  { mime: "image/jpeg", test: (b) => startsWith(b, [0xff, 0xd8, 0xff]) },
  { mime: "image/gif", test: (b) => startsWith(b, [0x47, 0x49, 0x46, 0x38]) },
  { mime: "image/webp", test: (b) => startsWith(b, [0x52, 0x49, 0x46, 0x46]) && startsWith(b, [0x57, 0x45, 0x42, 0x50], 8) },
  { mime: "image/avif", test: (b) => startsWith(b, [0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66], 4) },
  { mime: "image/bmp", test: (b) => startsWith(b, [0x42, 0x4d]) },
  { mime: "image/x-icon", test: (b) => startsWith(b, [0x00, 0x00, 0x01, 0x00]) },
  { mime: "application/pdf", test: (b) => startsWith(b, [0x25, 0x50, 0x44, 0x46]) },
];

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  return signature.every((byte, i) => bytes[offset + i] === byte);
}

/** Detects a file type from its magic bytes (and recognises SVG text). Returns null when unknown. */
export function sniffMime(bytes: Uint8Array): string | null {
  for (const { mime, test } of SIGNATURES) if (test(bytes)) return mime;
  const head = new TextDecoder().decode(bytes.slice(0, 512)).trimStart().toLowerCase();
  if (head.startsWith("<svg") || (head.startsWith("<?xml") && head.includes("<svg"))) return "image/svg+xml";
  return null;
}

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/bmp": "bmp",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
  "application/pdf": "pdf",
};

export function extensionForMime(mime: string | null): string {
  return (mime && EXTENSIONS[mime.toLowerCase()]) || "bin";
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000; // avoids "too many arguments" for large images
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(binary);
}

/** Decodes standard or URL-safe Base64 (padding optional, whitespace ignored). Returns null when invalid. */
export function base64ToBytes(input: string): Uint8Array | null {
  const cleaned = input.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (!cleaned || /[^A-Za-z0-9+/=]/.test(cleaned) || /=[^=]/.test(cleaned)) return null;
  const unpadded = cleaned.replace(/=+$/, "");
  if (unpadded.length % 4 === 1) return null;
  try {
    const binary = atob(unpadded + "=".repeat((4 - (unpadded.length % 4)) % 4));
    return Uint8Array.from(binary, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

export interface ParsedImageInput {
  /** MIME from the data URI header, if any. */
  declaredMime: string | null;
  bytes: Uint8Array;
  /** MIME to use: detected from the bytes when possible, else the declared one. */
  mime: string | null;
}

export type ParseResult = { ok: true; value: ParsedImageInput } | { ok: false; reason: "empty" | "invalid" };

/** Accepts `data:image/png;base64,AAAA…`, a CSS `url(...)`, an <img src="…"> snippet or bare Base64. */
export function parseImageInput(input: string): ParseResult {
  let text = input.trim();
  if (!text) return { ok: false, reason: "empty" };
  const embedded = /data:([\w.+-]+\/[\w.+-]+)?(?:;[\w-]+=[^;,]+)*;base64,([A-Za-z0-9+/=_\-\s]+)/i.exec(text);
  let declaredMime: string | null = null;
  if (embedded) {
    declaredMime = embedded[1]?.toLowerCase() ?? null;
    text = embedded[2];
  } else if (/^data:/i.test(text)) {
    return { ok: false, reason: "invalid" }; // a data URI that is not Base64 encoded
  }
  const bytes = base64ToBytes(text);
  if (!bytes || bytes.length === 0) return { ok: false, reason: "invalid" };
  return { ok: true, value: { declaredMime, bytes, mime: sniffMime(bytes) ?? declaredMime } };
}

export function toDataUri(mime: string, base64: string): string {
  return `data:${mime};base64,${base64}`;
}

/** Size in bytes of the data a Base64 string encodes. */
export function base64DecodedSize(base64: string): number {
  const clean = base64.replace(/\s+/g, "");
  const padding = clean.endsWith("==") ? 2 : clean.endsWith("=") ? 1 : 0;
  return Math.floor((clean.length * 3) / 4) - padding;
}

export type SnippetKey = "dataUri" | "base64" | "html" | "css" | "markdown" | "json";

export interface Snippet {
  key: SnippetKey;
  code: string;
  filename: string;
  mime: string;
}

/** Ready-to-paste forms of one image. `alt` is escaped for HTML/Markdown. */
export function buildSnippets(mime: string, base64: string, alt = "image"): Snippet[] {
  const uri = toDataUri(mime, base64);
  const safeAlt = alt.replace(/[<>"&[\]]/g, "");
  return [
    { key: "dataUri", code: uri, filename: "image-data-uri.txt", mime: "text/plain" },
    { key: "base64", code: base64, filename: "image-base64.txt", mime: "text/plain" },
    { key: "html", code: `<img src="${uri}" alt="${safeAlt}" />`, filename: "image.html", mime: "text/html" },
    { key: "css", code: `background-image: url("${uri}");`, filename: "image.css", mime: "text/css" },
    { key: "markdown", code: `![${safeAlt}](${uri})`, filename: "image.md", mime: "text/markdown" },
    { key: "json", code: JSON.stringify({ image: uri }, null, 2), filename: "image.json", mime: "application/json" },
  ];
}

/** Shortens very long text for display: keeps the start and reports how many characters were hidden. */
export function truncateMiddle(text: string, keep = 400): { text: string; hidden: number } {
  if (text.length <= keep * 2) return { text, hidden: 0 };
  return { text: `${text.slice(0, keep)}…${text.slice(-keep / 4)}`, hidden: text.length - keep - keep / 4 };
}
