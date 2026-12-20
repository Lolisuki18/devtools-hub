"use client";

import { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";

import { fmt, type ToolStrings } from "@/lib/i18n/tool-strings";
import { Button } from "@/components/ui/button";
import { FileLoadButton, FileTextarea } from "@/components/shared/file-textarea";
import { cn } from "@/lib/utils";
import { compareEnvMatrix, displayValue, type EnvMatrixFile, type EnvMatrixStatus } from "@/lib/env-diff-utils";
import type { EnvWarning } from "@/lib/env-json-converter-utils";
import type { STRINGS } from "./env-diff.strings";

/** The file the matrix starts with, and the most it allows: more columns stop fitting on a screen. */
export const MIN_ENVIRONMENTS = 2;
export const MAX_ENVIRONMENTS = 5;
export const DEFAULT_ENVIRONMENTS: EnvMatrixFile[] = [
  { name: "dev", text: "" },
  { name: "staging", text: "" },
  { name: "production", text: "" },
];
export const SAMPLE_ENVIRONMENTS: EnvMatrixFile[] = [
  { name: "dev", text: "DATABASE_URL=postgres://localhost/app\nAPI_KEY=dev-key\nDEBUG=true\nPORT=3000\n" },
  { name: "staging", text: "DATABASE_URL=postgres://stg.internal/app\nAPI_KEY=stg-key\nPORT=3000\n" },
  { name: "production", text: "DATABASE_URL=postgres://prod.internal/app\nAPI_KEY=\nPORT=3000\nSENTRY_DSN=https://example.invalid/1\n" },
];

type Strings = Record<keyof (typeof STRINGS extends ToolStrings<infer T> ? T : never), string>;

const STATUS_STYLE: Record<EnvMatrixStatus, string> = {
  same: "text-muted-foreground",
  different: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
  missing: "bg-rose-500/10 text-rose-800 dark:text-rose-300",
};

interface EnvMatrixProps {
  t: Strings;
  files: EnvMatrixFile[];
  onChange: (files: EnvMatrixFile[]) => void;
  expand: boolean;
  onExpand: (value: boolean) => void;
  reveal: boolean;
  onReveal: () => void;
}

export function EnvMatrix({ t, files, onChange, expand, onExpand, reveal, onReveal }: EnvMatrixProps) {
  const [filter, setFilter] = useState<"all" | EnvMatrixStatus>("all");

  const ready = files.filter((f) => f.text.trim() !== "").length >= MIN_ENVIRONMENTS;
  const result = useMemo(() => (ready ? compareEnvMatrix(files, { expand }) : null), [ready, files, expand]);
  const rows = useMemo(() => (result ? result.rows.filter((r) => filter === "all" || r.status === filter) : []), [result, filter]);

  const update = (index: number, patch: Partial<EnvMatrixFile>) => onChange(files.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  const statusLabel: Record<EnvMatrixStatus, string> = { same: t.statusSame, different: t.statusDifferent, missing: t.statusMissing };

  function problemText(w: EnvWarning): string {
    switch (w.kind) {
      case "invalid":
        return t.problemInvalid;
      case "unterminated":
        return t.problemUnterminated;
      case "duplicate":
        return fmt(t.problemDuplicate, { name: w.name ?? "" });
      case "undefined-variable":
        return fmt(t.problemUndefined, { name: w.name ?? "" });
    }
  }
  const warnings = result ? result.warnings.flatMap((list, i) => list.map((w) => fmt(t.warnFile, { file: files[i].name, line: w.line, problem: problemText(w) }))) : [];

  return (
    <>
      <p className="shrink-0 text-[11px] text-muted-foreground">{t.matrixHint}</p>
      <div className="grid shrink-0 grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {files.map((file, i) => (
          <section key={i} className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5">
              <input
                aria-label={fmt(t.envNameOf, { n: i + 1 })}
                value={file.name}
                onChange={(e) => update(i, { name: e.target.value })}
                maxLength={30}
                className="h-7 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-xs font-semibold outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
              />
              <FileLoadButton onText={(text) => update(i, { text })} target={file.name || String(i + 1)} />
              {files.length > MIN_ENVIRONMENTS && (
                <Button variant="ghost" size="icon-xs" aria-label={fmt(t.removeEnv, { name: file.name || String(i + 1) })} onClick={() => onChange(files.filter((_, j) => j !== i))}>
                  <X className="size-3.5" />
                </Button>
              )}
            </div>
            <FileTextarea
              aria-label={fmt(t.envTextOf, { name: file.name || String(i + 1) })}
              value={file.text}
              onValue={(text) => update(i, { text })}
              spellCheck={false}
              placeholder={t.placeholder}
              className="h-32 resize-none break-all rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </section>
        ))}
        {files.length < MAX_ENVIRONMENTS && (
          <button
            type="button"
            onClick={() => onChange([...files, { name: `env${files.length + 1}`, text: "" }])}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-border text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
          >
            <Plus className="size-3.5" />
            {t.addEnv}
          </button>
        )}
      </div>

      {!result && <p className="py-6 text-center text-xs text-muted-foreground">{t.matrixEmpty}</p>}

      {result && (
        <section className="flex min-h-0 flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div role="group" aria-label={t.colStatus} className="flex flex-wrap items-center gap-1">
              {(
                [
                  ["all", t.filterAll],
                  ["missing", t.statusMissing],
                  ["different", t.statusDifferent],
                  ["same", t.statusSame],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                    filter === value
                      ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400"
                      : "border-border/80 text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-1.5 text-xs text-foreground">
              <input type="checkbox" checked={expand} onChange={(e) => onExpand(e.target.checked)} className="size-3.5 accent-emerald-600" />
              {t.expand}
            </label>
            <Button variant="outline" size="xs" onClick={onReveal} aria-pressed={reveal} className="ml-auto h-7 gap-1.5 text-xs">
              {reveal ? t.hide : t.reveal}
            </Button>
          </div>
          {reveal && <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">{t.revealWarn}</p>}
          <p className="text-xs text-muted-foreground">{fmt(t.matrixSummary, { ...result.counts })}</p>
          {warnings.length > 0 && (
            <ul className="list-disc space-y-0.5 pl-5 text-[11px] text-muted-foreground">
              {warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}

          <div tabIndex={0} className="scroll-x-hint overflow-auto rounded-lg border border-border/60">
            {rows.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-foreground">{t.noRows}</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border/60 bg-muted/50 font-semibold text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">{t.colKey}</th>
                    {files.map((f, i) => (
                      <th key={i} className="px-3 py-2">
                        {f.name || i + 1}
                      </th>
                    ))}
                    <th className="px-3 py-2">{t.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {rows.map((row) => (
                    <tr key={row.key} className="border-b border-border/40 align-top last:border-0">
                      <td className="px-3 py-2 text-foreground">{row.key}</td>
                      {row.values.map((v, i) => (
                        <td key={i} className={cn("max-w-[14rem] break-all px-3 py-2", v === undefined ? "text-rose-700 dark:text-rose-400" : "text-foreground")}>
                          {displayValue(v, reveal, t.absent)}
                        </td>
                      ))}
                      <td className="px-3 py-2 font-sans">
                        <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-semibold", STATUS_STYLE[row.status])}>{statusLabel[row.status]}</span>
                        {row.status === "missing" && <span className="ml-1.5 text-[11px] text-muted-foreground">{fmt(t.missingIn, { names: row.missingIn.join(", ") })}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}
    </>
  );
}
