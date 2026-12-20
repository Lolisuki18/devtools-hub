import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { PRICES_CHECKED_AT } from "../ai-tokenizer-utils";

const require = createRequire(import.meta.url);
const { checkedAt, ageDays } = require("../../../scripts/price-staleness.cjs") as {
  checkedAt: (source: string) => string | null;
  ageDays: (checked: string, now?: Date) => number | null;
};

describe("price staleness script", () => {
  it("reads the date the way the source writes it", () => {
    expect(checkedAt('export const PRICES_CHECKED_AT = "2026-12-20";')).toBe("2026-12-20");
    expect(checkedAt("nothing here")).toBeNull();
  });

  it("finds the same date as the code does in the real source file", () => {
    const source = readFileSync(new URL("../ai-tokenizer-utils.ts", import.meta.url), "utf8");
    expect(checkedAt(source)).toBe(PRICES_CHECKED_AT);
  });

  it("counts whole days and rejects a date that does not exist", () => {
    expect(ageDays("2026-12-20", new Date("2026-12-20T23:00:00Z"))).toBe(0);
    expect(ageDays("2026-10-21", new Date("2026-12-20T00:00:00Z"))).toBe(60);
    expect(ageDays("2026-13-45")).toBeNull();
  });
});
