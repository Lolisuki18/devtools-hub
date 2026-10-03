import { describe, expect, it } from "vitest";
import { safeParseJson } from "../json-utils";
import { convertSvgToComponent, DEFAULT_CONVERT_OPTIONS } from "../svg-to-tsx-utils";
import { convertCssToTailwind } from "../css-to-tailwind-utils";
import { describeCron, getNextExecutions, formatExecutionDate } from "../cron-utils";
import { estimateSettleTimeMs, simulateSpring, DEFAULT_SPRING } from "../spring-utils";
import { getCounterStatus, getDisplayDomain } from "../og-preview-utils";

describe("json-utils", () => {
  it("parses valid JSON", () => {
    expect(safeParseJson('{"a":1}')).toEqual({ success: true, data: { a: 1 } });
  });
  it("rejects empty input", () => {
    expect(safeParseJson("  ").success).toBe(false);
  });
  it("returns failure for invalid JSON", () => {
    expect(safeParseJson("{,}").success).toBe(false);
  });
});

describe("svg-to-tsx-utils", () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" stroke-width="2"><path stroke-linecap="round" d="M0 0"/></svg>';
  it("camelCases attributes and strips xmlns", () => {
    const { code, error } = convertSvgToComponent(svg, DEFAULT_CONVERT_OPTIONS);
    expect(error).toBeUndefined();
    expect(code).toContain("strokeWidth");
    expect(code).toContain("strokeLinecap");
    expect(code).not.toContain("xmlns");
    expect(code).toContain("export function Icon");
  });
  it("emits react-native-svg import", () => {
    const { code } = convertSvgToComponent(svg, { ...DEFAULT_CONVERT_OPTIONS, reactNative: true });
    expect(code).toContain("react-native-svg");
  });
  it("reports errors for non-SVG input", () => {
    expect(convertSvgToComponent("<div>", DEFAULT_CONVERT_OPTIONS).error).toBeTruthy();
  });
});

describe("css-to-tailwind-utils", () => {
  it("converts common declarations", () => {
    const { classes } = convertCssToTailwind("display: flex; align-items: center;");
    expect(classes).toContain("flex");
    expect(classes).toContain("items-center");
  });
});

describe("cron-utils", () => {
  it("describes a valid expression and flags invalid ones", () => {
    expect(describeCron("*/5 * * * *", "en").isValid).toBe(true);
    expect(describeCron("not a cron", "en").isValid).toBe(false);
  });
  it("computes executions in UTC regardless of display timezone", () => {
    const [first] = getNextExecutions("0 22 * * *", 1);
    expect(first.isoUtc).toMatch(/T22:00:00/);
    expect(formatExecutionDate(first.date, "UTC", "en")).not.toBe(formatExecutionDate(first.date, "Asia/Tokyo", "en"));
  });
});

describe("spring-utils", () => {
  it("settles to target", () => {
    const samples = simulateSpring(DEFAULT_SPRING);
    expect(samples.length).toBeGreaterThan(1);
    expect(estimateSettleTimeMs(DEFAULT_SPRING)).toBeGreaterThan(0);
  });
});

describe("og-preview-utils", () => {
  it("derives display domain", () => {
    expect(getDisplayDomain("https://example.com/path")).toContain("example.com");
  });
  it("classifies counter status", () => {
    expect(getCounterStatus(0, 60)).toBeDefined();
  });
});
