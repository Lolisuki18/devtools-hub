/**
 * Minimal PEM + ASN.1 DER reader for inspecting X.509 certificates, CSRs and keys in the browser.
 * Only the parts a developer usually wants to see are decoded (names, validity, SANs, key info, usages, fingerprints).
 */

export interface PemBlock {
  label: string;
  der: Uint8Array;
}

export class PemError extends Error {}

const PEM_RE = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/g;

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

/** Extracts every PEM block of the input. A bare base64 body (no armor) is treated as one CERTIFICATE. */
export function parsePem(input: string): PemBlock[] {
  const blocks: PemBlock[] = [];
  for (const m of input.matchAll(PEM_RE)) {
    const body = m[2].replace(/^[A-Za-z-]+:.*$/gm, "").replace(/\s+/g, "");
    try {
      blocks.push({ label: m[1], der: base64ToBytes(body) });
    } catch {
      throw new PemError(`The ${m[1]} block is not valid base64`);
    }
  }
  if (blocks.length === 0) {
    const bare = input.replace(/\s+/g, "");
    if (bare && /^[A-Za-z0-9+/]+={0,2}$/.test(bare)) {
      try {
        const der = base64ToBytes(bare);
        // Real DER always starts with a SEQUENCE (0x30); this stops plain words that happen to be valid base64.
        if (der[0] === 0x30) blocks.push({ label: "CERTIFICATE", der });
      } catch {
        // fall through to the error below
      }
    }
  }
  if (blocks.length === 0) throw new PemError("No PEM block found (expected -----BEGIN ...-----)");
  return blocks;
}

// ---- DER ---------------------------------------------------------------------------------------------------------

export interface Tlv {
  tagClass: number; // 0 universal, 1 application, 2 context, 3 private
  constructed: boolean;
  tag: number;
  start: number; // offset of the value
  end: number; // offset after the value
}

export function readTlv(bytes: Uint8Array, offset: number, limit = bytes.length): Tlv {
  if (offset + 2 > limit) throw new PemError("Truncated ASN.1 data");
  const first = bytes[offset];
  let pos = offset + 1;
  let tag = first & 0x1f;
  if (tag === 0x1f) {
    tag = 0;
    let b: number;
    do {
      if (pos >= limit) throw new PemError("Truncated ASN.1 tag");
      b = bytes[pos++];
      tag = (tag << 7) | (b & 0x7f);
    } while (b & 0x80);
  }
  if (pos >= limit) throw new PemError("Truncated ASN.1 length");
  let length = bytes[pos++];
  if (length & 0x80) {
    const n = length & 0x7f;
    if (n === 0 || n > 4) throw new PemError("Unsupported ASN.1 length encoding");
    if (pos + n > limit) throw new PemError("Truncated ASN.1 length");
    length = 0;
    for (let i = 0; i < n; i++) length = length * 256 + bytes[pos++];
  }
  if (pos + length > limit) throw new PemError("ASN.1 element is longer than its container");
  return { tagClass: first >> 6, constructed: (first & 0x20) !== 0, tag, start: pos, end: pos + length };
}

export function children(bytes: Uint8Array, parent: Tlv): Tlv[] {
  const out: Tlv[] = [];
  let pos = parent.start;
  while (pos < parent.end) {
    const child = readTlv(bytes, pos, parent.end);
    out.push(child);
    pos = child.end;
  }
  return out;
}

export const slice = (bytes: Uint8Array, t: Tlv) => bytes.subarray(t.start, t.end);
export const isUniversal = (t: Tlv, tag: number) => t.tagClass === 0 && t.tag === tag;

export const toHex = (bytes: Uint8Array, sep = "") => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(sep);

export function decodeOid(bytes: Uint8Array): string {
  const parts: number[] = [];
  let value = 0;
  for (let i = 0; i < bytes.length; i++) {
    value = value * 128 + (bytes[i] & 0x7f);
    if (!(bytes[i] & 0x80)) {
      if (parts.length === 0) {
        const first = value < 40 ? 0 : value < 80 ? 1 : 2;
        parts.push(first, value - first * 40);
      } else {
        parts.push(value);
      }
      value = 0;
    }
  }
  return parts.join(".");
}

