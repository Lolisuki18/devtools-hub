import { parse as parseYaml, stringify as stringifyYaml } from "yaml";
import { parse as parseToml, stringify as stringifyToml } from "smol-toml";

export type DataFormat = "json" | "yaml" | "toml";

export const DATA_FORMATS: DataFormat[] = ["json", "yaml", "toml"];

export type ConvertResult =
  | { ok: true; output: string }
  | { ok: false; error: string };

function parseValue(input: string, format: DataFormat): unknown {
  switch (format) {
    case "json":
      return JSON.parse(input);
    case "yaml":
      return parseYaml(input);
    case "toml":
      return parseToml(input);
  }
}

/** JSON.stringify can't represent Dates (YAML/TOML timestamps) or bigint - normalise them first. */
function toJsonSafe(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "bigint")
    return Number.isSafeInteger(Number(value))
      ? Number(value)
      : value.toString();
  if (Array.isArray(value)) return value.map(toJsonSafe);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, toJsonSafe(v)]),
    );
  }
  return value;
}

/** TOML has no null and requires a table at the root; surface that as a readable error. */
function assertTomlCompatible(value: unknown, path = "$"): string | null {
  if (value === null) return `null at ${path}`;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const bad = assertTomlCompatible(value[i], `${path}[${i}]`);
      if (bad) return bad;
    }
  } else if (value && typeof value === "object" && !(value instanceof Date)) {
    for (const [k, v] of Object.entries(value)) {
      const bad = assertTomlCompatible(v, `${path}.${k}`);
      if (bad) return bad;
    }
  }
  return null;
}

function stringifyValue(
  value: unknown,
  format: DataFormat,
  indent: number,
): string {
  switch (format) {
    case "json":
      return JSON.stringify(toJsonSafe(value), null, indent);
    case "yaml":
      return stringifyYaml(value, { indent }).trimEnd();
    case "toml": {
      if (value === null || typeof value !== "object" || Array.isArray(value)) {
        throw new Error("TOML requires an object at the root");
      }
      const bad = assertTomlCompatible(value);
      if (bad) throw new Error(`TOML does not support null (${bad})`);
      return stringifyToml(value as Record<string, unknown>).trimEnd();
    }
  }
}

export function convertData(
  input: string,
  from: DataFormat,
  to: DataFormat,
  indent = 2,
): ConvertResult {
  if (!input.trim()) return { ok: true, output: "" };
  try {
    const value = parseValue(input, from);
    if (value === undefined) return { ok: true, output: "" };
    return { ok: true, output: stringifyValue(value, to, indent) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
