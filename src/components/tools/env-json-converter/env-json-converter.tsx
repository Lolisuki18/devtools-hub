"use client";

import { useMemo, useState } from "react";
import { AlertCircle, ArrowLeftRight, Copy, Download, Eraser, ShieldAlert, TriangleAlert, type LucideIcon } from "lucide-react";

import { STRINGS } from "./env-json-converter.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { OpenInMenu } from "@/components/shared/open-in-menu";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { useCopy } from "@/lib/use-copy";
import { useDownload } from "@/lib/use-download";
import { useTextFileDrop } from "@/lib/use-file-drop";
import { envToJson, jsonToEnv, type EnvWarning } from "@/lib/env-json-converter-utils";

interface EnvJsonConverterProps {
  icon: LucideIcon;
}

type Mode = "env-to-json" | "json-to-env";

const SAMPLE_ENV = `# Database
DB_HOST=localhost
DB_PORT=5432
DB_URL="postgres://\${DB_HOST}:\${DB_PORT}/app"
export DEBUG=true # inline comment
GREETING='Xin chào, $USER'
Logging__LogLevel__Default=Warning`;

const SAMPLE_JSON = `{
  "db": { "host": "localhost", "port": 5432 },
  "debug": true,
  "greeting": "Xin chào, $USER",
  "allowedHosts": ["a.example.com", "b.example.com"]
}`;

