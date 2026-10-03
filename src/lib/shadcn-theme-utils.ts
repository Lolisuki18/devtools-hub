import { colord, extend } from "colord";
import a11yPlugin from "colord/plugins/a11y";

extend([a11yPlugin]);

export type ThemeStyleVariant = "default" | "zinc";

export interface Hsl {
  h: number;
  s: number;
  l: number;
}

export interface ThemeTokens {
  background: Hsl;
  foreground: Hsl;
  card: Hsl;
  cardForeground: Hsl;
  popover: Hsl;
  popoverForeground: Hsl;
  primary: Hsl;
  primaryForeground: Hsl;
  secondary: Hsl;
  secondaryForeground: Hsl;
  muted: Hsl;
  mutedForeground: Hsl;
  accent: Hsl;
  accentForeground: Hsl;
  destructive: Hsl;
  destructiveForeground: Hsl;
  border: Hsl;
  input: Hsl;
  ring: Hsl;
}

export interface GeneratedTheme {
  light: ThemeTokens;
  dark: ThemeTokens;
}

const TOKEN_ORDER: (keyof ThemeTokens)[] = [
  "background",
  "foreground",
  "card",
  "cardForeground",
  "popover",
  "popoverForeground",
  "primary",
  "primaryForeground",
  "secondary",
  "secondaryForeground",
  "muted",
  "mutedForeground",
  "accent",
  "accentForeground",
  "destructive",
  "destructiveForeground",
  "border",
  "input",
  "ring",
];

const CSS_VAR_NAME: Record<keyof ThemeTokens, string> = {
  background: "--background",
  foreground: "--foreground",
  card: "--card",
  cardForeground: "--card-foreground",
  popover: "--popover",
  popoverForeground: "--popover-foreground",
  primary: "--primary",
  primaryForeground: "--primary-foreground",
  secondary: "--secondary",
  secondaryForeground: "--secondary-foreground",
  muted: "--muted",
  mutedForeground: "--muted-foreground",
  accent: "--accent",
  accentForeground: "--accent-foreground",
  destructive: "--destructive",
  destructiveForeground: "--destructive-foreground",
  border: "--border",
  input: "--input",
  ring: "--ring",
};

