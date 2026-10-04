import { describe, expect, it } from "vitest";
import {
  detectUnit,
  parseInstant,
  toRepresentations,
  wallClockToInstant,
  instantToWallClock,
  getOffsetLabel,
} from "../timestamp-utils";
import { evaluateContrast, getContrastRatio, suggestForeground } from "../contrast-utils";
import { convertData } from "../data-format-utils";
import { computeTargetSize, outputFileName, savingsPercent } from "../image-compress-utils";
import { filterHeaders, filterStatuses, getStatusClass } from "../http-reference-data";

describe("timestamp-utils", () => {
  it("detects units by digit count", () => {
    expect(detectUnit(10)).toBe("seconds");
    expect(detectUnit(13)).toBe("milliseconds");
    expect(detectUnit(16)).toBe("microseconds");
    expect(detectUnit(19)).toBe("nanoseconds");
  });
  it("parses seconds and milliseconds to the same instant", () => {
    const s = parseInstant("1700000000");
    const ms = parseInstant("1700000000000");
    expect(s.ok && ms.ok && s.date.getTime() === ms.date.getTime()).toBe(true);
  });
  it("parses ISO text and rejects garbage", () => {
    expect(parseInstant("2023-11-14T22:13:20Z").ok).toBe(true);
    expect(parseInstant("not a date")).toEqual({ ok: false, error: "invalid" });
    expect(parseInstant("  ")).toEqual({ ok: false, error: "empty" });
  });
  it("builds representations", () => {
    const r = toRepresentations(new Date(1700000000000));
    expect(r.seconds).toBe("1700000000");
    expect(r.iso).toBe("2023-11-14T22:13:20.000Z");
  });
  it("converts wall-clock in a timezone to the right instant", () => {
    // 05:13:20 in Asia/Ho_Chi_Minh (UTC+7) is 22:13:20 UTC the previous day.
    const d = wallClockToInstant("2023-11-15T05:13:20", "Asia/Ho_Chi_Minh");
    expect(d?.toISOString()).toBe("2023-11-14T22:13:20.000Z");
    expect(instantToWallClock(d!, "Asia/Ho_Chi_Minh")).toBe("2023-11-15T05:13:20");
  });
  it("handles DST offsets", () => {
    const summer = wallClockToInstant("2024-07-01T12:00:00", "America/New_York");
    expect(summer?.toISOString()).toBe("2024-07-01T16:00:00.000Z");
    expect(getOffsetLabel(summer!, "America/New_York")).toBe("GMT-4");
  });
});

describe("contrast-utils", () => {
  it("computes black on white as 21:1", () => {
    expect(getContrastRatio("#000", "#fff")).toBe(21);
  });
  it("returns null for invalid colours", () => {
    expect(getContrastRatio("nope", "#fff")).toBeNull();
  });
  it("classifies WCAG levels", () => {
    const r = evaluateContrast(4.6);
    expect(r.normalAA).toBe(true);
    expect(r.normalAAA).toBe(false);
    expect(r.largeAAA).toBe(true);
  });
  it("suggests a passing foreground", () => {
    const fixed = suggestForeground("#999999", "#ffffff");
    expect(fixed).toBeTruthy();
    expect(getContrastRatio(fixed!, "#ffffff")!).toBeGreaterThanOrEqual(4.5);
  });
});

describe("data-format-utils", () => {
  it("converts JSON → YAML → TOML round trip", () => {
    const json = '{"name":"verdbench","port":3000,"tags":["a","b"],"db":{"host":"x"}}';
    const yaml = convertData(json, "json", "yaml");
    expect(yaml.ok && yaml.output).toContain("name: verdbench");
    const toml = convertData(json, "json", "toml");
    expect(toml.ok && toml.output).toContain('name = "verdbench"');
    const back = convertData(toml.ok ? toml.output : "", "toml", "json");
    expect(back.ok && JSON.parse(back.output)).toEqual(JSON.parse(json));
  });
  it("reports parse errors", () => {
    expect(convertData("{bad", "json", "yaml").ok).toBe(false);
  });
  it("rejects null for TOML with a clear message", () => {
    const r = convertData('{"a":null}', "json", "toml");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("null");
  });
  it("requires an object root for TOML", () => {
    expect(convertData("[1,2]", "json", "toml").ok).toBe(false);
  });
  it("serialises TOML dates to ISO strings in JSON", () => {
    const r = convertData("when = 2024-01-02T03:04:05Z", "toml", "json");
    expect(r.ok && r.output).toContain("2024-01-02T03:04:05");
  });
});

describe("image-compress-utils", () => {
  it("keeps size when under max dimension", () => {
    expect(computeTargetSize(800, 600, 0)).toEqual({ width: 800, height: 600 });
    expect(computeTargetSize(800, 600, 1000)).toEqual({ width: 800, height: 600 });
  });
  it("scales the longest side", () => {
    expect(computeTargetSize(2000, 1000, 500)).toEqual({ width: 500, height: 250 });
  });
  it("computes savings and file names", () => {
    expect(savingsPercent(1000, 400)).toBe(-60);
    expect(outputFileName("photo.final.PNG", "image/webp")).toBe("photo.final-compressed.webp");
  });
});

describe("http-reference-data", () => {
  it("classifies status codes", () => {
    expect(getStatusClass(404)).toBe("4xx");
  });
  it("filters by code prefix, name and class", () => {
    expect(filterStatuses("404", "all")[0].name).toBe("Not Found");
    expect(filterStatuses("teapot", "all").map((s) => s.code)).toContain(418);
    expect(filterStatuses("", "5xx").every((s) => s.code >= 500)).toBe(true);
  });
  it("filters headers and keeps 'both' kinds", () => {
    expect(filterHeaders("cache", "all").map((h) => h.name)).toContain("Cache-Control");
    expect(filterHeaders("", "request").map((h) => h.name)).toContain("Content-Type");
    expect(filterHeaders("", "request").map((h) => h.name)).not.toContain("Set-Cookie");
  });
});
