import { transform } from "./base64-url-utils";
import { convertCase } from "./case-converter-utils";
import { convertData } from "./data-format-utils";
import { decodeHtml } from "./html-entity-unicode-utils";
import { formatJson } from "./json-utils";
import { slugify } from "./slug-maker-utils";
import { transformLines } from "./text-stats-utils";

export { MAX_STEPS, STEP_IDS, type StepId } from "./pipeline-steps";
import { MAX_STEPS, STEP_IDS, type StepId } from "./pipeline-steps";
export type StepError = { kind: "base64" | "url" | "jwt" | "unicode" | "raw"; message: string };
export type StepResult = { step: StepId; ok: true; output: string } | { step: StepId; ok: false; error: StepError };

export interface PipelineRun {
  results: StepResult[];
  /** Output of the last step that ran. Equal to the input for an empty pipeline. */
  output: string;
  /** Index of the first step that failed, or null. The steps after it are not run. */
  failedAt: number | null;
}

class StepFailure extends Error {
  constructor(readonly error: StepError) {
    super(error.message);
  }
}

function fail(kind: StepError["kind"], message = ""): never {
  throw new StepFailure({ kind, message });
}

/** Accepts URL-safe Base64 and a missing padding, like the tokens and links people paste. */
function normalizeBase64(text: string): string {
  const compact = text.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  return compact + "=".repeat((4 - (compact.length % 4)) % 4);
}

function orFail<T>(run: () => T): T {
  try {
    return run();
  } catch (e) {
    return fail("raw", e instanceof Error ? e.message : String(e));
  }
}

const parseJson = (text: string): unknown => orFail(() => JSON.parse(text));

function jwtPart(text: string, index: 0 | 1): string {
  const parts = text.trim().replace(/^bearer\s+/i, "").split(".");
  if (parts.length < 2 || !parts[index]) fail("jwt");
  const decoded = transform("base64", "decode", normalizeBase64(parts[index]));
  if (!decoded.success) fail("jwt");
  const value = parseJson(decoded.data);
  return JSON.stringify(value, null, 2);
}

function data(text: string, from: "json" | "yaml", to: "json" | "yaml"): string {
  const result = convertData(text, from, to);
  if (!result.ok) fail("raw", result.error);
  return result.output;
}

function lines(text: string, operation: Parameters<typeof transformLines>[1]): string {
  return transformLines(text, operation);
}

const STEPS: Record<StepId, (text: string) => string> = {
  "base64-decode": (t) => {
    const r = transform("base64", "decode", normalizeBase64(t));
    return r.success ? r.data : fail("base64");
  },
  "base64-encode": (t) => {
    const r = transform("base64", "encode", t);
    return r.success ? r.data : fail("base64");
  },
  "url-decode": (t) => {
    const r = transform("url", "decode", t);
    return r.success ? r.data : fail("url");
  },
  "url-encode": (t) => {
    const r = transform("url", "encode", t);
    return r.success ? r.data : fail("url");
  },
  "html-decode": (t) => decodeHtml(t),
  "html-escape": (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"),
  "unicode-unescape": (t) => {
    const out = t.replace(/\\u\{([0-9a-fA-F]{1,6})\}|\\u([0-9a-fA-F]{4})/g, (whole, braced: string | undefined, four: string | undefined) => {
      const cp = parseInt(braced ?? four ?? "", 16);
      return cp > 0x10ffff ? whole : String.fromCodePoint(cp);
    });
    return out;
  },
  "json-format": (t) => orFail(() => formatJson(t)),
  "json-minify": (t) => orFail(() => formatJson(t, 0)),
  "json-to-yaml": (t) => data(t, "json", "yaml"),
  "yaml-to-json": (t) => data(t, "yaml", "json"),
  "jwt-header": (t) => jwtPart(t, 0),
  "jwt-payload": (t) => jwtPart(t, 1),
  trim: (t) => t.trim(),
  "trim-lines": (t) => lines(t, "trim"),
  "remove-empty-lines": (t) => lines(t, "remove-empty"),
  "unique-lines": (t) => lines(t, "unique"),
  "sort-lines": (t) => lines(t, "sort-asc"),
  "reverse-lines": (t) => lines(t, "reverse"),
  lowercase: (t) => t.toLowerCase(),
  uppercase: (t) => t.toUpperCase(),
  "camel-case": (t) => convertCase(t, "camel"),
  "snake-case": (t) => convertCase(t, "snake"),
  "kebab-case": (t) => convertCase(t, "kebab"),
  slug: (t) => slugify(t),
};

export function isStepId(value: unknown): value is StepId {
  return typeof value === "string" && (STEP_IDS as readonly string[]).includes(value);
}

/** Runs the steps in order and stops at the first one that fails. Nothing is evaluated: every step is a plain function. */
export function runPipeline(input: string, steps: readonly StepId[]): PipelineRun {
  const results: StepResult[] = [];
  let current = input;
  for (let i = 0; i < Math.min(steps.length, MAX_STEPS); i++) {
    const step = steps[i];
    try {
      current = STEPS[step](current);
      results.push({ step, ok: true, output: current });
    } catch (e) {
      const error: StepError = e instanceof StepFailure ? e.error : { kind: "raw", message: e instanceof Error ? e.message : String(e) };
      results.push({ step, ok: false, error });
      return { results, output: current, failedAt: i };
    }
  }
  return { results, output: current, failedAt: null };
}

export interface PipelinePreset {
  id: string;
  steps: StepId[];
  /** Sample input that makes the preset do something visible. */
  example: string;
}

export const PIPELINE_PRESETS: readonly PipelinePreset[] = [
  {
    id: "jwt-payload",
    steps: ["jwt-payload"],
    example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NSIsIm5hbWUiOiJKYW5lIiwiYWRtaW4iOnRydWV9.c2ln",
  },
  { id: "base64-json", steps: ["base64-decode", "json-format"], example: "eyJuYW1lIjoiSmFuZSIsInRhZ3MiOlsiYSIsImIiXX0=" },
  { id: "url-json-yaml", steps: ["url-decode", "json-format", "json-to-yaml"], example: "%7B%22name%22%3A%22Jane%22%2C%22roles%22%3A%5B%22admin%22%5D%7D" },
  { id: "clean-list", steps: ["trim-lines", "remove-empty-lines", "unique-lines", "sort-lines"], example: "  pear\n\napple\n pear \nbanana\napple" },
];

export interface SavedPipeline {
  name: string;
  steps: StepId[];
}

export const MAX_SAVED = 20;
const MAX_NAME = 40;

/** Cleans what comes back from storage: unknown steps and bad entries are dropped. */
export function cleanSaved(raw: unknown): SavedPipeline[] {
  if (!Array.isArray(raw)) return [];
  const out: SavedPipeline[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const { name, steps } = item as { name?: unknown; steps?: unknown };
    if (typeof name !== "string" || !name.trim() || !Array.isArray(steps)) continue;
    const valid = steps.filter(isStepId).slice(0, MAX_STEPS);
    if (valid.length === 0) continue;
    out.push({ name: name.trim().slice(0, MAX_NAME), steps: valid });
    if (out.length >= MAX_SAVED) break;
  }
  return out;
}

/** Adds or replaces (same name) a saved pipeline, newest first. */
export function savePipeline(list: readonly SavedPipeline[], name: string, steps: readonly StepId[]): SavedPipeline[] {
  const clean = name.trim().slice(0, MAX_NAME);
  if (!clean || steps.length === 0) return [...list];
  return [{ name: clean, steps: [...steps] }, ...list.filter((p) => p.name !== clean)].slice(0, MAX_SAVED);
}
