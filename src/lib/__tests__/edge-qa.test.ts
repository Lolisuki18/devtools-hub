import { describe, expect, it } from "vitest";

import { loadEncoder, tokenizeText } from "../ai-tokenizer-utils";
import { generateCodeFromCurl, parseCurl } from "../curl-to-code-utils";
import { calculateDiff } from "../diff-utils";
import { DEFAULT_EF_CORE_OPTIONS as EF_OPTIONS, parseEFCoreEntities } from "../ef-core-to-sql-utils";
import { localizeError } from "../error-i18n";
import { formatJson, parseJsonLossless, rawNumber, safeParseJson } from "../json-utils";
import { DEFAULT_OPTIONS, generateSchemas } from "../json-to-zod-utils";
import { EXPLAIN_PRESETS, parseExplainPlan } from "../sql-explain-utils";
import { convertSvgToComponent, DEFAULT_CONVERT_OPTIONS } from "../svg-to-tsx-utils";
import { searchScore } from "../tool-search";

// Bugs found while trying every tool in a real browser (2026-12-22).

describe("lossless JSON", () => {
  it("keeps the digits of numbers JavaScript would rewrite", () => {
    const text = '{"id":12345678901234567890,"a":[1.0,-1.5e3,0.1,-0],"s":"12345678901234567890 \\" 1.0"}';
    expect(formatJson(text, 0)).toBe(text);
    expect(rawNumber((parseJsonLossless(text) as { id: string }).id)).toBe("12345678901234567890");
    expect((parseJsonLossless("[42]") as number[])[0]).toBe(42);
  });

  it("still reports syntax errors", () => {
    expect(() => formatJson("[1,]")).toThrow(SyntaxError);
    expect(safeParseJson('{"a":01}').success).toBe(false);
  });

  it("handles a very long string", () => {
    const text = JSON.stringify("x\\\"".repeat(500_000));
    expect(formatJson(text)).toBe(text);
  });
});

describe("AI tokenizer", () => {
  it("counts special markers as ordinary text", async () => {
    const enc = await loadEncoder("o200k_base");
    expect(tokenizeText("<|endoftext|> a", undefined, enc).tokenCount).toBeGreaterThan(1);
  });
});

describe("JSON to Zod / Yup", () => {
  const run = (value: unknown) => generateSchemas(JSON.stringify(value), DEFAULT_OPTIONS);

  it("reads every element of an array", () => {
    const { zod, yup } = run([{ k: 1 }, { k: 2, m: "z" }]);
    expect(zod).toContain("k: z.number(),");
    expect(zod).toContain("m: z.string().optional(),");
    expect(yup).toContain("k: yup.number().required(),");
    expect(yup).toContain("m: yup.string().optional(),");
  });

  it("handles null, mixed types and nested arrays", () => {
    expect(run([1, null]).zod).toContain("z.array(z.number().nullable())");
    expect(run([1, "a"]).zod).toContain("z.array(z.union([z.number(), z.string()]))");
    expect(run([1, "a"]).yup).toContain("yup.array().of(yup.mixed().required())");
    expect(run([1, null]).yup).toContain("yup.number().nullable().defined()");
    expect(run([[], [1]]).zod).toContain("z.array(z.array(z.number()))");
    expect(run({ a: [], b: null }).zod).toMatch(/a: z\.array\(z\.unknown\(\)\),\n {2}b: z\.null\(\)/);
  });

  it("only keeps a string format every sample has", () => {
    expect(run(["a@b.co", "c@d.co"]).zod).toContain("z.string().email()");
    expect(run(["a@b.co", "x"]).zod).toContain("z.array(z.string())");
  });
});

describe("text diff", () => {
  const stats = (a: string, b: string, ignoreWhitespace: boolean) =>
    calculateDiff(a, b, { viewMode: "split", granularity: "words", ignoreWhitespace, caseSensitive: true }).stats;

  it("does not mark the last line as changed when one is added after it", () => {
    expect(stats("a\nb", "a\nb\nc", false)).toMatchObject({ added: 1, removed: 0, unchanged: 2 });
  });

  it("ignores runs of spaces inside a line only when asked", () => {
    expect(stats("a  b", "a b", true).isIdentical).toBe(true);
    expect(stats("a  b", "a b", false).isIdentical).toBe(false);
    expect(stats("ab", "a b", true).isIdentical).toBe(false);
  });
});

