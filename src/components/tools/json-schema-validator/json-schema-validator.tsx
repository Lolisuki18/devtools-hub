"use client";

import { OpenInMenu } from "@/components/shared/open-in-menu";
import { useMemo, useState } from "react";
import { AlertCircle, Check, Eraser, Wand2, Wrench, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { STRINGS } from "./json-schema-validator.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { DownloadButton } from "@/components/shared/download-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { useTextFileDrop } from "@/lib/use-file-drop";
import { formatJson } from "@/lib/json-utils";
import { cn } from "@/lib/utils";
import { inferSchema, validateJsonText, type SchemaIssue } from "@/lib/json-schema-validator-utils";

interface JsonSchemaValidatorProps {
  icon: LucideIcon;
}

const SAMPLE_SCHEMA = `{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["id", "email", "roles"],
  "properties": {
    "id": { "type": "integer", "minimum": 1 },
    "email": { "type": "string", "format": "email" },
    "age": { "type": "integer", "minimum": 18, "maximum": 120 },
    "roles": {
      "type": "array",
      "items": { "enum": ["admin", "editor", "viewer"] },
      "minItems": 1,
      "uniqueItems": true
    }
  },
  "additionalProperties": false
}`;

const SAMPLE_DATA = `{
  "id": 0,
  "email": "not-an-email",
  "age": 17,
  "roles": ["admin", "owner", "admin"],
  "nickname": "dev"
}`;

function prettify(text: string): string | null {
  try {
    return formatJson(text);
  } catch {
    return null;
  }
}

export function JsonSchemaValidator({ icon }: JsonSchemaValidatorProps) {
  const { dict, language } = useLanguage();
  const t = useToolStrings(STRINGS);
  const [schema, setSchema] = useState(SAMPLE_SCHEMA);
  const [data, setData] = useState(SAMPLE_DATA);

  const check = useMemo(() => validateJsonText(schema, data, { maxErrors: 200 }), [schema, data]);
  const empty = !schema.trim() || !data.trim();

  const dropSchema = useTextFileDrop((text) => setSchema(text));
  const dropData = useTextFileDrop((text) => setData(text));

  function describe(issue: SchemaIssue): string {
    const key = issue.keyword === "schema" ? `err_schema_${issue.params.problem}` : `err_${issue.keyword}`;
    const template = (t as Record<string, string>)[key] ?? (t as Record<string, string>).err_schema;
    return fmt(template, issue.params);
  }

  function handleInfer() {
    try {
      const inferred = { $schema: "http://json-schema.org/draft-07/schema#", ...inferSchema(JSON.parse(data)) };
      setSchema(JSON.stringify(inferred, null, 2));
      toast.success(t.inferredToast);
    } catch {
      toast.error(t.inferNeedsData);
    }
  }

  function handleFormat() {
    const s = prettify(schema);
    const d = prettify(data);
    if (s !== null) setSchema(s);
    if (d !== null) setData(d);
  }

  const report = check.ok
    ? JSON.stringify({ valid: check.outcome.valid, errors: check.outcome.errors.map((e) => ({ path: e.path, keyword: e.keyword, message: describe(e) })) }, null, 2)
    : null;

  const panes = [
    { id: "schema", label: t.schema, value: schema, set: setSchema, drop: dropSchema, bad: !check.ok && check.side === "schema" },
    { id: "data", label: t.data, value: data, set: setData, drop: dropData, bad: !check.ok && check.side === "data" },
  ] as const;

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <OpenInMenu text={data} targets={["json-formatter", "json-path-tester"]} />
          <ShareButton
            onHandoff={(text) => setData(text)}
            persistKey="json-schema-validator"
            value={{ schema, data }}
            apply={(s) => {
              if (typeof s?.schema === "string") setSchema(s.schema);
              if (typeof s?.data === "string") setData(s.data);
            }}
          />
          <Button variant="outline" size="sm" onClick={handleInfer} className="gap-1.5">
            <Wand2 className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{t.inferSchema}</span>
          </Button>
          <Button data-primary-action variant="outline" size="sm" onClick={handleFormat} className="gap-1.5">
            <Wrench className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{t.format}</span>
          </Button>
          <DownloadButton content={report} filename="schema-validation.json" mime="application/json" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSchema("");
              setData("");
            }}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        !check.ok || empty ? (
          <span className={cn("font-medium", !check.ok && "text-destructive")}>{check.ok ? t.emptyHint : check.side === "schema" ? t.schemaError : t.dataError}</span>
        ) : check.outcome.valid ? (
          <span className="font-medium text-emerald-700 dark:text-emerald-400">{t.valid}</span>
        ) : (
          <span className="font-medium text-destructive">{fmt(t.errorsCount, { count: check.outcome.errors.length })}</span>
        )
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <div className="grid shrink-0 grid-cols-1 gap-3 lg:grid-cols-2">
          {panes.map((pane) => (
            <div key={pane.id} className="flex flex-col gap-1.5">
              <label htmlFor={`jsv-${pane.id}`} className="text-xs font-semibold text-foreground">
                {pane.label}
              </label>
              <textarea
                {...pane.drop}
                id={`jsv-${pane.id}`}
                value={pane.value}
                onChange={(e) => pane.set(e.target.value)}
                spellCheck={false}
                rows={14}
                className={cn(
                  "min-h-[240px] w-full resize-y rounded-lg border bg-background p-3 font-mono text-xs leading-relaxed outline-none transition-all",
                  pane.bad
                    ? "border-destructive/50 focus:ring-2 focus:ring-destructive/20"
                    : "border-input focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
                )}
              />
            </div>
          ))}
        </div>

        <section aria-live="polite" className="flex min-h-[140px] flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
          <h3 className="text-xs font-semibold text-foreground">{t.results}</h3>
          {!check.ok ? (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-destructive">{check.side === "schema" ? t.schemaError : t.dataError}</p>
                <p className="break-words font-mono text-xs text-destructive">{localizeError(check.message, language)}</p>
              </div>
            </div>
          ) : check.outcome.valid ? (
            <p className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-xs text-emerald-700 dark:text-emerald-400">
              <Check className="size-4" />
              {t.validLong}
            </p>
          ) : (
            <>
              <ul className="divide-y divide-border/40 rounded-lg border border-border/60">
                {check.outcome.errors.map((issue, i) => (
                  <li key={`${issue.path}-${issue.keyword}-${i}`} className="flex flex-col gap-1 px-3 py-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-rose-500/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-800 dark:text-rose-400">{issue.keyword}</span>
                      <code className="break-all font-mono text-xs font-semibold text-foreground">{issue.path === "$" ? `$ (${t.root})` : issue.path}</code>
                    </div>
                    <p className="text-xs text-muted-foreground">{describe(issue)}</p>
                  </li>
                ))}
              </ul>
              {check.outcome.truncated && <p className="text-xs text-muted-foreground">{fmt(t.truncated, { count: check.outcome.errors.length })}</p>}
            </>
          )}
        </section>
      </div>
    </ToolLayout>
  );
}
