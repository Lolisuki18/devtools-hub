import { describe, expect, it } from "vitest";

import {
  base32Decode,
  base32Encode,
  counterAt,
  formatCode,
  hotp,
  isOtpauth,
  parseOtpauth,
  secondsRemaining,
  totp,
  TotpInputError,
} from "../totp-generator-utils";

const ascii = (s: string) => new TextEncoder().encode(s);

describe("totp-generator-utils", () => {
  // RFC 4226 appendix D: secret "12345678901234567890".
  it("matches the RFC 4226 HOTP vectors", async () => {
    const secret = ascii("12345678901234567890");
    const expected = ["755224", "287082", "359152", "969429", "338314", "254676", "287922", "162583", "399871", "520489"];
    for (let counter = 0; counter < expected.length; counter++) expect(await hotp(secret, counter, 6, "SHA1")).toBe(expected[counter]);
  });

  // RFC 6238 appendix B: 8 digits, 30s steps, one secret per hash (20, 32 and 64 bytes of "1234567890…").
  it("matches the RFC 6238 TOTP vectors for SHA-1, SHA-256 and SHA-512", async () => {
    const s1 = ascii("12345678901234567890");
    const s256 = ascii("12345678901234567890123456789012");
    const s512 = ascii("1234567890123456789012345678901234567890123456789012345678901234");
    const cases: [number, string, string, string][] = [
      [59, "94287082", "46119246", "90693936"],
      [1111111109, "07081804", "68084774", "25091201"],
      [1111111111, "14050471", "67062674", "99943326"],
      [1234567890, "89005924", "91819424", "93441116"],
      [2000000000, "69279037", "90698825", "38618901"],
      [20000000000, "65353130", "77737706", "47863826"],
    ];
    for (const [time, sha1, sha256, sha512] of cases) {
      expect(await totp(s1, time, { digits: 8, period: 30, algorithm: "SHA1" })).toBe(sha1);
      expect(await totp(s256, time, { digits: 8, period: 30, algorithm: "SHA256" })).toBe(sha256);
      expect(await totp(s512, time, { digits: 8, period: 30, algorithm: "SHA512" })).toBe(sha512);
    }
  });

  it("keeps leading zeros and works for 6 digits", async () => {
    expect(await totp(ascii("12345678901234567890"), 1111111109, { digits: 6, period: 30, algorithm: "SHA1" })).toBe("081804");
  });

  it("decodes base32 the way authenticator apps show it", () => {
    expect(new TextDecoder().decode(base32Decode("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"))).toBe("12345678901234567890");
    expect(new TextDecoder().decode(base32Decode("gezd gnbv-gy3t qojq gezd gnbv gy3t qojq=="))).toBe("12345678901234567890");
    expect(base32Decode("")).toHaveLength(0);
    expect(() => base32Decode("GEZ1")).toThrow(TotpInputError); // 1 is not in the base32 alphabet
  });

  it("round-trips base32", () => {
    for (const len of [1, 2, 3, 4, 5, 10, 20]) {
      const bytes = Uint8Array.from({ length: len }, (_, i) => (i * 37 + 11) & 0xff);
      expect(Array.from(base32Decode(base32Encode(bytes)))).toEqual(Array.from(bytes));
    }
    expect(base32Encode(ascii("foobar"))).toBe("MZXW6YTBOI");
  });

  it("computes counters and the countdown", () => {
    expect(counterAt(59, 30)).toBe(1);
    expect(counterAt(60, 30)).toBe(2);
    expect(secondsRemaining(60, 30)).toBe(30);
    expect(secondsRemaining(89.9, 30)).toBe(1);
    expect(secondsRemaining(0, 60)).toBe(60);
  });

  it("formats codes for reading aloud", () => {
    expect(formatCode("123456")).toBe("123 456");
    expect(formatCode("12345678")).toBe("1234 5678");
  });

  it("parses otpauth links", () => {
    const info = parseOtpauth("otpauth://totp/ACME%20Co:john@example.com?secret=JBSWY3DPEHPK3PXP&issuer=ACME%20Co&algorithm=SHA256&digits=8&period=60");
    expect(info).toEqual({ secret: "JBSWY3DPEHPK3PXP", issuer: "ACME Co", account: "john@example.com", options: { digits: 8, period: 60, algorithm: "SHA256" } });
    expect(parseOtpauth("otpauth://totp/user?secret=ABC")).toMatchObject({ issuer: "", account: "user", options: { digits: 6, period: 30, algorithm: "SHA1" } });
    expect(parseOtpauth("otpauth://totp/Iss:user?secret=ABC").issuer).toBe("Iss");
    expect(isOtpauth("  otpauth://totp/x")).toBe(true);
    expect(isOtpauth("JBSWY3DP")).toBe(false);
  });

  it("rejects bad otpauth links", () => {
    expect(() => parseOtpauth("not a url")).toThrow(/invalidUri/);
    expect(() => parseOtpauth("https://x.test")).toThrow(/invalidUri/);
    expect(() => parseOtpauth("otpauth://hotp/x?secret=ABC&counter=1")).toThrow(/notTotp/);
    expect(() => parseOtpauth("otpauth://totp/x")).toThrow(/missingSecret/);
    expect(() => parseOtpauth("otpauth://totp/x?secret=ABC&digits=9")).toThrow(/badDigits/);
    expect(() => parseOtpauth("otpauth://totp/x?secret=ABC&period=0")).toThrow(/badPeriod/);
    expect(() => parseOtpauth("otpauth://totp/x?secret=ABC&algorithm=MD5")).toThrow(/badAlgorithm/);
  });
});
