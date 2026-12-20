/** Compares two .env files variable by variable. Pure and UI-free; values are only ever shown when the caller asks. */

import { parseEnv, type EnvWarning } from "./env-json-converter-utils";

export type EnvDiffStatus = "same" | "changed" | "added" | "removed";

export interface EnvDiffRow {
  key: string;
  status: EnvDiffStatus;
  left?: string;
  right?: string;
}

export interface EnvDiffCounts {
  same: number;
  changed: number;
  added: number;
  removed: number;
}

export interface EnvDiffResult {
  /** Sorted by key. */
  rows: EnvDiffRow[];
  counts: EnvDiffCounts;
  leftWarnings: EnvWarning[];
  rightWarnings: EnvWarning[];
  /** Variables that exist in both files, but with an empty value on exactly one side (often a forgotten secret). */
  blankMismatch: string[];
}

export interface EnvDiffOptions {
  /** Resolve `${VAR}` references inside each file before comparing. */
  expand: boolean;
}

export function diffEnv(left: string, right: string, options: EnvDiffOptions): EnvDiffResult {
  const a = parseEnv(left, options);
  const b = parseEnv(right, options);
  const has = (values: Record<string, string>, key: string) => Object.prototype.hasOwnProperty.call(values, key);
  const keys = [...new Set([...Object.keys(a.values), ...Object.keys(b.values)])].sort((x, y) => x.localeCompare(y));
  const counts: EnvDiffCounts = { same: 0, changed: 0, added: 0, removed: 0 };
  const blankMismatch: string[] = [];

  const rows = keys.map((key): EnvDiffRow => {
    const inLeft = has(a.values, key);
    const inRight = has(b.values, key);
    const row: EnvDiffRow = {
      key,
      status: !inLeft ? "added" : !inRight ? "removed" : a.values[key] === b.values[key] ? "same" : "changed",
    };
    if (inLeft) row.left = a.values[key];
    if (inRight) row.right = b.values[key];
    if (inLeft && inRight && (a.values[key] === "") !== (b.values[key] === "")) blankMismatch.push(key);
    counts[row.status]++;
    return row;
  });

  return { rows, counts, leftWarnings: a.warnings, rightWarnings: b.warnings, blankMismatch };
}

/** What stands in for a value on screen: the same dots whatever the length, so the length does not leak either. */
export const MASK = "••••••";

export function displayValue(value: string | undefined, reveal: boolean, absent: string): string {
  if (value === undefined) return absent;
  if (value === "") return '""';
  return reveal ? value : MASK;
}

export interface ReportLabels {
  added: string;
  removed: string;
  changed: string;
}

/** A short text for a chat or a ticket: the names of the variables per status, never their values. */
export function keysReport(rows: readonly EnvDiffRow[], labels: ReportLabels): string {
  const section = (status: EnvDiffStatus, title: string) => {
    const keys = rows.filter((r) => r.status === status).map((r) => r.key);
    return keys.length ? `${title} (${keys.length}):\n${keys.map((k) => `  ${k}`).join("\n")}` : "";
  };
  return [section("removed", labels.removed), section("added", labels.added), section("changed", labels.changed)].filter(Boolean).join("\n\n");
}

/* ---------- Several environments at once ---------- */

export interface EnvMatrixFile {
  /** What the column is called, e.g. "staging". */
  name: string;
  text: string;
}

export type EnvMatrixStatus = "same" | "different" | "missing";

export interface EnvMatrixRow {
  key: string;
  /** One entry per file, in the order given; undefined when the file does not define the variable. */
  values: (string | undefined)[];
  /** same: defined everywhere with one value. different: defined everywhere with more than one value. missing: absent from at least one file. */
  status: EnvMatrixStatus;
  /** Names of the files that lack the variable. */
  missingIn: string[];
}

export interface EnvMatrixResult {
  rows: EnvMatrixRow[];
  counts: Record<EnvMatrixStatus, number>;
  /** Parse warnings per file, in the order given. */
  warnings: EnvWarning[][];
}

export function compareEnvMatrix(files: readonly EnvMatrixFile[], options: EnvDiffOptions): EnvMatrixResult {
  const parsed = files.map((f) => parseEnv(f.text, options));
  const has = (values: Record<string, string>, key: string) => Object.prototype.hasOwnProperty.call(values, key);
  const keys = [...new Set(parsed.flatMap((p) => Object.keys(p.values)))].sort((x, y) => x.localeCompare(y));
  const counts: Record<EnvMatrixStatus, number> = { same: 0, different: 0, missing: 0 };

  const rows = keys.map((key): EnvMatrixRow => {
    const values = parsed.map((p) => (has(p.values, key) ? p.values[key] : undefined));
    const missingIn = files.filter((_, i) => values[i] === undefined).map((f) => f.name);
    const defined = values.filter((v): v is string => v !== undefined);
    const status: EnvMatrixStatus = missingIn.length > 0 ? "missing" : new Set(defined).size > 1 ? "different" : "same";
    counts[status]++;
    return { key, values, status, missingIn };
  });

  return { rows, counts, warnings: parsed.map((p) => p.warnings) };
}

