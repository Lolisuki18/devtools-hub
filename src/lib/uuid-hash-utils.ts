/**
 * Verdbench - UUID, ULID & Cryptographic Hash Utilities
 * 100% Client-side implementation with Web Crypto API and pure JS MD5.
 */

/* ========================================================================= */
/* UUID & ULID GENERATORS                                                    */
/* ========================================================================= */

export type UuidVersion = "v4" | "v7" | "ulid";

export interface UuidFormatOptions {
  uppercase: boolean;
  noHyphens: boolean;
  braces: boolean;
}

/**
 * Generate standard RFC 4122 UUID v4
 */
export function generateUuidV4(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback using crypto.getRandomValues
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // Version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // Variant 10xx
  return bytesToHexGuid(bytes);
}

/**
 * Generate RFC 9562 UUID v7 (Unix timestamp millisecond precision + monotonic/random)
 */
export function generateUuidV7(timestampMs: number = Date.now()): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);

  // 48-bit timestamp (big-endian)
  const time = Math.floor(timestampMs);
  bytes[0] = (time >>> 40) & 0xff;
  bytes[1] = (time >>> 32) & 0xff;
  bytes[2] = (time >>> 24) & 0xff;
  bytes[3] = (time >>> 16) & 0xff;
  bytes[4] = (time >>> 8) & 0xff;
  bytes[5] = time & 0xff;

  // Version 7 in bits 48..51
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  // Variant 10xx in bits 64..65
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  return bytesToHexGuid(bytes);
}

