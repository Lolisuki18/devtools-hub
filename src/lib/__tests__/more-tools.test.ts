import { describe, expect, it } from "vitest";
import { parseUrl, withQueryParams, decodeComponent } from "../url-utils";
import { diffJsonText, diffJsonValues } from "../json-diff-utils";
import { bitLength, convertBytes, convertColor, formatInteger, parseInteger, parseOklch } from "../unit-convert-utils";
import { buildCronExpression, defaultSpecs, parseCronExpression } from "../cron-builder-utils";
import { describeCron } from "../cron-utils";
import { analyzePermissions, fromOctal, fromSymbolic, toOctal, toSymbolic } from "../chmod-utils";

describe("url-utils", () => {
  it("parses parts and params", () => {
    const r = parseUrl("https://user:pw@example.com:8080/a/b?x=1&y=hello%20world#top");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.parts.hostname).toBe("example.com");
      expect(r.parts.port).toBe("8080");
      expect(r.parts.hash).toBe("#top");
      expect(r.parts.username).toBe("user");
      expect(r.params).toEqual([
        { key: "x", value: "1" },
        { key: "y", value: "hello world" },
      ]);
    }
  });
  it("accepts a bare host and rejects garbage", () => {
    expect(parseUrl("example.com/path?q=1").ok).toBe(true);
    expect(parseUrl("").ok).toBe(false);
    expect(parseUrl("http://").ok).toBe(false);
  });
  it("rebuilds the query string", () => {
    const out = withQueryParams("https://example.com/p?old=1#h", [
      { key: "a", value: "x y" },
      { key: "", value: "" },
    ]);
    expect(out).toBe("https://example.com/p?a=x+y#h");
    expect(withQueryParams("example.com/p?old=1", [{ key: "n", value: "2" }])).toBe("example.com/p?n=2");
  });
  it("decodes components safely", () => {
    expect(decodeComponent("a%20b+c")).toEqual({ ok: true, value: "a b c" });
    expect(decodeComponent("%E0%A4%A")).toEqual({ ok: false });
  });
});

describe("json-diff-utils", () => {
  it("finds added, removed and changed paths", () => {
    const r = diffJsonText('{"a":1,"b":{"c":2},"d":[1,2]}', '{"a":1,"b":{"c":3},"e":true,"d":[1]}');
    expect(r.ok).toBe(true);
    if (r.ok) {
      const byPath = Object.fromEntries(r.result.changes.map((c) => [c.path, c.kind]));
      expect(byPath).toEqual({ "$.b.c": "changed", "$.e": "added", "$.d[1]": "removed" });
      expect(r.result.counts).toEqual({ added: 1, removed: 1, changed: 1 });
    }
  });
  it("ignores key order and reports identical documents", () => {
    const r = diffJsonText('{"a":1,"b":2}', '{"b":2,"a":1}');
    expect(r.ok && r.result.identical).toBe(true);
  });
  it("can compare arrays regardless of order", () => {
    expect(diffJsonValues([1, 2, 3], [3, 2, 1], "set").identical).toBe(true);
    expect(diffJsonValues([1, 2, 3], [3, 2, 1], "index").identical).toBe(false);
  });
  it("tells which side failed to parse", () => {
    const r = diffJsonText("{", "{}");
    expect(r.ok === false && r.side).toBe("left");
  });
  it("quotes awkward keys in paths", () => {
    const r = diffJsonValues({ "a-b": 1 }, { "a-b": 2 });
    expect(r.changes[0].path).toBe('$["a-b"]');
  });
});