export function decodeString(bytes: Uint8Array, tag: number): string {
  if (tag === 30) {
    // BMPString: UTF-16BE
    let s = "";
    for (let i = 0; i + 1 < bytes.length; i += 2) s += String.fromCharCode((bytes[i] << 8) | bytes[i + 1]);
    return s;
  }
  if (tag === 20 || tag === 22) return Array.from(bytes, (b) => String.fromCharCode(b)).join(""); // Teletex / IA5 (latin-1)
  return new TextDecoder("utf-8").decode(bytes);
}

function decodeTime(bytes: Uint8Array, tag: number): string {
  const s = new TextDecoder().decode(bytes);
  const m = tag === 23 ? /^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?Z$/.exec(s) : /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?Z$/.exec(s);
  if (!m) throw new PemError(`Unsupported time format "${s}"`);
  let year = Number(m[1]);
  if (tag === 23) year += year >= 50 ? 1900 : 2000;
  return new Date(Date.UTC(year, Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6] ?? 0))).toISOString();
}

// ---- names -------------------------------------------------------------------------------------------------------

const OID_NAMES: Record<string, string> = {
  "1.2.840.113549.1.1.1": "RSA",
  "1.2.840.113549.1.1.5": "sha1WithRSAEncryption",
  "1.2.840.113549.1.1.10": "RSASSA-PSS",
  "1.2.840.113549.1.1.11": "sha256WithRSAEncryption",
  "1.2.840.113549.1.1.12": "sha384WithRSAEncryption",
  "1.2.840.113549.1.1.13": "sha512WithRSAEncryption",
  "1.2.840.10045.2.1": "EC",
  "1.2.840.10045.4.3.2": "ecdsa-with-SHA256",
  "1.2.840.10045.4.3.3": "ecdsa-with-SHA384",
  "1.2.840.10045.4.3.4": "ecdsa-with-SHA512",
  "1.3.101.112": "Ed25519",
  "1.3.101.113": "Ed448",
  "1.2.840.10045.3.1.7": "P-256 (prime256v1)",
  "1.3.132.0.34": "P-384 (secp384r1)",
  "1.3.132.0.35": "P-521 (secp521r1)",
  "1.3.132.0.10": "secp256k1",
  "2.5.4.3": "CN",
  "2.5.4.5": "serialNumber",
  "2.5.4.6": "C",
  "2.5.4.7": "L",
  "2.5.4.8": "ST",
  "2.5.4.9": "street",
  "2.5.4.10": "O",
  "2.5.4.11": "OU",
  "2.5.4.97": "organizationIdentifier",
  "1.2.840.113549.1.9.1": "emailAddress",
  "1.2.840.113549.1.9.14": "extensionRequest",
  "0.9.2342.19200300.100.1.25": "DC",
  "1.3.6.1.5.5.7.3.1": "serverAuth",
  "1.3.6.1.5.5.7.3.2": "clientAuth",
  "1.3.6.1.5.5.7.3.3": "codeSigning",
  "1.3.6.1.5.5.7.3.4": "emailProtection",
  "1.3.6.1.5.5.7.3.8": "timeStamping",
  "1.3.6.1.5.5.7.3.9": "OCSPSigning",
  "2.5.29.9": "subjectDirectoryAttributes",
  "2.5.29.14": "subjectKeyIdentifier",
  "2.5.29.15": "keyUsage",
  "2.5.29.17": "subjectAltName",
  "2.5.29.19": "basicConstraints",
  "2.5.29.31": "cRLDistributionPoints",
  "2.5.29.32": "certificatePolicies",
  "2.5.29.35": "authorityKeyIdentifier",
  "2.5.29.37": "extendedKeyUsage",
  "1.3.6.1.5.5.7.1.1": "authorityInfoAccess",
  "1.3.6.1.4.1.11129.2.4.2": "signedCertificateTimestamps",
};

export const oidName = (oid: string) => OID_NAMES[oid] ?? oid;

