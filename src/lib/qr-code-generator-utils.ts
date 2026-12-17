export type QrKind = "text" | "url" | "wifi" | "email" | "phone";
export type QrErrorLevel = "L" | "M" | "Q" | "H";
export type WifiSecurity = "WPA" | "WEP" | "nopass";

export interface QrFields {
  text: string;
  url: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiSecurity: WifiSecurity;
  wifiHidden: boolean;
  emailTo: string;
  emailSubject: string;
  emailBody: string;
  phone: string;
}

export const DEFAULT_QR_FIELDS: QrFields = {
  text: "",
  url: "",
  wifiSsid: "",
  wifiPassword: "",
  wifiSecurity: "WPA",
  wifiHidden: false,
  emailTo: "",
  emailSubject: "",
  emailBody: "",
  phone: "",
};

/** Characters with a special meaning in the WIFI: payload that must be backslash-escaped. */
export function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

export function wifiPayload(ssid: string, password: string, security: WifiSecurity, hidden: boolean): string {
  if (!ssid) return "";
  const parts = [`T:${security}`, `S:${escapeWifi(ssid)}`];
  if (security !== "nopass") parts.push(`P:${escapeWifi(password)}`);
  if (hidden) parts.push("H:true");
  return `WIFI:${parts.join(";")};;`;
}

export function mailtoPayload(to: string, subject: string, body: string): string {
  if (!to.trim()) return "";
  const params = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean);
  return `mailto:${to.trim()}${params.length ? `?${params.join("&")}` : ""}`;
}

export function telPayload(phone: string): string {
  const cleaned = phone.replace(/[^\d+*#]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
}

/**
 * URLs without a scheme (`example.com`) get `https://` so phones open them as links. A scheme is `name://` or `name:`
 * followed by something that is not a port, so `localhost:3000` and `example.com:8080/a` are hosts, `mailto:a@b.co` is not.
 */
export function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  const hasScheme = /^[a-z][a-z0-9+-]*:\/\//i.test(trimmed) || /^[a-z][a-z0-9+-]*:(?!\d+(?:[/?#]|$))/i.test(trimmed);
  return hasScheme ? trimmed : `https://${trimmed}`;
}

export function buildPayload(kind: QrKind, f: QrFields): string {
  switch (kind) {
    case "text":
      return f.text;
    case "url":
      return normalizeUrl(f.url);
    case "wifi":
      return wifiPayload(f.wifiSsid, f.wifiPassword, f.wifiSecurity, f.wifiHidden);
    case "email":
      return mailtoPayload(f.emailTo, f.emailSubject, f.emailBody);
    case "phone":
      return telPayload(f.phone);
  }
}

export interface QrOptions {
  errorLevel: QrErrorLevel;
  margin: number;
  /** Pixel width of the PNG export. */
  size: number;
  dark: string;
  light: string;
}

export const DEFAULT_QR_OPTIONS: QrOptions = { errorLevel: "M", margin: 2, size: 512, dark: "#000000", light: "#ffffff" };

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function isHexColor(value: string): boolean {
  return HEX_COLOR.test(value);
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Scanners need the dark modules to be clearly darker than the background; returns the WCAG-style contrast ratio so the
 * UI can warn about washed-out or inverted colors.
 */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export const MIN_SCANNABLE_CONTRAST = 3;

export interface QrRender {
  svg: string;
  pngDataUrl: string;
}

export class QrTooLargeError extends Error {}

/** Renders the code; the heavy `qrcode` library is loaded on demand. Throws QrTooLargeError when the data does not fit. */
export async function renderQr(payload: string, options: QrOptions): Promise<QrRender> {
  const QRCode = (await import("qrcode")).default;
  const common = {
    errorCorrectionLevel: options.errorLevel,
    margin: options.margin,
    color: { dark: options.dark, light: options.light },
  } as const;
  try {
    const [svg, pngDataUrl] = await Promise.all([
      QRCode.toString(payload, { ...common, type: "svg" }),
      QRCode.toDataURL(payload, { ...common, width: options.size }),
    ]);
    return { svg, pngDataUrl };
  } catch (e) {
    if (e instanceof Error && /too big|capacity|amount of data/i.test(e.message)) throw new QrTooLargeError(e.message);
    throw e;
  }
}

/** Size of a QR payload in UTF-8 bytes (what the symbol capacity is measured in). */
export function payloadBytes(payload: string): number {
  return new TextEncoder().encode(payload).length;
}

/**
 * Converts a `data:` URL into a Blob without `fetch`: the site's CSP (`connect-src 'self'`) refuses to fetch data: URLs.
 */
export function dataUrlToBlob(dataUrl: string): Blob {
  const match = /^data:([^;,]+)?(;base64)?,([\s\S]*)$/.exec(dataUrl);
  if (!match) throw new TypeError("Not a data URL");
  const [, mime = "application/octet-stream", base64, body] = match;
  const binary = base64 ? atob(body) : decodeURIComponent(body);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new Blob([bytes], { type: mime });
}
