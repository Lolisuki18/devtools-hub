// Per-tool state remembered in localStorage. Kept free of heavy imports (no zod) so the app shell can use it.
export const PERSIST_PREFIX = "devtools-hub-state:";
const MAX_PERSISTED_CHARS = 200_000;

export function readPersisted<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(PERSIST_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

export function writePersisted(key: string, value: unknown) {
  try {
    const raw = JSON.stringify(value);
    if (raw.length <= MAX_PERSISTED_CHARS)
      localStorage.setItem(PERSIST_PREFIX + key, raw);
  } catch {
    // storage unavailable or full - persistence is best-effort
  }
}

/** Removes every remembered tool state from this browser. */
export function clearPersistedToolState() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PERSIST_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
}
