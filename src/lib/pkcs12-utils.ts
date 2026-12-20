/**
 * Reads a PKCS#12 (.p12 / .pfx) file in the browser: checks the MAC (so a wrong password is reported as such),
 * decrypts the encrypted SafeContents and returns the certificates. Private keys are only counted and described
 * (algorithm, matching certificate); their bytes are never returned or shown.
 *
 * Supported encryption: PBES2 (PBKDF2 + AES-128/192/256-CBC), which is what OpenSSL 3 and recent Java/Windows write.
 * Legacy pbeWithSHA1And3-KeyTripleDES-CBC / RC2-40 files are detected and reported as unsupported because WebCrypto
 * has no 3DES or RC2; the message says how to convert them.
 */
import { PemError, children, decodeOid, decodeString, isUniversal, readTlv, slice, toHex, type Tlv } from "./pem-decoder-utils";

export class Pkcs12Error extends PemError {
  constructor(
    message: string,
    public code: "format" | "password" | "unsupported" | "mac"
  ) {
    super(message);
  }
}

const OID = {
  data: "1.2.840.113549.1.7.1",
  encryptedData: "1.2.840.113549.1.7.6",
  keyBag: "1.2.840.113549.1.12.10.1.1",
  shroudedKeyBag: "1.2.840.113549.1.12.10.1.2",
  certBag: "1.2.840.113549.1.12.10.1.3",
  x509Cert: "1.2.840.113549.1.9.22.1",
  friendlyName: "1.2.840.113549.1.9.20",
  localKeyId: "1.2.840.113549.1.9.21",
  pbes2: "1.2.840.113549.1.5.13",
  pbkdf2: "1.2.840.113549.1.5.12",
};

const PRF: Record<string, { hash: "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512" }> = {
  "1.2.840.113549.2.7": { hash: "SHA-1" },
  "1.2.840.113549.2.9": { hash: "SHA-256" },
  "1.2.840.113549.2.10": { hash: "SHA-384" },
  "1.2.840.113549.2.11": { hash: "SHA-512" },
};

const AES: Record<string, number> = {
  "2.16.840.1.101.3.4.1.2": 128,
  "2.16.840.1.101.3.4.1.22": 192,
  "2.16.840.1.101.3.4.1.42": 256,
};

const MAC_HASH: Record<string, { name: "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512"; u: number; v: number }> = {
  "1.3.14.3.2.26": { name: "SHA-1", u: 20, v: 64 },
  "2.16.840.1.101.3.4.2.1": { name: "SHA-256", u: 32, v: 64 },
  "2.16.840.1.101.3.4.2.2": { name: "SHA-384", u: 48, v: 128 },
  "2.16.840.1.101.3.4.2.3": { name: "SHA-512", u: 64, v: 128 },
};

const LEGACY_NAMES: Record<string, string> = {
  "1.2.840.113549.1.12.1.3": "pbeWithSHA1And3-KeyTripleDES-CBC",
  "1.2.840.113549.1.12.1.4": "pbeWithSHA1And2-KeyTripleDES-CBC",
  "1.2.840.113549.1.12.1.5": "pbeWithSHA1And128BitRC2-CBC",
  "1.2.840.113549.1.12.1.6": "pbeWithSHA1And40BitRC2-CBC",
  "1.2.840.113549.1.12.1.1": "pbeWithSHA1And128BitRC4",
  "1.2.840.113549.1.12.1.2": "pbeWithSHA1And40BitRC4",
};

const LEGACY_HINT =
  "This file uses the old 3DES/RC2 encryption, which browsers cannot decrypt. Convert it once with: openssl pkcs12 -in old.p12 -nodes -out all.pem (OpenSSL 3 needs -legacy), then paste the certificates, or re-export it with -certpbe AES-256-CBC -keypbe AES-256-CBC.";

const subtle = () => globalThis.crypto.subtle;

// ---- password handling -------------------------------------------------------------------------------------------

/** PKCS#12 passwords are BMPStrings (UTF-16BE) with a two-byte terminator. */
function bmpPassword(password: string): Uint8Array {
  const out = new Uint8Array(password.length * 2 + 2);
  for (let i = 0; i < password.length; i++) {
    const c = password.charCodeAt(i);
    out[i * 2] = c >> 8;
    out[i * 2 + 1] = c & 0xff;
  }
  return out;
}

