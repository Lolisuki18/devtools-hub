import { beforeEach, describe, expect, it, vi } from "vitest";

import { applySettingsImport, buildSettingsExport } from "../tool-preferences";

const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  // Object.keys(localStorage) must list the stored keys, like in a browser
  vi.stubGlobal(
    "localStorage",
    new Proxy(
      {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
      {
        ownKeys: () => Array.from(store.keys()),
        getOwnPropertyDescriptor: (_t, k) => (store.has(String(k)) ? { enumerable: true, configurable: true, value: store.get(String(k)) } : undefined),
      }
    )
  );
  vi.stubGlobal("window", { dispatchEvent: () => true, addEventListener: () => {}, removeEventListener: () => {} });
});

const IDS = new Set(["json-formatter", "jwt-decoder"]);

describe("settings export / import", () => {
  it("exports favourites, per-tool state and the sidebar folds", () => {
    store.set("devtools-hub-favorites", JSON.stringify(["json-formatter"]));
    store.set("devtools-hub-state:json-formatter", JSON.stringify({ indent: 4 }));
    store.set("devtools-hub-sidebar-collapsed", JSON.stringify(["Data"]));
    const exported = buildSettingsExport();
    expect(exported.favorites).toEqual(["json-formatter"]);
    expect(exported.toolState).toEqual({ "json-formatter": { indent: 4 } });
    expect(exported.collapsedCategories).toEqual(["Data"]);
  });

  it("restores everything on another browser, ignoring unknown tools", () => {
    const file = JSON.stringify({
      app: "verdbench",
      version: 1,
      favorites: ["json-formatter", "nope"],
      recents: [],
      collapsedCategories: ["Data", 5],
      toolState: { "json-formatter": { indent: 2 }, "not-a-tool": { x: 1 } },
    });
    expect(applySettingsImport(file, IDS)).toBe(true);
    expect(JSON.parse(store.get("devtools-hub-favorites")!)).toEqual(["json-formatter"]);
    expect(JSON.parse(store.get("devtools-hub-state:json-formatter")!)).toEqual({ indent: 2 });
    expect(store.has("devtools-hub-state:not-a-tool")).toBe(false);
    expect(JSON.parse(store.get("devtools-hub-sidebar-collapsed")!)).toEqual(["Data"]);
  });

  it("still accepts files exported before toolState existed, and rejects other JSON", () => {
    expect(applySettingsImport(JSON.stringify({ app: "verdbench", version: 1, favorites: [], recents: [] }), IDS)).toBe(true);
    expect(applySettingsImport(JSON.stringify({ hello: 1 }), IDS)).toBe(false);
    expect(applySettingsImport("not json", IDS)).toBe(false);
  });

  it("skips oversized tool state instead of filling storage", () => {
    const big = "x".repeat(250_000);
    applySettingsImport(JSON.stringify({ app: "verdbench", version: 1, toolState: { "jwt-decoder": { big } } }), IDS);
    expect(store.has("devtools-hub-state:jwt-decoder")).toBe(false);
  });
});
