import { describe, expect, it } from "vitest";

import { classifyQrContent, decodeQrFromPixels, parseWifiPayload, scaledSize, unescapeWifi } from "../qr-code-reader-utils";
import { escapeWifi, wifiPayload } from "../qr-code-generator-utils";

/** Renders a QR code as RGBA pixels (4px per module, 4 module quiet zone) so the real decoder can be tested in Node. */
async function qrPixels(text: string, invert = false) {
  const QRCode = (await import("qrcode")).default;
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const { size, data } = qr.modules;
  const scale = 4;
  const quiet = 4;
  const side = (size + quiet * 2) * scale;
  const pixels = new Uint8ClampedArray(side * side * 4);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const mx = Math.floor(x / scale) - quiet;
      const my = Math.floor(y / scale) - quiet;
      const dark = mx >= 0 && my >= 0 && mx < size && my < size && data[my * size + mx] === 1;
      const v = dark !== invert ? 0 : 255;
      const i = (y * side + x) * 4;
      pixels[i] = pixels[i + 1] = pixels[i + 2] = v;
      pixels[i + 3] = 255;
    }
  }
  return { pixels, side };
}

describe("qr-code-reader-utils", () => {
  it("decodes a generated QR code", async () => {
    const { pixels, side } = await qrPixels("https://example.test/path?q=1");
    expect(await decodeQrFromPixels(pixels, side, side)).toEqual({ text: "https://example.test/path?q=1" });
  });

  it("decodes inverted (light-on-dark) codes and unicode text", async () => {
    const { pixels, side } = await qrPixels("xin chào Việt Nam", true);
    expect(await decodeQrFromPixels(pixels, side, side)).toEqual({ text: "xin chào Việt Nam" });
  });

  it("returns null when there is no code", async () => {
    const blank = new Uint8ClampedArray(100 * 100 * 4).fill(255);
    expect(await decodeQrFromPixels(blank, 100, 100)).toBeNull();
  });

  it("parses Wi-Fi payloads and round-trips the generator's escaping", () => {
    expect(unescapeWifi(escapeWifi('a;b,c:d"e\\f'))).toBe('a;b,c:d"e\\f');
    const payload = wifiPayload("My;Net", "p:ss;word", "WPA", true);
    expect(parseWifiPayload(payload)).toEqual({ kind: "wifi", ssid: "My;Net", password: "p:ss;word", security: "WPA", hidden: true });
    expect(parseWifiPayload("WIFI:T:nopass;S:Open;;")).toMatchObject({ ssid: "Open", password: "", security: "nopass", hidden: false });
    expect(parseWifiPayload("WIFI:T:WPA;;")).toBeNull();
    expect(parseWifiPayload("hello")).toBeNull();
  });

  it("classifies content", () => {
    expect(classifyQrContent("https://example.test/a")).toEqual({ kind: "url", url: "https://example.test/a", safe: true });
    expect(classifyQrContent("javascript:alert(1)")).toEqual({ kind: "url", url: "javascript:alert(1)", safe: false });
    expect(classifyQrContent("data:text/html,<b>x</b>")).toMatchObject({ kind: "url", safe: false });
    expect(classifyQrContent("mailto:a@b.co?subject=Hi%20there&body=Yo")).toEqual({ kind: "email", to: "a@b.co", subject: "Hi there", body: "Yo" });
    expect(classifyQrContent("tel:+84901234567")).toEqual({ kind: "phone", number: "+84901234567" });
    expect(classifyQrContent("just some text: with colon")).toEqual({ kind: "text" });
    expect(classifyQrContent("")).toEqual({ kind: "text" });
  });

  it("scales large images down but never up", () => {
    expect(scaledSize(800, 600)).toEqual({ width: 800, height: 600 });
    expect(scaledSize(4000, 2000)).toEqual({ width: 1600, height: 800 });
    expect(scaledSize(1, 5000)).toEqual({ width: 1, height: 1600 });
  });
});
