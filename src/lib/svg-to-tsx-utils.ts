export interface ConvertOptions {
  componentName: string;
  typescript: boolean;
  reactNative: boolean;
  stripXmlns: boolean;
}

export const DEFAULT_CONVERT_OPTIONS: ConvertOptions = {
  componentName: "Icon",
  typescript: true,
  reactNative: false,
  stripXmlns: true,
};

export interface ConvertResult {
  code: string;
  error?: string;
}

// --- Minimal XML/SVG parser (pure string scanning, no DOMParser - safe during SSR too) ----

type SvgAttr = [string, string];

interface SvgElementNode {
  type: "element";
  tag: string;
  attrs: SvgAttr[];
  children: SvgNode[];
}

interface SvgTextNode {
  type: "text";
  value: string;
}

type SvgNode = SvgElementNode | SvgTextNode;

const TAG_TOKEN_RE =
  /<(\/?)([a-zA-Z_][\w:.-]*)((?:"[^"]*"|'[^']*'|[^"'>])*?)(\/?)>/g;
const ATTR_RE = /([a-zA-Z_][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

function stripNoise(svg: string): string {
  return svg
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
}

function parseAttrs(raw: string): SvgAttr[] {
  const attrs: SvgAttr[] = [];
  let match: RegExpExecArray | null;
  ATTR_RE.lastIndex = 0;
  while ((match = ATTR_RE.exec(raw))) {
    const [, name, dq, sq] = match;
    attrs.push([name, dq !== undefined ? dq : sq]);
  }
  return attrs;
}

export function parseSvgMarkup(
  rawSvg: string,
  lang: "vi" | "en" = "en",
): { root: SvgElementNode | null; error?: string } {
  const isVi = lang === "vi";
  const svg = stripNoise(rawSvg);
  const stack: SvgElementNode[] = [];
  let root: SvgElementNode | null = null;
  let lastIndex = 0;

  TAG_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  function pushText(raw: string) {
    const value = raw.trim();
    if (!value || stack.length === 0) return;
    stack[stack.length - 1].children.push({ type: "text", value });
  }

  while ((match = TAG_TOKEN_RE.exec(svg))) {
    const [fullMatch, closingSlash, tagName, attrRaw, selfClosingSlash] = match;
    pushText(svg.slice(lastIndex, match.index));
    lastIndex = match.index + fullMatch.length;

    if (closingSlash) {
      if (
        stack.length > 0 &&
        stack[stack.length - 1].tag.toLowerCase() === tagName.toLowerCase()
      ) {
        const closed = stack.pop()!;
        if (stack.length === 0 && !root) root = closed;
      }
      continue;
    }

    const node: SvgElementNode = {
      type: "element",
      tag: tagName,
      attrs: parseAttrs(attrRaw),
      children: [],
    };
    if (stack.length > 0) stack[stack.length - 1].children.push(node);
    if (selfClosingSlash) {
      if (stack.length === 0 && !root) root = node;
    } else {
      stack.push(node);
    }
  }

  if (!root && stack.length > 0) root = stack[0];

  if (!root) {
    return {
      root: null,
      error: isVi
        ? "Không tìm thấy phần tử XML hợp lệ trong mã đầu vào."
        : "No valid XML element found in the input.",
    };
  }
  if (root.tag.toLowerCase() !== "svg") {
    return {
      root: null,
      error: isVi
        ? `Phần tử gốc phải là <svg>, nhưng tìm thấy <${root.tag}>.`
        : `Root element must be <svg>, but found <${root.tag}>.`,
    };
  }
  return { root };
}

// --- Attribute name mapping (kebab-case / namespaced -> React camelCase) ------------------

const ATTRIBUTE_MAP: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  crossorigin: "crossOrigin",
  "accent-height": "accentHeight",
  "alignment-baseline": "alignmentBaseline",
  "arabic-form": "arabicForm",
  "baseline-shift": "baselineShift",
  "cap-height": "capHeight",
  "clip-path": "clipPath",
  "clip-rule": "clipRule",
  "color-interpolation": "colorInterpolation",
  "color-interpolation-filters": "colorInterpolationFilters",
  "color-profile": "colorProfile",
  "color-rendering": "colorRendering",
  "dominant-baseline": "dominantBaseline",
  "enable-background": "enableBackground",
  "fill-opacity": "fillOpacity",
  "fill-rule": "fillRule",
  "flood-color": "floodColor",
  "flood-opacity": "floodOpacity",
  "font-family": "fontFamily",
  "font-size": "fontSize",
  "font-size-adjust": "fontSizeAdjust",
  "font-stretch": "fontStretch",
  "font-style": "fontStyle",
  "font-variant": "fontVariant",
  "font-weight": "fontWeight",
  "glyph-name": "glyphName",
  "glyph-orientation-horizontal": "glyphOrientationHorizontal",
  "glyph-orientation-vertical": "glyphOrientationVertical",
  "horiz-adv-x": "horizAdvX",
  "horiz-origin-x": "horizOriginX",
  "image-rendering": "imageRendering",
  "letter-spacing": "letterSpacing",
  "lighting-color": "lightingColor",
  "marker-end": "markerEnd",
  "marker-mid": "markerMid",
  "marker-start": "markerStart",
  "overline-position": "overlinePosition",
  "overline-thickness": "overlineThickness",
  "paint-order": "paintOrder",
  "pointer-events": "pointerEvents",
  "rendering-intent": "renderingIntent",
  "shape-rendering": "shapeRendering",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "strikethrough-position": "strikethroughPosition",
  "strikethrough-thickness": "strikethroughThickness",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-miterlimit": "strokeMiterlimit",
  "stroke-opacity": "strokeOpacity",
  "stroke-width": "strokeWidth",
  "text-anchor": "textAnchor",
  "text-decoration": "textDecoration",
  "text-rendering": "textRendering",
  "underline-position": "underlinePosition",
  "underline-thickness": "underlineThickness",
  "unicode-bidi": "unicodeBidi",
  "unicode-range": "unicodeRange",
  "units-per-em": "unitsPerEm",
  "v-alphabetic": "vAlphabetic",
  "v-hanging": "vHanging",
  "v-ideographic": "vIdeographic",
  "v-mathematical": "vMathematical",
  "vector-effect": "vectorEffect",
  "vert-adv-y": "vertAdvY",
  "vert-origin-x": "vertOriginX",
  "vert-origin-y": "vertOriginY",
  "word-spacing": "wordSpacing",
  "writing-mode": "writingMode",
  "x-height": "xHeight",
  "xlink:actuate": "xlinkActuate",
  "xlink:arcrole": "xlinkArcrole",
  "xlink:href": "xlinkHref",
  "xlink:role": "xlinkRole",
  "xlink:show": "xlinkShow",
  "xlink:title": "xlinkTitle",
  "xlink:type": "xlinkType",
  "xml:base": "xmlBase",
  "xml:lang": "xmlLang",
  "xml:space": "xmlSpace",
};

function kebabToCamel(name: string): string {
  return name.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
}

/** Returns null when the attribute should be dropped entirely. */
function convertAttributeName(
  name: string,
  stripXmlns: boolean,
): string | null {
  if (name === "xmlns" || name.startsWith("xmlns:")) {
    return stripXmlns ? null : kebabToCamel(name.replace(":", "-"));
  }
  if (stripXmlns && name === "xlink:href") return "href";
  if (name.startsWith("data-") || name.startsWith("aria-")) return name;
  if (ATTRIBUTE_MAP[name]) return ATTRIBUTE_MAP[name];
  if (name.includes("-") || name.includes(":"))
    return kebabToCamel(name.replace(":", "-"));
  return name;
}

function styleStringToObjectLiteral(style: string): string {
  const entries = style
    .split(";")
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const idx = chunk.indexOf(":");
      if (idx === -1) return null;
      const prop = chunk.slice(0, idx).trim();
      const value = chunk.slice(idx + 1).trim();
      const jsProp = prop.startsWith("--") ? `"${prop}"` : kebabToCamel(prop);
      return `${jsProp}: "${value.replace(/"/g, '\\"')}"`;
    })
    .filter((e): e is string => e !== null);
  return `{{ ${entries.join(", ")} }}`;
}

