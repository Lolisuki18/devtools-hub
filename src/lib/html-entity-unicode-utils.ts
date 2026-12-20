/**
 * HTML entity and Unicode escape conversion. Pure functions, no DOM: `innerHTML`/`DOMParser` would make decoding
 * depend on the browser and could run markup that was only meant to be converted.
 */

export type EscapeFormat = "html-minimal" | "html-named" | "html-dec" | "html-hex" | "js" | "es6" | "python" | "percent-u" | "css";
export type Direction = "encode" | "decode";

export const ESCAPE_FORMATS: readonly EscapeFormat[] = ["html-minimal", "html-named", "html-dec", "html-hex", "js", "es6", "python", "percent-u", "css"];

// ---- named entities ------------------------------------------------------------------------------------------------

const LATIN1_NAMES =
  "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest " +
  "Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig " +
  "agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml";

/** name -> code point. Latin-1 (160-255) plus the punctuation, arrows and Greek letters people actually meet. */
export const NAMED_ENTITIES: Readonly<Record<string, number>> = (() => {
  const map: Record<string, number> = { amp: 38, lt: 60, gt: 62, quot: 34, apos: 39 };
  LATIN1_NAMES.split(" ").forEach((name, i) => (map[name] = 160 + i));
  Object.assign(map, {
    OElig: 338, oelig: 339, Scaron: 352, scaron: 353, Yuml: 376, fnof: 402, circ: 710, tilde: 732,
    ensp: 8194, emsp: 8195, thinsp: 8201, zwnj: 8204, zwj: 8205, lrm: 8206, rlm: 8207,
    ndash: 8211, mdash: 8212, lsquo: 8216, rsquo: 8217, sbquo: 8218, ldquo: 8220, rdquo: 8221, bdquo: 8222,
    dagger: 8224, Dagger: 8225, bull: 8226, hellip: 8230, permil: 8240, prime: 8242, Prime: 8243, lsaquo: 8249, rsaquo: 8250,
    euro: 8364, trade: 8482, larr: 8592, uarr: 8593, rarr: 8594, darr: 8595, harr: 8596,
    forall: 8704, part: 8706, exist: 8707, empty: 8709, nabla: 8711, isin: 8712, sum: 8721, minus: 8722, radic: 8730,
    infin: 8734, and: 8743, or: 8744, cap: 8745, cup: 8746, int: 8747, asymp: 8776, ne: 8800, equiv: 8801, le: 8804, ge: 8805,
    hearts: 9829, spades: 9824, clubs: 9827, diams: 9830,
    Alpha: 913, Beta: 914, Gamma: 915, Delta: 916, Sigma: 931, Omega: 937,
    alpha: 945, beta: 946, gamma: 947, delta: 948, epsilon: 949, lambda: 955, mu: 956, pi: 960, sigma: 963, tau: 964, phi: 966, omega: 969,
  });
  return map;
})();

const NAME_BY_CODE_POINT: ReadonlyMap<number, string> = new Map(Object.entries(NAMED_ENTITIES).map(([name, cp]) => [cp, name]));

const MINIMAL: Readonly<Record<string, string>> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const hex = (n: number, width = 1) => n.toString(16).toUpperCase().padStart(width, "0");
const isScalar = (cp: number) => cp >= 0 && cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff);

export interface EncodeOptions {
  /** Leave printable ASCII untouched in the Unicode escape formats (the usual wish). */
  onlyNonAscii: boolean;
}

export const DEFAULT_OPTIONS: EncodeOptions = { onlyNonAscii: true };

function encodeHtml(text: string, format: "html-minimal" | "html-named" | "html-dec" | "html-hex", options: EncodeOptions): string {
  let out = "";
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if (MINIMAL[ch]) out += MINIMAL[ch];
    else if (format === "html-minimal" || cp === 9 || cp === 10 || cp === 13) out += ch;
    else if (cp < 0x80 && options.onlyNonAscii) out += ch;
    else if (format === "html-named" && NAME_BY_CODE_POINT.has(cp)) out += `&${NAME_BY_CODE_POINT.get(cp)};`;
    else out += format === "html-dec" ? `&#${cp};` : `&#x${hex(cp)};`;
  }
  return out;
}

