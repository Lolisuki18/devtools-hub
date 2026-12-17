/**
 * Key pair generation with WebCrypto. Keys are created and exported inside the browser; nothing is stored or sent.
 * Exports: PKCS#8 private key and SPKI public key as PEM, both as JWK, and the public key as an OpenSSH line.
 */

export type KeyAlgorithm = "RSA-2048" | "RSA-3072" | "RSA-4096" | "P-256" | "P-384" | "P-521" | "Ed25519";

export const KEY_ALGORITHMS: readonly KeyAlgorithm[] = ["RSA-2048", "RSA-3072", "RSA-4096", "P-256", "P-384", "P-521", "Ed25519"];

export class KeyGenerationError extends Error {}

export interface GeneratedKeyPair {
  algorithm: KeyAlgorithm;
  publicPem: string;
  privatePem: string;
  publicJwk: JsonWebKey;
  privateJwk: JsonWebKey;
  /** `ssh-rsa AAAA… comment`, ready for authorized_keys. */
  sshPublicKey: string;
  /** `SHA256:…`, the same value `ssh-keygen -lf` prints. */
  sshFingerprint: string;
}

const textEncoder = new TextEncoder();

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

export function toPem(label: string, der: Uint8Array): string {
  const lines = toBase64(der).match(/.{1,64}/g) ?? [];
  return `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----\n`;
}

// ---- OpenSSH public key encoding (RFC 4253 section 6.6, RFC 5656, RFC 8709) ---------------------------------------

const u32 = (n: number) => Uint8Array.of((n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255);

function sshString(data: Uint8Array | string): Uint8Array {
  const bytes = typeof data === "string" ? textEncoder.encode(data) : data;
  return concat(u32(bytes.length), bytes);
}

/** SSH `mpint`: big-endian, no leading zeros, and a 0x00 prefix when the top bit is set so it stays positive. */
function sshMpint(bytes: Uint8Array): Uint8Array {
  let start = 0;
  while (start < bytes.length - 1 && bytes[start] === 0) start++;
  const trimmed = bytes.subarray(start);
  return sshString(trimmed[0] & 0x80 ? concat(Uint8Array.of(0), trimmed) : trimmed);
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

const CURVE_SSH: Record<string, { name: string; id: string }> = {
  "P-256": { name: "ecdsa-sha2-nistp256", id: "nistp256" },
  "P-384": { name: "ecdsa-sha2-nistp384", id: "nistp384" },
  "P-521": { name: "ecdsa-sha2-nistp521", id: "nistp521" },
};

/** The binary public key blob that `authorized_keys` carries in base64. */
export function sshPublicKeyBlob(jwk: JsonWebKey): { type: string; blob: Uint8Array } {
  if (jwk.kty === "RSA" && jwk.n && jwk.e) {
    return { type: "ssh-rsa", blob: concat(sshString("ssh-rsa"), sshMpint(fromBase64Url(jwk.e)), sshMpint(fromBase64Url(jwk.n))) };
  }
  if (jwk.kty === "EC" && jwk.crv && jwk.x && jwk.y && CURVE_SSH[jwk.crv]) {
    const { name, id } = CURVE_SSH[jwk.crv];
    const point = concat(Uint8Array.of(4), fromBase64Url(jwk.x), fromBase64Url(jwk.y));
    return { type: name, blob: concat(sshString(name), sshString(id), sshString(point)) };
  }
  if (jwk.kty === "OKP" && jwk.crv === "Ed25519" && jwk.x) {
    return { type: "ssh-ed25519", blob: concat(sshString("ssh-ed25519"), sshString(fromBase64Url(jwk.x))) };
  }
  throw new KeyGenerationError("This key type has no OpenSSH public key format");
}

export async function sshFingerprint(blob: Uint8Array): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", blob as BufferSource));
  return `SHA256:${toBase64(digest).replace(/=+$/, "")}`;
}

// ---- generation ----------------------------------------------------------------------------------------------------

function algorithmParams(algorithm: KeyAlgorithm): RsaHashedKeyGenParams | EcKeyGenParams | { name: string } {
  if (algorithm.startsWith("RSA-")) {
    return { name: "RSASSA-PKCS1-v1_5", modulusLength: Number(algorithm.slice(4)), publicExponent: Uint8Array.of(1, 0, 1), hash: "SHA-256" };
  }
  if (algorithm === "Ed25519") return { name: "Ed25519" };
  return { name: "ECDSA", namedCurve: algorithm };
}

export async function generateKeyPair(algorithm: KeyAlgorithm, comment = ""): Promise<GeneratedKeyPair> {
  if (!KEY_ALGORITHMS.includes(algorithm)) throw new KeyGenerationError(`Unsupported algorithm ${algorithm}`);
  let pair: CryptoKeyPair;
  try {
    pair = (await crypto.subtle.generateKey(algorithmParams(algorithm), true, ["sign", "verify"])) as CryptoKeyPair;
  } catch (e) {
    if (algorithm === "Ed25519") throw new KeyGenerationError("This browser does not support Ed25519 in WebCrypto yet; use ECDSA P-256 or RSA instead");
    throw new KeyGenerationError(e instanceof Error ? e.message : String(e));
  }

  const [spki, pkcs8, publicJwk, privateJwk] = await Promise.all([
    crypto.subtle.exportKey("spki", pair.publicKey),
    crypto.subtle.exportKey("pkcs8", pair.privateKey),
    crypto.subtle.exportKey("jwk", pair.publicKey),
    crypto.subtle.exportKey("jwk", pair.privateKey),
  ]);

  const { type, blob } = sshPublicKeyBlob(publicJwk);
  const cleanComment = comment.replace(/[\r\n]+/g, " ").trim();
  return {
    algorithm,
    publicPem: toPem("PUBLIC KEY", new Uint8Array(spki)),
    privatePem: toPem("PRIVATE KEY", new Uint8Array(pkcs8)),
    publicJwk,
    privateJwk,
    sshPublicKey: `${type} ${toBase64(blob)}${cleanComment ? ` ${cleanComment}` : ""}`,
    sshFingerprint: await sshFingerprint(blob),
  };
}

export function describeAlgorithm(algorithm: KeyAlgorithm): string {
  if (algorithm.startsWith("RSA-")) return `RSA ${algorithm.slice(4)} bit`;
  if (algorithm === "Ed25519") return "Ed25519";
  return `ECDSA ${algorithm}`;
}
