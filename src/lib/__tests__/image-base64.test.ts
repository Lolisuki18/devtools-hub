import { describe, expect, it } from "vitest";
import {
  base64DecodedSize,
  base64ToBytes,
  buildSnippets,
  bytesToBase64,
  extensionForMime,
  parseImageInput,
  sniffMime,
  toDataUri,
  truncateMiddle,
} from "../image-base64-utils";

// A real 1×1 transparent PNG.
const PNG_B64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const GIF_B64 = "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

describe("image-base64-utils", () => {
  it("round-trips bytes through base64", () => {
    const bytes = Uint8Array.from({ length: 70000 }, (_, i) => i % 256); // > one 0x8000 chunk
    expect(base64ToBytes(bytesToBase64(bytes))).toEqual(bytes);
  });

  it("decodes URL-safe and unpadded input, ignoring whitespace", () => {
    expect(Array.from(base64ToBytes("-_8")!)).toEqual([251, 255]);
    expect(Array.from(base64ToBytes("SGk=\n")!)).toEqual([72, 105]);
    expect(Array.from(base64ToBytes("SGk")!)).toEqual([72, 105]);
  });

  it("rejects invalid base64", () => {
    expect(base64ToBytes("")).toBeNull();
    expect(base64ToBytes("***")).toBeNull();
    expect(base64ToBytes("A")).toBeNull();
    expect(base64ToBytes("AB=C")).toBeNull();
  });

  it("detects image types from magic bytes", () => {
    expect(sniffMime(base64ToBytes(PNG_B64)!)).toBe("image/png");
    expect(sniffMime(base64ToBytes(GIF_B64)!)).toBe("image/gif");
    expect(sniffMime(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffMime(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 "))).toBe("image/webp");
    expect(sniffMime(new TextEncoder().encode('  <svg xmlns="http://www.w3.org/2000/svg"/>'))).toBe("image/svg+xml");
    expect(sniffMime(new TextEncoder().encode("hello world"))).toBeNull();
  });

  it("parses data URIs, bare base64 and wrapped snippets", () => {
    const fromUri = parseImageInput(`data:image/png;base64,${PNG_B64}`);
    expect(fromUri).toMatchObject({ ok: true, value: { declaredMime: "image/png", mime: "image/png" } });
    expect(parseImageInput(PNG_B64)).toMatchObject({ ok: true, value: { declaredMime: null, mime: "image/png" } });
    expect(parseImageInput(`<img src="data:image/gif;base64,${GIF_B64}" alt="x" />`)).toMatchObject({ ok: true, value: { mime: "image/gif" } });
    expect(parseImageInput(`background: url('data:image/gif;base64,${GIF_B64}')`)).toMatchObject({ ok: true });
  });

  it("trusts the bytes over a wrong declared type", () => {
    const parsed = parseImageInput(`data:image/jpeg;base64,${PNG_B64}`);
    expect(parsed).toMatchObject({ ok: true, value: { declaredMime: "image/jpeg", mime: "image/png" } });
  });

  it("reports empty and invalid input", () => {
    expect(parseImageInput("   ")).toEqual({ ok: false, reason: "empty" });
    expect(parseImageInput("data:text/plain,hello")).toEqual({ ok: false, reason: "invalid" });
    expect(parseImageInput("not base64!")).toEqual({ ok: false, reason: "invalid" });
  });

  it("computes the decoded size", () => {
    expect(base64DecodedSize("SGk=")).toBe(2);
    expect(base64DecodedSize("SGVsbG8=")).toBe(5);
    expect(base64DecodedSize(PNG_B64)).toBe(base64ToBytes(PNG_B64)!.length);
  });

  it("maps mime types to extensions", () => {
    expect(extensionForMime("image/jpeg")).toBe("jpg");
    expect(extensionForMime("IMAGE/PNG")).toBe("png");
    expect(extensionForMime("image/svg+xml")).toBe("svg");
    expect(extensionForMime(null)).toBe("bin");
  });

  it("builds every snippet form", () => {
    const snippets = Object.fromEntries(buildSnippets("image/png", "AAAA", 'my "pic" <b>').map((s) => [s.key, s.code]));
    expect(snippets.dataUri).toBe("data:image/png;base64,AAAA");
    expect(snippets.base64).toBe("AAAA");
    expect(snippets.html).toBe('<img src="data:image/png;base64,AAAA" alt="my pic b" />');
    expect(snippets.css).toBe('background-image: url("data:image/png;base64,AAAA");');
    expect(snippets.markdown).toBe("![my pic b](data:image/png;base64,AAAA)");
    expect(JSON.parse(snippets.json)).toEqual({ image: toDataUri("image/png", "AAAA") });
  });

  it("truncates long strings for display only", () => {
    expect(truncateMiddle("short")).toEqual({ text: "short", hidden: 0 });
    const long = "x".repeat(5000);
    const t = truncateMiddle(long);
    expect(t.text.length).toBeLessThan(600);
    expect(t.hidden).toBe(5000 - 400 - 100);
  });
});
