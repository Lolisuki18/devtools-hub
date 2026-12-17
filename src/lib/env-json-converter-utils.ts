/** .env ↔ JSON conversion following the dotenv conventions. Pure and UI-free so it can be unit-tested. */

import { flattenRow, inferValue, unflattenRow } from "./json-csv-converter-utils";

export type EnvWarningKind = "invalid" | "unterminated" | "duplicate" | "undefined-variable";

export interface EnvWarning {
  /** 1-based line the problem starts on. */
  line: number;
  kind: EnvWarningKind;
  /** The variable name involved, when there is one. */
  name?: string;
}

export interface EnvParseOptions {
  /** Resolve `${VAR}`, `${VAR:-default}` and `$VAR` from variables defined earlier in the same file. */
  expand: boolean;
}

export interface EnvParseResult {
  values: Record<string, string>;
  warnings: EnvWarning[];
}

const LINE = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_.-]*)\s*=\s?(.*)$/;
const DOUBLE_ESCAPES: Record<string, string> = { n: "\n", r: "\r", t: "\t", '"': '"', "\\": "\\", "'": "'", "`": "`" };

/** Index of the closing quote in `text` (which starts with the opening quote), or -1. Only double quotes honour backslashes. */
function findClosingQuote(text: string, quote: string): number {
  for (let i = 1; i < text.length; i++) {
    if (quote === '"' && text[i] === "\\") i++;
    else if (text[i] === quote) return i;
  }
  return -1;
}

function unescapeDouble(text: string): string {
  return text.replace(/\\(.)/gs, (m, c: string) => DOUBLE_ESCAPES[c] ?? m);
}

function stripInlineComment(raw: string): string {
  if (raw.startsWith("#")) return "";
  const hash = raw.search(/\s#/);
  return (hash >= 0 ? raw.slice(0, hash) : raw).trim();
}

const REFERENCE = /(\\)?\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}|(\\)?\$([A-Za-z_][A-Za-z0-9_]*)/g;

export function parseEnv(source: string, options: EnvParseOptions): EnvParseResult {
  const lines = source.replace(/^﻿/, "").split(/\r\n|\n|\r/);
  const values: Record<string, string> = Object.create(null);
  const warnings: EnvWarning[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const match = LINE.exec(line);
    if (!match) {
      warnings.push({ line: i + 1, kind: "invalid" });
      continue;
    }
    const [, name, rest] = match;
    const startLine = i + 1;
    let value: string;
    let single = false;
    const quote = rest[0];
    if (quote === '"' || quote === "'" || quote === "`") {
      let chunk = rest;
      let close = findClosingQuote(chunk, quote);
      while (close < 0 && i + 1 < lines.length) {
        i++;
        chunk += `\n${lines[i]}`;
        close = findClosingQuote(chunk, quote);
      }
      if (close < 0) {
        warnings.push({ line: startLine, kind: "unterminated", name });
        value = chunk.slice(1);
      } else {
        value = chunk.slice(1, close);
      }
      if (quote === '"') value = unescapeDouble(value);
      single = quote !== '"';
    } else {
      value = stripInlineComment(rest);
    }

    if (options.expand && !single) {
      value = value.replace(REFERENCE, (whole, esc1, braced, fallback, esc2, bare) => {
        if (esc1 || esc2) return whole.slice(1);
        const ref = (braced ?? bare) as string;
        if (ref in values) return values[ref];
        if (fallback !== undefined) return fallback as string;
        warnings.push({ line: startLine, kind: "undefined-variable", name: ref });
        return "";
      });
    }
    if (name in values) warnings.push({ line: startLine, kind: "duplicate", name });
    values[name] = value;
  }
  return { values: { ...values }, warnings };
}

export type EnvToJsonResult = { ok: true; output: string; count: number; warnings: EnvWarning[] };

export interface EnvToJsonOptions extends EnvParseOptions {
  /** Turn numbers, booleans and `null` into JSON values. */
  typed: boolean;
  /** Rebuild nested objects and arrays from `A__B__0` style names (the ASP.NET Core convention). */
  nest: boolean;
  indent: 2 | 4;
}

export function envToJson(source: string, options: EnvToJsonOptions): EnvToJsonResult {
  const { values, warnings } = parseEnv(source, options);
  const entries = Object.entries(values);
  if (entries.length === 0) return { ok: true, output: "", count: 0, warnings };
  const flat: Record<string, unknown> = {};
  for (const [name, value] of entries) flat[name] = options.typed ? inferValue(value) : value;
  const data = options.nest ? unflattenRow(flat, "__") : flat;
  return { ok: true, output: JSON.stringify(data, null, options.indent), count: entries.length, warnings };
}

export interface JsonToEnvOptions {
  /** Upper-case the names, as environment variables conventionally are. */
  upper: boolean;
  /** Prefix every line with `export `. */
  exportPrefix: boolean;
}

export type JsonToEnvResult = { ok: true; output: string; count: number; renamed: number } | { ok: false; error: string };

function envName(path: string, upper: boolean): string {
  const safe = path.replace(/[^A-Za-z0-9_]/g, "_");
  const named = /^[0-9]/.test(safe) ? `_${safe}` : safe;
  return upper ? named.toUpperCase() : named;
}

/** Quote a value only when a dotenv reader would otherwise change it. */
export function formatEnvValue(value: string): string {
  if (value === "") return "";
  const risky = /[\s#"'`$\\]/.test(value) || value.startsWith("=");
  if (!risky) return value;
  // Single quotes keep `$` and backslashes literal, but cannot hold a quote or a line break.
  if (!/['\r\n]/.test(value)) return `'${value}'`;
  const escaped = value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r/g, "\\r").replace(/\n/g, "\\n").replace(/\$/g, "\\$");
  return `"${escaped}"`;
}

export function jsonToEnv(source: string, options: JsonToEnvOptions): JsonToEnvResult {
  if (!source.trim()) return { ok: true, output: "", count: 0, renamed: 0 };
  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid JSON" };
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return { ok: false, error: "The top level must be a JSON object" };
  }
  const flat = flattenRow(data, "", {}, "__");
  const lines = new Map<string, string>();
  let renamed = 0;
  for (const [path, value] of Object.entries(flat)) {
    const name = envName(path, options.upper);
    if (name !== path) renamed++;
    const text = value === null || value === undefined ? "" : typeof value === "string" ? value : String(value);
    lines.set(name, `${options.exportPrefix ? "export " : ""}${name}=${formatEnvValue(text)}`);
  }
  return { ok: true, output: [...lines.values()].join("\n"), count: lines.size, renamed };
}