function bytesToHexGuid(bytes: Uint8Array): string {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Crockford's Base32 characters for ULID
 */
const CROCKFORD_BASE32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/**
 * Generate ULID (Universally Unique Lexicographically Sortable Identifier)
 * 26 chars: 10 chars timestamp (48-bit) + 16 chars randomness (80-bit)
 */
export function generateUlid(timestampMs: number = Date.now()): string {
  let timeStr = "";
  let time = Math.floor(timestampMs);

  for (let i = 9; i >= 0; i--) {
    const mod = time % 32;
    timeStr = CROCKFORD_BASE32[mod] + timeStr;
    time = Math.floor(time / 32);
  }

  const randomBytes = new Uint8Array(10);
  crypto.getRandomValues(randomBytes);

  let randStr = "";
  for (let i = 0; i < 10; i++) {
    // Convert 10 bytes (80 bits) to 16 chars of base32 (16 * 5 bits = 80 bits)
    // For fast unbiased generation, take 16 5-bit chunks
    randStr += CROCKFORD_BASE32[randomBytes[i] % 32];
  }
  // To get full 16 characters for the 80 bits:
  const extraRandom = new Uint8Array(6);
  crypto.getRandomValues(extraRandom);
  for (let i = 0; i < 6; i++) {
    randStr += CROCKFORD_BASE32[extraRandom[i] % 32];
  }

  return timeStr + randStr;
}

/**
 * Apply formatting options (uppercase, no hyphens, braces)
 */
export function formatIdentifier(raw: string, options: UuidFormatOptions, version: UuidVersion): string {
  let result = raw;

  if (version === "ulid") {
    // ULID does not have hyphens
    result = options.uppercase ? result.toUpperCase() : result.toLowerCase();
    if (options.braces) {
      result = `{${result}}`;
    }
    return result;
  }

  if (options.noHyphens) {
    result = result.replace(/-/g, "");
  }

  result = options.uppercase ? result.toUpperCase() : result.toLowerCase();

  if (options.braces) {
    result = `{${result}}`;
  }

  return result;
}

/**
 * Batch generate identifiers
 */
export function generateBatchIdentifiers(
  count: number,
  version: UuidVersion,
  options: UuidFormatOptions
): string[] {
  const safeCount = Math.min(Math.max(1, count), 500);
  const items: string[] = [];

  for (let i = 0; i < safeCount; i++) {
    let raw = "";
    if (version === "v4") {
      raw = generateUuidV4();
    } else if (version === "v7") {
      raw = generateUuidV7(Date.now() + i); // increment ms slightly for strict monotonicity in bulk
    } else {
      raw = generateUlid(Date.now() + i);
    }
    items.push(formatIdentifier(raw, options, version));
  }

  return items;
}

/* ========================================================================= */
/* CRYPTOGRAPHIC HASH FUNCTIONS                                              */
/* ========================================================================= */

export type HashAlgorithm = "MD5" | "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

export interface HashResult {
  algorithm: HashAlgorithm;
  hex: string;
  timeMs: number;
}

/**
 * Computes Web Crypto digest for SHA-1, SHA-256, SHA-384, SHA-512
 */
export async function computeWebCryptoHash(
  algorithm: "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512",
  data: ArrayBuffer
): Promise<string> {
  const hashBuffer = await crypto.subtle.digest(algorithm, data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Computes HMAC using Web Crypto
 */
export async function computeHmac(
  algorithm: "SHA-256" | "SHA-512",
  keyStr: string,
  data: ArrayBuffer
): Promise<string> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(keyStr);

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: { name: algorithm } },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign("HMAC", cryptoKey, data);
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Computes MD5 hash in pure JS (supports string or ArrayBuffer)
 */
export function computeMd5(data: ArrayBuffer | string): string {
  let bytes: Uint8Array;
  if (typeof data === "string") {
    bytes = new TextEncoder().encode(data);
  } else {
    bytes = new Uint8Array(data);
  }

  return md5Bytes(bytes);
}

// RFC 1321 pure JS MD5 implementation
function md5Bytes(input: Uint8Array): string {
  const k = [
    0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee,
    0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501,
    0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be,
    0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821,
    0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa,
    0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8,
    0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed,
    0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a,
    0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c,
    0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70,
    0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05,
    0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665,
    0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039,
    0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1,
    0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1,
    0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391
  ];

  const r = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
  ];

  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;

  const originalLength = input.length;
  const bitLength = originalLength * 8;
  const paddingLength = (originalLength % 64 < 56) ? 56 - (originalLength % 64) : 120 - (originalLength % 64);
  const totalLength = originalLength + paddingLength + 8;
  const padded = new Uint8Array(totalLength);

  padded.set(input);
  padded[originalLength] = 0x80;

  // Append length in bits as 64-bit integer little-endian
  const view = new DataView(padded.buffer);
  view.setUint32(totalLength - 8, bitLength >>> 0, true);
  view.setUint32(totalLength - 4, Math.floor(bitLength / 0x100000000), true);

  for (let i = 0; i < totalLength; i += 64) {
    const w = new Uint32Array(16);
    for (let j = 0; j < 16; j++) {
      w[j] = view.getUint32(i + j * 4, true);
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;

    for (let j = 0; j < 64; j++) {
      let f: number;
      let g: number;

      if (j < 16) {
        f = (b & c) | (~b & d);
        g = j;
      } else if (j < 32) {
        f = (d & b) | (~d & c);
        g = (5 * j + 1) % 16;
      } else if (j < 48) {
        f = b ^ c ^ d;
        g = (3 * j + 5) % 16;
      } else {
        f = c ^ (b | ~d);
        g = (7 * j) % 16;
      }

      const temp = d;
      d = c;
      c = b;
      const rot = (a + f + k[j] + w[g]) >>> 0;
      b = (b + ((rot << r[j]) | (rot >>> (32 - r[j])))) >>> 0;
      a = temp;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
  }

  function toHex(val: number): string {
    const b0 = (val & 0xff).toString(16).padStart(2, "0");
    const b1 = ((val >>> 8) & 0xff).toString(16).padStart(2, "0");
    const b2 = ((val >>> 16) & 0xff).toString(16).padStart(2, "0");
    const b3 = ((val >>> 24) & 0xff).toString(16).padStart(2, "0");
    return b0 + b1 + b2 + b3;
  }

  return toHex(h0) + toHex(h1) + toHex(h2) + toHex(h3);
}

/**
 * Computes all supported hashes for given buffer
 */
export async function computeAllHashes(
  data: ArrayBuffer,
  hmacKey?: string
): Promise<{
  hashes: HashResult[];
  hmacSha256?: string;
  hmacSha512?: string;
}> {
  const hashes: HashResult[] = [];

  // MD5
  const t0 = performance.now();
  const md5Hex = computeMd5(data);
  hashes.push({
    algorithm: "MD5",
    hex: md5Hex,
    timeMs: Math.round((performance.now() - t0) * 100) / 100,
  });

  // SHA-1
  const t1 = performance.now();
  const sha1Hex = await computeWebCryptoHash("SHA-1", data);
  hashes.push({
    algorithm: "SHA-1",
    hex: sha1Hex,
    timeMs: Math.round((performance.now() - t1) * 100) / 100,
  });

  // SHA-256
  const t2 = performance.now();
  const sha256Hex = await computeWebCryptoHash("SHA-256", data);
  hashes.push({
    algorithm: "SHA-256",
    hex: sha256Hex,
    timeMs: Math.round((performance.now() - t2) * 100) / 100,
  });

  // SHA-384
  const t3 = performance.now();
  const sha384Hex = await computeWebCryptoHash("SHA-384", data);
  hashes.push({
    algorithm: "SHA-384",
    hex: sha384Hex,
    timeMs: Math.round((performance.now() - t3) * 100) / 100,
  });

  // SHA-512
  const t4 = performance.now();
  const sha512Hex = await computeWebCryptoHash("SHA-512", data);
  hashes.push({
    algorithm: "SHA-512",
    hex: sha512Hex,
    timeMs: Math.round((performance.now() - t4) * 100) / 100,
  });

  let hmacSha256: string | undefined;
  let hmacSha512: string | undefined;

  if (hmacKey && hmacKey.trim()) {
    try {
      hmacSha256 = await computeHmac("SHA-256", hmacKey, data);
      hmacSha512 = await computeHmac("SHA-512", hmacKey, data);
    } catch {
      // Ignore HMAC error if key invalid
    }
  }

  return { hashes, hmacSha256, hmacSha512 };
}
