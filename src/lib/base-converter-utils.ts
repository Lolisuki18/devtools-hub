export const COMMON_BASES = [2, 8, 10, 16] as const;
export const MIN_BASE = 2;
export const MAX_BASE = 36;

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";

export class BaseInputError extends Error {}

export interface ParsedNumber {
  value: bigint;
  /** Base inferred from a 0x / 0b / 0o prefix, or null when there was none. */
  prefixBase: number | null;
}

const PREFIXES: Record<string, number> = { "0x": 16, "0b": 2, "0o": 8 };

/** Reads an integer in `base`. Underscores, spaces and a leading sign are accepted; a 0x/0b/0o prefix wins over `base`. */
export function parseInteger(input: string, base: number): ParsedNumber {
  assertBase(base);
  let text = input.trim().replace(/[_\s]/g, "").toLowerCase();
  let negative = false;
  if (text.startsWith("-")) {
    negative = true;
    text = text.slice(1);
  } else if (text.startsWith("+")) {
    text = text.slice(1);
  }
  let prefixBase: number | null = null;
  const prefix = PREFIXES[text.slice(0, 2)];
  if (prefix && text.length > 2) {
    prefixBase = prefix;
    base = prefix;
    text = text.slice(2);
  }
  if (!text) throw new BaseInputError("empty");

  let value = 0n;
  const big = BigInt(base);
  for (const ch of text) {
    const digit = DIGITS.indexOf(ch);
    if (digit < 0 || digit >= base) throw new BaseInputError("invalidDigit");
    value = value * big + BigInt(digit);
  }
  return { value: negative ? -value : value, prefixBase };
}

function assertBase(base: number) {
  if (!Number.isInteger(base) || base < MIN_BASE || base > MAX_BASE) throw new BaseInputError("invalidBase");
}

export function toBase(value: bigint, base: number): string {
  assertBase(base);
  return value.toString(base);
}

/** Splits into groups from the right (`1111 0000`, `ff ff`) so long values are readable. */
export function groupDigits(text: string, size: number): string {
  const negative = text.startsWith("-");
  const body = negative ? text.slice(1) : text;
  const groups: string[] = [];
  for (let end = body.length; end > 0; end -= size) groups.unshift(body.slice(Math.max(0, end - size), end));
  return (negative ? "-" : "") + groups.join(" ");
}

export const BIT_WIDTHS = [8, 16, 32, 64] as const;
export type BitWidth = (typeof BIT_WIDTHS)[number];

/** Smallest standard width (8/16/32/64) that holds `value` as a signed two's-complement integer, or null if larger than 64 bits. */
export function minSignedWidth(value: bigint): BitWidth | null {
  for (const width of BIT_WIDTHS) {
    const limit = 1n << BigInt(width - 1);
    if (value >= -limit && value < limit) return width;
  }
  return null;
}

/** Two's-complement bit pattern of `value` in `width` bits. Throws if it does not fit (signed or unsigned). */
export function toTwosComplement(value: bigint, width: number): bigint {
  const w = BigInt(width);
  const min = -(1n << (w - 1n));
  const max = (1n << w) - 1n;
  if (value < min || value > max) throw new BaseInputError("outOfRange");
  return value < 0n ? (1n << w) + value : value;
}

/** Reads a `width`-bit pattern as a signed integer. */
export function fromTwosComplement(pattern: bigint, width: number): bigint {
  const w = BigInt(width);
  const masked = pattern & ((1n << w) - 1n);
  return masked >= 1n << (w - 1n) ? masked - (1n << w) : masked;
}

export function bitLength(value: bigint): number {
  const abs = value < 0n ? -value : value;
  return abs === 0n ? 1 : abs.toString(2).length;
}

export interface Conversion {
  value: bigint;
  prefixBase: number | null;
  bases: { base: number; text: string }[];
  bits: number;
  /** Two's-complement view, present when the value fits in 64 bits. */
  twos: { width: BitWidth; binary: string; hex: string } | null;
}

export function convert(input: string, fromBase: number, extraBase?: number): Conversion {
  const { value, prefixBase } = parseInteger(input, fromBase);
  const bases = [...COMMON_BASES, ...(extraBase && !(COMMON_BASES as readonly number[]).includes(extraBase) ? [extraBase] : [])].map((base) => ({
    base,
    text: toBase(value, base),
  }));
  const width = minSignedWidth(value);
  let twos: Conversion["twos"] = null;
  if (width) {
    const pattern = toTwosComplement(value, width);
    twos = { width, binary: pattern.toString(2).padStart(width, "0"), hex: pattern.toString(16).padStart(width / 4, "0") };
  }
  return { value, prefixBase, bases, bits: bitLength(value), twos };
}