function parseName(bytes: Uint8Array, seq: Tlv): { text: string; attributes: { type: string; value: string }[] } {
  const attributes: { type: string; value: string }[] = [];
  for (const rdn of children(bytes, seq)) {
    for (const atv of children(bytes, rdn)) {
      const [oid, value] = children(bytes, atv);
      if (!oid || !value) continue;
      attributes.push({ type: oidName(decodeOid(slice(bytes, oid))), value: decodeString(slice(bytes, value), value.tag) });
    }
  }
  return { text: attributes.map((a) => `${a.type}=${a.value}`).join(", "), attributes };
}

// ---- certificate -------------------------------------------------------------------------------------------------

export interface GeneralName {
  type: "DNS" | "IP" | "Email" | "URI" | "Other";
  value: string;
}

export interface CertificateInfo {
  kind: "certificate";
  version: number;
  serialNumber: string;
  signatureAlgorithm: string;
  issuer: string;
  subject: string;
  subjectAttributes: { type: string; value: string }[];
  notBefore: string;
  notAfter: string;
  publicKey: { algorithm: string; detail: string };
  subjectAltNames: GeneralName[];
  basicConstraints?: { ca: boolean; pathLength?: number; critical: boolean };
  keyUsage: string[];
  extendedKeyUsage: string[];
  subjectKeyIdentifier?: string;
  authorityKeyIdentifier?: string;
  extensions: { oid: string; name: string; critical: boolean }[];
  selfSigned: boolean;
  der: Uint8Array;
}

const KEY_USAGE_BITS = ["digitalSignature", "contentCommitment", "keyEncipherment", "dataEncipherment", "keyAgreement", "keyCertSign", "cRLSign", "encipherOnly", "decipherOnly"];

function formatIp(bytes: Uint8Array): string {
  if (bytes.length === 4) return Array.from(bytes).join(".");
  if (bytes.length === 16) {
    const groups: string[] = [];
    for (let i = 0; i < 16; i += 2) groups.push(((bytes[i] << 8) | bytes[i + 1]).toString(16));
    return groups.join(":").replace(/(^|:)(0(:|$)){2,}/, "::");
  }
  return toHex(bytes, ":");
}

function parseGeneralNames(bytes: Uint8Array, seq: Tlv): GeneralName[] {
  return children(bytes, seq).map((n): GeneralName => {
    const raw = slice(bytes, n);
    if (n.tagClass === 2) {
      if (n.tag === 2) return { type: "DNS", value: decodeString(raw, 22) };
      if (n.tag === 1) return { type: "Email", value: decodeString(raw, 22) };
      if (n.tag === 6) return { type: "URI", value: decodeString(raw, 22) };
      if (n.tag === 7) return { type: "IP", value: formatIp(raw) };
    }
    return { type: "Other", value: toHex(raw, ":") };
  });
}

function bitLength(bytes: Uint8Array): number {
  let i = 0;
  while (i < bytes.length && bytes[i] === 0) i++;
  if (i === bytes.length) return 0;
  return (bytes.length - i - 1) * 8 + (32 - Math.clz32(bytes[i]));
}

function parseAlgorithm(bytes: Uint8Array, seq: Tlv): { oid: string; name: string; parameters?: Tlv } {
  const [oid, parameters] = children(bytes, seq);
  const id = decodeOid(slice(bytes, oid));
  return { oid: id, name: oidName(id), parameters };
}

function parsePublicKey(bytes: Uint8Array, spki: Tlv): { algorithm: string; detail: string } {
  const [algSeq, bitString] = children(bytes, spki);
  const alg = parseAlgorithm(bytes, algSeq);
  const keyBytes = bytes.subarray(bitString.start + 1, bitString.end); // skip the unused-bits octet
  if (alg.oid === "1.2.840.113549.1.1.1") {
    try {
      const seq = readTlv(keyBytes, 0);
      const [modulus, exponent] = children(keyBytes, seq);
      const exp = slice(keyBytes, exponent).reduce((acc, b) => acc * 256 + b, 0);
      return { algorithm: "RSA", detail: `${bitLength(slice(keyBytes, modulus))} bit, exponent ${exp}` };
    } catch {
      return { algorithm: "RSA", detail: "" };
    }
  }
  if (alg.oid === "1.2.840.10045.2.1") {
    const curve = alg.parameters && isUniversal(alg.parameters, 6) ? oidName(decodeOid(slice(bytes, alg.parameters))) : "unknown curve";
    return { algorithm: "EC", detail: curve };
  }
  return { algorithm: alg.name, detail: "" };
}

