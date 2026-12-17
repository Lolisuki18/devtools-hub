import { describe, expect, it } from "vitest";

import {
  base64ToBytes,
  bytesToHex,
  computeHmac,
  encodeOutput,
  hexToBytes,
  HmacInputError,
  parseKey,
  runHmac,
  signaturesMatch,
  stripSignaturePrefix,
} from "../hmac-generator-utils";

const text = (s: string) => new TextEncoder().encode(s);

describe("hmac-generator-utils", () => {
  // Test vectors from RFC 4231 (test case 1 and 2) and RFC 2202 (SHA-1).
  it("matches the RFC 4231 SHA-256 / 384 / 512 vectors", async () => {
    const key1 = new Uint8Array(20).fill(0x0b);
    expect(bytesToHex(await computeHmac("SHA-256", key1, text("Hi There")))).toBe("b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7");
    expect(bytesToHex(await computeHmac("SHA-384", key1, text("Hi There")))).toBe(
      "afd03944d84895626b0825f4ab46907f15f9dadbe4101ec682aa034c7cebc59cfaea9ea9076ede7f4af152e8b2fa9cb6"
    );
    expect(bytesToHex(await computeHmac("SHA-512", key1, text("Hi There")))).toBe(
      "87aa7cdea5ef619d4ff0b4241a1d6cb02379f4e2ce4ec2787ad0b30545e17cdedaa833b7d6b8a702038b274eaea3f4e4be9d914eeb61f1702e696c203a126854"
    );
    expect(bytesToHex(await computeHmac("SHA-256", text("Jefe"), text("what do ya want for nothing?")))).toBe(
      "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843"
    );
  });

  it("matches the RFC 2202 SHA-1 vector", async () => {
    expect(bytesToHex(await computeHmac("SHA-1", text("Jefe"), text("what do ya want for nothing?")))).toBe("effcdf6ae5eb2fa2d27416d5f184df9c259a7c79");
  });

  it("accepts an empty key (RFC 2104) instead of throwing", async () => {
    const mac = await computeHmac("SHA-256", new Uint8Array(0), text("abc"));
    expect(mac).toHaveLength(32);
    // HMAC pads the key with zeros, so an empty key equals a single zero byte.
    expect(bytesToHex(mac)).toBe(bytesToHex(await computeHmac("SHA-256", new Uint8Array(1), text("abc"))));
  });

  it("parses keys in each encoding and reports invalid input", () => {
    expect(Array.from(parseKey("abc", "text"))).toEqual([97, 98, 99]);
    expect(Array.from(parseKey("0x61:62 63", "hex"))).toEqual([97, 98, 99]);
    expect(Array.from(parseKey("YWJj", "base64"))).toEqual([97, 98, 99]);
    expect(Array.from(parseKey("YWJj", "base64"))).toEqual(Array.from(base64ToBytes("YWJj")));
    expect(Array.from(base64ToBytes("YW-_"))).toEqual(Array.from(base64ToBytes("YW+/")));
    expect(() => parseKey("abc", "hex")).toThrow(HmacInputError);
    expect(() => parseKey("zz", "hex")).toThrow(HmacInputError);
    expect(() => parseKey("***", "base64")).toThrow(HmacInputError);
    expect(hexToBytes("")).toHaveLength(0);
  });

  it("encodes output as hex, base64 and base64url", () => {
    const bytes = new Uint8Array([0xfb, 0xff, 0xfe]);
    expect(encodeOutput(bytes, "hex")).toBe("fbfffe");
    expect(encodeOutput(bytes, "base64")).toBe("+//+");
    expect(encodeOutput(bytes, "base64url")).toBe("-__-");
    expect(encodeOutput(new Uint8Array([1]), "base64url")).toBe("AQ");
  });

  it("runs end to end", async () => {
    const result = await runHmac({ message: "what do ya want for nothing?", key: "Jefe", keyEncoding: "text", algorithm: "SHA-256", output: "hex" });
    expect(result).toEqual({ signature: "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843", keyBytes: 4, messageBytes: 28 });
  });

  it("compares signatures case-insensitively for hex and exactly for base64", () => {
    expect(signaturesMatch("ABCDEF", "abcdef", "hex")).toBe(true);
    expect(signaturesMatch("abcdef", " abcdee ", "hex")).toBe(false);
    expect(signaturesMatch("AbC=", "AbC", "base64")).toBe(true);
    expect(signaturesMatch("abc", "ABC", "base64")).toBe(false);
    expect(signaturesMatch("abc", "abcd", "hex")).toBe(false);
  });

  it("strips webhook signature prefixes", () => {
    expect(stripSignaturePrefix("sha256=abc123")).toBe("abc123");
    expect(stripSignaturePrefix(" v1=abc123 ")).toBe("abc123");
    expect(stripSignaturePrefix("abc123")).toBe("abc123");
  });
});
