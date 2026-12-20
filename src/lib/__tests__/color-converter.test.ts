import { describe, expect, it } from "vitest";

import {
  ColorParseError,
  formatHex,
  formatOklch,
  nearestTailwind,
  oklabToOklch,
  parseColor,
  rgbToOklab,
  runColorConverter,
} from "../color-converter-utils";

describe("parseColor", () => {
  it("reads hex in 3, 4, 6 and 8 digits, with or without #", () => {
    expect(parseColor("#fff").rgb).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseColor("0a0").rgb).toEqual({ r: 0, g: 170, b: 0, a: 1 });
    expect(parseColor("#11223344").rgb.a).toBeCloseTo(0x44 / 255);
    expect(parseColor("#f008").rgb.a).toBeCloseTo(0x88 / 255);
  });

  it("reads rgb in legacy and modern syntax", () => {
    expect(parseColor("rgb(10, 20, 30)").rgb).toEqual({ r: 10, g: 20, b: 30, a: 1 });
    expect(parseColor("rgb(10 20 30 / 50%)").rgb.a).toBe(0.5);
    expect(parseColor("rgba(100%, 0%, 0%, 0.25)").rgb).toEqual({ r: 255, g: 0, b: 0, a: 0.25 });
  });

  it("reads hsl", () => {
    expect(parseColor("hsl(120 100% 25%)").rgb).toEqual({ r: 0, g: 128, b: 0, a: 1 });
    expect(parseColor("hsl(0, 0%, 100%)").rgb).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseColor("hsl(-120deg 100% 50%)").rgb).toEqual({ r: 0, g: 0, b: 255, a: 1 });
  });

  it("reads oklch and matches Tailwind's red-500 hex", () => {
    const r = parseColor("oklch(63.7% 0.237 25.331)");
    expect(formatHex(r.rgb)).toBe("#fb2c36");
    expect(r.gamutMapped).toBe(false);
  });

  it("rejects things that are not colours", () => {
    for (const bad of ["", "red", "#12", "rgb(1,2)", "rgb(a b c)", "hsl()", "#gggggg"]) {
      expect(() => parseColor(bad), bad).toThrow(ColorParseError);
    }
  });
});

describe("conversions", () => {
  it("round-trips sRGB through OKLCH", () => {
    const lch = oklabToOklch(rgbToOklab({ r: 18, g: 120, b: 200, a: 1 }));
    expect(formatHex(parseColor(formatOklch(lch)).rgb)).toBe("#1278c8");
  });

  it("gives white L=1 and black L=0", () => {
    expect(rgbToOklab({ r: 255, g: 255, b: 255, a: 1 }).L).toBeCloseTo(1, 3);
    expect(rgbToOklab({ r: 0, g: 0, b: 0, a: 1 }).L).toBeCloseTo(0, 5);
  });

  it("reduces chroma (not clips) for an out-of-gamut OKLCH, and says so", () => {
    const r = parseColor("oklch(70% 0.4 150)");
    expect(r.gamutMapped).toBe(true);
    // lightness is preserved after mapping
    expect(rgbToOklab(r.rgb).L).toBeCloseTo(0.7, 1);
  });

  it("keeps the alpha through every format", () => {
    const r = runColorConverter("#ff000080");
    expect(r && "hex" in r && r.hex).toBe("#ff000080");
    expect(r && "rgb" in r && r.rgb).toContain("/ 0.502");
    expect(r && "hsl" in r && r.hsl).toContain("/ 0.502");
    expect(r && "oklch" in r && r.oklch).toContain("/ 0.502");
  });
});

describe("nearestTailwind", () => {
  it("finds the exact shade for a Tailwind colour", () => {
    const [best] = nearestTailwind(parseColor("oklch(63.7% 0.237 25.331)").rgb);
    expect(best.shade.name).toBe("red-500");
    expect(best.distance).toBeLessThan(0.5);
  });

  it("returns sorted matches and a reasonable neighbour for an arbitrary blue", () => {
    const matches = nearestTailwind(parseColor("#3b82f6").rgb, 3);
    expect(matches).toHaveLength(3);
    expect(matches[0].distance).toBeLessThanOrEqual(matches[1].distance);
    expect(matches[0].shade.name).toBe("blue-500");
  });
});

describe("runColorConverter", () => {
  it("returns null for blank input and an error object for bad input", () => {
    expect(runColorConverter("  ")).toBeNull();
    expect(runColorConverter("nope")).toEqual({ error: "format" });
  });
});
