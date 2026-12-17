import { describe, expect, it } from "vitest";

import {
  BaseInputError,
  bitLength,
  convert,
  fromTwosComplement,
  groupDigits,
  minSignedWidth,
  parseInteger,
  toBase,
  toTwosComplement,
} from "../base-converter-utils";

describe("base-converter-utils", () => {
  it("parses numbers in each base", () => {
    expect(parseInteger("255", 10).value).toBe(255n);
    expect(parseInteger("ff", 16).value).toBe(255n);
    expect(parseInteger("FF", 16).value).toBe(255n);
    expect(parseInteger("1111_1111", 2).value).toBe(255n);
    expect(parseInteger("377", 8).value).toBe(255n);
    expect(parseInteger("zz", 36).value).toBe(1295n);
    expect(parseInteger("-42", 10).value).toBe(-42n);
    expect(parseInteger("+42", 10).value).toBe(42n);
    expect(parseInteger("  1 000 ", 10).value).toBe(1000n);
  });

  it("lets a 0x / 0b / 0o prefix override the selected base", () => {
    expect(parseInteger("0xff", 10)).toEqual({ value: 255n, prefixBase: 16 });
    expect(parseInteger("0b101", 10)).toEqual({ value: 5n, prefixBase: 2 });
    expect(parseInteger("0o17", 10)).toEqual({ value: 15n, prefixBase: 8 });
    expect(parseInteger("-0xff", 10).value).toBe(-255n);
    // "0b" alone, or in base 16 where b is a digit, is not a prefix.
    expect(parseInteger("0b", 16).value).toBe(11n);
  });

  it("handles numbers far beyond 2^53 exactly", () => {
    const text = "123456789012345678901234567890";
    const { value } = parseInteger(text, 10);
    expect(toBase(value, 10)).toBe(text);
    expect(toBase(value, 16)).toBe("18ee90ff6c373e0ee4e3f0ad2");
    expect(parseInteger("18ee90ff6c373e0ee4e3f0ad2", 16).value).toBe(value);
  });

  it("rejects bad input", () => {
    expect(() => parseInteger("", 10)).toThrow(BaseInputError);
    expect(() => parseInteger("12", 2)).toThrow(/invalidDigit/);
    expect(() => parseInteger("g", 16)).toThrow(/invalidDigit/);
    expect(() => parseInteger("1.5", 10)).toThrow(/invalidDigit/);
    expect(() => parseInteger("1", 1)).toThrow(/invalidBase/);
    expect(() => parseInteger("1", 37)).toThrow(/invalidBase/);
    expect(() => parseInteger("0x", 16)).toThrow(); // prefix with no digits: "x" is not a hex digit
  });

  it("groups digits from the right", () => {
    expect(groupDigits("11110000", 4)).toBe("1111 0000");
    expect(groupDigits("1234567", 3)).toBe("1 234 567");
    expect(groupDigits("-1234", 3)).toBe("-1 234");
    expect(groupDigits("", 4)).toBe("");
  });

  it("finds the smallest signed width", () => {
    expect(minSignedWidth(127n)).toBe(8);
    expect(minSignedWidth(128n)).toBe(16);
    expect(minSignedWidth(-128n)).toBe(8);
    expect(minSignedWidth(-129n)).toBe(16);
    expect(minSignedWidth(2n ** 31n - 1n)).toBe(32);
    expect(minSignedWidth(2n ** 63n)).toBeNull();
  });

  it("converts to and from two's complement", () => {
    expect(toTwosComplement(-1n, 8)).toBe(255n);
    expect(toTwosComplement(-128n, 8)).toBe(128n);
    expect(toTwosComplement(5n, 8)).toBe(5n);
    expect(toTwosComplement(255n, 8)).toBe(255n); // unsigned maximum is accepted too
    expect(() => toTwosComplement(256n, 8)).toThrow(/outOfRange/);
    expect(() => toTwosComplement(-129n, 8)).toThrow(/outOfRange/);
    expect(fromTwosComplement(255n, 8)).toBe(-1n);
    expect(fromTwosComplement(128n, 8)).toBe(-128n);
    expect(fromTwosComplement(0xfffffffen, 32)).toBe(-2n);
  });

  it("measures bit length", () => {
    expect(bitLength(0n)).toBe(1);
    expect(bitLength(255n)).toBe(8);
    expect(bitLength(256n)).toBe(9);
    expect(bitLength(-255n)).toBe(8);
  });

  it("builds a full conversion", () => {
    const c = convert("-1", 10, 36);
    expect(c.bases.map((b) => b.text)).toEqual(["-1", "-1", "-1", "-1", "-1"]);
    expect(c.twos).toEqual({ width: 8, binary: "11111111", hex: "ff" });

    const d = convert("255", 10);
    expect(d.bases).toEqual([
      { base: 2, text: "11111111" },
      { base: 8, text: "377" },
      { base: 10, text: "255" },
      { base: 16, text: "ff" },
    ]);
    expect(d.bits).toBe(8);
    expect(d.twos).toEqual({ width: 16, binary: "0000000011111111", hex: "00ff" });
    // A common base passed as the extra one is not duplicated.
    expect(convert("5", 10, 16).bases).toHaveLength(4);
    expect(convert("2", 10, 36).bases.at(-1)).toEqual({ base: 36, text: "2" });
    // Beyond 64 bits there is no two's-complement view.
    expect(convert("1" + "0".repeat(30), 10).twos).toBeNull();
  });
});