function round(n: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function hsl(h: number, s: number, l: number): Hsl {
  return {
    h: round(((h % 360) + 360) % 360, 1),
    s: round(clamp(s, 0, 100), 1),
    l: round(clamp(l, 0, 100), 1),
  };
}

/** Bare "H S% L%" triplet - the format classic shadcn/ui themes expect, consumed via `hsl(var(--token))`. */
export function hslTriplet(c: Hsl): string {
  return `${c.h} ${c.s}% ${c.l}%`;
}

/** Fully-wrapped `hsl(...)` function - a complete CSS color, safe to assign directly to a CSS custom property. */
export function hslFunction(c: Hsl): string {
  return `hsl(${c.h} ${c.s}% ${c.l}%)`;
}

function bestTextColor(bg: Hsl): "white" | "black" {
  const bgColor = colord({ h: bg.h, s: bg.s, l: bg.l });
  return bgColor.contrast("#ffffff") >= bgColor.contrast("#000000")
    ? "white"
    : "black";
}

function contrastAgainst(bg: Hsl, fg: "white" | "black"): number {
  const bgColor = colord({ h: bg.h, s: bg.s, l: bg.l });
  return bgColor.contrast(fg === "white" ? "#ffffff" : "#000000");
}

/**
 * Guarantees a solid-fill surface (e.g. a button) reaches WCAG AA (4.5:1) against
 * whichever of black/white text reads best on it. Most colors already clear this;
 * for the rare "dead zone" (mid lightness, moderate saturation) it nudges lightness
 * outward in 3% steps - away from middle gray - while preserving hue and saturation,
 * so the surface still reads as the user's chosen color.
 */
function ensureAccessibleSurface(bg: Hsl, minRatio = 4.5): Hsl {
  let current = bg;
  for (let i = 0; i < 20; i++) {
    const fg = bestTextColor(current);
    if (contrastAgainst(current, fg) >= minRatio) return current;
    current = hsl(current.h, current.s, current.l + (fg === "white" ? -3 : 3));
  }
  return current;
}

function foregroundFor(bg: Hsl): Hsl {
  return bestTextColor(bg) === "white" ? hsl(0, 0, 98) : hsl(bg.h, 0, 9);
}

/**
 * Derives a full shadcn/ui token set (light + dark) from a single primary color
 * by manipulating the Lightness/Saturation of its Hue, per the classic shadcn
 * neutral/primary/accent/destructive structure. Destructive is intentionally
 * hue-locked to red regardless of the primary hue (matches shadcn convention).
 */
export function generateTheme(
  primaryHex: string,
  variant: ThemeStyleVariant,
): GeneratedTheme {
  const base = colord(primaryHex).toHsl();
  const H = base.h;
  const S = clamp(base.s, 35, 95);
  // How much of the primary hue bleeds into "neutral" surfaces (borders, muted, card).
  // Zinc/Neutral base strips this entirely for pure gray neutrals.
  const tint = variant === "zinc" ? 0 : Math.min(base.s, 14);

  const primaryLight = ensureAccessibleSurface(
    hsl(H, S, clamp(base.l, 38, 55)),
  );
  const primaryDark = ensureAccessibleSurface(
    hsl(H, S, clamp(base.l + 10, 48, 72)),
  );
  const destructiveLight = ensureAccessibleSurface(hsl(0, 72, 51));
  const destructiveDark = ensureAccessibleSurface(hsl(0, 68, 44));

  const light: ThemeTokens = {
    background: hsl(H, Math.min(tint, 5), 100),
    foreground: hsl(H, Math.min(tint, 8), 9),
    card: hsl(H, Math.min(tint, 4), 100),
    cardForeground: hsl(H, Math.min(tint, 8), 9),
    popover: hsl(H, Math.min(tint, 4), 100),
    popoverForeground: hsl(H, Math.min(tint, 8), 9),
    primary: primaryLight,
    primaryForeground: foregroundFor(primaryLight),
    secondary: hsl(H, Math.min(tint, 10), 96),
    secondaryForeground: hsl(H, Math.min(tint, 8), 11),
    muted: hsl(H, Math.min(tint, 10), 96),
    mutedForeground: hsl(H, Math.min(tint, 6), 45),
    accent: hsl(H, Math.min(S, 30), 94),
    accentForeground: hsl(H, Math.min(tint, 8), 11),
    destructive: destructiveLight,
    destructiveForeground: hsl(0, 0, 98),
    border: hsl(H, Math.min(tint, 10), 90),
    input: hsl(H, Math.min(tint, 10), 90),
    ring: primaryLight,
  };

  const dark: ThemeTokens = {
    background: hsl(H, Math.min(tint, 6), 6.5),
    foreground: hsl(H, Math.min(tint, 6), 96),
    card: hsl(H, Math.min(tint, 6), 9.5),
    cardForeground: hsl(H, Math.min(tint, 6), 96),
    popover: hsl(H, Math.min(tint, 6), 9.5),
    popoverForeground: hsl(H, Math.min(tint, 6), 96),
    primary: primaryDark,
    primaryForeground: foregroundFor(primaryDark),
    secondary: hsl(H, Math.min(tint, 8), 16),
    secondaryForeground: hsl(H, Math.min(tint, 4), 96),
    muted: hsl(H, Math.min(tint, 8), 16),
    mutedForeground: hsl(H, Math.min(tint, 4), 63),
    accent: hsl(H, Math.min(S, 25), 19),
    accentForeground: hsl(H, Math.min(tint, 4), 96),
    destructive: destructiveDark,
    destructiveForeground: hsl(0, 0, 98),
    border: hsl(H, Math.min(tint, 8), 18),
    input: hsl(H, Math.min(tint, 8), 18),
    ring: primaryDark,
  };

  return { light, dark };
}

/** The copy-pasteable `@layer base { :root {...} .dark {...} }` block, classic shadcn/ui HSL format. */
export function themeToCssBlock(
  theme: GeneratedTheme,
  radiusRem: number,
): string {
  const renderBlock = (tokens: ThemeTokens) =>
    TOKEN_ORDER.map(
      (key) => `    ${CSS_VAR_NAME[key]}: ${hslTriplet(tokens[key])};`,
    ).join("\n");

  return [
    "@layer base {",
    "  :root {",
    renderBlock(theme.light),
    `    --radius: ${round(radiusRem, 3)}rem;`,
    "  }",
    "",
    "  .dark {",
    renderBlock(theme.dark),
    "  }",
    "}",
  ].join("\n");
}

/**
 * Inline CSS custom properties for live-previewing the theme, scoped to a wrapper
 * element. Values are fully-wrapped `hsl(...)` functions (not bare triplets) so they
 * work as direct CSS color values with this app's own Tailwind v4 variable wiring.
 * Radius sub-scales (`--radius-sm/md/lg/xl`) are set explicitly because Tailwind's
 * own `calc(var(--radius) * n)` theme tokens are resolved once at :root and would
 * not otherwise react to an override scoped lower in the tree.
 */
export function themeToPreviewVars(
  tokens: ThemeTokens,
  radiusRem: number,
): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const key of TOKEN_ORDER) {
    vars[CSS_VAR_NAME[key]] = hslFunction(tokens[key]);
  }
  vars["--radius"] = `${radiusRem}rem`;
  vars["--radius-sm"] = `${radiusRem * 0.6}rem`;
  vars["--radius-md"] = `${radiusRem * 0.8}rem`;
  vars["--radius-lg"] = `${radiusRem}rem`;
  vars["--radius-xl"] = `${radiusRem * 1.4}rem`;
  return vars;
}

export function isValidHexColor(value: string): boolean {
  return colord(value).isValid();
}
