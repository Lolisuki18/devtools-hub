import { createRequire } from "node:module";

import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const { compareBudget, sizesFromStats } = require("../../../scripts/bundle-budget.cjs") as {
  compareBudget: (c: Record<string, number>, b: Record<string, number>, t?: number, m?: number) => { grown: { route: string }[]; added: string[]; removed: string[] };
  sizesFromStats: (s: { route: string; firstLoadUncompressedJsBytes: number }[]) => Record<string, number>;
};

const KB = 1024;

describe("bundle budget", () => {
  it("reads sizes by route from the build stats", () => {
    expect(sizesFromStats([{ route: "/a", firstLoadUncompressedJsBytes: 5 }, { route: "/b", firstLoadUncompressedJsBytes: 7 }])).toEqual({ "/a": 5, "/b": 7 });
  });

  it("passes a route that stays within the tolerance", () => {
    expect(compareBudget({ "/a": 1050 * KB }, { "/a": 1000 * KB }).grown).toEqual([]);
  });

  it("fails a route that grew past the tolerance and the minimum growth", () => {
    expect(compareBudget({ "/a": 1200 * KB }, { "/a": 1000 * KB }).grown.map((g) => g.route)).toEqual(["/a"]);
  });

  it("ignores a large share of growth that is only a few KB", () => {
    expect(compareBudget({ "/a": 130 * KB }, { "/a": 100 * KB }, 0.1, 50 * KB).grown).toEqual([]);
  });

  it("reports new and removed routes without failing them", () => {
    const r = compareBudget({ "/new": 10 * KB }, { "/old": 10 * KB });
    expect(r).toEqual({ grown: [], added: ["/new"], removed: ["/old"] });
  });

  it("is happy when a route shrinks", () => {
    expect(compareBudget({ "/a": 500 * KB }, { "/a": 1000 * KB }).grown).toEqual([]);
  });
});