export function parseCertificate(der: Uint8Array): CertificateInfo {
  const cert = readTlv(der, 0);
  if (!isUniversal(cert, 16)) throw new PemError("Not an X.509 certificate (expected a SEQUENCE)");
  const [tbs] = children(der, cert);
  if (!tbs || !isUniversal(tbs, 16)) throw new PemError("Not an X.509 certificate (missing TBSCertificate)");
  const fields = children(der, tbs);
  let i = 0;
  let version = 1;
  if (fields[i].tagClass === 2 && fields[i].tag === 0) {
    version = slice(der, children(der, fields[i])[0])[0] + 1;
    i++;
  }
  const serial = fields[i++];
  const sigAlg = parseAlgorithm(der, fields[i++]);
  const issuerTlv = fields[i++];
  const validity = children(der, fields[i++]);
  const subjectTlv = fields[i++];
  const spki = fields[i++];

  const issuer = parseName(der, issuerTlv);
  const subject = parseName(der, subjectTlv);

  const info: CertificateInfo = {
    kind: "certificate",
    version,
    serialNumber: toHex(slice(der, serial)).replace(/^(00)+(?=.)/, "").toUpperCase(),
    signatureAlgorithm: sigAlg.name,
    issuer: issuer.text,
    subject: subject.text,
    subjectAttributes: subject.attributes,
    notBefore: decodeTime(slice(der, validity[0]), validity[0].tag),
    notAfter: decodeTime(slice(der, validity[1]), validity[1].tag),
    publicKey: parsePublicKey(der, spki),
    subjectAltNames: [],
    keyUsage: [],
    extendedKeyUsage: [],
    extensions: [],
    selfSigned: issuer.text === subject.text,
    der,
  };

  const extWrapper = fields.slice(i).find((f) => f.tagClass === 2 && f.tag === 3);
  if (extWrapper) {
    const extSeq = children(der, extWrapper)[0];
    for (const ext of children(der, extSeq)) {
      const parts = children(der, ext);
      const oid = decodeOid(slice(der, parts[0]));
      const critical = parts.length === 3 && slice(der, parts[1])[0] !== 0;
      const value = parts[parts.length - 1];
      const inner = readTlv(der, value.start, value.end);
      info.extensions.push({ oid, name: oidName(oid), critical });
      try {
        if (oid === "2.5.29.17") info.subjectAltNames = parseGeneralNames(der, inner);
        else if (oid === "2.5.29.19") {
          const kids = children(der, inner);
          const ca = kids.some((k) => isUniversal(k, 1) && slice(der, k)[0] !== 0);
          const pl = kids.find((k) => isUniversal(k, 2));
          info.basicConstraints = { ca, pathLength: pl ? slice(der, pl).reduce((a, b) => a * 256 + b, 0) : undefined, critical };
        } else if (oid === "2.5.29.15") {
          const bits = der.subarray(inner.start + 1, inner.end);
          info.keyUsage = KEY_USAGE_BITS.filter((_, n) => (bits[Math.floor(n / 8)] ?? 0) & (0x80 >> n % 8));
        } else if (oid === "2.5.29.37") {
          info.extendedKeyUsage = children(der, inner).map((k) => oidName(decodeOid(slice(der, k))));
        } else if (oid === "2.5.29.14") {
          info.subjectKeyIdentifier = toHex(slice(der, inner), ":").toUpperCase();
        } else if (oid === "2.5.29.35") {
          const keyId = children(der, inner).find((k) => k.tagClass === 2 && k.tag === 0);
          if (keyId) info.authorityKeyIdentifier = toHex(slice(der, keyId), ":").toUpperCase();
        }
      } catch {
        // A malformed optional extension must not hide the rest of the certificate.
      }
    }
  }
  return info;
}

