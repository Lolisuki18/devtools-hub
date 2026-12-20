/** Compares two JWTs claim by claim. Pure and UI-free; it only decodes, it never verifies a signature. */

import { decodeJwt } from "./jwt-utils";
import { flattenRow } from "./json-csv-converter-utils";

export type JwtDiffStatus = "same" | "changed" | "added" | "removed";
export type JwtSection = "header" | "payload";

export interface JwtDiffRow {
  section: JwtSection;
  /** Dotted path of the claim, e.g. `address.city` or `aud.0`. */
  path: string;
  status: JwtDiffStatus;
  left?: unknown;
  right?: unknown;
  /** True for the payload claims exp, iat and nbf, whose values are dates. */
  time?: boolean;
  /** For exp / iat / nbf: the right value minus the left value, in seconds. */
  deltaSeconds?: number;
}

export interface JwtDiffCounts {
  same: number;
  changed: number;
  added: number;
  removed: number;
}

export interface TokenTimes {
  exp?: number;
  nbf?: number;
}

export type JwtDiffResult =
  | {
      ok: true;
      rows: JwtDiffRow[];
      counts: JwtDiffCounts;
      /** True when the two tokens carry byte-identical signatures. */
      sameSignature: boolean;
      /** True when header and payload are identical, so only the signature (or nothing) differs. */
      sameContent: boolean;
      /** The exp and nbf claims of each token, for judging whether it is valid at a given moment. */
      leftTimes: TokenTimes;
      rightTimes: TokenTimes;
    }
  | { ok: false; side: "left" | "right"; error: string };

const TIME_CLAIMS = new Set(["exp", "iat", "nbf"]);

function sameValue(a: unknown, b: unknown): boolean {
  return Object.is(a, b) || JSON.stringify(a) === JSON.stringify(b);
}

function diffSection(section: JwtSection, left: object, right: object): JwtDiffRow[] {
  const a = flattenRow(left);
  const b = flattenRow(right);
  const paths = [...new Set([...Object.keys(a), ...Object.keys(b)])];
  return paths.map((path) => {
    const inLeft = Object.prototype.hasOwnProperty.call(a, path);
    const inRight = Object.prototype.hasOwnProperty.call(b, path);
    const status: JwtDiffStatus = !inLeft ? "added" : !inRight ? "removed" : sameValue(a[path], b[path]) ? "same" : "changed";
    const row: JwtDiffRow = { section, path, status };
    if (inLeft) row.left = a[path];
    if (inRight) row.right = b[path];
    if (section === "payload" && TIME_CLAIMS.has(path)) row.time = true;
    if (section === "payload" && TIME_CLAIMS.has(path) && typeof a[path] === "number" && typeof b[path] === "number") {
      row.deltaSeconds = (b[path] as number) - (a[path] as number);
    }
    return row;
  });
}

/** How many rows have each status. Pass a filtered list to count only one part. */
export function countRows(rows: readonly JwtDiffRow[]): JwtDiffCounts {
  const counts: JwtDiffCounts = { same: 0, changed: 0, added: 0, removed: 0 };
  for (const row of rows) counts[row.status]++;
  return counts;
}

function pickTimes(payload: Record<string, unknown>): TokenTimes {
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
  return { exp: num(payload.exp), nbf: num(payload.nbf) };
}

export function diffJwts(leftToken: string, rightToken: string, language: "vi" | "en" = "en"): JwtDiffResult {
  const left = decodeJwt(leftToken, language);
  if (!left.isValid || !left.header || !left.payload) return { ok: false, side: "left", error: left.error ?? "Invalid JWT" };
  const right = decodeJwt(rightToken, language);
  if (!right.isValid || !right.header || !right.payload) return { ok: false, side: "right", error: right.error ?? "Invalid JWT" };

  const rows = [...diffSection("header", left.header, right.header), ...diffSection("payload", left.payload, right.payload)];
  const counts = countRows(rows);
  return {
    ok: true,
    rows,
    counts,
    sameSignature: left.rawSignature === right.rawSignature,
    sameContent: counts.changed + counts.added + counts.removed === 0,
    leftTimes: pickTimes(left.payload),
    rightTimes: pickTimes(right.payload),
  };
}

/** `5400` -> "1h 30m": a short duration with its two largest units. */
export function formatDuration(seconds: number): string {
  if (seconds === 0) return "0s";
  let rest = Math.abs(seconds);
  const units: [string, number][] = [
    ["d", 86_400],
    ["h", 3_600],
    ["m", 60],
    ["s", 1],
  ];
  const parts: string[] = [];
  for (const [label, size] of units) {
    const n = Math.floor(rest / size);
    if (n > 0) parts.push(`${n}${label}`);
    rest -= n * size;
  }
  return parts.slice(0, 2).join(" ");
}

/** `5400` -> "+1h 30m", `-90` -> "-1m 30s": a short, signed duration for a claim that moved. */
export function formatDelta(seconds: number): string {
  return seconds === 0 ? "0s" : (seconds < 0 ? "-" : "+") + formatDuration(seconds);
}

export interface TimeClaimInfo {
  /** The instant as "YYYY-MM-DD HH:mm:ss UTC". */
  utc: string;
  /** Whole seconds from `nowMs` to the claim; negative when it is in the past. */
  fromNowSeconds: number;
}

/** A readable form of a NumericDate claim (seconds since 1970), or null when it is not a usable date. */
export function describeTimeClaim(value: unknown, nowMs: number): TimeClaimInfo | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const date = new Date(value * 1000);
  if (Number.isNaN(date.getTime())) return null;
  return {
    utc: date.toISOString().slice(0, 19).replace("T", " ") + " UTC",
    fromNowSeconds: Math.round(value - nowMs / 1000),
  };
}

export type TokenValidity =
  | { state: "valid"; secondsLeft: number }
  | { state: "expired"; secondsAgo: number }
  | { state: "not-yet"; secondsUntil: number }
  | { state: "no-expiry" };

/** Whether a token is inside its exp/nbf window at `nowMs`. Expiry wins when both are broken; a token with no exp never expires. */
export function tokenValidity(times: TokenTimes, nowMs: number): TokenValidity {
  const now = nowMs / 1000;
  if (times.exp !== undefined && now >= times.exp) return { state: "expired", secondsAgo: Math.round(now - times.exp) };
  if (times.nbf !== undefined && now < times.nbf) return { state: "not-yet", secondsUntil: Math.round(times.nbf - now) };
  if (times.exp === undefined) return { state: "no-expiry" };
  return { state: "valid", secondsLeft: Math.round(times.exp - now) };
}
