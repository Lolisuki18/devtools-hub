import { colord, extend } from "colord";
import namesPlugin from "colord/plugins/names";

extend([namesPlugin]);

// ---------- Number bases ----------

export type NumberBase = 2 | 8 | 10 | 16;
export const NUMBER_BASES: { base: NumberBase; label: string; prefix: string }[] = [
  { base: 2, label: "BIN", prefix: "0b" },
  { base: 8, label: "OCT", prefix: "0o" },
  { base: 10, label: "DEC", prefix: "" },
  { base: 16, label: "HEX", prefix: "0x" },
];

const DIGITS: Record<NumberBase, RegExp> = {
  2: /^[01]+$/,
  8: /^[0-7]+$/,
  10: /^\d+$/,
  16: /^[0-9a-f]+$/i,
};

/** Parses an integer in the given base (arbitrary size, optional sign / 0x-style prefix / underscores). */
export function parseInteger(raw: string, base: NumberBase): bigint | null {
  let text = raw.trim().replace(/[_\s]/g, "");
  if (!text) return null;
  let negative = false;
  if (text.startsWith("-")) {
    negative = true;
    text = text.slice(1);
  } else if (text.startsWith("+")) {
    text = text.slice(1);
  }
  const prefix = NUMBER_BASES.find((b) => b.base === base)?.prefix ?? "";
  if (prefix && text.toLowerCase().startsWith(prefix)) text = text.slice(prefix.length);
  if (!DIGITS[base].test(text)) return null;
  let value = BigInt(0);
  const radix = BigInt(base);
  for (const ch of text.toLowerCase()) value = value * radix + BigInt(parseInt(ch, 16));
  return negative ? -value : value;
}

export function formatInteger(value: bigint, base: NumberBase): string {
  return value.toString(base).toUpperCase();
}

/** Bit width needed for an unsigned magnitude (at least 1). */
export function bitLength(value: bigint): number {
  const abs = value < BigInt(0) ? -value : value;
  return abs === BigInt(0) ? 1 : abs.toString(2).length;
}

// ---------- Bytes ----------

export interface ByteUnit {
  id: string;
  label: string;
  factor: bigint;
  binary: boolean;
}

const KB = BigInt(1000);
const KIB = BigInt(1024);
export const BYTE_UNITS: ByteUnit[] = [
  { id: "B", label: "B", factor: BigInt(1), binary: false },
  { id: "KB", label: "KB", factor: KB, binary: false },
  { id: "MB", label: "MB", factor: KB ** BigInt(2), binary: false },
  { id: "GB", label: "GB", factor: KB ** BigInt(3), binary: false },
  { id: "TB", label: "TB", factor: KB ** BigInt(4), binary: false },
  { id: "PB", label: "PB", factor: KB ** BigInt(5), binary: false },
  { id: "KiB", label: "KiB", factor: KIB, binary: true },
  { id: "MiB", label: "MiB", factor: KIB ** BigInt(2), binary: true },
  { id: "GiB", label: "GiB", factor: KIB ** BigInt(3), binary: true },
  { id: "TiB", label: "TiB", factor: KIB ** BigInt(4), binary: true },
  { id: "PiB", label: "PiB", factor: KIB ** BigInt(5), binary: true },
];

/** Converts an amount in `fromId` to every unit. Amount is a decimal string so no float rounding sneaks in. */
export function convertBytes(amount: string, fromId: string): Record<string, string> | null {
  const unit = BYTE_UNITS.find((u) => u.id === fromId);
  const text = amount.trim().replace(/,/g, "");
  if (!unit || !/^\d+(\.\d+)?$/.test(text)) return null;
  const [whole, frac = ""] = text.split(".");
  const scale = BigInt(10) ** BigInt(frac.length);
  // total bytes, scaled by 10^frac.length
  const scaledBytes = (BigInt(whole) * scale + BigInt(frac || "0")) * unit.factor;
  const out: Record<string, string> = {};
  for (const u of BYTE_UNITS) {
    out[u.id] = formatScaledRatio(scaledBytes, scale * u.factor);
  }
  return out;
}

/** numerator/denominator as a decimal string with up to 6 fractional digits, trailing zeros trimmed. */
function formatScaledRatio(numerator: bigint, denominator: bigint): string {
  const precision = BigInt(1_000_000);
  const scaled = (numerator * precision * BigInt(2) + denominator) / (denominator * BigInt(2)); // round half up
  const whole = scaled / precision;
  const frac = (scaled % precision).toString().padStart(6, "0").replace(/0+$/, "");
  return frac ? `${whole}.${frac}` : whole.toString();
}

// ---------- Colour ----------

export interface ColorFormats {
  hex: string;
  rgb: string;
  hsl: string;
  oklch: string;
}

/** sRGB (0-255) → OKLCH using Björn Ottosson's OKLab matrices. */
export function rgbToOklch(r: number, g: number, b: number): { l: number; c: number; h: number } {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const lr = lin(r);
  const lg = lin(g);
  const lb = lin(b);
  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const c = Math.sqrt(A * A + B * B);
  let h = (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c, h: c < 0.0002 ? 0 : h };
}

/** Parses an oklch(L C H) string (L as 0-1 or %), returns sRGB 0-255 or null. */
export function parseOklch(input: string): { r: number; g: number; b: number } | null {
  const m = input.trim().match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*[\d.%]+)?\s*\)$/i);
  if (!m) return null;
  const L = parseFloat(m[1]) / (m[2] === "%" ? 100 : 1);
  const C = parseFloat(m[3]);
  const H = (parseFloat(m[4]) * Math.PI) / 180;
  const A = C * Math.cos(H);
  const B = C * Math.sin(H);
  const l_ = L + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = L - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = L - 0.0894841775 * A - 1.291485548 * B;
  const l = l_ ** 3;
  const mm = m_ ** 3;
  const s = s_ ** 3;
  const lr = 4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s;
  const lg = -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s;
  const lb = -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s;
  const gam = (v: number) => {
    const c = Math.min(1, Math.max(0, v));
    return Math.round((c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055) * 255);
  };
  return { r: gam(lr), g: gam(lg), b: gam(lb) };
}

export function convertColor(input: string): ColorFormats | null {
  const text = input.trim();
  if (!text) return null;
  const ok = parseOklch(text);
  const c = ok ? colord(ok) : colord(text);
  if (!c.isValid()) return null;
  const rgb = c.toRgb();
  const hsl = c.toHsl();
  const lch = rgbToOklch(rgb.r, rgb.g, rgb.b);
  const round = (n: number, d: number) => Number(n.toFixed(d));
  return {
    hex: c.toHex(),
    rgb: rgb.a < 1 ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${round(rgb.a, 3)})` : `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    hsl: hsl.a < 1 ? `hsla(${round(hsl.h, 0)}, ${round(hsl.s, 0)}%, ${round(hsl.l, 0)}%, ${round(hsl.a, 3)})` : `hsl(${round(hsl.h, 0)}, ${round(hsl.s, 0)}%, ${round(hsl.l, 0)}%)`,
    oklch: `oklch(${round(lch.l * 100, 2)}% ${round(lch.c, 4)} ${round(lch.h, 2)})`,
  };
}
