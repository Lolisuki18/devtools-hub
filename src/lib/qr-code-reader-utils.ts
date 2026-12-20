export interface QrDecoded {
  text: string;
}

export type QrContent =
  | { kind: "url"; url: string; safe: boolean }
  | { kind: "wifi"; ssid: string; password: string; security: string; hidden: boolean }
  | { kind: "email"; to: string; subject: string; body: string }
  | { kind: "phone"; number: string }
  | { kind: "text" };

/** Reverses the backslash escaping used in WIFI: payloads (`\;` `\,` `\:` `\"` `\\`). */
export function unescapeWifi(value: string): string {
  return value.replace(/\\([\\;,:"])/g, "$1");
}

/** Splits `key:value` fields separated by unescaped semicolons. */
function splitWifiFields(body: string): string[] {
  const fields: string[] = [];
  let current = "";
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === "\\" && i + 1 < body.length) {
      current += c + body[++i];
    } else if (c === ";") {
      fields.push(current);
      current = "";
    } else {
      current += c;
    }
  }
  if (current) fields.push(current);
  return fields;
}

export function parseWifiPayload(text: string): Extract<QrContent, { kind: "wifi" }> | null {
  if (!/^WIFI:/i.test(text)) return null;
  const map = new Map<string, string>();
  for (const field of splitWifiFields(text.slice(5))) {
    const i = field.indexOf(":");
    if (i > 0) map.set(field.slice(0, i).toUpperCase(), unescapeWifi(field.slice(i + 1)));
  }
  const ssid = map.get("S");
  if (ssid === undefined) return null;
  return { kind: "wifi", ssid, password: map.get("P") ?? "", security: map.get("T") ?? "nopass", hidden: map.get("H") === "true" };
}

/** Schemes a phone would happily open; anything else (javascript:, data:, file:) is flagged as unsafe to follow. */
const SAFE_URL_SCHEMES = new Set(["http:", "https:"]);

/** Recognizes what a decoded QR payload is, so the UI can show it as a link, Wi-Fi network, contact action or plain text. */
export function classifyQrContent(text: string): QrContent {
  const trimmed = text.trim();
  const wifi = parseWifiPayload(trimmed);
  if (wifi) return wifi;

  if (/^mailto:/i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      return { kind: "email", to: decodeURIComponent(url.pathname), subject: url.searchParams.get("subject") ?? "", body: url.searchParams.get("body") ?? "" };
    } catch {
      return { kind: "text" };
    }
  }
  if (/^tel:/i.test(trimmed)) return { kind: "phone", number: trimmed.slice(4) };

  if (/^[a-z][a-z0-9+.-]*:\/?\/?\S+$/i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      return { kind: "url", url: trimmed, safe: SAFE_URL_SCHEMES.has(url.protocol) };
    } catch {
      return { kind: "text" };
    }
  }
  return { kind: "text" };
}

/** Largest side, in pixels, the image is scaled down to before scanning: keeps big photos fast without losing small codes. */
export const MAX_SCAN_SIDE = 1600;

export function scaledSize(width: number, height: number, maxSide = MAX_SCAN_SIDE): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxSide) return { width, height };
  const k = maxSide / longest;
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)) };
}

/** Finds a QR code in raw RGBA pixels (the `jsqr` library is loaded on demand). Returns null when none is found. */
export async function decodeQrFromPixels(data: Uint8ClampedArray, width: number, height: number): Promise<QrDecoded | null> {
  const jsQR = (await import("jsqr")).default;
  const result = jsQR(data, width, height, { inversionAttempts: "attemptBoth" });
  return result ? { text: result.data } : null;
}

export class QrImageError extends Error {}

/** Browser only: decodes an image File / Blob by drawing it on a canvas. Nothing is uploaded. */
export async function decodeQrFromImage(file: Blob): Promise<QrDecoded | null> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new QrImageError("The file is not an image the browser can read");
  }
  try {
    const { width, height } = scaledSize(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new QrImageError("Canvas is not available");
    ctx.fillStyle = "#fff"; // transparent PNGs would otherwise read as black
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);
    return await decodeQrFromPixels(data, width, height);
  } finally {
    bitmap.close();
  }
}