export interface MatrixReportLabels {
  missing: string;
  different: string;
}

/** Names only, never values: which variables are missing from which environment, and which differ. */
export function matrixKeysReport(rows: readonly EnvMatrixRow[], labels: MatrixReportLabels): string {
  const missing = rows.filter((r) => r.status === "missing").map((r) => `  ${r.key}  (${r.missingIn.join(", ")})`);
  const different = rows.filter((r) => r.status === "different").map((r) => `  ${r.key}`);
  return [
    missing.length ? `${labels.missing} (${missing.length}):\n${missing.join("\n")}` : "",
    different.length ? `${labels.different} (${different.length}):\n${different.join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/* ---------- .env -> .env.example ---------- */

export interface EnvExampleResult {
  output: string;
  /** How many variables had their value removed. */
  count: number;
}

const ASSIGNMENT = /^(\s*(?:export\s+)?[A-Za-z_][A-Za-z0-9_.-]*\s*=)\s?(.*)$/;

/** Index of the closing quote in `text` (which starts after the opening one), or -1. Only double quotes honour backslashes. */
function closingQuote(text: string, quote: string): number {
  for (let i = 0; i < text.length; i++) {
    if (quote === '"' && text[i] === "\\") i++;
    else if (text[i] === quote) return i;
  }
  return -1;
}

/**
 * Turns a .env file into a template: every value is removed, while names, `export`, comments, blank lines and
 * their order stay. A value that spans several lines is removed whole. Nothing from a value can reach the output.
 */
export function toEnvExample(source: string): EnvExampleResult {
  const lines = source.replace(/^﻿/, "").split(/\r\n|\n|\r/);
  const out: string[] = [];
  let count = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = ASSIGNMENT.exec(line);
    if (!match || line.trimStart().startsWith("#")) {
      out.push(line);
      continue;
    }
    const [, head, rest] = match;
    count++;
    const quote = rest[0];
    let comment = "";
    if (quote === '"' || quote === "'" || quote === "`") {
      let chunk = rest.slice(1);
      let close = closingQuote(chunk, quote);
      while (close < 0 && i + 1 < lines.length) {
        i++;
        chunk += `\n${lines[i]}`;
        close = closingQuote(chunk, quote);
      }
      if (close >= 0) {
        const after = chunk.slice(close + 1);
        const hash = after.search(/\s#/);
        if (hash >= 0) comment = after.slice(hash).trimEnd();
      }
    } else {
      const hash = rest.startsWith("#") ? 0 : rest.search(/\s#/);
      if (hash >= 0) comment = " " + rest.slice(hash).trim();
    }
    out.push(head + comment);
  }
  return { output: out.join("\n"), count };
}

/* ---------- Secrets left behind in an .env.example ---------- */

export type SecretKind = "private-key" | "aws-key" | "token" | "jwt" | "url-password" | "commented-secret";

export interface SecretFinding {
  /** 1-based line of the output. Never the secret itself. */
  line: number;
  kind: SecretKind;
}

const SECRET_PATTERNS: [SecretKind, RegExp][] = [
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["aws-key", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["token", /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|(?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]{8,}|sk-[A-Za-z0-9_-]{20,}|xox[abprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{30,})/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*/],
  ["url-password", /\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@#]+:[^\s@#]+@/i],
  ["commented-secret", /^\s*#\s*(?:export\s+)?[A-Za-z0-9_]*(?:SECRET|TOKEN|PASSWORD|PASSWD|API_?KEY|PRIVATE)[A-Za-z0-9_]*\s*=\s*\S+/i],
];

/**
 * An .env.example keeps comments as they are, so a secret that lives in a comment (a commented-out
 * `# STRIPE_KEY=sk_live_…`, a note with a connection string) would be committed. This finds those lines.
 */
export function findSecretsInExample(example: string): SecretFinding[] {
  const found: SecretFinding[] = [];
  example.split("\n").forEach((text, index) => {
    for (const [kind, pattern] of SECRET_PATTERNS) {
      if (pattern.test(text)) {
        found.push({ line: index + 1, kind });
        break;
      }
    }
  });
  return found;
}