/** RFC 7292 appendix B.2 key derivation (used for the MAC key). */
async function pkcs12Kdf(password: Uint8Array, salt: Uint8Array, iterations: number, id: number, size: number, hash: { name: string; u: number; v: number }): Promise<Uint8Array> {
  const { u, v } = hash;
  const D = new Uint8Array(v).fill(id);
  const fill = (src: Uint8Array) => {
    if (src.length === 0) return new Uint8Array(0);
    const len = v * Math.ceil(src.length / v);
    return Uint8Array.from({ length: len }, (_, i) => src[i % src.length]);
  };
  const I = new Uint8Array([...fill(salt), ...fill(password)]);
  const c = Math.ceil(size / u);
  const out = new Uint8Array(c * u);
  for (let block = 0; block < c; block++) {
    let A = new Uint8Array(await subtle().digest(hash.name, new Uint8Array([...D, ...I])));
    for (let i = 1; i < iterations; i++) A = new Uint8Array(await subtle().digest(hash.name, A));
    out.set(A, block * u);
    if (block + 1 < c) {
      const B = Uint8Array.from({ length: v }, (_, i) => A[i % u]);
      // I_j = (I_j + B + 1) mod 2^(8v), for every v-byte chunk of I
      for (let j = 0; j < I.length; j += v) {
        let carry = 1;
        for (let k = v - 1; k >= 0; k--) {
          const sum = I[j + k] + B[k] + carry;
          I[j + k] = sum & 0xff;
          carry = sum >> 8;
        }
      }
    }
  }
  return out.slice(0, size);
}

async function verifyMac(pfx: Uint8Array, root: Tlv, authSafeContent: Uint8Array, password: string): Promise<boolean | null> {
  const parts = children(pfx, root);
  const macData = parts[2];
  if (!macData) return null; // no MAC: nothing to check the password against
  const [digestInfo, saltTlv, iterTlv] = children(pfx, macData);
  const [algId, digestTlv] = children(pfx, digestInfo);
  const oid = decodeOid(slice(pfx, children(pfx, algId)[0]));
  const hash = MAC_HASH[oid];
  if (!hash) throw new Pkcs12Error(`Unsupported MAC algorithm ${oid}`, "unsupported");
  const salt = slice(pfx, saltTlv);
  const iterations = iterTlv ? readInt(slice(pfx, iterTlv)) : 1;
  const expected = slice(pfx, digestTlv);
  // An empty password is stored either as nothing or as a lone terminator; implementations differ, so try both.
  const candidates = password === "" ? [bmpPassword(""), new Uint8Array(0)] : [bmpPassword(password)];
  for (const pw of candidates) {
    const key = await pkcs12Kdf(pw, salt, iterations, 3, hash.u, hash);
    const hmacKey = await subtle().importKey("raw", key as BufferSource, { name: "HMAC", hash: hash.name }, false, ["sign"]);
    const mac = new Uint8Array(await subtle().sign("HMAC", hmacKey, authSafeContent as BufferSource));
    if (mac.length === expected.length && mac.every((b, i) => b === expected[i])) return true;
  }
  return false;
}

function readInt(bytes: Uint8Array): number {
  let n = 0;
  for (const b of bytes) n = n * 256 + b;
  return n;
}

// ---- PBES2 -------------------------------------------------------------------------------------------------------

