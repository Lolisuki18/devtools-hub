/**
 * Generating NanoID / KSUID and inspecting identifiers (UUID, ULID, KSUID, ObjectId, Snowflake).
 * Random bytes come from crypto.getRandomValues; nothing here touches the network.
 */

// ---- NanoID --------------------------------------------------------------------------------------------------------

export const NANOID_DEFAULT_ALPHABET = "_-0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const NANOID_MAX_SIZE = 256;

export class IdError extends Error {}

/** Uniform random characters. Bytes that would bias the result (above the largest multiple of the alphabet size) are skipped. */
export function generateNanoId(size = 21, alphabet = NANOID_DEFAULT_ALPHABET, random: (n: number) => Uint8Array = randomBytes): string {
  const chars = Array.from(new Set(Array.from(alphabet))); // distinct code points: duplicates would skew the odds
  if (chars.length < 2 || chars.length > 256) throw new IdError("The alphabet needs between 2 and 256 distinct characters");
  if (!Number.isInteger(size) || size < 1 || size > NANOID_MAX_SIZE) throw new IdError(`Size must be a whole number from 1 to ${NANOID_MAX_SIZE}`);
  const limit = 256 - (256 % chars.length);
  let out = "";
  while (out.length < size) {
    for (const byte of random(Math.ceil((size - out.length) * 1.3) + 4)) {
      if (byte >= limit) continue;
      out += chars[byte % chars.length];
      if (out.length === size) break;
    }
  }
  return out;
}

function randomBytes(n: number): Uint8Array {
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return bytes;
}

export interface CollisionEstimate {
  bits: number;
  /** IDs you can create before a collision has the given chance (birthday bound). */
  idsForProbability: number;
  /** Years to reach that many IDs at `perHour` IDs per hour; Infinity when perHour is 0. */
  years: number;
}

/** Birthday bound: n is about sqrt(2 * N * ln(1 / (1 - p))) for N possible values and collision probability p. */
export function estimateCollision(size: number, alphabetSize: number, perHour: number, probability = 0.01): CollisionEstimate {
  const bits = size * Math.log2(alphabetSize);
  const n = Math.sqrt(2 * Math.pow(2, bits) * Math.log(1 / (1 - probability)));
  const rate = Number.isFinite(perHour) && perHour > 0 ? perHour : 0;
  return { bits, idsForProbability: n, years: rate === 0 ? Infinity : n / rate / (24 * 365) };
}

// ---- KSUID ---------------------------------------------------------------------------------------------------------

const BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
/** KSUID counts seconds from 2014-03-05T21:53:20Z. */
export const KSUID_EPOCH = 1_400_000_000;
const KSUID_LENGTH = 27;

function bytesToBigInt(bytes: Uint8Array): bigint {
  return bytes.reduce((acc, b) => (acc << 8n) | BigInt(b), 0n);
}

export function generateKsuid(nowMs = Date.now(), random: (n: number) => Uint8Array = randomBytes): string {
  const seconds = Math.floor(nowMs / 1000) - KSUID_EPOCH;
  if (seconds < 0 || seconds > 0xffffffff) throw new IdError("Time is outside the KSUID range");
  const payload = new Uint8Array(20);
  new DataView(payload.buffer).setUint32(0, seconds);
  payload.set(random(16), 4);
  let value = bytesToBigInt(payload);
  let out = "";
  while (out.length < KSUID_LENGTH) {
    out = BASE62[Number(value % 62n)] + out;
    value /= 62n;
  }
  return out;
}

function decodeKsuid(id: string): Uint8Array | null {
  if (id.length !== KSUID_LENGTH) return null;
  let value = 0n;
  for (const ch of id) {
    const i = BASE62.indexOf(ch);
    if (i < 0) return null;
    value = value * 62n + BigInt(i);
  }
  if (value >> 160n !== 0n) return null; // does not fit in 20 bytes
  const bytes = new Uint8Array(20);
  for (let i = 19; i >= 0; i--) {
    bytes[i] = Number(value & 0xffn);
    value >>= 8n;
  }
  return bytes;
}

// ---- inspection ----------------------------------------------------------------------------------------------------

export type IdKind = "uuid" | "ulid" | "ksuid" | "objectid" | "snowflake" | "unknown";

export interface IdInspection {
  kind: IdKind;
  /** Human label such as "UUID v7". */
  label: string;
  /** Creation time, when the ID carries one. */
  timestamp?: Date;
  details: { key: string; value: string }[];
  /** Other readings of the same text (a Snowflake can be a Twitter or a Discord ID). */
  alternatives?: { label: string; timestamp: Date }[];
}

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const UUID_RE = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;
const UUID_EPOCH_OFFSET_MS = 12_219_292_800_000; // 1582-10-15 to 1970-01-01

