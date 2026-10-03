import { PASSPHRASE_WORDS } from "./password-words";

/** Returns a uniformly distributed integer in [0, maxExclusive). Injectable so tests can be deterministic. */
export type RandomInt = (maxExclusive: number) => number;

/**
 * Cryptographically secure, unbiased random integer. A plain `random % n` favours small values whenever n does not
 * divide 2^32, so values from the biased tail are rejected and redrawn (rejection sampling).
 */
export const secureRandomInt: RandomInt = (maxExclusive) => {
  if (!Number.isInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > 0x100000000) {
    throw new RangeError("maxExclusive must be an integer between 1 and 2^32");
  }
  const range = 0x100000000;
  const limit = range - (range % maxExclusive);
  const buffer = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buffer);
    if (buffer[0] < limit) return buffer[0] % maxExclusive;
  }
};

export const CHARSETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/~",
} as const;

/** Characters that are easy to confuse when read or typed (l/1/I, O/0, …). */
const AMBIGUOUS = new Set("l1IO0o|`'\"");

export interface PasswordOptions {
  length: number;
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 20,
  lower: true,
  upper: true,
  digits: true,
  symbols: true,
  excludeAmbiguous: false,
};

export const MIN_LENGTH = 4;
export const MAX_LENGTH = 128;

/** The character groups that are switched on, after ambiguous characters were removed when requested. */
export function activeGroups(options: PasswordOptions): string[] {
  const keep = (chars: string) => (options.excludeAmbiguous ? [...chars].filter((c) => !AMBIGUOUS.has(c)).join("") : chars);
  const groups: string[] = [];
  if (options.lower) groups.push(keep(CHARSETS.lower));
  if (options.upper) groups.push(keep(CHARSETS.upper));
  if (options.digits) groups.push(keep(CHARSETS.digits));
  if (options.symbols) groups.push(keep(CHARSETS.symbols));
  return groups.filter(Boolean);
}

function shuffle<T>(items: T[], rng: RandomInt): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = rng(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/**
 * Generates a password that contains at least one character of every enabled group (so it passes typical site
 * rules) and fills the rest uniformly from the combined pool, then shuffles. Returns "" if nothing is enabled.
 */
export function generatePassword(options: PasswordOptions, rng: RandomInt = secureRandomInt): string {
  const groups = activeGroups(options);
  if (groups.length === 0) return "";
  const length = Math.min(MAX_LENGTH, Math.max(groups.length, Math.floor(options.length)));
  const pool = groups.join("");
  const chars: string[] = groups.map((g) => g[rng(g.length)]);
  while (chars.length < length) chars.push(pool[rng(pool.length)]);
  return shuffle(chars, rng).join("");
}

/** Entropy of the random draw in bits (the "at least one of each group" rule lowers it by a negligible amount). */
export function passwordEntropyBits(options: PasswordOptions): number {
  const pool = activeGroups(options).join("").length;
  if (pool < 2) return 0;
  return Math.min(MAX_LENGTH, Math.floor(options.length)) * Math.log2(pool);
}

export interface PassphraseOptions {
  words: number;
  separator: string;
  capitalize: boolean;
  /** Append a random digit (0–9) to one random word. */
  includeNumber: boolean;
}

export const DEFAULT_PASSPHRASE_OPTIONS: PassphraseOptions = { words: 5, separator: "-", capitalize: false, includeNumber: false };
export const MIN_WORDS = 3;
export const MAX_WORDS = 12;

export function generatePassphrase(options: PassphraseOptions, rng: RandomInt = secureRandomInt, list: readonly string[] = PASSPHRASE_WORDS): string {
  const count = Math.min(MAX_WORDS, Math.max(1, Math.floor(options.words)));
  const words = Array.from({ length: count }, () => list[rng(list.length)]);
  const formatted = options.capitalize ? words.map((w) => w[0].toUpperCase() + w.slice(1)) : words;
  if (options.includeNumber) {
    const i = rng(formatted.length);
    formatted[i] = formatted[i] + String(rng(10));
  }
  return formatted.join(options.separator);
}

export function passphraseEntropyBits(options: PassphraseOptions, listSize: number = PASSPHRASE_WORDS.length): number {
  const count = Math.min(MAX_WORDS, Math.max(1, Math.floor(options.words)));
  let bits = count * Math.log2(listSize);
  if (options.includeNumber) bits += Math.log2(count) + Math.log2(10);
  return bits;
}

export type Strength = "veryWeak" | "weak" | "fair" | "strong" | "veryStrong";

export function strengthOf(bits: number): Strength {
  if (bits < 28) return "veryWeak";
  if (bits < 50) return "weak";
  if (bits < 72) return "fair";
  if (bits < 100) return "strong";
  return "veryStrong";
}

/**
 * Average time for an offline attacker making `guessesPerSecond` guesses to hit the secret (half the search space),
 * as { unit, value } so the UI can localize the unit.
 */
export function crackTime(bits: number, guessesPerSecond = 1e10): { unit: "instant" | "seconds" | "minutes" | "hours" | "days" | "years" | "centuries"; value: number } {
  if (bits <= 0) return { unit: "instant", value: 0 };
  const seconds = Math.pow(2, bits - 1) / guessesPerSecond;
  if (seconds < 1) return { unit: "instant", value: 0 };
  if (seconds < 60) return { unit: "seconds", value: Math.round(seconds) };
  if (seconds < 3600) return { unit: "minutes", value: Math.round(seconds / 60) };
  if (seconds < 86400) return { unit: "hours", value: Math.round(seconds / 3600) };
  if (seconds < 86400 * 365) return { unit: "days", value: Math.round(seconds / 86400) };
  const years = seconds / (86400 * 365);
  if (years < 100) return { unit: "years", value: Math.round(years) };
  return { unit: "centuries", value: years / 100 };
}
