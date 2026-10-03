export interface CssDeclaration {
  property: string;
  value: string;
}

export interface ConversionWarning {
  property: string;
  message: string;
  messageVi?: string;
  messageEn?: string;
}

export interface ConversionResult {
  classes: string[];
  warnings: ConversionWarning[];
  declarationCount: number;
}

export type OutputFormat = "classString" | "htmlElement" | "jsxElement";

// --- Parsing -----------------------------------------------------------

/**
 * Accepts either a bare declaration list ("display: flex; padding: 16px;")
 * or a full rule with a selector ("imgButton { display: flex; }") - only the
 * first { ... } block is used when braces are present.
 */
export function parseCssDeclarations(raw: string): CssDeclaration[] {
  let body = raw;
  const braceStart = raw.indexOf("{");
  const braceEnd = raw.lastIndexOf("}");
  if (braceStart !== -1 && braceEnd !== -1 && braceEnd > braceStart) {
    body = raw.slice(braceStart + 1, braceEnd);
  }

  return body
    .split(";")
    .map((chunk) => chunk.replace(/\/\*[\s\S]*?\*\//g, "").trim())
    .filter(Boolean)
    .map((chunk) => {
      const colonIndex = chunk.indexOf(":");
      if (colonIndex === -1) return null;
      const property = chunk.slice(0, colonIndex).trim().toLowerCase();
      const value = chunk.slice(colonIndex + 1).trim();
      if (!property || !value) return null;
      return { property, value };
    })
    .filter((d): d is CssDeclaration => d !== null);
}

// --- Spacing scale (Tailwind defaults, 1 unit = 0.25rem = 4px) --------

const SPACING_SCALE_PX: Record<number, string> = {
  0: "0",
  1: "px",
  2: "0.5",
  4: "1",
  6: "1.5",
  8: "2",
  10: "2.5",
  12: "3",
  14: "3.5",
  16: "4",
  20: "5",
  24: "6",
  28: "7",
  32: "8",
  36: "9",
  40: "10",
  44: "11",
  48: "12",
  56: "14",
  64: "16",
  80: "20",
  96: "24",
  112: "28",
  128: "32",
  144: "36",
  160: "40",
  176: "44",
  192: "48",
  208: "52",
  224: "56",
  240: "60",
  256: "64",
  288: "72",
  320: "80",
  384: "96",
};

function toPx(value: string): number | null {
  const trimmed = value.trim();
  const px = trimmed.match(/^(-?[\d.]+)px$/);
  if (px) return parseFloat(px[1]);
  const rem = trimmed.match(/^(-?[\d.]+)rem$/);
  if (rem) return parseFloat(rem[1]) * 16;
  const em = trimmed.match(/^(-?[\d.]+)em$/);
  if (em) return parseFloat(em[1]) * 16;
  if (trimmed === "0") return 0;
  return null;
}

/** Maps a length to a Tailwind spacing token (bare number/"px", no prefix), or an arbitrary `[value]` fallback. */
function spacingToken(value: string): string {
  const px = toPx(value);
  if (px !== null) {
    const negative = px < 0;
    const abs = Math.abs(px);
    const token = SPACING_SCALE_PX[abs];
    if (token !== undefined) {
      return negative && token !== "0" ? `-${token}` : token;
    }
  }
  return `[${value.trim()}]`;
}

function applySidePrefix(prefix: string, token: string): string {
  return token.startsWith("-")
    ? `-${prefix}${token.slice(1)}`
    : `${prefix}${token}`;
}

/** Expands a 1–4 value box-model shorthand (margin/padding/border-radius-ish) into per-side tokens. */
function expandBoxShorthand(value: string): {
  top: string;
  right: string;
  bottom: string;
  left: string;
} {
  const parts = value.trim().split(/\s+/);
  const [top, right = top, bottom = top, left = right] = parts;
  return { top, right, bottom, left };
}

function boxShorthandClasses(value: string, basePrefix: "m" | "p"): string[] {
  const { top, right, bottom, left } = expandBoxShorthand(value);
  if (top === right && right === bottom && bottom === left) {
    return [`${basePrefix}-${spacingToken(top)}`];
  }
  if (top === bottom && left === right) {
    return [
      `${applySidePrefix(`${basePrefix}y-`, spacingToken(top))}`,
      `${applySidePrefix(`${basePrefix}x-`, spacingToken(left))}`,
    ];
  }
  const classes: string[] = [];
  classes.push(applySidePrefix(`${basePrefix}t-`, spacingToken(top)));
  classes.push(applySidePrefix(`${basePrefix}r-`, spacingToken(right)));
  classes.push(applySidePrefix(`${basePrefix}b-`, spacingToken(bottom)));
  classes.push(applySidePrefix(`${basePrefix}l-`, spacingToken(left)));
  return classes;
}

// --- Simple keyword lookup tables ---------------------------------------

const DISPLAY_MAP: Record<string, string> = {
  flex: "flex",
  "inline-flex": "inline-flex",
  grid: "grid",
  "inline-grid": "inline-grid",
  block: "block",
  "inline-block": "inline-block",
  inline: "inline",
  none: "hidden",
  table: "table",
  "flow-root": "flow-root",
  contents: "contents",
};

const FLEX_DIRECTION_MAP: Record<string, string> = {
  row: "flex-row",
  "row-reverse": "flex-row-reverse",
  column: "flex-col",
  "column-reverse": "flex-col-reverse",
};

const FLEX_WRAP_MAP: Record<string, string> = {
  wrap: "flex-wrap",
  nowrap: "flex-nowrap",
  "wrap-reverse": "flex-wrap-reverse",
};

const ALIGN_ITEMS_MAP: Record<string, string> = {
  center: "items-center",
  "flex-start": "items-start",
  start: "items-start",
  "flex-end": "items-end",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};

const ALIGN_CONTENT_MAP: Record<string, string> = {
  center: "content-center",
  "flex-start": "content-start",
  "flex-end": "content-end",
  stretch: "content-stretch",
  "space-between": "content-between",
  "space-around": "content-around",
  "space-evenly": "content-evenly",
};

const JUSTIFY_CONTENT_MAP: Record<string, string> = {
  center: "justify-center",
  "flex-start": "justify-start",
  start: "justify-start",
  "flex-end": "justify-end",
  end: "justify-end",
  "space-between": "justify-between",
  "space-around": "justify-around",
  "space-evenly": "justify-evenly",
};

const POSITION_MAP: Record<string, string> = {
  static: "static",
  relative: "relative",
  absolute: "absolute",
  fixed: "fixed",
  sticky: "sticky",
};

const OVERFLOW_MAP: Record<string, string> = {
  visible: "visible",
  hidden: "hidden",
  scroll: "scroll",
  auto: "auto",
  clip: "clip",
};

const TEXT_ALIGN_MAP: Record<string, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
};

const TEXT_TRANSFORM_MAP: Record<string, string> = {
  uppercase: "uppercase",
  lowercase: "lowercase",
  capitalize: "capitalize",
  none: "normal-case",
};

const TEXT_DECORATION_MAP: Record<string, string> = {
  underline: "underline",
  "line-through": "line-through",
  none: "no-underline",
  overline: "overline",
};

const FONT_STYLE_MAP: Record<string, string> = {
  italic: "italic",
  normal: "not-italic",
  oblique: "italic",
};

const CURSOR_MAP: Record<string, string> = {
  pointer: "cursor-pointer",
  default: "cursor-default",
  "not-allowed": "cursor-not-allowed",
  wait: "cursor-wait",
  text: "cursor-text",
  move: "cursor-move",
  grab: "cursor-grab",
  grabbing: "cursor-grabbing",
  help: "cursor-help",
  none: "cursor-none",
};

const FONT_WEIGHT_MAP: Record<string, string> = {
  "100": "font-thin",
  "200": "font-extralight",
  "300": "font-light",
  "400": "font-normal",
  normal: "font-normal",
  "500": "font-medium",
  "600": "font-semibold",
  "700": "font-bold",
  bold: "font-bold",
  "800": "font-extrabold",
  "900": "font-black",
};

const FONT_SIZE_PX: Record<number, string> = {
  12: "text-xs",
  14: "text-sm",
  16: "text-base",
  18: "text-lg",
  20: "text-xl",
  24: "text-2xl",
  30: "text-3xl",
  36: "text-4xl",
  48: "text-5xl",
  60: "text-6xl",
  72: "text-7xl",
  96: "text-8xl",
  128: "text-9xl",
};

const RADIUS_PX: Record<number, string> = {
  0: "none",
  2: "sm",
  4: "",
  6: "md",
  8: "lg",
  12: "xl",
  16: "2xl",
  24: "3xl",
  9999: "full",
};

const NAMED_COLOR_SHORTHAND: Record<string, string> = {
  transparent: "transparent",
  currentcolor: "current",
  white: "white",
  black: "black",
};

function colorToken(value: string): string {
  const named = NAMED_COLOR_SHORTHAND[value.trim().toLowerCase()];
  if (named) return named;
  return `[${value.trim()}]`;
}

function radiusToken(px: number): string | null {
  if (px in RADIUS_PX) {
    const suffix = RADIUS_PX[px];
    return suffix ? `rounded-${suffix}` : "rounded";
  }
  return null;
}

// --- Property converters -------------------------------------------------

type Converter = (value: string) => string[] | null;

function fromMap(
  map: Record<string, string>,
  prefixIfBare?: string,
): Converter {
  return (value) => {
    const hit = map[value.trim().toLowerCase()];
    if (!hit) return null;
    return [prefixIfBare ? `${prefixIfBare}${hit}` : hit];
  };
}

function lengthOrArbitrary(prefix: string): Converter {
  return (value) => [applySidePrefix(prefix, spacingToken(value))];
}

const CONVERTERS: Record<string, Converter> = {
  display: fromMap(DISPLAY_MAP),
  "flex-direction": fromMap(FLEX_DIRECTION_MAP),
  "flex-wrap": fromMap(FLEX_WRAP_MAP),
  "align-items": fromMap(ALIGN_ITEMS_MAP),
  "align-content": fromMap(ALIGN_CONTENT_MAP),
  "justify-content": fromMap(JUSTIFY_CONTENT_MAP),
  position: fromMap(POSITION_MAP),
  "text-align": fromMap(TEXT_ALIGN_MAP),
  "text-transform": fromMap(TEXT_TRANSFORM_MAP),
  "text-decoration": fromMap(TEXT_DECORATION_MAP),
  "text-decoration-line": fromMap(TEXT_DECORATION_MAP),
  "font-style": fromMap(FONT_STYLE_MAP),
  cursor: fromMap(CURSOR_MAP),

  gap: lengthOrArbitrary("gap-"),
  "row-gap": lengthOrArbitrary("gap-y-"),
  "column-gap": lengthOrArbitrary("gap-x-"),
  top: lengthOrArbitrary("top-"),
  right: lengthOrArbitrary("right-"),
  bottom: lengthOrArbitrary("bottom-"),
  left: lengthOrArbitrary("left-"),
  "z-index": (value) => [
    `z-${/^-?\d+$/.test(value.trim()) ? value.trim() : `[${value.trim()}]`}`,
  ],

  margin: (value) => boxShorthandClasses(value, "m"),
  "margin-top": lengthOrArbitrary("mt-"),
  "margin-right": lengthOrArbitrary("mr-"),
  "margin-bottom": lengthOrArbitrary("mb-"),
  "margin-left": lengthOrArbitrary("ml-"),

  padding: (value) => boxShorthandClasses(value, "p"),
  "padding-top": lengthOrArbitrary("pt-"),
  "padding-right": lengthOrArbitrary("pr-"),
  "padding-bottom": lengthOrArbitrary("pb-"),
  "padding-left": lengthOrArbitrary("pl-"),

  width: (value) => [widthHeightToken("w", value)],
  height: (value) => [widthHeightToken("h", value)],
  "min-width": (value) => [widthHeightToken("min-w", value)],
  "min-height": (value) => [widthHeightToken("min-h", value)],
  "max-width": (value) => [widthHeightToken("max-w", value)],
  "max-height": (value) => [widthHeightToken("max-h", value)],

  overflow: fromMap(OVERFLOW_MAP, "overflow-"),
  "overflow-x": fromMap(OVERFLOW_MAP, "overflow-x-"),
  "overflow-y": fromMap(OVERFLOW_MAP, "overflow-y-"),

  "font-weight": (value) => {
    const hit = FONT_WEIGHT_MAP[value.trim().toLowerCase()];
    return hit ? [hit] : [`font-[${value.trim()}]`];
  },
  "font-size": (value) => {
    const px = toPx(value);
    if (px !== null && FONT_SIZE_PX[px]) return [FONT_SIZE_PX[px]];
    return [`text-[${value.trim()}]`];
  },
  "line-height": (value) => [`leading-${spacingToken(value)}`],
  "letter-spacing": (value) => [`tracking-[${value.trim()}]`],

  color: (value) => [`text-${colorToken(value)}`],
  "background-color": (value) => [`bg-${colorToken(value)}`],
  background: (value) => [`bg-${colorToken(value)}`],

  opacity: (value) => {
    const raw = value.trim();
    const pct = raw.endsWith("%")
      ? parseFloat(raw)
      : Math.round(parseFloat(raw) * 100);
    if (Number.isNaN(pct)) return null;
    const rounded = Math.round(pct / 5) * 5;
    return [`opacity-${Math.min(100, Math.max(0, rounded))}`];
  },

  "border-radius": (value) => {
    const parts = value.trim().split(/\s+/);
    if (parts.length === 1) {
      const px = toPx(parts[0]);
      const token = px !== null ? radiusToken(px) : null;
      return [token ?? `rounded-[${parts[0]}]`];
    }
    const { top, right, bottom, left } = expandBoxShorthand(value);
    const corners: Array<[string, string]> = [
      ["rounded-tl-", left === top ? top : top],
      ["rounded-tr-", right],
      ["rounded-br-", bottom],
      ["rounded-bl-", left],
    ];
    return corners.map(([prefix, v]) => `${prefix}${spacingToken(v)}`);
  },

  "border-width": lengthOrArbitrary("border-"),
  "border-style": (value) => {
    const style = value.trim().toLowerCase();
    if (style === "none") return ["border-none"];
    if (["solid", "dashed", "dotted", "double", "hidden"].includes(style)) {
      return [`border-${style}`];
    }
    return null;
  },
  "border-color": (value) => [`border-${colorToken(value)}`],
  border: (value) => parseBorderShorthand(value),

  "box-shadow": (value) => [`shadow-[${value.trim()}]`],

  "grid-template-columns": (value) => [gridTemplateToken("grid-cols-", value)],
  "grid-template-rows": (value) => [gridTemplateToken("grid-rows-", value)],
};

function widthHeightToken(
  prefix: "w" | "h" | "min-w" | "min-h" | "max-w" | "max-h",
  value: string,
): string {
  const trimmed = value.trim().toLowerCase();
  if (trimmed === "100%") return `${prefix}-full`;
  if (trimmed === "auto") return `${prefix}-auto`;
  if (trimmed === "100vw") return `${prefix}-screen`;
  if (trimmed === "100vh") return `${prefix}-screen`;
  if (trimmed === "fit-content") return `${prefix}-fit`;
  if (trimmed === "min-content") return `${prefix}-min`;
  if (trimmed === "max-content") return `${prefix}-max`;
  return applySidePrefix(`${prefix}-`, spacingToken(value));
}

function gridTemplateToken(prefix: string, value: string): string {
  const repeatMatch = value
    .trim()
    .match(/^repeat\((\d+),\s*(?:minmax\(0,\s*1fr\)|1fr)\)$/i);
  if (repeatMatch) return `${prefix}${repeatMatch[1]}`;
  const parts = value.trim().split(/\s+/);
  if (parts.length > 1 && parts.every((p) => p === "1fr")) {
    return `${prefix}${parts.length}`;
  }
  return `${prefix}[${value.trim()}]`;
}

function parseBorderShorthand(value: string): string[] {
  const tokens = value.trim().split(/\s+/);
  const classes: string[] = [];
  let sawWidth = false;

  for (const token of tokens) {
    const px = toPx(token);
    if (px !== null) {
      classes.push(px === 1 ? "border" : `border-[${token}]`);
      sawWidth = true;
      continue;
    }
    const styleHit = [
      "solid",
      "dashed",
      "dotted",
      "double",
      "none",
      "hidden",
    ].includes(token.toLowerCase());
    if (styleHit) {
      classes.push(
        token.toLowerCase() === "solid" ? "" : `border-${token.toLowerCase()}`,
      );
      continue;
    }
    classes.push(`border-${colorToken(token)}`);
  }

  if (!sawWidth) classes.unshift("border");
  return classes.filter(Boolean);
}

// --- Public API ------------------------------------------------------------

export function convertCssToTailwind(
  raw: string,
  lang: "vi" | "en" = "en",
): ConversionResult {
  const isVi = lang === "vi";
  const declarations = parseCssDeclarations(raw);
  const classes: string[] = [];
  const warnings: ConversionWarning[] = [];

  for (const { property, value } of declarations) {
    const converter = CONVERTERS[property];
    if (!converter) {
      // Arbitrary-property fallback keeps every declaration representable.
      classes.push(`[${property}:${value.replace(/\s+/g, "_")}]`);
      const msgVi = `Không có mapping chuẩn cho "${property}" - đã dùng cú pháp arbitrary property.`;
      const msgEn = `No standard mapping for "${property}" - used arbitrary property syntax.`;
      warnings.push({
        property,
        message: isVi ? msgVi : msgEn,
        messageVi: msgVi,
        messageEn: msgEn,
      });
      continue;
    }
    const result = converter(value);
    if (!result) {
      classes.push(`[${property}:${value.replace(/\s+/g, "_")}]`);
      const msgVi = `Giá trị "${value}" của "${property}" chưa được nhận diện - đã dùng cú pháp arbitrary property.`;
      const msgEn = `Value "${value}" for "${property}" not recognized - used arbitrary property syntax.`;
      warnings.push({
        property,
        message: isVi ? msgVi : msgEn,
        messageVi: msgVi,
        messageEn: msgEn,
      });
      continue;
    }
    classes.push(...result);
  }

  return {
    classes: Array.from(new Set(classes)),
    warnings,
    declarationCount: declarations.length,
  };
}

export function formatOutput(classes: string[], format: OutputFormat): string {
  const classString = classes.join(" ");
  if (format === "classString") return classString;
  if (format === "htmlElement") return `<div class="${classString}"></div>`;
  return `<div className="${classString}"></div>`;
}
