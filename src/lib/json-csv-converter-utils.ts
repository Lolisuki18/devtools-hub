/** JSON ↔ CSV conversion (RFC 4180 quoting). Pure and UI-free so it can be unit-tested. */

export const CSV_DELIMITERS = [",", ";", "\t", "|"] as const;
export type CsvDelimiter = (typeof CSV_DELIMITERS)[number];

export type ConvertResult =
  | { ok: true; output: string; rows: number; columns: number }
  | { ok: false; error: string };

type Row = Record<string, unknown>;

function isPlainObject(value: unknown): value is Row {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** `{a:{b:1},tags:["x"]}` -> `{ "a.b": 1, "tags.0": "x" }`. Empty objects and arrays are kept as `{}` / `[]` text. */
export function flattenRow(value: unknown, prefix = "", into: Row = {}, separator = "."): Row {
  if (isPlainObject(value)) {
    const keys = Object.keys(value);
    if (keys.length === 0 && prefix) into[prefix] = "{}";
    for (const key of keys) flattenRow(value[key], prefix ? `${prefix}${separator}${key}` : key, into, separator);
  } else if (Array.isArray(value)) {
    if (value.length === 0 && prefix) into[prefix] = "[]";
    value.forEach((item, i) => flattenRow(item, prefix ? `${prefix}${separator}${i}` : String(i), into, separator));
  } else {
    into[prefix || "value"] = value;
  }
  return into;
}

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/** The inverse of flattenRow: `"a.b"` becomes `{a:{b}}`, and all-numeric keys under one parent become an array. */
export function unflattenRow(flat: Row, separator = "."): Row {
  const root: Row = {};
  for (const [path, value] of Object.entries(flat)) {
    const parts = path.split(separator);
    if (parts.some((part) => UNSAFE_KEYS.has(part))) {
      // Keep such a column as a literal key rather than letting it reach Object.prototype.
      Object.defineProperty(root, path, { value, enumerable: true, writable: true, configurable: true });
      continue;
    }
    let node = root;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!isPlainObject(node[parts[i]])) node[parts[i]] = {};
      node = node[parts[i]] as Row;
    }
    node[parts[parts.length - 1]] = value;
  }
  return arrayify(root) as Row;
}

function arrayify(value: unknown): unknown {
  if (!isPlainObject(value)) return value;
  const keys = Object.keys(value);
  if (keys.some((k) => UNSAFE_KEYS.has(k))) return value;
  const converted: Row = {};
  for (const key of keys) converted[key] = arrayify(value[key]);
  if (keys.length > 0 && keys.every((k, i) => k === String(i))) return keys.map((k) => converted[k]);
  return converted;
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function escapeCell(text: string, delimiter: string): string {
  if (text === "" || !(text.includes(delimiter) || /["\r\n]/.test(text) || /^\s|\s$/.test(text))) return text;
  return `"${text.replace(/"/g, '""')}"`;
}

export interface JsonToCsvOptions {
  delimiter: CsvDelimiter;
  /** Spread nested objects/arrays into `a.b` columns; when false they are written as JSON text in one cell. */
  flatten: boolean;
  header: boolean;
}

export function jsonToCsv(source: string, options: JsonToCsvOptions): ConvertResult {
  if (!source.trim()) return { ok: true, output: "", rows: 0, columns: 0 };
  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid JSON" };
  }
  const list = Array.isArray(data) ? data : [data];
  if (list.length === 0) return { ok: true, output: "", rows: 0, columns: 0 };

  const rows: Row[] = list.map((item) => {
    if (isPlainObject(item)) return options.flatten ? flattenRow(item) : item;
    return { value: item };
  });
  const columns: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        columns.push(key);
      }
    }
  }
  const d = options.delimiter;
  const lines: string[] = [];
  if (options.header) lines.push(columns.map((c) => escapeCell(c, d)).join(d));
  for (const row of rows) lines.push(columns.map((c) => escapeCell(cellText(row[c]), d)).join(d));
  return { ok: true, output: lines.join("\n"), rows: rows.length, columns: columns.length };
}

/** Picks the delimiter that appears most often in the first non-empty line outside quotes (comma on a tie). */
export function detectDelimiter(csv: string): CsvDelimiter {
  const line = csv.replace(/^﻿/, "").split(/\r?\n/).find((l) => l.trim()) ?? "";
  const counts = new Map<CsvDelimiter, number>(CSV_DELIMITERS.map((d) => [d, 0]));
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    else if (!quoted && counts.has(ch as CsvDelimiter)) counts.set(ch as CsvDelimiter, (counts.get(ch as CsvDelimiter) ?? 0) + 1);
  }
  let best: CsvDelimiter = ",";
  for (const d of CSV_DELIMITERS) if ((counts.get(d) ?? 0) > (counts.get(best) ?? 0)) best = d;
  return best;
}

/** Parses CSV text into rows of cells: quoted fields, doubled quotes, and newlines inside quotes. */
export function parseCsv(csv: string, delimiter: string): string[][] | { error: string } {
  const text = csv.replace(/^﻿/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  let cellStarted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"' && cell === "" && !cellStarted) {
      quoted = true;
      cellStarted = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = "";
      cellStarted = false;
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      cellStarted = false;
    } else {
      cell += ch;
      cellStarted = true;
    }
  }
  if (quoted) return { error: "Unterminated quoted field" };
  if (cell !== "" || cellStarted || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

const NUMBER = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/;

/** "42" -> 42, "true" -> true, "null" -> null; ids too long for a double and leading-zero codes stay text. */
export function inferValue(cell: string): unknown {
  if (cell === "true") return true;
  if (cell === "false") return false;
  if (cell === "null") return null;
  if (NUMBER.test(cell)) {
    const n = Number(cell);
    if (Number.isFinite(n) && (!/^-?\d+$/.test(cell) || Number.isSafeInteger(n))) return n;
  }
  return cell;
}

export interface CsvToJsonOptions {
  /** `"auto"` detects the delimiter from the first line. */
  delimiter: CsvDelimiter | "auto";
  header: boolean;
  /** Turn numbers, booleans and `null` into JSON values instead of strings. */
  typed: boolean;
  /** Turn `a.b` / `tags.0` columns back into nested objects and arrays. */
  unflatten: boolean;
  indent: 2 | 4;
}

export function csvToJson(source: string, options: CsvToJsonOptions): ConvertResult & { delimiter?: CsvDelimiter } {
  if (!source.trim()) return { ok: true, output: "", rows: 0, columns: 0 };
  const delimiter = options.delimiter === "auto" ? detectDelimiter(source) : options.delimiter;
  const parsed = parseCsv(source, delimiter);
  if ("error" in parsed) return { ok: false, error: parsed.error };
  if (parsed.length === 0) return { ok: true, output: "[]", rows: 0, columns: 0, delimiter };

  const width = Math.max(...parsed.map((r) => r.length));
  const names = options.header
    ? Array.from({ length: width }, (_, i) => (parsed[0][i] ?? "").trim() || `column${i + 1}`)
    : Array.from({ length: width }, (_, i) => `column${i + 1}`);
  const body = options.header ? parsed.slice(1) : parsed;

  const objects = body.map((cells) => {
    const flat: Row = {};
    names.forEach((name, i) => {
      const cell = cells[i];
      if (cell === undefined) return;
      flat[name] = options.typed ? inferValue(cell) : cell;
    });
    return options.unflatten ? unflattenRow(flat) : flat;
  });
  return { ok: true, output: JSON.stringify(objects, null, options.indent), rows: objects.length, columns: names.length, delimiter };
}