const ENTITY_RE = /&(?:#[xX]([0-9a-fA-F]{1,6})|#(\d{1,7})|([A-Za-z][A-Za-z0-9]*));/g;

export function decodeHtml(text: string): string {
  return text.replace(ENTITY_RE, (whole, h: string | undefined, d: string | undefined, name: string | undefined) => {
    if (name !== undefined) {
      const cp = NAMED_ENTITIES[name];
      return cp === undefined ? whole : String.fromCodePoint(cp);
    }
    const cp = h !== undefined ? parseInt(h, 16) : parseInt(d!, 10);
    if (cp === 0) return "�"; // the HTML spec maps &#0; to the replacement character
    return isScalar(cp) ? String.fromCodePoint(cp) : whole;
  });
}

// ---- Unicode escapes -----------------------------------------------------------------------------------------------

function escapeCodePoint(ch: string, format: Exclude<EscapeFormat, `html-${string}`>): string {
  const cp = ch.codePointAt(0)!;
  const units = () => Array.from({ length: ch.length }, (_, i) => ch.charCodeAt(i));
  switch (format) {
    case "js":
      return units().map((u) => `\\u${hex(u, 4)}`).join("");
    case "es6":
      return `\\u{${hex(cp)}}`;
    case "python":
      return cp <= 0xffff ? `\\u${hex(cp, 4)}` : `\\U${hex(cp, 8)}`;
    case "percent-u":
      return units().map((u) => `%u${hex(u, 4)}`).join("");
    case "css":
      // A CSS escape ends at the first non-hex character and swallows one space after it, so adding a space is always safe.
      return `\\${hex(cp)} `;
  }
}

export function escapeUnicode(text: string, format: Exclude<EscapeFormat, `html-${string}`>, options: EncodeOptions = DEFAULT_OPTIONS): string {
  let out = "";
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    // Tabs and line breaks stay readable; with "only non-ASCII" so does everything else in ASCII.
    out += cp === 9 || cp === 10 || cp === 13 || (cp < 0x80 && options.onlyNonAscii) ? ch : escapeCodePoint(ch, format);
  }
  return out;
}

const UNESCAPE_RE = /\\u\{([0-9a-fA-F]{1,6})\}|\\u([0-9a-fA-F]{4})|\\U([0-9a-fA-F]{8})|%u([0-9a-fA-F]{4})|\\x([0-9a-fA-F]{2})/g;
const CSS_RE = /\\([0-9a-fA-F]{1,6})(?:\r\n|[ \t\r\n\f])?/g;

/** Reads JS (`\uXXXX`, `\u{...}`, `\xHH`), Python (`\UXXXXXXXX`) and `%uXXXX` escapes; surrogate pairs rejoin on their own. */
export function unescapeUnicode(text: string, format?: EscapeFormat): string {
  if (format === "css") {
    return text.replace(CSS_RE, (whole, h: string) => {
      const cp = parseInt(h, 16);
      return isScalar(cp) && cp !== 0 ? String.fromCodePoint(cp) : "�";
    });
  }
  return text.replace(UNESCAPE_RE, (whole, es6?: string, u4?: string, u8?: string, pct?: string, x2?: string) => {
    const digits = es6 ?? u4 ?? u8 ?? pct ?? x2!;
    const cp = parseInt(digits, 16);
    if (cp > 0x10ffff) return whole;
    // keep a lone surrogate as a code unit so a following \uDE00 can still pair with it
    return cp >= 0xd800 && cp <= 0xdfff ? String.fromCharCode(cp) : String.fromCodePoint(cp);
  });
}

// ---- entry point ---------------------------------------------------------------------------------------------------

export function convert(input: string, direction: Direction, format: EscapeFormat, options: EncodeOptions = DEFAULT_OPTIONS): string {
  if (direction === "decode") return format.startsWith("html-") ? decodeHtml(input) : unescapeUnicode(input, format);
  if (format.startsWith("html-")) return encodeHtml(input, format as "html-minimal" | "html-named" | "html-dec" | "html-hex", options);
  return escapeUnicode(input, format as Exclude<EscapeFormat, `html-${string}`>, options);
}

export interface CharInfo {
  char: string;
  codePoint: string;
  utf16: string;
  utf8: string;
}

/** Inspector rows (capped) so people can see what a character is made of. */
export function inspectCharacters(text: string, limit = 64): { rows: CharInfo[]; truncated: boolean } {
  const rows: CharInfo[] = [];
  let count = 0;
  for (const ch of text) {
    if (count++ >= limit) return { rows, truncated: true };
    const cp = ch.codePointAt(0)!;
    rows.push({
      char: ch,
      codePoint: `U+${hex(cp, 4)}`,
      utf16: Array.from({ length: ch.length }, (_, i) => hex(ch.charCodeAt(i), 4)).join(" "),
      utf8: Array.from(new TextEncoder().encode(ch), (b) => hex(b, 2)).join(" "),
    });
  }
  return { rows, truncated: false };
}

export const EXAMPLE_TEXT = `<a href="/tìm?q=café & trà">Xin chào – 世界 😀 © 2026</a>`;
