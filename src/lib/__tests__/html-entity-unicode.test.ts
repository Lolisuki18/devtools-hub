import { describe, expect, it } from "vitest";

import { EXAMPLE_TEXT, NAMED_ENTITIES, convert, decodeHtml, escapeUnicode, inspectCharacters, unescapeUnicode } from "../html-entity-unicode-utils";

describe("HTML entities", () => {
  it("has the 96 Latin-1 names in the right places", () => {
    expect(NAMED_ENTITIES.nbsp).toBe(160);
    expect(NAMED_ENTITIES.copy).toBe(169);
    expect(NAMED_ENTITIES.eacute).toBe(233);
    expect(NAMED_ENTITIES.yuml).toBe(255);
    expect(Object.values(NAMED_ENTITIES).filter((v) => v >= 160 && v <= 255)).toHaveLength(96);
  });

  it("always escapes the five markup characters", () => {
    expect(convert(`<a href="x">Tom & 'Jerry'</a>`, "encode", "html-minimal")).toBe("&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;");
  });

  it("encodes non-ASCII as names, decimal or hex references", () => {
    expect(convert("café © €", "encode", "html-named")).toBe("caf&eacute; &copy; &euro;");
    expect(convert("café 世", "encode", "html-named")).toBe("caf&eacute; &#x4E16;"); // no name: falls back to hex
    expect(convert("é😀", "encode", "html-dec")).toBe("&#233;&#128512;");
    expect(convert("é😀", "encode", "html-hex")).toBe("&#xE9;&#x1F600;");
  });

  it("can encode ASCII too and keeps line breaks", () => {
    expect(convert("a\nb", "encode", "html-hex", { onlyNonAscii: false })).toBe("&#x61;\n&#x62;");
  });

  it("decodes names, decimal and hex references and leaves unknown ones alone", () => {
    expect(decodeHtml("&lt;p&gt;caf&eacute; &#233; &#xE9; &#x1F600; &unknown; &amp;amp;")).toBe("<p>café é é 😀 &unknown; &amp;");
    expect(decodeHtml("&AMP; &Eacute;")).toBe("&AMP; É"); // names are case sensitive
  });

  it("rejects invalid code points", () => {
    expect(decodeHtml("&#0;")).toBe("\uFFFD");
    expect(decodeHtml("&#xD800;")).toBe("&#xD800;");
    expect(decodeHtml("&#x110000;")).toBe("&#x110000;");
  });

  it("round-trips arbitrary text through every HTML format", () => {
    for (const format of ["html-minimal", "html-named", "html-dec", "html-hex"] as const) {
      expect(convert(convert(EXAMPLE_TEXT, "encode", format), "decode", format)).toBe(EXAMPLE_TEXT);
    }
  });
});

describe("Unicode escapes", () => {
  it("escapes only non-ASCII by default, per format", () => {
    expect(escapeUnicode("a é 😀", "js")).toBe("a \\u00E9 \\uD83D\\uDE00");
    expect(escapeUnicode("a é 😀", "es6")).toBe("a \\u{E9} \\u{1F600}");
    expect(escapeUnicode("a é 😀", "python")).toBe("a \\u00E9 \\U0001F600");
    expect(escapeUnicode("a é 😀", "percent-u")).toBe("a %u00E9 %uD83D%uDE00");
    expect(escapeUnicode("a é", "css")).toBe("a \\E9 ");
  });

  it("can escape ASCII too but keeps tabs and newlines", () => {
    expect(escapeUnicode("A\n", "js", { onlyNonAscii: false })).toBe("\\u0041\n");
  });

  it("decodes every notation and rejoins surrogate pairs", () => {
    expect(unescapeUnicode("\\u00E9 \\u{1F600} \\uD83D\\uDE00 \\U0001F600 %u00e9 \\x41")).toBe("é 😀 😀 😀 é A");
  });

  it("leaves malformed escapes alone", () => {
    expect(unescapeUnicode("\\u12 \\u{110000} \\xZZ")).toBe("\\u12 \\u{110000} \\xZZ");
  });

  it("reads CSS escapes only in css mode, so \\data is not mangled elsewhere", () => {
    expect(unescapeUnicode("\\E9 t\\E9\\1F600 x", "css")).toBe("été😀x");
    expect(unescapeUnicode("\\data")).toBe("\\data");
  });

  it("round-trips through every Unicode format", () => {
    const text = "Xin chào – 世界 😀 \\ done";
    for (const format of ["js", "es6", "python", "percent-u", "css"] as const) {
      expect(convert(convert(text, "encode", format), "decode", format)).toBe(text);
    }
  });
});

describe("inspectCharacters", () => {
  it("shows code point, UTF-16 and UTF-8 for each character and caps the list", () => {
    const { rows } = inspectCharacters("é😀");
    expect(rows[0]).toEqual({ char: "é", codePoint: "U+00E9", utf16: "00E9", utf8: "C3 A9" });
    expect(rows[1]).toEqual({ char: "😀", codePoint: "U+1F600", utf16: "D83D DE00", utf8: "F0 9F 98 80" });
    expect(inspectCharacters("x".repeat(100), 10)).toMatchObject({ truncated: true });
  });
});