describe("unit-convert-utils", () => {
  it("converts between bases with big integers", () => {
    expect(parseInteger("0xff", 16)).toBe(BigInt(255));
    expect(parseInteger("-1010", 2)).toBe(BigInt(-10));
    expect(parseInteger("12g", 16)).toBeNull();
    expect(formatInteger(BigInt(255), 2)).toBe("11111111");
    expect(formatInteger(BigInt("18446744073709551616"), 16)).toBe("10000000000000000");
    expect(bitLength(BigInt(255))).toBe(8);
  });
  it("converts bytes exactly for decimal and binary units", () => {
    const r = convertBytes("1", "GiB")!;
    expect(r.B).toBe("1073741824");
    expect(r.MiB).toBe("1024");
    expect(r.GB).toBe("1.073742");
    expect(convertBytes("1.5", "KB")!.B).toBe("1500");
    expect(convertBytes("abc", "KB")).toBeNull();
  });
  it("converts colours across formats", () => {
    const c = convertColor("#ff0000")!;
    expect(c.rgb).toBe("rgb(255, 0, 0)");
    expect(c.hsl).toBe("hsl(0, 100%, 50%)");
    expect(c.oklch.startsWith("oklch(62.8")).toBe(true);
    expect(convertColor("rebeccapurple")!.hex).toBe("#663399");
    expect(convertColor("nope")).toBeNull();
  });
  it("round-trips oklch", () => {
    const c = convertColor("#3b82f6")!;
    const rgb = parseOklch(c.oklch)!;
    expect(Math.abs(rgb.r - 59)).toBeLessThanOrEqual(1);
    expect(Math.abs(rgb.g - 130)).toBeLessThanOrEqual(1);
    expect(Math.abs(rgb.b - 246)).toBeLessThanOrEqual(1);
  });
});

describe("cron-builder-utils", () => {
  it("builds valid expressions that the visualizer accepts", () => {
    const specs = defaultSpecs();
    specs.minute = { ...specs.minute, mode: "values", values: [0, 30] };
    specs.hour = { ...specs.hour, mode: "range", from: 9, to: 17 };
    specs.dayOfWeek = { ...specs.dayOfWeek, mode: "range", from: 1, to: 5 };
    const expr = buildCronExpression(specs);
    expect(expr).toBe("0,30 9-17 * * 1-5");
    expect(describeCron(expr, "en").isValid).toBe(true);
  });
  it("supports steps and clamps bad input", () => {
    const specs = defaultSpecs();
    specs.minute = { ...specs.minute, mode: "step", step: 15 };
    specs.hour = { ...specs.hour, mode: "values", values: [99, -3] };
    expect(buildCronExpression(specs)).toBe("*/15 0,23 * * *");
  });
  it("parses an expression back into pickers", () => {
    const specs = parseCronExpression("*/10 8-18 1,15 * 1-5")!;
    expect(specs.minute.mode).toBe("step");
    expect(specs.hour.mode).toBe("range");
    expect(specs.dayOfMonth.values).toEqual([1, 15]);
    expect(buildCronExpression(specs)).toBe("*/10 8-18 1,15 * 1-5");
    expect(parseCronExpression("* * *")).toBeNull();
  });
});

describe("chmod-utils", () => {
  it("round-trips octal and symbolic", () => {
    const p = fromOctal("755")!;
    expect(toSymbolic(p)).toBe("rwxr-xr-x");
    expect(toOctal(fromSymbolic("rw-r--r--")!)).toBe("644");
    expect(toOctal(fromSymbolic("-rwxr-xr-x")!)).toBe("755");
  });
  it("handles special bits", () => {
    const p = fromOctal("4755")!;
    expect(p.setuid).toBe(true);
    expect(toSymbolic(p)).toBe("rwsr-xr-x");
    expect(toOctal(p)).toBe("4755");
    expect(toSymbolic(fromOctal("1777")!)).toBe("rwxrwxrwt");
    expect(toSymbolic(fromOctal("4644")!)).toBe("rwSr--r--");
    expect(toOctal(fromSymbolic("rwSr--r--")!)).toBe("4644");
  });
  it("rejects invalid input", () => {
    expect(fromOctal("789")).toBeNull();
    expect(fromOctal("77")).toBeNull();
    expect(fromSymbolic("rwxrwx")).toBeNull();
  });
  it("flags risky modes", () => {
    expect(analyzePermissions(fromOctal("777")!).map((n) => n.key)).toContain("worldWritable");
    expect(analyzePermissions(fromOctal("4755")!).map((n) => n.key)).toContain("setuid");
    expect(analyzePermissions(fromOctal("644")!)).toEqual([]);
  });
});
