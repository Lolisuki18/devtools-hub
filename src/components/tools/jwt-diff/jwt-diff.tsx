"use client";

import { useMemo, useState } from "react";
import { AlertCircle, ArrowLeftRight, Eraser, ShieldAlert, type LucideIcon } from "lucide-react";

import { STRINGS } from "./jwt-diff.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { diffJwts, formatDelta, type JwtDiffStatus } from "@/lib/jwt-diff-utils";

interface JwtDiffProps {
  icon: LucideIcon;
}

// Two unsigned-looking sample tokens (the signature is not checked); the second was issued later and changes the role.
const SAMPLE_A =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NSIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE3MDAwMDM2MDB9.c2lnLWE";
const SAMPLE_B =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImsyIn0.eyJzdWIiOiIxMjM0NSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTcwMDAwMDQwMCwiZXhwIjoxNzAwMDA3MjAwLCJzY29wZSI6WyJyZWFkIiwid3JpdGUiXX0.c2lnLWI";

const STATUS_STYLE: Record<JwtDiffStatus, string> = {
  same: "text-muted-foreground",
  changed: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
  added: "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  removed: "bg-rose-500/10 text-rose-800 dark:text-rose-300",
};

function show(value: unknown, absent: string): string {
  if (value === undefined) return absent;
  return typeof value === "string" ? value : JSON.stringify(value);
}

export function JwtDiff({ icon }: JwtDiffProps) {
  const { dict, language } = useLanguage();
  const t = useToolStrings(STRINGS);

  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [onlyDiff, setOnlyDiff] = useState(true);

  const result = useMemo(() => (left.trim() && right.trim() ? diffJwts(left, right, language) : null), [left, right, language]);
  const rows = useMemo(
    () => (result?.ok ? result.rows.filter((r) => !onlyDiff || r.status !== "same") : []),
    [result, onlyDiff]
  );

  const statusLabel: Record<JwtDiffStatus, string> = {
    same: t.statusSame,
    changed: t.statusChanged,
    added: t.statusAdded,
    removed: t.statusRemoved,
  };

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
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
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setLeft("");
              setRight("");
            }}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        result?.ok ? (
          <span>{fmt(t.summary, { ...result.counts })}</span>
        ) : result ? (
          <span className="font-medium text-destructive">{result.side === "left" ? "JWT A" : "JWT B"}</span>
        ) : null
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <p className="flex shrink-0 items-start gap-1.5 text-[11px] text-muted-foreground">
          <ShieldAlert className="mt-px size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
          {t.secretNote}
        </p>

        <div className="grid shrink-0 grid-cols-1 gap-3 lg:grid-cols-2">
          {(
            [
              ["a", t.tokenA, left, setLeft],
              ["b", t.tokenB, right, setRight],
            ] as const
          ).map(([key, label, value, set]) => (
            <section key={key} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`jwt-diff-${key}`} className="text-xs font-semibold text-foreground">
                  {label}
                </label>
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
              <textarea
                id={`jwt-diff-${key}`}
                value={value}
                onChange={(e) => set(e.target.value)}
                spellCheck={false}
                placeholder={t.placeholder}
                className="h-28 resize-none break-all rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
              />
            </section>
          ))}
        </div>

        {!result && <p className="py-6 text-center text-xs text-muted-foreground">{t.empty}</p>}

        {result && !result.ok && (
          <div role="alert" className="flex shrink-0 items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <p className="text-xs text-destructive">{fmt(result.side === "left" ? t.invalidA : t.invalidB, { error: result.error })}</p>
          </div>
        )}

        {result?.ok && (
          <section className="flex min-h-0 flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <label className="flex items-center gap-1.5 text-xs text-foreground">
                <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} className="size-3.5 accent-emerald-600" />
                {t.onlyDiff}
              </label>
              <span
                className={cn(
                  "rounded-md px-2 py-0.5 text-[11px] font-semibold",
                  result.sameSignature ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300" : "bg-amber-500/10 text-amber-800 dark:text-amber-300"
                )}
              >
                {result.sameSignature ? t.sigSame : t.sigDifferent}
              </span>
              {result.sameContent && <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{t.identical}</span>}
            </div>
            <p className="text-[11px] text-muted-foreground">{t.sigNote}</p>

            <div tabIndex={0} className="scroll-x-hint overflow-auto rounded-lg border border-border/60">
              {rows.length === 0 ? (
                <p className="p-6 text-center text-xs text-muted-foreground">{t.noDifference}</p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border/60 bg-muted/50 font-semibold text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2">{t.colSection}</th>
                      <th className="px-3 py-2">{t.colClaim}</th>
                      <th className="px-3 py-2">{t.colA}</th>
                      <th className="px-3 py-2">{t.colB}</th>
                      <th className="px-3 py-2">{t.colStatus}</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {rows.map((row) => (
                      <tr key={`${row.section}:${row.path}`} className="border-b border-border/40 last:border-0 align-top">
                        <td className="px-3 py-2 font-sans text-muted-foreground">{row.section === "header" ? t.header : t.payload}</td>
                        <td className="px-3 py-2 text-foreground">{row.path}</td>
                        <td className="max-w-[16rem] break-all px-3 py-2 text-foreground">{show(row.left, t.absent)}</td>
                        <td className="max-w-[16rem] break-all px-3 py-2 text-foreground">{show(row.right, t.absent)}</td>
                        <td className="px-3 py-2 font-sans">
                          <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-semibold", STATUS_STYLE[row.status])}>
                            {statusLabel[row.status]}
                          </span>
                          {row.deltaSeconds !== undefined && row.deltaSeconds !== 0 && (
                            <span className="ml-1.5 text-[11px] text-muted-foreground">{fmt(t.movedBy, { delta: formatDelta(row.deltaSeconds) })}</span>
                          )}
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