function quoteAttrValue(value: string): string {
  const escaped = value.replace(/"/g, "&quot;");
  return `"${escaped}"`;
}

// --- React Native (react-native-svg) tag mapping -------------------------------------------

const RN_TAG_MAP: Record<string, string> = {
  svg: "Svg",
  g: "G",
  path: "Path",
  rect: "Rect",
  circle: "Circle",
  ellipse: "Ellipse",
  line: "Line",
  polygon: "Polygon",
  polyline: "Polyline",
  text: "Text",
  tspan: "TSpan",
  textpath: "TextPath",
  defs: "Defs",
  clippath: "ClipPath",
  mask: "Mask",
  use: "Use",
  image: "Image",
  symbol: "Symbol",
  pattern: "Pattern",
  lineargradient: "LinearGradient",
  radialgradient: "RadialGradient",
  stop: "Stop",
  filter: "Filter",
  foreignobject: "ForeignObject",
  marker: "Marker",
};

function resolveTagName(
  tag: string,
  reactNative: boolean,
  usedTags: Set<string>,
): string {
  if (!reactNative) return tag;
  const resolved =
    RN_TAG_MAP[tag.toLowerCase()] ?? tag.charAt(0).toUpperCase() + tag.slice(1);
  usedTags.add(resolved);
  return resolved;
}

// --- Serialization --------------------------------------------------------------------------

function sanitizeComponentName(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9_]/g, "");
  const pascal = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  if (!pascal || /^[0-9]/.test(pascal)) return `Icon${pascal}`;
  return pascal;
}

