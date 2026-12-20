"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, FileJson, type LucideIcon } from "lucide-react";

import { STRINGS } from "./json-path-tester.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { useCopy } from "@/lib/use-copy";
import { JsonPathError, queryJsonPath, type QueryResult } from "@/lib/json-path-tester-utils";

interface JsonPathTesterProps {
  icon: LucideIcon;
}

const SAMPLE_JSON = JSON.stringify(
  {
    store: {
      book: [
        { category: "reference", author: "Nigel Rees", title: "Sayings of the Century", price: 8.95 },
        { category: "fiction", author: "Evelyn Waugh", title: "Sword of Honour", price: 12.99 },
        { category: "fiction", author: "Herman Melville", title: "Moby Dick", isbn: "0-553-21311-3", price: 8.99 },
      ],
      bicycle: { color: "red", price: 19.95 },
    },
  },
  null,
  2
);

const EXAMPLES = ["$.store.book[*].author", "$..price", "$.store.book[?(@.price < 10)].title", "$.store.book[-1:]", "$..book[?(@.isbn)]"];

type Outcome = { kind: "empty" } | { kind: "jsonError"; message: string } | { kind: "pathError"; message: string; position: number } | { kind: "ok"; result: QueryResult };

function evaluate(json: string, expression: string): Outcome {
  if (!json.trim()) return { kind: "empty" };
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch (e) {
    return { kind: "jsonError", message: e instanceof Error ? e.message : String(e) };
  }
  try {
    return { kind: "ok", result: queryJsonPath(data, expression || "$") };
  } catch (e) {
    if (e instanceof JsonPathError) return { kind: "pathError", message: e.message, position: e.position };
    throw e;
  }
}

export function JsonPathTester({ icon }: JsonPathTesterProps) {
  const { dict, language } = useLanguage();
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [json, setJson] = useState("");
  const [expression, setExpression] = useState("$");
  const outcome = useMemo(() => evaluate(json, expression), [json, expression]);

  const pretty = (value: unknown) => JSON.stringify(value, null, 2) ?? String(value);
  const matches = outcome.kind === "ok" ? outcome.result.matches : [];

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <>
          <ShareButton onHandoff={(text) => setJson(text)}
            persistKey="json-path-tester"
            value={{ json, expression }}
            apply={(s) => {
              if (typeof s?.json === "string") setJson(s.json);
              if (typeof s?.expression === "string") setExpression(s.expression);
            }}
          />
          <Button variant="outline" size="sm" onClick={() => setJson(SAMPLE_JSON)} className="gap-1.5">
            <FileJson className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{ui.sample}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setJson("");
              setExpression("$");
            }}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={outcome.kind === "ok" ? <span className="font-mono">{fmt(ui.matchCount, { count: String(matches.length) })}</span> : undefined}
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex min-h-[240px] flex-col gap-2">
          <label htmlFor="json-path-json" className="text-xs font-semibold text-foreground">{ui.json}</label>
          <textarea
            id="json-path-json"
            placeholder={'{"store":{"book":[{"title":"A","price":8.9}]}}'}
            value={json}
            onChange={(e) => setJson(e.target.value)}
            spellCheck={false}
            className="min-h-0 flex-1 resize-none rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
          />
        </section>
        <section className="flex min-h-[240px] flex-col gap-2">
          <label htmlFor="json-path-expression" className="text-xs font-semibold text-foreground">{ui.expression}</label>
          <input
            id="json-path-expression"
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            className="rounded-lg border border-input bg-background p-2.5 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground">{ui.examples}:</span>
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setExpression(example)}
                className="rounded-md border border-border/80 bg-muted/30 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {example}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-foreground">{ui.results}</h3>
            {matches.length > 0 && (
              <Button variant="ghost" size="xs" onClick={() => copy(pretty(matches.map((m) => m.value)))} className="gap-1 text-muted-foreground hover:text-foreground">
                <Copy className="size-3" />
                {ui.copyAll}
              </Button>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-border/80 bg-muted/20 p-2 text-xs" aria-live="polite">
            {outcome.kind === "empty" && <p className="p-1 text-muted-foreground">{ui.emptyJson}</p>}
            {outcome.kind === "jsonError" && <p role="alert" className="p-1 text-red-500">{fmt(ui.invalidJson, { message: localizeError(outcome.message, language) })}</p>}
            {outcome.kind === "pathError" && (
              <div role="alert" className="p-1 text-red-500">
                <p>{fmt(ui.invalidPath, { message: localizeError(outcome.message, language), position: String(outcome.position) })}</p>
                <pre className="mt-1 overflow-x-auto font-mono" aria-hidden>
                  {expression}
                  {"\n"}
                  {" ".repeat(Math.min(outcome.position, expression.length))}^
                </pre>
                <p className="mt-1 text-muted-foreground">{ui.pathExamples}</p>
              </div>
            )}
            {outcome.kind === "ok" && matches.length === 0 && <p className="p-1 text-muted-foreground">{ui.noMatches}</p>}
            {outcome.kind === "ok" && matches.length > 0 && (
              <ul className="flex flex-col gap-2">
                {matches.map((m, i) => (
                  <li key={`${m.path}-${i}`} className="rounded-md border border-border/60 bg-background p-2">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <code className="break-all font-mono text-[11px] text-emerald-600 dark:text-emerald-400">{m.path}</code>
                      <Button variant="ghost" size="icon-sm" aria-label={fmt(ui.copyValue, { path: m.path })} onClick={() => copy(pretty(m.value))}>
                        <Copy className="size-3.5" />
                      </Button>
                    </div>
                    <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-all font-mono">{pretty(m.value)}</pre>
                  </li>
                ))}
              </ul>
            )}
            {outcome.kind === "ok" && outcome.result.truncated && (
              <p className="p-1 text-amber-600 dark:text-amber-400">{fmt(ui.truncated, { count: String(matches.length) })}</p>
            )}
          </div>
        </section>
      </div>
    </ToolLayout>
  );
}
