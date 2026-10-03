import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { SHARE_SCHEMAS, validateShareState } from "../share-schemas";

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? sourceFiles(full) : full.endsWith(".tsx") ? [full] : [];
  });
}

describe("share schemas", () => {
  it("has a schema for every persistKey used by a ShareButton (and none unused)", () => {
    const used = new Set<string>();
    for (const file of sourceFiles(join(process.cwd(), "src/components/tools"))) {
      for (const m of readFileSync(file, "utf8").matchAll(/persistKey="([^"]+)"/g)) used.add(m[1]);
    }
    expect([...used].sort()).toEqual(Object.keys(SHARE_SCHEMAS).sort());
  });

  it("accepts well-formed state", () => {
    expect(validateShareState("json-formatter", "{}")).toBe("{}");
    expect(validateShareState("chmod-calculator", { octal: "755", path: "a.txt", recursive: true })).toEqual({
      octal: "755",
      path: "a.txt",
      recursive: true,
    });
    expect(validateShareState("framer-spring", { stiffness: 100, damping: 10, mass: 1, velocity: 0 })).toBeDefined();
  });

  it("accepts partial state from older or trimmed links", () => {
    expect(validateShareState("timestamp-converter", { rawInput: "1700000000" })).toEqual({ rawInput: "1700000000" });
  });

  it("rejects wrong types, unknown enum values and absurd numbers", () => {
    expect(validateShareState("json-formatter", { a: 1 })).toBeUndefined();
    expect(validateShareState("curl-to-code", { rawCurl: "curl x", targetLang: "cobol" })).toBeUndefined();
    expect(validateShareState("db-pk-calculator", { rowCount: -5, engine: "postgres", avgRowPayloadBytes: 1, secondaryIndexCount: 1, avgSecondaryKeyBytes: 1, storageMode: "native_binary", userFillFactor: 90 })).toBeUndefined();
    expect(validateShareState("regex-tester", { pattern: "a", flags: "gx", testString: "", replacement: "" })).toBeUndefined();
  });

  it("rejects option bags that are too deep, contain class instances or arrays at the root", () => {
    const deep = { a: { b: { c: { d: 1 } } } };
    expect(validateShareState("svg-to-tsx", { rawSvg: "<svg/>", options: deep })).toBeUndefined();
    expect(validateShareState("svg-to-tsx", { rawSvg: "<svg/>", options: [1] })).toBeUndefined();
    expect(validateShareState("svg-to-tsx", { rawSvg: "<svg/>", options: { typescript: true, componentName: "Icon" } })).toBeDefined();
  });

  it("rejects state for an unknown key and drops undefined", () => {
    expect(validateShareState("nope", "x")).toBeUndefined();
    expect(validateShareState("json-formatter", undefined)).toBeUndefined();
  });
});
