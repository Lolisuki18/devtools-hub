import { TAILWIND_PALETTE_RAW } from "./tailwind-palette";

/** sRGB 0-255 plus alpha 0-1. */
export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface Oklch {
  l: number; // 0-1
  c: number;
  h: number; // degrees
}

export class ColorParseError extends Error {}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// ---- sRGB <-> linear <-> OKLab --------------------------------------------------------------------------------------

const toLinear = (u: number) => (u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4);
const fromLinear = (u: number) => (u <= 0.0031308 ? u * 12.92 : 1.055 * u ** (1 / 2.4) - 0.055);

export interface Oklab {
  L: number;
  a: number;
  b: number;
}

export function rgbToOklab({ r, g, b }: Rgba): Oklab {
  const lr = toLinear(r / 255);
  const lg = toLinear(g / 255);
  const lb = toLinear(b / 255);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

/** Returns linear sRGB, possibly outside 0-1 when the colour is outside the sRGB gamut. */
function oklabToLinear({ L, a, b }: Oklab): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inGamut = (rgb: number[]) => rgb.every((v) => v >= -0.0001 && v <= 1.0001);

export function oklabToRgb(lab: Oklab, a = 1): { rgb: Rgba; clipped: boolean } {
  const linear = oklabToLinear(lab);
  const clipped = !inGamut(linear);
  const [r, g, b] = linear.map((v) => Math.round(clamp(fromLinear(clamp(v, 0, 1)), 0, 1) * 255));
  return { rgb: { r, g, b, a }, clipped };
}

export function oklchToOklab({ l, c, h }: Oklch): Oklab {
  const rad = (h * Math.PI) / 180;
  return { L: l, a: c * Math.cos(rad), b: c * Math.sin(rad) };
}

export function oklabToOklch({ L, a, b }: Oklab): Oklch {
  const c = Math.hypot(a, b);
  const h = c < 1e-4 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return { l: L, c, h };
}

/**
 * Brings an out-of-gamut OKLCH colour into sRGB by lowering chroma (keeping lightness and hue), which is what CSS Color 4
 * recommends over clipping channels. Returns the RGB and whether the chroma had to be reduced.
 */
export function oklchToRgbGamutMapped(color: Oklch, alpha = 1): { rgb: Rgba; mapped: boolean } {
  if (color.l <= 0) return { rgb: { r: 0, g: 0, b: 0, a: alpha }, mapped: false };
  if (color.l >= 1) return { rgb: { r: 255, g: 255, b: 255, a: alpha }, mapped: false };
  if (inGamut(oklabToLinear(oklchToOklab(color)))) return { rgb: oklabToRgb(oklchToOklab(color), alpha).rgb, mapped: false };
  let lo = 0;
  let hi = color.c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklabToLinear(oklchToOklab({ ...color, c: mid })))) lo = mid;
    else hi = mid;
  }
  return { rgb: oklabToRgb(oklchToOklab({ ...color, c: lo }), alpha).rgb, mapped: true };
}

// ---- HSL ------------------------------------------------------------------------------------------------------------

export function rgbToHsl({ r, g, b }: Rgba): { h: number; s: number; l: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === rn) h = ((gn - bn) / d) % 6;
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

function hslToRgb(h: number, s: number, l: number, a: number): Rgba {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255), a };
}

// ---- parsing --------------------------------------------------------------------------------------------------------

const NUM = "[+-]?(?:\\d+\\.?\\d*|\\.\\d+)";

function num(token: string, percentScale: number): number {
  const t = token.trim();
  if (t.endsWith("%")) return (parseFloat(t) / 100) * percentScale;
  return parseFloat(t);
}

function alphaOf(token: string | undefined): number {
  if (token === undefined) return 1;
  const v = token.trim().endsWith("%") ? parseFloat(token) / 100 : parseFloat(token);
  return Number.isFinite(v) ? clamp(v, 0, 1) : 1;
}

function args(body: string): string[] | null {
  const parts = body.trim().split(/\s*[,/]\s*|\s+/).filter(Boolean);
  return parts.length === 3 || parts.length === 4 ? parts : null;
}

export interface ParsedColor {
  rgb: Rgba;
  /** Original OKLCH when the input was OKLCH (kept so out-of-gamut values are reported honestly). */
  source: "hex" | "rgb" | "hsl" | "oklch";
  oklch?: Oklch;
  gamutMapped: boolean;
}

