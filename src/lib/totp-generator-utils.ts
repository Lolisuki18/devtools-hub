import { computeHmac, type HmacAlgorithm } from "./hmac-generator-utils";

export type TotpAlgorithm = "SHA1" | "SHA256" | "SHA512";
export const TOTP_ALGORITHMS: readonly TotpAlgorithm[] = ["SHA1", "SHA256", "SHA512"];

const HASH: Record<TotpAlgorithm, HmacAlgorithm> = { SHA1: "SHA-1", SHA256: "SHA-256", SHA512: "SHA-512" };

export class TotpInputError extends Error {}

export interface TotpOptions {
  digits: number;
  period: number;
  algorithm: TotpAlgorithm;
}

export const DEFAULT_TOTP_OPTIONS: TotpOptions = { digits: 6, period: 30, algorithm: "SHA1" };

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Decodes RFC 4648 base32. Spaces, hyphens and padding are ignored, and case does not matter (how apps display secrets). */
export function base32Decode(input: string): Uint8Array {
  const clean = input.toUpperCase().replace(/[\s-]+/g, "").replace(/=+$/, "");
  if (!clean) return new Uint8Array(0);
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const idx = BASE32.indexOf(ch);
    if (idx < 0) throw new TotpInputError("invalidSecret");
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Uint8Array.from(out);
}

export function base32Encode(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32[(value << (5 - bits)) & 31];
  return out;
}

/** RFC 4226 HOTP: HMAC of the 8-byte big-endian counter, dynamic truncation, then modulo 10^digits. */
export async function hotp(secret: Uint8Array, counter: number, digits: number, algorithm: TotpAlgorithm): Promise<string> {
  const message = new Uint8Array(8);
  new DataView(message.buffer).setBigUint64(0, BigInt(counter));
  const mac = await computeHmac(HASH[algorithm], secret, message);
  const offset = mac[mac.length - 1] & 0x0f;
  const binary = ((mac[offset] & 0x7f) << 24) | (mac[offset + 1] << 16) | (mac[offset + 2] << 8) | mac[offset + 3];
  return String(binary % 10 ** digits).padStart(digits, "0");
}

export function counterAt(unixSeconds: number, period: number): number {
  return Math.floor(unixSeconds / period);
}

/** RFC 6238 TOTP for the time step containing `unixSeconds`. */
export async function totp(secret: Uint8Array, unixSeconds: number, options: TotpOptions = DEFAULT_TOTP_OPTIONS): Promise<string> {
  return hotp(secret, counterAt(unixSeconds, options.period), options.digits, options.algorithm);
}

export function secondsRemaining(unixSeconds: number, period: number): number {
  return period - (Math.floor(unixSeconds) % period);
}

/** `123456` is shown as `123 456` (and 8 digits as `1234 5678`) so it is easy to read aloud. */
export function formatCode(code: string): string {
  const half = Math.ceil(code.length / 2);
  return `${code.slice(0, half)} ${code.slice(half)}`;
}

export interface OtpauthInfo {
  secret: string;
  issuer: string;
  account: string;
  options: TotpOptions;
}

/** Reads an `otpauth://totp/Issuer:account?secret=…&issuer=…&algorithm=SHA1&digits=6&period=30` link (what a 2FA QR code holds). */
export function parseOtpauth(uri: string): OtpauthInfo {
  let url: URL;
  try {
    url = new URL(uri.trim());
  } catch {
    throw new TotpInputError("invalidUri");
  }
  if (url.protocol !== "otpauth:") throw new TotpInputError("invalidUri");
  if (url.hostname !== "totp") throw new TotpInputError("notTotp");
  const secret = url.searchParams.get("secret");
  if (!secret) throw new TotpInputError("missingSecret");

  const label = decodeURIComponent(url.pathname.replace(/^\//, ""));
  const sep = label.indexOf(":");
  const labelIssuer = sep >= 0 ? label.slice(0, sep).trim() : "";
  const account = (sep >= 0 ? label.slice(sep + 1) : label).trim();

  const algo = (url.searchParams.get("algorithm") ?? "SHA1").toUpperCase();
  const digits = Number(url.searchParams.get("digits") ?? 6);
  const period = Number(url.searchParams.get("period") ?? 30);
  if (!(TOTP_ALGORITHMS as readonly string[]).includes(algo)) throw new TotpInputError("badAlgorithm");
  if (!Number.isInteger(digits) || digits < 6 || digits > 8) throw new TotpInputError("badDigits");
  if (!Number.isInteger(period) || period < 1 || period > 300) throw new TotpInputError("badPeriod");

  return { secret: secret.replace(/\s+/g, ""), issuer: url.searchParams.get("issuer") ?? labelIssuer, account, options: { digits, period, algorithm: algo as TotpAlgorithm } };
}

export function isOtpauth(input: string): boolean {
  return /^\s*otpauth:\/\//i.test(input);
}

/** RFC 4226 recommends at least 128 bits of secret; shorter ones are guessable offline. */
export const MIN_SECRET_BYTES = 16;