// ---- certificate requests and public keys -----------------------------------------------------------------------

export interface CsrInfo {
  kind: "csr";
  subject: string;
  subjectAttributes: { type: string; value: string }[];
  signatureAlgorithm: string;
  publicKey: { algorithm: string; detail: string };
  subjectAltNames: GeneralName[];
  /** Extensions the requester asks the CA to add (the CA may ignore them). */
  requestedExtensions: string[];
  der: Uint8Array;
}

/** PKCS#10 CertificationRequest: SEQUENCE { CertificationRequestInfo, signatureAlgorithm, signature }. */
export function parseCsr(der: Uint8Array): CsrInfo {
  const csr = readTlv(der, 0);
  if (!isUniversal(csr, 16)) throw new PemError("Not a certificate request (expected a SEQUENCE)");
  const [cri, sigAlgSeq] = children(der, csr);
  if (!cri || !sigAlgSeq || !isUniversal(cri, 16)) throw new PemError("Not a certificate request (missing CertificationRequestInfo)");
  const [, subjectTlv, spki, attrs] = children(der, cri);
  if (!subjectTlv || !spki) throw new PemError("Certificate request is missing its subject or public key");
  const subject = parseName(der, subjectTlv);

  const info: CsrInfo = {
    kind: "csr",
    subject: subject.text,
    subjectAttributes: subject.attributes,
    signatureAlgorithm: parseAlgorithm(der, sigAlgSeq).name,
    publicKey: parsePublicKey(der, spki),
    subjectAltNames: [],
    requestedExtensions: [],
    der,
  };

  // attributes is [0] IMPLICIT SET OF Attribute; the one we care about is extensionRequest.
  if (attrs && attrs.tagClass === 2 && attrs.tag === 0) {
    for (const attr of children(der, attrs)) {
      try {
        const [oid, values] = children(der, attr);
        if (decodeOid(slice(der, oid)) !== "1.2.840.113549.1.9.14") continue;
        const extSeq = children(der, values)[0];
        for (const ext of children(der, extSeq)) {
          const parts = children(der, ext);
          const extOid = decodeOid(slice(der, parts[0]));
          info.requestedExtensions.push(oidName(extOid));
          if (extOid === "2.5.29.17") {
            const value = parts[parts.length - 1];
            info.subjectAltNames = parseGeneralNames(der, readTlv(der, value.start, value.end));
          }
        }
      } catch {
        // a malformed attribute must not hide the rest of the request
      }
    }
  }
  return info;
}

export interface PublicKeyInfo {
  kind: "publicKey";
  algorithm: string;
  detail: string;
  /** DER of the SubjectPublicKeyInfo, so the fingerprint matches `openssl pkey -pubin -outform DER`. */
  der: Uint8Array;
}

/** "PUBLIC KEY" is an SPKI; "RSA PUBLIC KEY" is the older bare PKCS#1 RSAPublicKey, which is re-wrapped as an SPKI. */
export function parsePublicKeyBlock(label: string, der: Uint8Array): PublicKeyInfo {
  if (label === "RSA PUBLIC KEY") {
    const seq = readTlv(der, 0);
    const [modulus, exponent] = children(der, seq);
    if (!isUniversal(seq, 16) || !modulus || !exponent) throw new PemError("Not an RSA public key");
    const exp = slice(der, exponent).reduce((acc, b) => acc * 256 + b, 0);
    const bits = bitLength(slice(der, modulus));
    // AlgorithmIdentifier{rsaEncryption, NULL} followed by the key as a BIT STRING gives the standard SPKI.
    const algId = Uint8Array.from([0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00]);
    const bitString = derElement(0x03, Uint8Array.from([0, ...der]));
    const spki = derElement(0x30, Uint8Array.from([...algId, ...bitString]));
    return { kind: "publicKey", algorithm: "RSA", detail: `${bits} bit, exponent ${exp}`, der: spki };
  }
  const spki = readTlv(der, 0);
  if (!isUniversal(spki, 16)) throw new PemError("Not a public key (expected a SEQUENCE)");
  const key = parsePublicKey(der, spki);
  return { kind: "publicKey", ...key, der };
}

