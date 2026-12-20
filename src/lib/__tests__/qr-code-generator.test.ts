import { describe, expect, it } from "vitest";

import {
  buildPayload,
  contrastRatio,
  dataUrlToBlob,
  DEFAULT_QR_FIELDS,
  DEFAULT_QR_OPTIONS,
  escapeWifi,
  isHexColor,
  mailtoPayload,
  normalizeUrl,
  payloadBytes,
  QrTooLargeError,
  renderQr,
  telPayload,
  wifiPayload,
} from "../qr-code-generator-utils";

describe("qr-code-generator-utils", () => {
  it("escapes special characters in Wi-Fi payloads", () => {
    expect(escapeWifi('a;b,c:d"e\\f')).toBe('a\\;b\\,c\\:d\\"e\\\\f');
    expect(wifiPayload("My;Net", "p:ss", "WPA", false)).toBe("WIFI:T:WPA;S:My\\;Net;P:p\\:ss;;");
    expect(wifiPayload("Open", "ignored", "nopass", true)).toBe("WIFI:T:nopass;S:Open;H:true;;");
    expect(wifiPayload("", "x", "WPA", false)).toBe("");
  });

  it("builds mailto and tel payloads", () => {
    expect(mailtoPayload(" a@b.co ", "Hi there", "Line 1\nLine 2")).toBe("mailto:a@b.co?subject=Hi%20there&body=Line%201%0ALine%202");
    expect(mailtoPayload("a@b.co", "", "")).toBe("mailto:a@b.co");
    expect(mailtoPayload("", "x", "")).toBe("");
    expect(telPayload("+84 (90) 123-4567")).toBe("tel:+84901234567");
    expect(telPayload("abc")).toBe("");
  });

  it("adds https:// only when no scheme is present", () => {
    expect(normalizeUrl("example.com/a")).toBe("https://example.com/a");
    expect(normalizeUrl("http://x.test")).toBe("http://x.test");
    expect(normalizeUrl("mailto:a@b.co")).toBe("mailto:a@b.co");
    expect(normalizeUrl("  ")).toBe("");
    expect(normalizeUrl("localhost:3000/x")).toBe("https://localhost:3000/x");
    expect(normalizeUrl("example.com:8080")).toBe("https://example.com:8080");
    expect(normalizeUrl("sub.example.com")).toBe("https://sub.example.com");
  });

  it("dispatches by kind", () => {
    const fields = { ...DEFAULT_QR_FIELDS, text: "hello", url: "x.test", phone: "123" };
    expect(buildPayload("text", fields)).toBe("hello");
    expect(buildPayload("url", fields)).toBe("https://x.test");
    expect(buildPayload("phone", fields)).toBe("tel:123");
    expect(buildPayload("wifi", fields)).toBe("");
  });

  it("validates colors and computes contrast", () => {
    expect(isHexColor("#a1B2c3")).toBe(true);
    expect(isHexColor("#fff")).toBe(false);
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 0);
    expect(contrastRatio("#777777", "#888888")).toBeLessThan(3);
  });

  it("measures payload size in UTF-8 bytes", () => {
    expect(payloadBytes("abc")).toBe(3);
    expect(payloadBytes("é")).toBe(2);
  });

  it("renders SVG and PNG with the chosen colors", async () => {
    const { svg, pngDataUrl } = await renderQr("https://example.test", { ...DEFAULT_QR_OPTIONS, dark: "#112233", light: "#ffeedd" });
    expect(svg).toContain("<svg");
    expect(svg.toLowerCase()).toContain("#112233");
    expect(pngDataUrl.startsWith("data:image/png;base64,")).toBe(true);
  });

  it("reports data that cannot fit", async () => {
    await expect(renderQr("x".repeat(4000), { ...DEFAULT_QR_OPTIONS, errorLevel: "H" })).rejects.toBeInstanceOf(QrTooLargeError);
  });

  it("turns a data URL into a Blob without fetch", async () => {
    const { pngDataUrl } = await renderQr("hi", DEFAULT_QR_OPTIONS);
    const blob = dataUrlToBlob(pngDataUrl);
    expect(blob.type).toBe("image/png");
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(Array.from(bytes.slice(1, 4))).toEqual([0x50, 0x4e, 0x47]); // "PNG" signature
    expect(await dataUrlToBlob("data:text/plain,a%20b").text()).toBe("a b");
    expect(() => dataUrlToBlob("nope")).toThrow(TypeError);
  });
});