async function decryptPbes2(data: Uint8Array, algBytes: Uint8Array, alg: Tlv, password: string): Promise<Uint8Array> {
  const [oidTlv, paramsTlv] = children(algBytes, alg);
  const oid = decodeOid(slice(algBytes, oidTlv));
  if (LEGACY_NAMES[oid]) throw new Pkcs12Error(`${LEGACY_NAMES[oid]} is not supported. ${LEGACY_HINT}`, "unsupported");
  if (oid !== OID.pbes2 || !paramsTlv) throw new Pkcs12Error(`Unsupported encryption ${oid}`, "unsupported");
  const [kdfAlg, encAlg] = children(algBytes, paramsTlv);
  const [kdfOid, kdfParams] = children(algBytes, kdfAlg);
  if (decodeOid(slice(algBytes, kdfOid)) !== OID.pbkdf2) throw new Pkcs12Error("Only PBKDF2 key derivation is supported", "unsupported");
  const kp = children(algBytes, kdfParams);
  const salt = slice(algBytes, kp[0]);
  const iterations = readInt(slice(algBytes, kp[1]));
  let keyLength: number | undefined;
  let prfOid = "1.2.840.113549.2.7";
  for (const extra of kp.slice(2)) {
    if (isUniversal(extra, 2)) keyLength = readInt(slice(algBytes, extra));
    else if (isUniversal(extra, 16)) prfOid = decodeOid(slice(algBytes, children(algBytes, extra)[0]));
  }
  const prf = PRF[prfOid];
  if (!prf) throw new Pkcs12Error(`Unsupported PBKDF2 hash ${prfOid}`, "unsupported");
  const [encOid, ivTlv] = children(algBytes, encAlg);
  const bits = AES[decodeOid(slice(algBytes, encOid))];
  if (!bits) throw new Pkcs12Error(`Unsupported cipher ${decodeOid(slice(algBytes, encOid))}`, "unsupported");
  const iv = slice(algBytes, ivTlv);
  const base = await subtle().importKey("raw", new TextEncoder().encode(password) as BufferSource, "PBKDF2", false, ["deriveBits"]);
  const keyBits = (keyLength ?? bits / 8) * 8;
  const raw = await subtle().deriveBits({ name: "PBKDF2", salt: salt as BufferSource, iterations, hash: prf.hash }, base, keyBits);
  const aesKey = await subtle().importKey("raw", raw, { name: "AES-CBC" }, false, ["decrypt"]);
  try {
    return new Uint8Array(await subtle().decrypt({ name: "AES-CBC", iv: iv as BufferSource }, aesKey, data as BufferSource));
  } catch {
    throw new Pkcs12Error("Wrong password, or the file is damaged", "password");
  }
}

// ---- structure ---------------------------------------------------------------------------------------------------

export interface Pkcs12Certificate {
  der: Uint8Array;
  friendlyName?: string;
  localKeyId?: string;
  /** True when a private key in the file shares this certificate's localKeyId. */
  hasPrivateKey: boolean;
}

export interface Pkcs12Key {
  algorithm: string;
  friendlyName?: string;
  localKeyId?: string;
  encrypted: boolean;
}

export interface Pkcs12Result {
  certificates: Pkcs12Certificate[];
  keys: Pkcs12Key[];
  /** true: MAC matched the password; null: the file has no MAC. A mismatch throws. */
  macVerified: boolean | null;
}

const KEY_ALGS: Record<string, string> = {
  "1.2.840.113549.1.1.1": "RSA",
  "1.2.840.10045.2.1": "EC",
  "1.3.101.112": "Ed25519",
  "1.3.101.113": "Ed448",
  "1.3.101.110": "X25519",
};

interface Attributes {
  friendlyName?: string;
  localKeyId?: string;
}

function readAttributes(bytes: Uint8Array, set: Tlv | undefined): Attributes {
  const out: Attributes = {};
  if (!set) return out;
  for (const attr of children(bytes, set)) {
    const [oidTlv, valuesTlv] = children(bytes, attr);
    const oid = decodeOid(slice(bytes, oidTlv));
    const first = children(bytes, valuesTlv)[0];
    if (!first) continue;
    if (oid === OID.friendlyName) out.friendlyName = decodeString(slice(bytes, first), first.tag);
    if (oid === OID.localKeyId) out.localKeyId = toHex(slice(bytes, first));
  }
  return out;
}

async function readSafeContents(bytes: Uint8Array, certs: Pkcs12Certificate[], keys: Pkcs12Key[], password: string) {
  const root = readTlv(bytes, 0);
  for (const bag of children(bytes, root)) {
    const [typeTlv, valueTlv, attrsTlv] = children(bytes, bag);
    const type = decodeOid(slice(bytes, typeTlv));
    const attrs = readAttributes(bytes, attrsTlv);
    const inner = children(bytes, valueTlv)[0];
    if (type === OID.certBag) {
      const [certType, certValue] = children(bytes, inner);
      if (decodeOid(slice(bytes, certType)) !== OID.x509Cert) continue;
      const octets = children(bytes, certValue)[0];
      certs.push({ der: slice(bytes, octets).slice(), friendlyName: attrs.friendlyName, localKeyId: attrs.localKeyId, hasPrivateKey: false });
    } else if (type === OID.keyBag) {
      // PrivateKeyInfo: version, AlgorithmIdentifier, privateKey
      const algOid = decodeOid(slice(bytes, children(bytes, children(bytes, inner)[1])[0]));
      keys.push({ algorithm: KEY_ALGS[algOid] ?? algOid, ...attrs, encrypted: false });
    } else if (type === OID.shroudedKeyBag) {
      keys.push({ algorithm: await describeShroudedKey(bytes, inner, password), ...attrs, encrypted: true });
    }
  }
}

