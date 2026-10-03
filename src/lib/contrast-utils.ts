import { colord, extend } from "colord";
import a11yPlugin from "colord/plugins/a11y";
import namesPlugin from "colord/plugins/names";

extend([a11yPlugin, namesPlugin]);

export interface ContrastResult {
  ratio: number;
  /** WCAG 2.x thresholds: [AA, AAA] for the given text size class. */
  normalAA: boolean;
  normalAAA: boolean;
  largeAA: boolean;
  largeAAA: boolean;
  uiAA: boolean;
}

export function isValidColor(input: string): boolean {
  return colord(input.trim()).isValid();
}

/** Relative-luminance contrast ratio (1–21), per WCAG 2.x. Returns null if either colour is invalid. */
export function getContrastRatio(foreground: string, background: string): number | null {
  const fg = colord(foreground.trim());
  const bg = colord(background.trim());
  if (!fg.isValid() || !bg.isValid()) return null;
  // colord composes alpha against white when computing contrast, so flatten over the background explicitly.
  const flattenedFg = fg.alpha() < 1 ? colord(blend(fg.toRgb(), bg.toRgb())) : fg;
  return Math.round(flattenedFg.contrast(bg) * 100) / 100;
}

function blend(
  fg: { r: number; g: number; b: number; a: number },
  bg: { r: number; g: number; b: number }
) {
  const mix = (f: number, b: number) => Math.round(f * fg.a + b * (1 - fg.a));
  return { r: mix(fg.r, bg.r), g: mix(fg.g, bg.g), b: mix(fg.b, bg.b) };
}

export function evaluateContrast(ratio: number): ContrastResult {
  return {
    ratio,
    normalAA: ratio >= 4.5,
    normalAAA: ratio >= 7,
    largeAA: ratio >= 3,
    largeAAA: ratio >= 4.5,
    uiAA: ratio >= 3,
  };
}

/** Nudges the foreground's lightness until it reaches `target` contrast against the background. */
export function suggestForeground(foreground: string, background: string, target = 4.5): string | null {
  const fg = colord(foreground.trim());
  const bg = colord(background.trim());
  if (!fg.isValid() || !bg.isValid()) return null;
  if (fg.contrast(bg) >= target) return fg.toHex();

  const goDarker = bg.isLight();
  const hsl = fg.toHsl();
  for (let step = 1; step <= 100; step++) {
    const l = goDarker ? hsl.l - step : hsl.l + step;
    if (l < 0 || l > 100) break;
    const candidate = colord({ h: hsl.h, s: hsl.s, l });
    if (candidate.contrast(bg) >= target) return candidate.toHex();
  }
  // Fall back to pure black / white, whichever contrasts best.
  const extreme = goDarker ? colord("#000000") : colord("#ffffff");
  return extreme.contrast(bg) >= target ? extreme.toHex() : null;
}

export function normalizeToHex(input: string): string | null {
  const c = colord(input.trim());
  return c.isValid() ? c.toHex() : null;
}
