"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, Copy, Eraser, Eye, EyeOff, ShieldAlert, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { STRINGS } from "./env-diff.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { useHandoff } from "@/lib/use-handoff";
import { OpenInMenu } from "@/components/shared/open-in-menu";
import { FileLoadButton, FileTextarea } from "@/components/shared/file-textarea";
import { compareEnvMatrix, diffEnv, displayValue, keysReport, matrixKeysReport, toEnvExample, type EnvDiffStatus, type EnvMatrixFile } from "@/lib/env-diff-utils";
import { DEFAULT_ENVIRONMENTS, EnvMatrix, SAMPLE_ENVIRONMENTS } from "./env-matrix";
import { EnvExample, SAMPLE_ENV_FOR_EXAMPLE } from "./env-example";
import type { EnvWarning } from "@/lib/env-json-converter-utils";

interface EnvDiffProps {
  icon: LucideIcon;
}

const SAMPLE_A = "# example\nDATABASE_URL=postgres://localhost/app\nAPI_KEY=\nPORT=3000\nDEBUG=true\nLEGACY_FLAG=1\n";
const SAMPLE_B = "DATABASE_URL=postgres://db.internal/app\nAPI_KEY=sk_live_example\nPORT=3000\nSENTRY_DSN=https://example.invalid/1\n";

const STATUS_STYLE: Record<EnvDiffStatus, string> = {
  same: "text-muted-foreground",
  changed: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
  added: "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  removed: "bg-rose-500/10 text-rose-800 dark:text-rose-300",
};

