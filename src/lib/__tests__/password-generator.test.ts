import { describe, expect, it } from "vitest";
import {
  CHARSETS,
  DEFAULT_PASSPHRASE_OPTIONS,
  DEFAULT_PASSWORD_OPTIONS,
  activeGroups,
  crackTime,
  generatePassphrase,
  generatePassword,
  passphraseEntropyBits,
  passwordEntropyBits,
  secureRandomInt,
  strengthOf,
  type RandomInt,
} from "../password-generator-utils";
import { PASSPHRASE_WORDS } from "../password-words";

/** Deterministic generator that cycles through a fixed sequence. */
function seq(...values: number[]): RandomInt {
  let i = 0;
  return (max) => values[i++ % values.length] % max;
}

describe("password-generator-utils", () => {
  it("secureRandomInt stays within range and covers every value", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const n = secureRandomInt(7);
      expect(Number.isInteger(n) && n >= 0 && n < 7).toBe(true);
      seen.add(n);
    }
    expect(seen.size).toBe(7);
    expect(secureRandomInt(1)).toBe(0);
  });

  it("secureRandomInt rejects invalid ranges", () => {
    expect(() => secureRandomInt(0)).toThrow(RangeError);
    expect(() => secureRandomInt(1.5)).toThrow(RangeError);
  });

  it("secureRandomInt is not biased towards low values (rejection sampling)", () => {
    // 3 does not divide 2^32, so a naive modulo would slightly favour 0 and 1; with 60k draws a 1/3 share is expected.
    const counts = [0, 0, 0];
    for (let i = 0; i < 60000; i++) counts[secureRandomInt(3)]++;
    for (const c of counts) expect(Math.abs(c / 60000 - 1 / 3)).toBeLessThan(0.02);
  });

  it("generates the requested length and uses every enabled group", () => {
    for (let i = 0; i < 50; i++) {
      const pw = generatePassword({ ...DEFAULT_PASSWORD_OPTIONS, length: 12 });
      expect(pw).toHaveLength(12);
      expect(/[a-z]/.test(pw) && /[A-Z]/.test(pw) && /\d/.test(pw) && /[^A-Za-z\d]/.test(pw)).toBe(true);
    }
  });

  it("only uses characters from enabled groups", () => {
    const pw = generatePassword({ ...DEFAULT_PASSWORD_OPTIONS, length: 64, upper: false, symbols: false });
    expect(pw).toMatch(/^[a-z\d]{64}$/);
  });

  it("can exclude ambiguous characters", () => {
    const pw = generatePassword({ ...DEFAULT_PASSWORD_OPTIONS, length: 128, excludeAmbiguous: true });
    expect(pw).not.toMatch(/[l1IO0o|`'"]/);
    expect(activeGroups({ ...DEFAULT_PASSWORD_OPTIONS, excludeAmbiguous: true }).join("")).not.toContain("l");
  });

  it("returns an empty string when no group is enabled", () => {
    expect(generatePassword({ ...DEFAULT_PASSWORD_OPTIONS, lower: false, upper: false, digits: false, symbols: false })).toBe("");
  });

  it("never returns fewer characters than enabled groups and clamps the maximum", () => {
    expect(generatePassword({ ...DEFAULT_PASSWORD_OPTIONS, length: 1 })).toHaveLength(4);
    expect(generatePassword({ ...DEFAULT_PASSWORD_OPTIONS, length: 9999 })).toHaveLength(128);
  });

  it("is deterministic for a deterministic generator", () => {
    const opts = { ...DEFAULT_PASSWORD_OPTIONS, length: 8, symbols: false, upper: false, digits: false };
    expect(generatePassword(opts, seq(0))).toBe("aaaaaaaa");
  });

  it("computes entropy from pool size and length", () => {
    const opts = { ...DEFAULT_PASSWORD_OPTIONS, length: 10, upper: false, symbols: false, digits: true };
    expect(passwordEntropyBits(opts)).toBeCloseTo(10 * Math.log2(36), 5);
    expect(passwordEntropyBits({ ...opts, lower: false, digits: false })).toBe(0);
  });

  it("generates passphrases from the word list", () => {
    const phrase = generatePassphrase({ ...DEFAULT_PASSPHRASE_OPTIONS, words: 6, separator: " " });
    const words = phrase.split(" ");
    expect(words).toHaveLength(6);
    for (const w of words) expect(PASSPHRASE_WORDS).toContain(w);
  });

  it("supports capitalization and a random digit", () => {
    const phrase = generatePassphrase({ words: 4, separator: "-", capitalize: true, includeNumber: true }, seq(0, 1, 2, 3, 1, 7));
    expect(phrase).toMatch(/^([A-Z][a-z]+\d?-){3}[A-Z][a-z]+\d?$/);
    expect(phrase.match(/\d/g)).toHaveLength(1);
  });

  it("passphrase entropy grows with word count", () => {
    const base = passphraseEntropyBits({ ...DEFAULT_PASSPHRASE_OPTIONS, words: 6 });
    expect(base).toBeCloseTo(6 * Math.log2(PASSPHRASE_WORDS.length), 5);
    expect(passphraseEntropyBits({ ...DEFAULT_PASSPHRASE_OPTIONS, words: 6, includeNumber: true })).toBeGreaterThan(base);
  });

  it("the word list is clean: unique, lowercase, 3-8 letters", () => {
    expect(new Set(PASSPHRASE_WORDS).size).toBe(PASSPHRASE_WORDS.length);
    for (const w of PASSPHRASE_WORDS) expect(w).toMatch(/^[a-z]{3,8}$/);
    expect(PASSPHRASE_WORDS.length).toBeGreaterThanOrEqual(512);
  });

  it("buckets entropy into strength levels", () => {
    expect(strengthOf(10)).toBe("veryWeak");
    expect(strengthOf(40)).toBe("weak");
    expect(strengthOf(60)).toBe("fair");
    expect(strengthOf(80)).toBe("strong");
    expect(strengthOf(128)).toBe("veryStrong");
  });

  it("estimates crack time", () => {
    expect(crackTime(0).unit).toBe("instant");
    expect(crackTime(20).unit).toBe("instant");
    expect(crackTime(40).unit).toBe("seconds");
    expect(crackTime(60)).toMatchObject({ unit: "years" });
    expect(crackTime(128).unit).toBe("centuries");
  });

  it("exposes the character sets", () => {
    expect(CHARSETS.lower).toHaveLength(26);
    expect(CHARSETS.digits).toBe("0123456789");
  });
});
