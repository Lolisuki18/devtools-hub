import { beforeEach, describe, expect, it, vi } from "vitest";

import { consumeHandoff, queueHandoff } from "../tool-handoff";

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  vi.stubGlobal("sessionStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
});

describe("tool handoff", () => {
  it("delivers the text once, to the tool it was addressed to", () => {
    expect(queueHandoff("json-path-tester", '{"a":1}', 1000)).toBe(true);
    expect(consumeHandoff("json-path-tester", 2000)).toBe('{"a":1}');
    expect(consumeHandoff("json-path-tester", 2000)).toBeNull();
  });

  it("leaves text meant for another tool alone", () => {
    queueHandoff("slug-maker", "x", 1000);
    expect(consumeHandoff("text-stats", 1500)).toBeNull();
    expect(consumeHandoff("slug-maker", 1500)).toBe("x");
  });

  it("drops stale text", () => {
    queueHandoff("slug-maker", "x", 1000);
    expect(consumeHandoff("slug-maker", 1000 + 31_000)).toBeNull();
  });

  it("refuses oversized text and survives broken storage", () => {
    expect(queueHandoff("slug-maker", "x".repeat(600_001))).toBe(false);
    store.set("devtools-hub-handoff", "not json");
    expect(consumeHandoff("slug-maker")).toBeNull();
  });
});
