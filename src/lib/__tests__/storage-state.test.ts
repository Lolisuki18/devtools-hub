import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { clearPersistedToolState, PERSIST_PREFIX, readPersisted, writePersisted } from "../persist-state";
import { applySettingsImport, buildSettingsExport, toggleFavorite, trackToolVisit } from "../tool-preferences";

// The unit-test environment is node, so give the modules a minimal in-memory localStorage and window.
function installStorage(options: { failWrites?: boolean } = {}) {
  const data = new Map<string, string>();
  const storage = {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => {
      if (options.failWrites) throw new Error("QuotaExceededError");
      data.set(k, v);
    },
    removeItem: (k: string) => void data.delete(k),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
  // Object.keys(localStorage) must list the stored keys, like in a browser.
  const proxy = new Proxy(storage, {
    ownKeys: () => [...data.keys()],
    getOwnPropertyDescriptor: (_t, key) => (data.has(String(key)) ? { enumerable: true, configurable: true, value: data.get(String(key)) } : undefined),
  });
  vi.stubGlobal("localStorage", proxy);
  vi.stubGlobal("window", { dispatchEvent: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() });
  vi.stubGlobal("Event", class {});
  return data;
}

beforeEach(() => {
  installStorage();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("persist-state", () => {
  it("round-trips values and returns undefined when absent", () => {
    expect(readPersisted("a")).toBeUndefined();
    writePersisted("a", { x: 1, list: [1, 2] });
    expect(readPersisted("a")).toEqual({ x: 1, list: [1, 2] });
    expect(localStorage.getItem(PERSIST_PREFIX + "a")).toBe('{"x":1,"list":[1,2]}');
  });

  it("ignores corrupt stored JSON", () => {
    localStorage.setItem(PERSIST_PREFIX + "bad", "{not json");
    expect(readPersisted("bad")).toBeUndefined();
  });

  it("refuses to store more than the size cap", () => {
    writePersisted("big", "x".repeat(200_001));
    expect(readPersisted("big")).toBeUndefined();
    writePersisted("ok", "x".repeat(1000));
    expect(readPersisted("ok")).toHaveLength(1000);
  });

  it("does not throw when storage is full or unavailable", () => {
    installStorage({ failWrites: true });
    expect(() => writePersisted("a", 1)).not.toThrow();
    vi.stubGlobal("localStorage", undefined);
    expect(readPersisted("a")).toBeUndefined();
    expect(() => clearPersistedToolState()).not.toThrow();
  });

  it("clears only tool state, not other keys", () => {
    writePersisted("a", 1);
    writePersisted("b", 2);
    localStorage.setItem("theme", "dark");
    clearPersistedToolState();
    expect(readPersisted("a")).toBeUndefined();
    expect(readPersisted("b")).toBeUndefined();
    expect(localStorage.getItem("theme")).toBe("dark");
  });
});

describe("tool-preferences", () => {
  const valid = new Set(["json-formatter", "jwt-decoder", "regex-tester"]);

  it("tracks recent visits, most recent first, without duplicates, capped at 5", () => {
    for (const id of ["a", "b", "c", "a", "d", "e", "f"]) trackToolVisit(id);
    expect(buildSettingsExport().recents).toEqual(["f", "e", "d", "a", "c"]);
    trackToolVisit("f"); // already first: nothing changes
    expect(buildSettingsExport().recents).toEqual(["f", "e", "d", "a", "c"]);
  });

  it("toggles favorites on and off", () => {
    toggleFavorite("jwt-decoder");
    toggleFavorite("regex-tester");
    expect(buildSettingsExport().favorites).toEqual(["jwt-decoder", "regex-tester"]);
    toggleFavorite("jwt-decoder");
    expect(buildSettingsExport().favorites).toEqual(["regex-tester"]);
  });

  it("exports a settings file and imports it back", () => {
    toggleFavorite("jwt-decoder");
    trackToolVisit("regex-tester");
    localStorage.setItem("devtools-hub-language", "en");
    localStorage.setItem("theme", "dark");
    const exported = JSON.stringify(buildSettingsExport());
    expect(JSON.parse(exported)).toMatchObject({ app: "verdbench", version: 1, favorites: ["jwt-decoder"], recents: ["regex-tester"], language: "en", theme: "dark" });

    installStorage(); // a fresh browser
    expect(applySettingsImport(exported, valid)).toBe(true);
    expect(buildSettingsExport()).toMatchObject({ favorites: ["jwt-decoder"], recents: ["regex-tester"], language: "en", theme: "dark" });
  });

  it("accepts files exported before the rename (app: devforge)", () => {
    expect(applySettingsImport(JSON.stringify({ app: "devforge", version: 1, favorites: ["jwt-decoder"], recents: [] }), valid)).toBe(true);
    expect(buildSettingsExport().favorites).toEqual(["jwt-decoder"]);
  });

  it("rejects invalid files without changing anything", () => {
    toggleFavorite("jwt-decoder");
    expect(applySettingsImport("not json", valid)).toBe(false);
    expect(applySettingsImport("null", valid)).toBe(false);
    expect(applySettingsImport(JSON.stringify({ app: "other", version: 1 }), valid)).toBe(false);
    expect(applySettingsImport(JSON.stringify({ app: "verdbench", version: 2 }), valid)).toBe(false);
    expect(buildSettingsExport().favorites).toEqual(["jwt-decoder"]);
  });

  it("drops unknown tool ids and invalid language/theme values on import", () => {
    const file = { app: "verdbench", version: 1, favorites: ["jwt-decoder", "ghost", 5], recents: ["regex-tester", "../evil"], language: "fr", theme: "<script>" };
    expect(applySettingsImport(JSON.stringify(file), valid)).toBe(true);
    const out = buildSettingsExport();
    expect(out.favorites).toEqual(["jwt-decoder"]);
    expect(out.recents).toEqual(["regex-tester"]);
    expect(out.language).toBeUndefined();
    expect(out.theme).toBeUndefined();
  });

  it("caps imported recents at 5", () => {
    const ids = new Set(["a", "b", "c", "d", "e", "f", "g"]);
    applySettingsImport(JSON.stringify({ app: "verdbench", version: 1, favorites: [], recents: [...ids] }), ids);
    expect(buildSettingsExport().recents).toHaveLength(5);
  });

  it("survives corrupt stored lists", () => {
    localStorage.setItem("devtools-hub-favorites", "{not json");
    localStorage.setItem("devtools-hub-recents", '{"a":1}');
    expect(buildSettingsExport()).toMatchObject({ favorites: [], recents: [] });
  });
});
