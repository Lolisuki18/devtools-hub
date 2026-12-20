// Per-tool history of what was typed, kept only in this browser's localStorage (through persist-state).
// It lives next to the remembered state of each tool and is wiped by "clear saved data".

export const HISTORY_LIMIT = 10;
/** One entry above this many characters is not kept (the whole list must fit persist-state's cap). */
export const MAX_ENTRY_CHARS = 15_000;
const MAX_TOTAL_CHARS = 150_000;
const MIN_TEXT = 3;

/** Tools whose input is usually a secret. Their history is off until the user turns it on for that tool. */
export const SENSITIVE_HISTORY_KEYS: ReadonlySet<string> = new Set(["hmac-generator", "password-generator", "pem-decoder", "env-json-converter"]);

export interface HistoryEntry {
  at: number;
  value: unknown;
}

export const historyKey = (toolKey: string) => `history:${toolKey}`;
export const historyEnabledKey = (toolKey: string) => `history-on:${toolKey}`;

export function historyDefaultOn(toolKey: string): boolean {
  return !SENSITIVE_HISTORY_KEYS.has(toolKey);
}

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
}

/** An empty form or a lone option is not worth remembering: something must have been typed. */
export function isWorthKeeping(value: unknown): boolean {
  return strings(value).some((s) => s.trim().length >= MIN_TEXT);
}

/** First line of the longest text in the state, for the list. */
export function previewOf(value: unknown, max = 70): string {
  const longest = strings(value).reduce((a, b) => (b.trim().length > a.trim().length ? b : a), "");
  const line = longest.trim().split(/\r?\n/)[0] ?? "";
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
}

function sameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Puts `value` at the top. The same state moves up instead of repeating; oversized or empty states are ignored. */
export function addEntry(list: readonly HistoryEntry[], value: unknown, now: number): HistoryEntry[] {
  if (!isWorthKeeping(value)) return [...list];
  let size: number;
  try {
    size = JSON.stringify(value).length;
  } catch {
    return [...list];
  }
  if (size > MAX_ENTRY_CHARS) return [...list];
  const next = [{ at: now, value }, ...list.filter((e) => !sameValue(e.value, value))].slice(0, HISTORY_LIMIT);
  let total = next.reduce((n, e) => n + JSON.stringify(e.value).length, 0);
  while (next.length > 1 && total > MAX_TOTAL_CHARS) {
    const dropped = next.pop();
    total -= JSON.stringify(dropped?.value).length;
  }
  return next;
}

/** Drops anything in storage that is not shaped like an entry (storage can be edited by hand). */
export function cleanEntries(raw: unknown): HistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((e): e is HistoryEntry => !!e && typeof e === "object" && typeof (e as HistoryEntry).at === "number" && "value" in e)
    .slice(0, HISTORY_LIMIT);
}