const validDate = (ms: number) => {
  const d = new Date(ms);
  return Number.isFinite(d.getTime()) ? d : undefined;
};

function inspectUuid(raw: string): IdInspection {
  const hex = raw.replace(/-/g, "").toLowerCase();
  const version = parseInt(hex[12], 16);
  const variantNibble = parseInt(hex[16], 16);
  const variant = variantNibble >= 8 && variantNibble <= 11 ? "RFC 4122/9562" : variantNibble >= 12 && variantNibble <= 13 ? "Microsoft" : variantNibble >= 14 ? "Reserved (future)" : "NCS (legacy)";
  const details = [
    { key: "Version", value: String(version) },
    { key: "Variant", value: variant },
  ];
  let timestamp: Date | undefined;
  if (version === 7) {
    timestamp = validDate(Number(BigInt(`0x${hex.slice(0, 12)}`)));
  } else if (version === 1 || version === 6) {
    // v1: time_low, time_mid, time_hi; v6 puts the timestamp in sortable order
    const timeHex = version === 1 ? hex.slice(13, 16) + hex.slice(8, 12) + hex.slice(0, 8) : hex.slice(0, 12) + hex.slice(13, 16);
    const ticks = BigInt(`0x${timeHex}`); // 100 ns units since 1582-10-15
    timestamp = validDate(Number(ticks / 10_000n) - UUID_EPOCH_OFFSET_MS);
    details.push({ key: "Node", value: hex.slice(20).replace(/(..)(?=.)/g, "$1:") });
  }
  const names: Record<number, string> = { 1: "time-based", 3: "MD5 name-based", 4: "random", 5: "SHA-1 name-based", 6: "reordered time", 7: "Unix time + random", 8: "custom" };
  return { kind: "uuid", label: `UUID v${version}${names[version] ? ` (${names[version]})` : ""}`, timestamp, details };
}

function inspectUlid(raw: string): IdInspection | null {
  const id = raw.toUpperCase();
  if (!/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/.test(id)) return null;
  let ms = 0;
  for (const ch of id.slice(0, 10)) ms = ms * 32 + CROCKFORD.indexOf(ch);
  return { kind: "ulid", label: "ULID", timestamp: validDate(ms), details: [{ key: "Randomness", value: `${id.slice(10)} (80 bits)` }] };
}

export function inspectId(input: string): IdInspection {
  const raw = input.trim();
  if (!raw) return { kind: "unknown", label: "", details: [] };

  if (UUID_RE.test(raw)) return inspectUuid(raw);

  if (/^[0-9a-f]{24}$/i.test(raw)) {
    const seconds = parseInt(raw.slice(0, 8), 16);
    return {
      kind: "objectid",
      label: "MongoDB ObjectId",
      timestamp: validDate(seconds * 1000),
      details: [
        { key: "Random (5 bytes)", value: raw.slice(8, 18) },
        { key: "Counter (3 bytes)", value: raw.slice(18) },
      ],
    };
  }

  const ulid = inspectUlid(raw);
  if (ulid) return ulid;

  const ksuid = decodeKsuid(raw);
  if (ksuid) {
    const seconds = new DataView(ksuid.buffer).getUint32(0) + KSUID_EPOCH;
    return {
      kind: "ksuid",
      label: "KSUID",
      timestamp: validDate(seconds * 1000),
      details: [{ key: "Payload (16 bytes)", value: Array.from(ksuid.slice(4), (b) => b.toString(16).padStart(2, "0")).join("") }],
    };
  }

  if (/^\d{15,20}$/.test(raw)) {
    const id = BigInt(raw);
    const at = (epoch: bigint) => validDate(Number((id >> 22n) + epoch));
    const twitter = at(1_288_834_974_657n);
    const discord = at(1_420_070_400_000n);
    const worker = Number((id >> 12n) & 0x3ffn);
    const sequence = Number(id & 0xfffn);
    const reading = (label: string, d: Date | undefined) => (d && d.getFullYear() >= 2009 && d.getTime() <= Date.now() + 86_400_000 ? [{ label, timestamp: d }] : []);
    const [first, ...rest] = [...reading("Twitter/X Snowflake", twitter), ...reading("Discord Snowflake", discord)];
    if (first) {
      return {
        kind: "snowflake",
        label: first.label,
        timestamp: first.timestamp,
        details: [
          { key: "Worker / datacenter bits", value: String(worker) },
          { key: "Sequence", value: String(sequence) },
        ],
        alternatives: rest,
      };
    }
  }

  return { kind: "unknown", label: "", details: [] };
}

export const EXAMPLE_IDS = ["018f3b52-7c1d-7a3e-9c4f-2b6d8e1a5f90", "01ARZ3NDEKTSV4RRFFQ69G5FAV", "0ujsswThIGTUYm2K8FjOOfXtY1K", "507f1f77bcf86cd799439011", "1537291040391909376"];
