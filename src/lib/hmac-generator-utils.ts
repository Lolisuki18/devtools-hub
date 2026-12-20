export type HmacAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";
export type KeyEncoding = "text" | "hex" | "base64";
export type OutputEncoding = "hex" | "base64" | "base64url";

export const HMAC_ALGORITHMS: readonly HmacAlgorithm[] = ["SHA-256", "SHA-1", "SHA-384", "SHA-512"];

export class HmacInputError extends Error {}

const textBytes = (value: string) => new TextEncoder().encode(value);

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/[\s:]/g, "").replace(/^0x/i, "");
  if (clean.length % 2 !== 0 || /[^0-9a-f]/i.test(clean)) throw new HmacInputError("invalidHex");
  return Uint8Array.from({ length: clean.length / 2 }, (_, i) => parseInt(clean.slice(i * 2, i * 2 + 2), 16));
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function base64ToBytes(input: string): Uint8Array {
  const normalized = input.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (/[^A-Za-z0-9+/=]/.test(normalized)) throw new HmacInputError("invalidBase64");
  const padded = normalized + "=".repeat((4 - (normalized.replace(/=+$/, "").length % 4)) % 4);
  try {
    return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
  } catch {
    throw new HmacInputError("invalidBase64");
  }
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

export function encodeOutput(bytes: Uint8Array, encoding: OutputEncoding): string {
  if (encoding === "hex") return bytesToHex(bytes);
  const b64 = bytesToBase64(bytes);
  return encoding === "base64" ? b64 : b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Turns the key field into bytes. An empty key is allowed by HMAC but almost always a mistake, so callers warn about it. */
export function parseKey(key: string, encoding: KeyEncoding): Uint8Array {
  if (encoding === "hex") return hexToBytes(key);
  if (encoding === "base64") return base64ToBytes(key);
  return textBytes(key);
}

export async function computeHmac(algorithm: HmacAlgorithm, key: Uint8Array, message: Uint8Array): Promise<Uint8Array> {
  // WebCrypto rejects zero-length HMAC keys, but RFC 2104 defines them (padded with zeros), so use a single zero byte.
  const keyData = key.length === 0 ? new Uint8Array(1) : key;
  const cryptoKey = await crypto.subtle.importKey("raw", keyData as BufferSource, { name: "HMAC", hash: algorithm }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, message as BufferSource));
}

/** Compares two signatures without leaking where they differ; hex is case-insensitive, base64 is not. */
export function signaturesMatch(actual: string, expected: string, encoding: OutputEncoding): boolean {
  const norm = (s: string) => {
    const t = s.trim().replace(/\s+/g, "");
    return encoding === "hex" ? t.toLowerCase().replace(/^0x/, "") : encoding === "base64" ? t.replace(/=+$/, "") : t.replace(/=+$/, "");
  };
  const a = textBytes(norm(actual));
  const b = textBytes(norm(expected));
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

/** Common webhook prefixes (`sha256=…`) are stripped so a header value can be pasted as is. */
export function stripSignaturePrefix(signature: string): string {
  return signature.trim().replace(/^(sha(?:1|256|384|512)|v\d+)[=:]/i, "");
}

export interface HmacResult {
  signature: string;
  keyBytes: number;
  messageBytes: number;
}

export async function runHmac(input: {
  message: string;
  key: string;
  keyEncoding: KeyEncoding;
  algorithm: HmacAlgorithm;
  output: OutputEncoding;
}): Promise<HmacResult> {
  const key = parseKey(input.key, input.keyEncoding);
  const message = textBytes(input.message);
  const mac = await computeHmac(input.algorithm, key, message);
  return { signature: encodeOutput(mac, input.output), keyBytes: key.length, messageBytes: message.length };
}