function derElement(tag: number, content: Uint8Array): Uint8Array {
  const len = content.length;
  const lenBytes = len < 128 ? [len] : len < 256 ? [0x81, len] : [0x82, len >> 8, len & 0xff];
  return Uint8Array.from([tag, ...lenBytes, ...content]);
}

export async function fingerprint(der: Uint8Array, algorithm: "SHA-1" | "SHA-256"): Promise<string> {
  const digest = await crypto.subtle.digest(algorithm, der as BufferSource);
  return toHex(new Uint8Array(digest), ":").toUpperCase();
}

export type CertificateStatus = "valid" | "expired" | "notYetValid";

export function certificateStatus(cert: Pick<CertificateInfo, "notBefore" | "notAfter">, now: Date): CertificateStatus {
  if (now < new Date(cert.notBefore)) return "notYetValid";
  if (now > new Date(cert.notAfter)) return "expired";
  return "valid";
}

export function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / 86_400_000);
}

// ---- generic blocks ----------------------------------------------------------------------------------------------

export interface DecodedBlock {
  label: string;
  /** True when the block holds secret key material that should not be pasted into random websites. */
  isPrivate: boolean;
  byteLength: number;
  certificate?: CertificateInfo;
  csr?: CsrInfo;
  publicKey?: PublicKeyInfo;
  error?: string;
}

export function decodeBlocks(input: string): DecodedBlock[] {
  return parsePem(input).map((block) => {
    const isPrivate = /PRIVATE KEY/.test(block.label);
    const base: DecodedBlock = { label: block.label, isPrivate, byteLength: block.der.length };
    if (block.label === "CERTIFICATE" || block.label === "TRUSTED CERTIFICATE") {
      try {
        return { ...base, certificate: parseCertificate(block.der) };
      } catch (e) {
        return { ...base, error: e instanceof Error ? e.message : String(e) };
      }
    }
    try {
      if (/CERTIFICATE REQUEST$/.test(block.label)) return { ...base, csr: parseCsr(block.der) };
      if (block.label === "PUBLIC KEY" || block.label === "RSA PUBLIC KEY") return { ...base, publicKey: parsePublicKeyBlock(block.label, block.der) };
    } catch (e) {
      return { ...base, error: e instanceof Error ? e.message : String(e) };
    }
    return base;
  });
}

/** A small public test certificate used by the "Use example" button. */
export const EXAMPLE_CERT_PEM = `-----BEGIN CERTIFICATE-----
MIIBHjCBxQIUFkQhdjrN2MnUd10O6q9zpjykzCwwCgYIKoZIzj0EAwIwEjEQMA4G
A1UEAwwHZWMudGVzdDAeFw0yNjEyMTcwNzExMTJaFw0yNzAxMTYwNzExMTJaMBIx
EDAOBgNVBAMMB2VjLnRlc3QwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAAQE//EZ
Cpb1r5DO6vafRjddHxr1t+ni+5WrOx+/TXR6Z6o6koQzwJGxs8rM3HkGLhJWh6oo
p4hpIDIdCG5v6tXNMAoGCCqGSM49BAMCA0gAMEUCIFJATUmAcL4p3Y4qU5f/DUtr
fVkjK2yTcFg10H0d3baaAiEA4d7vHz+0R9xIRkL2CHB+lZ6RjbpPnpYhROIJsguq
+iE=
-----END CERTIFICATE-----
`;

// ---- chain checks ------------------------------------------------------------------------------------------------

export type ChainIssueCode =
  | "expired"
  | "notYetValid"
  | "expiresSoon"
  | "issuerMismatch"
  | "keyIdMismatch"
  | "notCa"
  | "pathLength"
  | "missingKeyCertSign"
  | "rootNotSelfSigned"
  | "outOfOrder"
  | "duplicate";

