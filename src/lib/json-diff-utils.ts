export type DiffKind = "added" | "removed" | "changed";

export interface JsonChange {
  /** JSONPath-like location, e.g. $.users[0].name */
  path: string;
  kind: DiffKind;
  before?: unknown;
  after?: unknown;
}

export interface JsonDiffResult {
  changes: JsonChange[];
  counts: Record<DiffKind, number>;
  identical: boolean;
}

export type JsonDiffOutcome =
  | { ok: true; result: JsonDiffResult }
  | { ok: false; side: "left" | "right"; message: string };

const KEY_RE = /^[A-Za-z_$][\w$]*$/;

function childPath(parent: string, key: string | number): string {
  if (typeof key === "number") return `${parent}[${key}]`;
  return KEY_RE.test(key) ? `${parent}.${key}` : `${parent}[${JSON.stringify(key)}]`;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function walk(a: unknown, b: unknown, path: string, changes: JsonChange[], arrayMode: "index" | "set") {
  if (Array.isArray(a) && Array.isArray(b)) {
    if (arrayMode === "set") {
      // Order-insensitive: compare by canonical JSON so reordered arrays are identical.
      const key = (v: unknown) => JSON.stringify(canonicalize(v));
      const remaining = new Map<string, number>();
      for (const item of a) remaining.set(key(item), (remaining.get(key(item)) ?? 0) + 1);
      b.forEach((item, i) => {
        const k = key(item);
        const left = remaining.get(k) ?? 0;
        if (left > 0) remaining.set(k, left - 1);
        else changes.push({ path: childPath(path, i), kind: "added", after: item });
      });
      a.forEach((item, i) => {
        const k = key(item);
        const left = remaining.get(k) ?? 0;
        if (left > 0) {
          remaining.set(k, left - 1);
          changes.push({ path: childPath(path, i), kind: "removed", before: item });
        }
      });
      return;
    }
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i++) {
      if (i >= a.length) changes.push({ path: childPath(path, i), kind: "added", after: b[i] });
      else if (i >= b.length) changes.push({ path: childPath(path, i), kind: "removed", before: a[i] });
      else walk(a[i], b[i], childPath(path, i), changes, arrayMode);
    }
    return;
  }
  if (isObject(a) && isObject(b)) {
    const keys = Array.from(new Set([...Object.keys(a), ...Object.keys(b)]));
    for (const key of keys) {
      const p = childPath(path, key);
      if (!(key in a)) changes.push({ path: p, kind: "added", after: b[key] });
      else if (!(key in b)) changes.push({ path: p, kind: "removed", before: a[key] });
      else walk(a[key], b[key], p, changes, arrayMode);
    }
    return;
  }
  if (!Object.is(a, b) && JSON.stringify(a) !== JSON.stringify(b)) {
    changes.push({ path, kind: "changed", before: a, after: b });
  }
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (isObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, canonicalize(value[k])])
    );
  }
  return value;
}

export function diffJsonValues(a: unknown, b: unknown, arrayMode: "index" | "set" = "index"): JsonDiffResult {
  const changes: JsonChange[] = [];
  walk(a, b, "$", changes, arrayMode);
  const counts: Record<DiffKind, number> = { added: 0, removed: 0, changed: 0 };
  for (const c of changes) counts[c.kind]++;
  return { changes, counts, identical: changes.length === 0 };
}

/** Parses both documents and diffs them by structure (keys), not by text lines. */
export function diffJsonText(left: string, right: string, arrayMode: "index" | "set" = "index"): JsonDiffOutcome {
  let a: unknown;
  let b: unknown;
  try {
    a = JSON.parse(left);
  } catch (e) {
    return { ok: false, side: "left", message: e instanceof Error ? e.message : String(e) };
  }
  try {
    b = JSON.parse(right);
  } catch (e) {
    return { ok: false, side: "right", message: e instanceof Error ? e.message : String(e) };
  }
  return { ok: true, result: diffJsonValues(a, b, arrayMode) };
}

export function formatValue(value: unknown): string {
  const text = JSON.stringify(value);
  if (text === undefined) return "undefined";
  return text.length > 160 ? `${text.slice(0, 157)}...` : text;
}
