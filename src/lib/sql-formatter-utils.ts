export const SQL_DIALECTS = [
  { id: "sql", label: "Standard SQL" },
  { id: "postgresql", label: "PostgreSQL" },
  { id: "mysql", label: "MySQL" },
  { id: "mariadb", label: "MariaDB" },
  { id: "sqlite", label: "SQLite" },
  { id: "transactsql", label: "SQL Server (T-SQL)" },
  { id: "plsql", label: "Oracle (PL/SQL)" },
  { id: "bigquery", label: "BigQuery" },
  { id: "snowflake", label: "Snowflake" },
  { id: "redshift", label: "Amazon Redshift" },
  { id: "spark", label: "Spark SQL" },
  { id: "trino", label: "Trino / Presto" },
] as const;

export type SqlDialect = (typeof SQL_DIALECTS)[number]["id"];
export type KeywordCase = "upper" | "lower" | "preserve";

export interface SqlFormatOptions {
  dialect: SqlDialect;
  keywordCase: KeywordCase;
  /** Spaces per indent level (2 or 4), or "tab". */
  indent: 2 | 4 | "tab";
  /** Blank lines between statements. */
  linesBetweenQueries: number;
  /** Keep short parenthesised lists on one line when they fit in this many characters. */
  expressionWidth: number;
}

export const DEFAULT_SQL_OPTIONS: SqlFormatOptions = {
  dialect: "postgresql",
  keywordCase: "upper",
  indent: 2,
  linesBetweenQueries: 1,
  expressionWidth: 60,
};

export type SqlFormatResult = { ok: true; output: string } | { ok: false; message: string };

/**
 * Beautifies SQL. The `sql-formatter` library (~100 KB) is imported on demand so it never lands in a page's
 * initial bundle.
 */
export async function formatSql(sql: string, options: SqlFormatOptions): Promise<SqlFormatResult> {
  if (!sql.trim()) return { ok: true, output: "" };
  try {
    const { format } = await import("sql-formatter");
    const output = format(sql, {
      language: options.dialect,
      keywordCase: options.keywordCase,
      useTabs: options.indent === "tab",
      tabWidth: options.indent === "tab" ? 2 : options.indent,
      linesBetweenQueries: options.linesBetweenQueries,
      expressionWidth: options.expressionWidth,
    });
    return { ok: true, output };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * Collapses SQL to the shortest readable single line: strips comments and squeezes whitespace, while leaving string
 * literals, quoted identifiers (`"x"`, `` `x` ``, `[x]`) and their contents untouched.
 */
export function minifySql(sql: string): string {
  let out = "";
  let i = 0;
  let pendingSpace = false;
  const push = (chunk: string) => {
    if (pendingSpace && out && !out.endsWith("(") && !/^[),;]/.test(chunk)) out += " ";
    pendingSpace = false;
    out += chunk;
  };

  while (i < sql.length) {
    const c = sql[i];
    const next = sql[i + 1];
    if (c === "-" && next === "-") {
      while (i < sql.length && sql[i] !== "\n") i++;
      pendingSpace = true;
    } else if (c === "/" && next === "*") {
      const end = sql.indexOf("*/", i + 2);
      i = end < 0 ? sql.length : end + 2;
      pendingSpace = true;
    } else if (c === "'" || c === '"' || c === "`" || c === "[") {
      const close = c === "[" ? "]" : c;
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === close) {
          if (close !== "]" && sql[j + 1] === close) {
            j += 2; // doubled quote is an escaped quote
            continue;
          }
          break;
        }
        if (c === "'" && sql[j] === "\\") j++; // MySQL-style backslash escape
        j++;
      }
      push(sql.slice(i, j + 1));
      i = j + 1;
    } else if (/\s/.test(c)) {
      pendingSpace = true;
      i++;
    } else {
      let j = i;
      while (j < sql.length && !/[\s'"`[]/.test(sql[j]) && !(sql[j] === "-" && sql[j + 1] === "-") && !(sql[j] === "/" && sql[j + 1] === "*")) j++;
      push(sql.slice(i, j === i ? i + 1 : j));
      i = j === i ? i + 1 : j;
    }
  }
  return out.trim();
}

/** Rough statement count (semicolons outside quotes), for the status bar. */
export function countStatements(sql: string): number {
  const min = minifySql(sql);
  if (!min) return 0;
  let count = 0;
  let quote: string | null = null;
  let hasContent = false;
  for (let i = 0; i < min.length; i++) {
    const c = min[i];
    if (quote) {
      if (c === quote) quote = null;
      continue;
    }
    if (c === "'" || c === '"' || c === "`") {
      quote = c;
      hasContent = true;
    } else if (c === ";") {
      if (hasContent) count++;
      hasContent = false;
    } else if (!/\s/.test(c)) hasContent = true;
  }
  return hasContent ? count + 1 : count;
}