export interface ChainIssue {
  code: ChainIssueCode;
  /** 0-based index of the certificate the issue is about, in the order given. */
  index: number;
  /** Extra detail such as days left or the names compared. */
  detail?: string;
}

export interface ChainReport {
  /** Indexes of the certificates in leaf-to-root order after sorting by issuer links. */
  order: number[];
  issues: ChainIssue[];
  /** True when the order given was already leaf first and each certificate issued the one before it. */
  inOrder: boolean;
}

const EXPIRY_WARNING_DAYS = 30;

/**
 * Checks a pasted chain without verifying signatures (name and key-id links, validity, CA flags, path length).
 * Certificates may come in any order; they are sorted leaf first by following issuer = subject links.
 */
export function analyzeChain(certs: CertificateInfo[], now: Date): ChainReport {
  const issues: ChainIssue[] = [];
  const seen = new Map<string, number>();
  certs.forEach((c, i) => {
    const key = `${c.serialNumber}|${c.issuer}|${c.subject}`;
    if (seen.has(key)) issues.push({ code: "duplicate", index: i, detail: String(seen.get(key)! + 1) });
    else seen.set(key, i);
  });

  // leaf = the certificate that is nobody's issuer
  const issuerOf = (i: number) => certs.findIndex((c, j) => j !== i && c.subject === certs[i].issuer);
  const isIssuerOfSomeone = (j: number) => certs.some((c, i) => i !== j && c.issuer === certs[j].subject && !c.selfSigned);
  const leaves = certs.map((_, i) => i).filter((i) => !isIssuerOfSomeone(i) || certs.length === 1);
  const order: number[] = [];
  const visited = new Set<number>();
  let cur: number | undefined = leaves[0] ?? 0;
  while (cur !== undefined && !visited.has(cur) && certs[cur]) {
    order.push(cur);
    visited.add(cur);
    if (certs[cur].selfSigned) break;
    const next = issuerOf(cur);
    cur = next >= 0 ? next : undefined;
  }
  certs.forEach((_, i) => {
    if (!visited.has(i)) order.push(i);
  });
  const inOrder = order.every((v, i) => v === i);
  if (!inOrder && certs.length > 1) issues.push({ code: "outOfOrder", index: order[0] });

  order.forEach((idx, pos) => {
    const c = certs[idx];
    const status = certificateStatus(c, now);
    if (status === "expired") issues.push({ code: "expired", index: idx, detail: c.notAfter });
    else if (status === "notYetValid") issues.push({ code: "notYetValid", index: idx, detail: c.notBefore });
    else {
      const left = daysBetween(now, new Date(c.notAfter));
      if (left <= EXPIRY_WARNING_DAYS) issues.push({ code: "expiresSoon", index: idx, detail: String(left) });
    }

    const parentIdx = order[pos + 1];
    if (parentIdx !== undefined && !c.selfSigned) {
      const parent = certs[parentIdx];
      if (parent.subject !== c.issuer) issues.push({ code: "issuerMismatch", index: idx, detail: `${c.issuer} ≠ ${parent.subject}` });
      else if (c.authorityKeyIdentifier && parent.subjectKeyIdentifier && c.authorityKeyIdentifier !== parent.subjectKeyIdentifier) {
        issues.push({ code: "keyIdMismatch", index: idx });
      }
      if (!parent.basicConstraints?.ca) issues.push({ code: "notCa", index: parentIdx });
      else {
        if (parent.keyUsage.length > 0 && !parent.keyUsage.includes("keyCertSign")) issues.push({ code: "missingKeyCertSign", index: parentIdx });
        const below = pos; // intermediate CAs under this parent (everything below it except the leaf)
        const limit = parent.basicConstraints.pathLength;
        if (limit !== undefined && below > limit) issues.push({ code: "pathLength", index: parentIdx, detail: `${limit}` });
      }
    }
  });

  const last = order[order.length - 1];
  if (certs.length > 1 && last !== undefined && !certs[last].selfSigned) issues.push({ code: "rootNotSelfSigned", index: last });

  return { order, issues, inOrder };
}
