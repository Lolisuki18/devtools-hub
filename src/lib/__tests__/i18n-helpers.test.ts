import { describe, expect, it } from "vitest";
import { fmt } from "../i18n/tool-strings";
import { looksBinary } from "../use-file-drop";

describe("fmt", () => {
  it("fills named placeholders", () => {
    expect(fmt("Downloaded {filename}", { filename: "a.json" })).toBe("Downloaded a.json");
    expect(fmt("{a} + {b} = {sum}", { a: 1, b: 2, sum: 3 })).toBe("1 + 2 = 3");
  });

  it("repeats a placeholder and leaves unknown ones visible", () => {
    expect(fmt("{x}{x}", { x: "ab" })).toBe("abab");
    expect(fmt("Hello {name}", {})).toBe("Hello {name}");
  });

  it("does not interpret replacement patterns inside values", () => {
    expect(fmt("v={v}", { v: "$& $1 $$" })).toBe("v=$& $1 $$");
  });
});

describe("looksBinary", () => {
  it("flags data containing NUL bytes", () => {
    expect(looksBinary(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x00]))).toBe(true);
  });

  it("accepts plain and UTF-8 text", () => {
    expect(looksBinary(new TextEncoder().encode('{"tên": "Việt Nam"}'))).toBe(false);
    expect(looksBinary(new Uint8Array())).toBe(false);
  });
});

// Every tool dictionary is typed so `en` has the same keys as `vi`, but placeholders live inside the strings.
describe("tool string dictionaries", () => {
  const modules = import.meta.glob("../../**/*.strings.ts", { eager: true }) as Record<string, { STRINGS?: { vi: Record<string, string>; en: Record<string, string> } }>;
  const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

  it("finds the dictionaries", () => {
    expect(Object.keys(modules).length).toBeGreaterThan(40);
  });

  for (const [path, mod] of Object.entries(modules)) {
    const strings = mod.STRINGS;
    if (!strings) continue;
    it(`${path.replace(/^.*\/src\//, "")}: vi and en use the same placeholders and have no empty text`, () => {
      for (const key of Object.keys(strings.vi)) {
        expect(strings.en[key], `en is missing "${key}"`).toBeTypeOf("string");
        expect(placeholders(strings.en[key]), `placeholders of "${key}" differ between vi and en`).toEqual(placeholders(strings.vi[key]));
        expect(strings.vi[key].trim(), `vi "${key}" is empty`).not.toBe("");
        expect(strings.en[key].trim(), `en "${key}" is empty`).not.toBe("");
      }
    });
  }
});