describe("EF Core to SQL", () => {
  const tables = (code: string) => parseEFCoreEntities(code, EF_OPTIONS).entities.map((e) => [e.tableName, e.columns.length]);

  it("accepts classes written on one line", () => {
    expect(tables("public class A { public int Id { get; set; } } public class B { public int Id { get; set; } public long AId { get; set; } }").map((t) => t[1])).toEqual([1, 2]);
  });

  it("keeps the properties written after a method, and braces inside strings", () => {
    const code = 'public class A\n{\n  public int Id { get; set; } \n  public string S { get; set; } = "}";\n  public void M()\n  {\n    Id = 1;\n  }\n  public bool B { get; set; }\n}';
    expect(tables(code)[0][1]).toBe(3);
  });
});

describe("SQL Explain", () => {
  it("rejects text that is not a plan and accepts real ones", () => {
    expect(() => parseExplainPlan("khong phai plan")).toThrow("No execution plan nodes");
    for (const preset of EXPLAIN_PRESETS) expect(() => parseExplainPlan(preset.query)).not.toThrow();
    expect(parseExplainPlan("Seq Scan on users").rootNode.nodeType).toBe("Seq Scan");
    expect(parseExplainPlan(" QUERY PLAN\n------------\n Limit  (cost=0.00..1.00 rows=1 width=4)\n(1 row)").rootNode.nodeType).toBe("Limit");
  });
});

describe("cURL short options", () => {
  it("splits glued options", () => {
    expect(parseCurl("curl -XPUT https://x.com/a").method).toBe("PUT");
    const all = parseCurl("curl -sSkXPOST -Hfoo:bar -d'a=1' https://x.com/a");
    expect(all).toMatchObject({ method: "POST", insecure: true, body: "a=1", url: "https://x.com/a" });
    expect(all.headers.foo).toBe("bar");
  });

  it("leaves a value that looks like an option alone", () => {
    expect(parseCurl("curl -d -Xfoo https://x.com/a").body).toBe("-Xfoo");
  });

  it("keeps big numbers in the generated body", () => {
    const parsed = parseCurl("curl https://x.com/a -d '{\"id\":12345678901234567890}'");
    for (const target of ["csharp-httpclient", "python-requests", "dart-dio"] as const) expect(generateCodeFromCurl(parsed, target)).toContain("12345678901234567890");
  });
});

describe("SVG to TSX", () => {
  it("drops scripts and inline handlers", () => {
    const { code } = convertSvgToComponent('<svg onload="x()"><script>alert(1)</script><path onclick="x()" d="M0 0"/></svg>', DEFAULT_CONVERT_OPTIONS);
    expect(code).not.toMatch(/script|alert|onclick|onload/i);
    expect(code).toContain('<path d="M0 0" />');
  });
});

describe("palette ranking", () => {
  it("puts a name match above keywords, and those above the description", () => {
    expect(searchScore("mat khau", ["Tạo mật khẩu", "", "secret"])).toBe(1);
    expect(searchScore("mat khau", ["HMAC", "", "mật khẩu"])).toBe(0.8);
    expect(searchScore("mat khau", ["HMAC", "khóa hoặc mật khẩu"])).toBe(0.5);
    expect(searchScore("mat khau", ["Kiểm tra JSON", "Phân tích JSON"])).toBe(0);
  });
});

describe("regex errors", () => {
  it.each(["(abc", "a)", "[a", "*", "[z-a]", "a{2,1}"])("translates the error of %s", (pattern) => {
    let message = "";
    try {
      new RegExp(pattern);
    } catch (e) {
      message = (e as Error).message;
    }
    const vi = localizeError(message, "vi");
    expect(vi).toContain("Biểu thức chính quy không hợp lệ");
    expect(vi).not.toMatch(/Unterminated|Unmatched|Nothing|Range|numbers/);
  });
});