export function parseColor(input: string): ParsedColor {
  const text = input.trim().toLowerCase();
  if (!text) throw new ColorParseError("empty");

  const hex = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(text);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = Array.from(h, (c) => c + c).join("");
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { rgb: { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a }, source: "hex", gamutMapped: false };
  }

  const fn = /^(rgba?|hsla?|oklch)\(\s*([^)]*)\)$/.exec(text);
  if (!fn) throw new ColorParseError("format");
  const parts = args(fn[2]);
  if (!parts) throw new ColorParseError("args");
  const numeric = parts.slice(0, 3).every((p) => new RegExp(`^${NUM}(%|deg)?$`).test(p) || (fn[1] === "oklch" && p === "none"));
  if (!numeric) throw new ColorParseError("args");

  if (fn[1].startsWith("rgb")) {
    const [r, g, b] = parts.slice(0, 3).map((p) => Math.round(clamp(num(p, 255), 0, 255)));
    return { rgb: { r, g, b, a: alphaOf(parts[3]) }, source: "rgb", gamutMapped: false };
  }
  if (fn[1].startsWith("hsl")) {
    const h = (((parseFloat(parts[0]) % 360) + 360) % 360);
    const s = clamp(num(parts[1], 1), 0, 1);
    const l = clamp(num(parts[2], 1), 0, 1);
    return { rgb: hslToRgb(h, s, l, alphaOf(parts[3])), source: "hsl", gamutMapped: false };
  }
  const l = clamp(num(parts[0], 1), 0, 1);
  const c = Math.max(0, parts[1] === "none" ? 0 : num(parts[1], 0.4));
  const h = parts[2] === "none" ? 0 : ((parseFloat(parts[2]) % 360) + 360) % 360;
  const mapped = oklchToRgbGamutMapped({ l, c, h }, alphaOf(parts[3]));
  return { rgb: mapped.rgb, source: "oklch", oklch: { l, c, h }, gamutMapped: mapped.mapped };
}

// ---- formatting -----------------------------------------------------------------------------------------------------

const hex2 = (n: number) => n.toString(16).padStart(2, "0");
const trim = (n: number, digits: number) => String(parseFloat(n.toFixed(digits)));

export function formatHex({ r, g, b, a }: Rgba): string {
  return `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 1 ? hex2(Math.round(a * 255)) : ""}`;
}

export function formatRgb({ r, g, b, a }: Rgba): string {
  return a < 1 ? `rgb(${r} ${g} ${b} / ${trim(a, 3)})` : `rgb(${r} ${g} ${b})`;
}

export function formatHsl(rgb: Rgba): string {
  const { h, s, l } = rgbToHsl(rgb);
  const base = `${trim(h, 1)} ${trim(s * 100, 1)}% ${trim(l * 100, 1)}%`;
  return rgb.a < 1 ? `hsl(${base} / ${trim(rgb.a, 3)})` : `hsl(${base})`;
}

export function formatOklch(color: Oklch, alpha = 1): string {
  const base = `${trim(color.l * 100, 2)}% ${trim(color.c, 4)} ${trim(color.h, 2)}`;
  return alpha < 1 ? `oklch(${base} / ${trim(alpha, 3)})` : `oklch(${base})`;
}

// ---- Tailwind -------------------------------------------------------------------------------------------------------

export interface TailwindShade {
  name: string; // e.g. "sky-500"
  family: string;
  shade: string;
  hex: string;
  oklch: Oklch;
}

let shadesCache: { shade: TailwindShade; lab: Oklab }[] | null = null;

function tailwindShades() {
  if (shadesCache) return shadesCache;
  const out: { shade: TailwindShade; lab: Oklab }[] = [];
  for (const [family, raw] of Object.entries(TAILWIND_PALETTE_RAW)) {
    for (const entry of raw.split(" ")) {
      const [shade, values] = entry.split(":");
      const [l, c, h] = values.split(",").map(Number);
      const oklch = { l: l / 100, c, h };
      const lab = oklchToOklab(oklch);
      out.push({ shade: { name: `${family}-${shade}`, family, shade, hex: formatHex(oklabToRgb(lab).rgb), oklch }, lab });
    }
  }
  shadesCache = out;
  return out;
}

export interface TailwindMatch {
  shade: TailwindShade;
  /** OKLab distance (deltaE_OK) x 100; below about 2 the colours are hard to tell apart. */
  distance: number;
}

export function nearestTailwind(rgb: Rgba, count = 5): TailwindMatch[] {
  const lab = rgbToOklab(rgb);
  return tailwindShades()
    .map(({ shade, lab: other }) => ({ shade, distance: Math.hypot(lab.L - other.L, lab.a - other.a, lab.b - other.b) * 100 }))
    .sort((x, y) => x.distance - y.distance)
    .slice(0, count);
}

// ---- one call for the UI --------------------------------------------------------------------------------------------

export interface ColorResult {
  hex: string;
  rgb: string;
  hsl: string;
  oklch: string;
  gamutMapped: boolean;
  matches: TailwindMatch[];
  swatch: string;
}

export function runColorConverter(input: string): ColorResult | { error: string } | null {
  if (!input.trim()) return null;
  try {
    const parsed = parseColor(input);
    const rgb = parsed.rgb;
    const oklch = parsed.oklch && !parsed.gamutMapped ? parsed.oklch : oklabToOklch(rgbToOklab(rgb));
    return {
      hex: formatHex(rgb),
      rgb: formatRgb(rgb),
      hsl: formatHsl(rgb),
      oklch: formatOklch(oklch, rgb.a),
      gamutMapped: parsed.gamutMapped,
      matches: nearestTailwind(rgb),
      swatch: formatHex(rgb),
    };
  } catch (e) {
    return { error: e instanceof ColorParseError ? e.message : "format" };
  }
}
