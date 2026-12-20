import { describe, expect, it } from "vitest";

import { addEntry, cleanEntries, HISTORY_LIMIT, historyDefaultOn, isWorthKeeping, MAX_ENTRY_CHARS, previewOf } from "../input-history";

describe("input history", () => {
  it("keeps only states where something was typed", () => {
    expect(isWorthKeeping({ input: "" })).toBe(false);
    expect(isWorthKeeping({ input: "  ", mode: "a" })).toBe(false);
    expect(isWorthKeeping({ input: '{"a":1}', mode: "pretty" })).toBe(true);
    expect(isWorthKeeping({ nested: { list: ["", "hello"] } })).toBe(true);
    expect(isWorthKeeping({ n: 12345 })).toBe(false);
    expect(addEntry([], { input: "" }, 1)).toEqual([]);
  });

  it("puts the newest first and moves a repeated state up instead of duplicating it", () => {
    let list = addEntry([], { input: "first" }, 1);
    list = addEntry(list, { input: "second" }, 2);
    list = addEntry(list, { input: "first" }, 3);
    expect(list.map((e) => (e.value as { input: string }).input)).toEqual(["first", "second"]);
    expect(list[0].at).toBe(3);
  });

  it("caps the list and drops oversized states", () => {
    let list: ReturnType<typeof addEntry> = [];
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) list = addEntry(list, { input: `value ${i}` }, i);
    expect(list).toHaveLength(HISTORY_LIMIT);
    expect((list[0].value as { input: string }).input).toBe(`value ${HISTORY_LIMIT + 4}`);
    expect(addEntry(list, { input: "x".repeat(MAX_ENTRY_CHARS + 1) }, 99)).toEqual(list);
  });

  it("keeps the whole list under the storage cap", () => {
    let list: ReturnType<typeof addEntry> = [];
    for (let i = 0; i < HISTORY_LIMIT; i++) list = addEntry(list, { input: `${i}`.padEnd(MAX_ENTRY_CHARS - 40, "x") }, i);
    expect(JSON.stringify(list).length).toBeLessThan(200_000);
    expect(list.length).toBeGreaterThan(0);
  });

  it("previews the first line of the longest text", () => {
    expect(previewOf({ mode: "x", input: "line one\nline two" })).toBe("line one");
    expect(previewOf({ input: "a".repeat(200) }, 20)).toHaveLength(20);
  });

  it("ignores junk read back from storage", () => {
    expect(cleanEntries("nope")).toEqual([]);
    expect(cleanEntries([null, 1, { at: "x", value: 1 }, { at: 5, value: { a: 1 } }])).toEqual([{ at: 5, value: { a: 1 } }]);
  });

  it("is off by default for tools that hold secrets", () => {
    expect(historyDefaultOn("json-formatter")).toBe(true);
    for (const key of ["hmac-generator", "password-generator", "pem-decoder", "env-json-converter"]) expect(historyDefaultOn(key)).toBe(false);
  });
});