/** The algorithm of a shrouded key is only visible after decrypting it; try, but never keep or return the key bytes. */
async function describeShroudedKey(bytes: Uint8Array, inner: Tlv, password: string): Promise<string> {
  try {
    const [alg, enc] = children(bytes, inner);
    const plain = await decryptPbes2(slice(bytes, enc), bytes, alg, password);
    const info = readTlv(plain, 0);
    const algOid = decodeOid(slice(plain, children(plain, children(plain, info)[1])[0]));
    return KEY_ALGS[algOid] ?? algOid;
  } catch (e) {
    if (e instanceof Pkcs12Error && e.code === "unsupported") throw e;
    return "?";
  }
}

export function looksLikePkcs12(bytes: Uint8Array): boolean {
  // SEQUENCE { INTEGER 3, SEQUENCE { OID pkcs7 data/encrypted ... } }
  try {
    const root = readTlv(bytes, 0);
    if (!isUniversal(root, 16)) return false;
    const kids = children(bytes, root);
    return kids.length >= 2 && isUniversal(kids[0], 2) && readInt(slice(bytes, kids[0])) === 3 && isUniversal(kids[1], 16);
  } catch {
    return false;
  }
}

export async function parsePkcs12(bytes: Uint8Array, password: string): Promise<Pkcs12Result> {
  if (!looksLikePkcs12(bytes)) throw new Pkcs12Error("This is not a PKCS#12 (.p12/.pfx) file", "format");
  try {
    return await parseInner(bytes, password);
  } catch (e) {
    if (e instanceof Pkcs12Error) throw e;
    throw new Pkcs12Error(e instanceof Error ? e.message : "The file is damaged", "format");
  }
}

async function parseInner(bytes: Uint8Array, password: string): Promise<Pkcs12Result> {
  const root = readTlv(bytes, 0);
  const parts = children(bytes, root);
  const authSafe = parts[1];
  const [typeTlv, contentTlv] = children(bytes, authSafe);
  if (decodeOid(slice(bytes, typeTlv)) !== OID.data) throw new Pkcs12Error("Only password-protected PKCS#12 files (not public-key mode) are supported", "unsupported");
  const authSafeContent = slice(bytes, children(bytes, contentTlv)[0]);

  const macVerified = await verifyMac(bytes, root, authSafeContent, password);
  if (macVerified === false) throw new Pkcs12Error("Wrong password (the integrity check failed)", "password");

  const certificates: Pkcs12Certificate[] = [];
  const keys: Pkcs12Key[] = [];
  const authenticated = readTlv(authSafeContent, 0);
  for (const info of children(authSafeContent, authenticated)) {
    const [infoType, infoContent] = children(authSafeContent, info);
    const type = decodeOid(slice(authSafeContent, infoType));
    if (type === OID.data) {
      await readSafeContents(slice(authSafeContent, children(authSafeContent, infoContent)[0]), certificates, keys, password);
    } else if (type === OID.encryptedData) {
      // EncryptedData: version, EncryptedContentInfo { contentType, algorithm, [0] encryptedContent }
      const encInfo = children(authSafeContent, children(authSafeContent, children(authSafeContent, infoContent)[0])[1]);
      const alg = encInfo[1];
      const cipher = encInfo[2];
      const plain = await decryptPbes2(slice(authSafeContent, cipher), authSafeContent, alg, password);
      await readSafeContents(plain, certificates, keys, password);
    }
  }

  for (const cert of certificates) {
    cert.hasPrivateKey = cert.localKeyId !== undefined && keys.some((k) => k.localKeyId === cert.localKeyId);
  }
  return { certificates, keys, macVerified };
}

export function certificateToPem(der: Uint8Array): string {
  let binary = "";
  for (const b of der) binary += String.fromCharCode(b);
  const b64 = btoa(binary).replace(/(.{64})/g, "$1\n");
  return `-----BEGIN CERTIFICATE-----\n${b64}\n-----END CERTIFICATE-----`;
}
