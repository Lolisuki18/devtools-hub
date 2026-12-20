"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Copy, Eraser, FlaskConical, type LucideIcon } from "lucide-react";

import { STRINGS } from "./sql-formatter.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { DownloadButton } from "@/components/shared/download-button";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { useTextFileDrop } from "@/lib/use-file-drop";
import hljs from "@/lib/highlight";
import {
  DEFAULT_SQL_OPTIONS,
  SQL_DIALECTS,
  countStatements,
  formatSql,
  minifySql,
  type KeywordCase,
  type SqlDialect,
  type SqlFormatOptions,
  type SqlFormatResult,
} from "@/lib/sql-formatter-utils";

interface SqlFormatterProps {
  icon: LucideIcon;
}

const SAMPLE_SQL = `-- Top customers by revenue in 2024
select c.id,c.name,sum(o.total) as revenue,count(*) as orders from customers c join orders o on o.customer_id=c.id
where o.created_at >= '2024-01-01' and o.status in ('paid','shipped') group by c.id,c.name
having sum(o.total)>1000 order by revenue desc limit 10;`;

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function SqlFormatter({ icon }: SqlFormatterProps) {
  const { dict } = useLanguage();
  const t = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [input, setInput] = useState(SAMPLE_SQL);
  const [mode, setMode] = useState<"beautify" | "minify">("beautify");
  const [options, setOptions] = useState<SqlFormatOptions>(DEFAULT_SQL_OPTIONS);
  const [formatted, setFormatted] = useState<{ input: string; options: SqlFormatOptions; result: SqlFormatResult } | null>(null);

  const fileDrop = useTextFileDrop((text) => setInput(text));

  // The formatter library loads lazily, so beautifying is async; minifying is synchronous and library-free.
  useEffect(() => {
    if (mode !== "beautify") return;
    let cancelled = false;
    const id = setTimeout(() => {
      void formatSql(input, options).then((result) => {
        if (!cancelled) setFormatted({ input, options, result });
      });
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [input, options, mode]);

  const minified = useMemo(() => (mode === "minify" ? minifySql(input) : ""), [mode, input]);
  const pending = mode === "beautify" && !!input.trim() && (formatted?.input !== input || formatted?.options !== options);
  const failure = mode === "beautify" && !pending && formatted?.result.ok === false ? formatted.result.message : null;
  const output = mode === "minify" ? minified : formatted?.result.ok ? formatted.result.output : "";

  const highlighted = useMemo(() => {
    if (!output) return "";
    try {
      return hljs.highlight(output, { language: "sql" }).value;
    } catch {
      return escapeHtml(output);
    }
  }, [output]);

  const set = <K extends keyof SqlFormatOptions>(key: K, value: SqlFormatOptions[K]) => setOptions((o) => ({ ...o, [key]: value }));

  const statementCount = useMemo(() => countStatements(input), [input]);
  const savedPercent = input.length > 0 && mode === "minify" ? Math.max(0, Math.round((1 - minified.length / input.length) * 100)) : 0;

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton onHandoff={(text) => setInput(text)}
            persistKey="sql-formatter"
            value={{ input, mode, options }}
            apply={(s) => {
              if (typeof s?.input === "string") setInput(s.input);
              if (s?.mode === "beautify" || s?.mode === "minify") setMode(s.mode);
              if (s?.options) setOptions({ ...DEFAULT_SQL_OPTIONS, ...s.options } as SqlFormatOptions);
            }}
          />
          <Button variant="outline" size="sm" onClick={() => setInput(SAMPLE_SQL)} className="gap-1.5">
            <FlaskConical className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{t.sample}</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => copy(output)} disabled={!output} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.copy}</span>
          </Button>
          <DownloadButton content={output} filename="query.sql" mime="application/sql" />
          <Button variant="ghost" size="sm" onClick={() => setInput("")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          <span suppressHydrationWarning>
            {input.length.toLocaleString("en-US")} {dict.common.chars}
          </span>
          <span>{fmt(t.statements, { count: statementCount })}</span>
          {output && <span>{fmt(t.lines, { count: output.split("\n").length })}</span>}
          {mode === "minify" && savedPercent > 0 && <span className="text-emerald-700 dark:text-emerald-400">{fmt(t.saved, { percent: savedPercent })}</span>}
          {failure && <span className="font-medium text-destructive">{t.formatFailed}</span>}
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <div className="flex shrink-0 flex-wrap items-end gap-x-4 gap-y-3 rounded-lg border border-border bg-card/40 px-3 py-2.5">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-muted-foreground">{t.modeLabel}</span>
            <SegmentedControl
              value={mode}
              onChange={setMode}
              label={t.modeLabel}
              options={[
                { value: "beautify", label: t.beautify },
                { value: "minify", label: t.minify },
              ]}
            />
          </div>
          {mode === "beautify" && (
            <>
              <div className="flex flex-col gap-1">
                <label htmlFor="sqlf-dialect" className="text-[11px] font-medium text-muted-foreground">
                  {t.dialect}
                </label>
                <select
                  id="sqlf-dialect"
                  value={options.dialect}
                  onChange={(e) => set("dialect", e.target.value as SqlDialect)}
                  className="h-8 rounded-md border border-input bg-background px-2.5 text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {SQL_DIALECTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-muted-foreground">{t.keywordCase}</span>
                <SegmentedControl
                  value={options.keywordCase}
                  onChange={(v: KeywordCase) => set("keywordCase", v)}
                  label={t.keywordCase}
                  role="radiogroup"
                  options={[
                    { value: "upper", label: t.upper },
                    { value: "lower", label: t.lower },
                    { value: "preserve", label: t.preserve },
                  ]}
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-muted-foreground">{t.indent}</span>
                <SegmentedControl
                  value={String(options.indent)}
                  onChange={(v) => set("indent", v === "tab" ? "tab" : (Number(v) as 2 | 4))}
                  label={t.indent}
                  role="radiogroup"
                  options={[
                    { value: "2", label: "2" },
                    { value: "4", label: "4" },
                    { value: "tab", label: t.tab },
                  ]}
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-muted-foreground">{t.blankLines}</span>
                <SegmentedControl
                  value={options.linesBetweenQueries}
                  onChange={(v) => set("linesBetweenQueries", v)}
                  label={t.blankLines}
                  role="radiogroup"
                  options={[
                    { value: 0, label: "0" },
                    { value: 1, label: "1" },
                    { value: 2, label: "2" },
                  ]}
                />
              </div>
            </>
          )}
        </div>

        <div className="grid min-h-[320px] flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
          <section className="flex min-h-[240px] flex-col gap-1.5">
            <label htmlFor="sqlf-input" className="text-xs font-semibold text-foreground">
              {t.input}
            </label>
            <textarea
              {...fileDrop}
              id="sqlf-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder={t.placeholder}
              className="min-h-[240px] w-full flex-1 resize-none rounded-lg border border-input bg-background p-3 font-mono text-xs leading-relaxed outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </section>
          <section className="flex min-h-[240px] flex-col gap-1.5" aria-live="polite">
            <h3 className="text-xs font-semibold text-foreground">{t.output}</h3>
            <div className="min-h-[240px] flex-1 overflow-auto rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-xs leading-relaxed" tabIndex={0}>
              {failure ? (
                <div className="flex items-start gap-2 text-destructive">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold">{t.formatFailed}</p>
                    <p className="break-words whitespace-pre-wrap font-mono">{failure}</p>
                  </div>
                </div>
              ) : output ? (
                <pre className="whitespace-pre">
                  <code className="hljs" dangerouslySetInnerHTML={{ __html: highlighted }} />
                </pre>
              ) : (
                <p className="text-muted-foreground">{pending ? t.working : t.emptyHint}</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </ToolLayout>
  );
}
