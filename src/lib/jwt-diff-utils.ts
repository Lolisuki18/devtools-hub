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
  /** For exp / iat / nbf: the right value minus the left value, in seconds. */
  deltaSeconds?: number;
}

export interface JwtDiffCounts {
  same: number;
  changed: number;
  added: number;
  removed: number;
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
    if (section === "payload" && TIME_CLAIMS.has(path) && typeof a[path] === "number" && typeof b[path] === "number") {
      row.deltaSeconds = (b[path] as number) - (a[path] as number);
    }
    return row;
  });
}

export function diffJwts(leftToken: string, rightToken: string, language: "vi" | "en" = "en"): JwtDiffResult {
  const left = decodeJwt(leftToken, language);
  if (!left.isValid || !left.header || !left.payload) return { ok: false, side: "left", error: left.error ?? "Invalid JWT" };
  const right = decodeJwt(rightToken, language);
  if (!right.isValid || !right.header || !right.payload) return { ok: false, side: "right", error: right.error ?? "Invalid JWT" };

  const rows = [...diffSection("header", left.header, right.header), ...diffSection("payload", left.payload, right.payload)];
  const counts: JwtDiffCounts = { same: 0, changed: 0, added: 0, removed: 0 };
  for (const row of rows) counts[row.status]++;
  return {
    ok: true,
    rows,
    counts,
    sameSignature: left.rawSignature === right.rawSignature,
    sameContent: counts.changed + counts.added + counts.removed === 0,
  };
}

/** `5400` -> "1h 30m", `-90` -> "-1m 30s": a short, signed duration for a claim that moved. */
export function formatDelta(seconds: number): string {
  if (seconds === 0) return "0s";
  const sign = seconds < 0 ? "-" : "+";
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
  return sign + parts.slice(0, 2).join(" ");
}