export function EnvJsonConverter({ icon }: EnvJsonConverterProps) {
  const { dict, language } = useLanguage();
  const t = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const download = useDownload();

  const [mode, setMode] = useState<Mode>("env-to-json");
  const [input, setInput] = useState(SAMPLE_ENV);
  const [expand, setExpand] = useState(true);
  const [typed, setTyped] = useState(false);
  const [nest, setNest] = useState(false);
  const [upper, setUpper] = useState(true);
  const [exportPrefix, setExportPrefix] = useState(false);
  const [indent, setIndent] = useState<2 | 4>(2);

  const toJson = mode === "env-to-json";

  const result = useMemo(
    () => (toJson ? envToJson(input, { expand, typed, nest, indent }) : jsonToEnv(input, { upper, exportPrefix })),
    [toJson, input, expand, typed, nest, indent, upper, exportPrefix]
  );
  const output = result.ok ? result.output : "";
  const warnings: EnvWarning[] = result.ok && "warnings" in result ? result.warnings : [];
  const renamed = result.ok && "renamed" in result ? result.renamed : 0;

  function changeMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setInput(next === "env-to-json" ? SAMPLE_ENV : SAMPLE_JSON);
  }

  function handleSwap() {
    if (result.ok && output) setInput(output);
    setMode(toJson ? "json-to-env" : "env-to-json");
  }

  const fileDrop = useTextFileDrop((text) => setInput(text));

  function warningText(w: EnvWarning): string {
    const vars = { line: w.line, name: w.name ?? "" };
    if (w.kind === "invalid") return fmt(t.warnInvalid, vars);
    if (w.kind === "unterminated") return fmt(t.warnUnterminated, vars);
    if (w.kind === "duplicate") return fmt(t.warnDuplicate, vars);
    return fmt(t.warnUndefined, vars);
  }

  const checkbox = (checked: boolean, onChange: (v: boolean) => void, label: string) => (
    <label className="flex items-center gap-1.5 text-xs text-foreground">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-3.5 accent-emerald-600" />
      {label}
    </label>
  );

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          {toJson ? <OpenInMenu text={output} targets={["json-formatter", "data-format-converter"]} /> : <OpenInMenu text={output} targets={["env-diff"]} />}
          <ShareButton
            onHandoff={(text) => {
              setMode(/^\s*\{/.test(text) ? "json-to-env" : "env-to-json");
              setInput(text);
            }}
            persistKey="env-json-converter"
            value={{ mode, input, expand, typed, nest, upper, exportPrefix, indent }}
            apply={(s) => {
              if (s?.mode === "env-to-json" || s?.mode === "json-to-env") setMode(s.mode);
              if (typeof s?.input === "string") setInput(s.input);
              if (typeof s?.expand === "boolean") setExpand(s.expand);
              if (typeof s?.typed === "boolean") setTyped(s.typed);
              if (typeof s?.nest === "boolean") setNest(s.nest);
              if (typeof s?.upper === "boolean") setUpper(s.upper);
              if (typeof s?.exportPrefix === "boolean") setExportPrefix(s.exportPrefix);
              if (s?.indent === 2 || s?.indent === 4) setIndent(s.indent);
            }}
          />
          <Button variant="outline" size="sm" onClick={handleSwap} className="gap-1.5">
            <ArrowLeftRight className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{t.swap}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput("")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          <span className="font-mono">{toJson ? ".env → JSON" : "JSON → .env"}</span>
          {result.ok && result.count > 0 && <span>{fmt(t.stats, { count: result.count })}</span>}
          {renamed > 0 && <span>{fmt(t.renamed, { count: renamed })}</span>}
          {!result.ok && input.trim() && <span className="font-medium text-destructive">{t.error}</span>}
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-hidden p-4">
        <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-border bg-card/40 px-3 py-2">
          <SegmentedControl
            value={mode}
            onChange={changeMode}
            label={t.direction}
            options={[
              { value: "env-to-json", label: t.envToJson },
              { value: "json-to-env", label: t.jsonToEnv },
            ]}
          />
          {toJson ? (
            <>
              {checkbox(expand, setExpand, t.expand)}
              {checkbox(typed, setTyped, t.typed)}
              {checkbox(nest, setNest, t.nest)}
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">{t.indent}</span>
                <SegmentedControl
                  value={indent}
                  onChange={setIndent}
                  label={t.indent}
                  role="radiogroup"
                  mono
                  options={[
                    { value: 2, label: "2" },
                    { value: 4, label: "4" },
                  ]}
                />
              </div>
            </>
          ) : (
            <>
              {checkbox(upper, setUpper, t.upper)}
              {checkbox(exportPrefix, setExportPrefix, t.exportPrefix)}
            </>
          )}
        </div>

        <p className="flex shrink-0 items-start gap-1.5 text-[11px] text-muted-foreground">
          <ShieldAlert className="mt-px size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
          {t.secretNote}
        </p>

        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="flex min-h-[220px] flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            <div className="flex shrink-0 items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-foreground">
                {t.input} · {toJson ? ".env" : "JSON"}
              </h3>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setInput(toJson ? SAMPLE_ENV : SAMPLE_JSON)}
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
              >
                {t.sample}
              </Button>
            </div>
            <textarea
              {...fileDrop}
              aria-label={t.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              className="min-h-0 flex-1 resize-none rounded-lg border border-border/80 bg-background/70 p-3 font-mono text-xs leading-relaxed outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </section>

          <section className="flex min-h-[220px] flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            <div className="flex shrink-0 items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-foreground">
                {t.output} · {toJson ? "JSON" : ".env"}
              </h3>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="xs" onClick={() => void copy(output)} disabled={!output} className="h-7 gap-1 text-xs">
                  <Copy className="size-3" />
                  {t.copy}
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => download(output, toJson ? "env.json" : ".env", toJson ? "application/json" : "text/plain")}
                  disabled={!output}
                  className="h-7 gap-1 text-xs"
                >
                  <Download className="size-3" />
                  {t.download}
                </Button>
              </div>
            </div>
            {result.ok ? (
              <textarea
                aria-label={t.output}
                readOnly
                value={output}
                spellCheck={false}
                className="min-h-0 flex-1 resize-none rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-xs leading-relaxed outline-none focus-visible:border-emerald-500/60 focus-visible:ring-2 focus-visible:ring-emerald-500/30"
              />
            ) : (
              <div role="alert" className="flex min-h-0 flex-1 items-start gap-2 overflow-auto rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-destructive">{t.error}</p>
                  <pre className="mt-1 whitespace-pre-wrap break-words font-mono text-xs text-destructive">{localizeError(result.error, language)}</pre>
                </div>
              </div>
            )}
            {warnings.length > 0 && (
              <div className="max-h-28 shrink-0 overflow-auto rounded-lg border border-amber-500/30 bg-amber-500/5 p-2" tabIndex={0}>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                  <TriangleAlert className="size-3.5" />
                  {t.warnings} ({warnings.length})
                </p>
                <ul className="mt-1 space-y-0.5 text-[11px] text-muted-foreground">
                  {warnings.map((w, i) => (
                    <li key={`${w.kind}-${w.line}-${i}`}>{warningText(w)}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </div>
    </ToolLayout>
  );
}