function nodeToJsx(
  node: SvgNode,
  options: ConvertOptions,
  depth: number,
  isRoot: boolean,
  usedTags: Set<string>,
): string {
  const indent = "  ".repeat(depth);

  if (node.type === "text") {
    return `${indent}${node.value}`;
  }

  const tag = resolveTagName(node.tag, options.reactNative, usedTags);

  const attrParts: string[] = [];
  for (const [name, value] of node.attrs) {
    if (name === "style") {
      attrParts.push(`style={${styleStringToObjectLiteral(value)}}`);
      continue;
    }
    const jsxName = convertAttributeName(name, options.stripXmlns);
    if (!jsxName) continue;
    attrParts.push(`${jsxName}=${quoteAttrValue(value)}`);
  }
  if (isRoot) attrParts.push("{...props}");

  const attrsString = attrParts.length > 0 ? ` ${attrParts.join(" ")}` : "";

  if (node.children.length === 0) {
    return `${indent}<${tag}${attrsString} />`;
  }

  const childrenJsx = node.children
    .map((child) => nodeToJsx(child, options, depth + 1, false, usedTags))
    .join("\n");

  return `${indent}<${tag}${attrsString}>\n${childrenJsx}\n${indent}</${tag}>`;
}

// --- Public API ------------------------------------------------------------------------------

export function convertSvgToComponent(
  rawSvg: string,
  options: ConvertOptions,
  lang: "vi" | "en" = "en",
): ConvertResult {
  const isVi = lang === "vi";
  const trimmed = rawSvg.trim();
  if (!trimmed) return { code: "" };

  const { root, error } = parseSvgMarkup(trimmed, lang);
  if (!root || error) {
    return {
      code: "",
      error:
        error ??
        (isVi ? "Không thể phân tích mã SVG." : "Unable to parse SVG markup."),
    };
  }

  const componentName = sanitizeComponentName(options.componentName || "Icon");
  const usedTags = new Set<string>();
  const bodyJsx = nodeToJsx(root, options, 2, true, usedTags);

  const propsType = options.reactNative
    ? "SvgProps"
    : "SVGProps<SVGSVGElement>";
  const interfaceName = `${componentName}Props`;

  const importLines: string[] = [];
  if (options.reactNative) {
    usedTags.delete("Svg");
    const named = [
      ...(options.typescript ? ["SvgProps"] : []),
      ...Array.from(usedTags).sort(),
    ];
    importLines.push(
      named.length > 0
        ? `import Svg, { ${named.join(", ")} } from "react-native-svg";`
        : `import Svg from "react-native-svg";`,
    );
  } else if (options.typescript) {
    importLines.push(`import type { SVGProps } from "react";`);
  }

  const bodyLines: string[] = [];
  if (options.typescript) {
    bodyLines.push(
      `export interface ${interfaceName} extends ${propsType} {}`,
      "",
    );
    bodyLines.push(
      `export function ${componentName}(props: ${interfaceName}) {`,
    );
  } else {
    bodyLines.push(`export function ${componentName}(props: any) {`);
  }
  bodyLines.push(
    "  return (",
    bodyJsx,
    "  );",
    "}",
    "",
    `export default ${componentName};`,
  );

  const code = [
    ...importLines,
    importLines.length > 0 ? "" : null,
    ...bodyLines,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  return { code };
}

export function isValidSvgMarkup(rawSvg: string): boolean {
  return /<svg[\s\S]*<\/svg>|<svg[^>]*\/>/i.test(rawSvg.trim());
}