export function EnvDiff({ icon }: EnvDiffProps) {
  const { dict } = useLanguage();
  const t = useToolStrings(STRINGS);

  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [expand, setExpand] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [filter, setFilter] = useState<"all" | EnvDiffStatus>("all");
  const [mode, setMode] = useState<"two" | "multi" | "example">("two");
  const [exampleInput, setExampleInput] = useState("");
  const [environments, setEnvironments] = useState<EnvMatrixFile[]>(DEFAULT_ENVIRONMENTS);

  // A file sent from another tool (for example the .env converter) lands in the first box.
  useHandoff("env-diff", (text) => setLeft(text));

  const hasInput = left.trim() !== "" && right.trim() !== "";
  const result = useMemo(() => (hasInput ? diffEnv(left, right, { expand }) : null), [hasInput, left, right, expand]);
  const rows = useMemo(() => (result ? result.rows.filter((r) => filter === "all" || r.status === filter) : []), [result, filter]);

  const statusLabel: Record<EnvDiffStatus, string> = {
    same: t.statusSame,
    changed: t.statusChanged,
    added: t.statusAdded,
    removed: t.statusRemoved,
  };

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

  function copyKeys() {
    let text: string;
    if (mode === "multi") {
      const filled = environments.filter((f) => f.text.trim() !== "");
      if (filled.length < 2) return;
      text = matrixKeysReport(compareEnvMatrix(filled, { expand }).rows, { missing: t.reportMissing, different: t.reportDifferent });
    } else {
      if (!result) return;
      text = keysReport(result.rows, { added: t.reportAdded, removed: t.reportRemoved, changed: t.reportChanged });
    }
    if (!text) return;
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success(t.copied))
      .catch(() => toast.error(dict.common.copyErrorToast));
  }

  const warnings = result
    ? [
        ...result.leftWarnings.map((w) => fmt(t.warnA, { line: w.line, problem: problemText(w) })),
        ...result.rightWarnings.map((w) => fmt(t.warnB, { line: w.line, problem: problemText(w) })),
      ]
    : [];
  const differs =
    mode === "multi"
      ? environments.filter((f) => f.text.trim() !== "").length >= 2
      : result
        ? result.counts.changed + result.counts.added + result.counts.removed > 0
        : false;

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          {mode !== "multi" && <OpenInMenu text={mode === "example" ? toEnvExample(exampleInput).output : left} targets={["env-json-converter"]} />}
          {mode !== "example" && (
          <Button variant="outline" size="sm" onClick={copyKeys} disabled={!differs} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{t.copyKeys}</span>
          </Button>
          )}
          {mode === "two" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setLeft(right);
                setRight(left);
              }}
              className="gap-1.5"
            >
              <ArrowLeftRight className="size-3.5" />
              <span className="sr-only sm:not-sr-only">{t.swap}</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setLeft("");
              setRight("");
              setEnvironments(DEFAULT_ENVIRONMENTS);
              setExampleInput("");
            }}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={mode === "two" && result ? <span>{fmt(t.summary, { ...result.counts })}</span> : null}
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <p className="flex shrink-0 items-start gap-1.5 text-[11px] text-muted-foreground">
          <ShieldAlert className="mt-px size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
          {t.secretNote}
        </p>

        <div role="group" aria-label={[t.modeTwo, t.modeMulti, t.modeExample].join(" / ")} className="flex shrink-0 items-center gap-1">
          {(
            [
              ["two", t.modeTwo],
              ["multi", t.modeMulti],
              ["example", t.modeExample],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              className={cn(
                "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                mode === value
                  ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400"
                  : "border-border/80 text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
          {mode !== "two" && (
            <Button variant="ghost" size="xs" onClick={() => (mode === "multi" ? setEnvironments(SAMPLE_ENVIRONMENTS) : setExampleInput(SAMPLE_ENV_FOR_EXAMPLE))} className="ml-auto h-7 text-xs text-muted-foreground hover:text-foreground">
              {t.sample}
            </Button>
          )}
        </div>

        {mode === "example" && <EnvExample t={t} value={exampleInput} onChange={setExampleInput} />}

        {mode === "multi" && (
          <EnvMatrix t={t} files={environments} onChange={setEnvironments} expand={expand} onExpand={setExpand} reveal={reveal} onReveal={() => setReveal((v) => !v)} />
        )}

        <div className={cn("grid shrink-0 grid-cols-1 gap-3 lg:grid-cols-2", mode !== "two" && "hidden")}>
          {(
            [
              ["a", t.fileA, left, setLeft],
              ["b", t.fileB, right, setRight],
            ] as const
          ).map(([key, label, value, set]) => (
            <section key={key} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`env-diff-${key}`} className="text-xs font-semibold text-foreground">
                  {label}
                </label>
                <div className="flex items-center gap-1">
                <FileLoadButton onText={set} target={label} />
                {key === "a" && (
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setLeft(SAMPLE_A);
                      setRight(SAMPLE_B);
                    }}
                    className="h-7 text-xs text-muted-foreground hover:text-foreground"
                  >
                    {t.sample}
                  </Button>
                )}
                </div>
              </div>
              <FileTextarea
                id={`env-diff-${key}`}
                value={value}
                onValue={set}
                spellCheck={false}
                placeholder={t.placeholder}
                className="h-36 resize-none break-all rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
              />
            </section>
          ))}
        </div>

        {mode === "two" && !result && <p className="py-6 text-center text-xs text-muted-foreground">{t.empty}</p>}

        {mode === "two" && result && (
          <section className="flex min-h-0 flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div role="group" aria-label={t.colStatus} className="flex flex-wrap items-center gap-1">
                {(
                  [
                    ["all", t.filterAll],
                    ["changed", t.statusChanged],
                    ["added", t.statusAdded],
                    ["removed", t.statusRemoved],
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
                <input type="checkbox" checked={expand} onChange={(e) => setExpand(e.target.checked)} className="size-3.5 accent-emerald-600" />
                {t.expand}
              </label>
              <Button variant="outline" size="xs" onClick={() => setReveal((v) => !v)} aria-pressed={reveal} className="ml-auto h-7 gap-1.5 text-xs">
                {reveal ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                {reveal ? t.hide : t.reveal}
              </Button>
            </div>
            {reveal && <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">{t.revealWarn}</p>}

            {result.blankMismatch.length > 0 && (
              <p role="note" className="rounded-md border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-xs text-foreground">
                <span className="font-semibold">{t.blankTitle}: </span>
                {fmt(t.blankHint, { keys: result.blankMismatch.join(", ") })}
              </p>
            )}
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
                      <th className="px-3 py-2">{t.colA}</th>
                      <th className="px-3 py-2">{t.colB}</th>
                      <th className="px-3 py-2">{t.colStatus}</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {rows.map((row) => (
                      <tr key={row.key} className="border-b border-border/40 align-top last:border-0">
                        <td className="px-3 py-2 text-foreground">{row.key}</td>
                        <td className="max-w-[16rem] break-all px-3 py-2 text-foreground">{displayValue(row.left, reveal, t.absent)}</td>
                        <td className="max-w-[16rem] break-all px-3 py-2 text-foreground">{displayValue(row.right, reveal, t.absent)}</td>
                        <td className="px-3 py-2 font-sans">
                          <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-semibold", STATUS_STYLE[row.status])}>{statusLabel[row.status]}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}
      </div>
    </ToolLayout>
  );
}
