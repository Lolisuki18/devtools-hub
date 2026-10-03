import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildErrorReport,
  getReportEndpoint,
  sanitizeRoute,
  scrubUrls,
  sendErrorReport,
  setReportConsent,
} from "../error-report";

function stubBrowser() {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
  const sendBeacon = vi.fn(() => true);
  vi.stubGlobal("navigator", { sendBeacon });
  return { sendBeacon };
}

describe("error-report privacy guarantees", () => {
  beforeEach(() => vi.unstubAllEnvs());
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("keeps only the path of a URL (no query, no share-link hash)", () => {
    expect(sanitizeRoute("https://x.dev/json-formatter?token=secret#z=abcdef")).toBe("/json-formatter");
    expect(sanitizeRoute("not a url at all")).toBe("/not%20a%20url%20at%20all");
  });

  it("scrubs query strings and hashes embedded in messages and stacks", () => {
    const text = "Failed at https://x.dev/page?email=a@b.c#s=SECRET (https://x.dev/chunk.js?v=1)";
    expect(scrubUrls(text)).toBe("Failed at https://x.dev/page (https://x.dev/chunk.js)");
  });

  it("truncates long fields and records the route without parameters", () => {
    const report = buildErrorReport(
      { name: "TypeError", message: "m".repeat(1000), stack: "s".repeat(10_000) },
      { url: "https://x.dev/regex-tester?q=1#s=abc", language: "vi", appVersion: "1.2.0", now: new Date("2026-01-02T03:04:05Z") }
    );
    expect(report.message.length).toBeLessThanOrEqual(301);
    expect(report.stack.length).toBeLessThanOrEqual(2001);
    expect(report.route).toBe("/regex-tester");
    expect(report.timestamp).toBe("2026-01-02T03:04:05.000Z");
    expect(Object.keys(report).sort()).toEqual(["appVersion", "language", "message", "name", "route", "stack", "timestamp"]);
  });

  it("is disabled unless an https endpoint is configured", () => {
    expect(getReportEndpoint()).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_ERROR_REPORT_URL", "http://insecure.example.com/x");
    expect(getReportEndpoint()).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_ERROR_REPORT_URL", "https://errors.example.com/collect");
    expect(getReportEndpoint()).toBe("https://errors.example.com/collect");
  });

  it("never sends without both an endpoint and explicit consent", () => {
    const { sendBeacon } = stubBrowser();
    const report = buildErrorReport({ name: "E", message: "m" }, { url: "/", language: "vi" });

    expect(sendErrorReport(report)).toBe(false); // no endpoint

    vi.stubEnv("NEXT_PUBLIC_ERROR_REPORT_URL", "https://errors.example.com/collect");
    expect(sendErrorReport(report)).toBe(false); // endpoint but no consent
    expect(sendBeacon).not.toHaveBeenCalled();

    setReportConsent(true);
    expect(sendErrorReport(report)).toBe(true);
    expect(sendBeacon).toHaveBeenCalledTimes(1);

    setReportConsent(false);
    expect(sendErrorReport(report)).toBe(false); // consent can be withdrawn
    expect(sendBeacon).toHaveBeenCalledTimes(1);
  });
});
