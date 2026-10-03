import { describe, expect, it } from "vitest";
import { DEFAULT_SQL_OPTIONS, countStatements, formatSql, minifySql } from "../sql-formatter-utils";

describe("sql-formatter-utils", () => {
  it("beautifies with upper-case keywords by default", async () => {
    const result = await formatSql("select a,b from t where x=1 and y=2", DEFAULT_SQL_OPTIONS);
    expect(result).toEqual({ ok: true, output: "SELECT\n  a,\n  b\nFROM\n  t\nWHERE\n  x = 1\n  AND y = 2" });
  });

  it("honours keyword case, indent width and tabs", async () => {
    const lower = await formatSql("SELECT a FROM t", { ...DEFAULT_SQL_OPTIONS, keywordCase: "lower", indent: 4 });
    expect(lower).toEqual({ ok: true, output: "select\n    a\nfrom\n    t" });
    const tabs = await formatSql("SELECT a FROM t", { ...DEFAULT_SQL_OPTIONS, indent: "tab" });
    expect(tabs.ok && tabs.output).toContain("\n\ta");
  });

  it("separates statements with the requested number of blank lines", async () => {
    const result = await formatSql("select 1; select 2", { ...DEFAULT_SQL_OPTIONS, linesBetweenQueries: 2 });
    expect(result.ok && result.output).toBe("SELECT\n  1;\n\n\nSELECT\n  2");
  });

  it("formats dialect-specific syntax", async () => {
    const result = await formatSql("select data->>'a' as v from t", { ...DEFAULT_SQL_OPTIONS, dialect: "postgresql" });
    expect(result.ok && result.output).toContain("data ->> 'a'");
  });

  it("returns empty output for blank input", async () => {
    expect(await formatSql("   \n ", DEFAULT_SQL_OPTIONS)).toEqual({ ok: true, output: "" });
  });

  it("reports a syntax error instead of throwing", async () => {
    const result = await formatSql("select 'unterminated", DEFAULT_SQL_OPTIONS);
    expect(result.ok).toBe(false);
  });

  describe("minifySql", () => {
    it("collapses whitespace and strips comments", () => {
      expect(minifySql("SELECT  a ,\n  b\nFROM t -- trailing\nWHERE x = 1 /* why */ AND y = 2")).toBe("SELECT a, b FROM t WHERE x = 1 AND y = 2");
    });

    it("never touches string literals or quoted identifiers", () => {
      const sql = `SELECT 'a   --  b', "my   col", \`x  y\`, [z  w] FROM t WHERE s = 'it''s  ok'`;
      expect(minifySql(sql)).toBe(`SELECT 'a   --  b', "my   col", \`x  y\`, [z  w] FROM t WHERE s = 'it''s  ok'`);
    });

    it("keeps parentheses tight", () => {
      expect(minifySql("SELECT count ( * ) FROM t WHERE id IN ( 1 , 2 )")).toBe("SELECT count (*) FROM t WHERE id IN (1, 2)");
    });

    it("handles unterminated comments and quotes without hanging", () => {
      expect(minifySql("SELECT 1 /* open")).toBe("SELECT 1");
      expect(minifySql("SELECT 'open")).toBe("SELECT 'open");
    });
  });

  it("counts statements, ignoring semicolons in strings", () => {
    expect(countStatements("")).toBe(0);
    expect(countStatements("select 1")).toBe(1);
    expect(countStatements("select 1; select ';'; ")).toBe(2);
    expect(countStatements("select 1;;")).toBe(1);
  });
});
