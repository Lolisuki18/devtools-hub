"use client";

import { useMemo, useState } from "react";
import { AlertCircle, ArrowLeftRight, Check, Eraser, type LucideIcon } from "lucide-react";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { diffJsonText, formatValue, type DiffKind } from "@/lib/json-diff-utils";

interface JsonDiffProps {
  icon: LucideIcon;
}

const SAMPLE_LEFT = `{
  "name": "devforge",
  "version": "1.1.0",
  "private": true,
  "scripts": { "dev": "next dev", "build": "next build" },
  "tags": ["nextjs", "tailwind"]
}`;

const SAMPLE_RIGHT = `{
  "name": "devforge",
  "version": "1.2.0",
  "scripts": { "dev": "next dev", "build": "next build", "test": "vitest run" },
  "tags": ["nextjs", "tailwind", "playwright"],
  "license": "MIT"
}`;

const KIND_STYLE: Record<DiffKind, { badge: string; sign: string }> = {
  added: { badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400", sign: "+" },
  removed: { badge: "bg-rose-500/15 text-rose-700 dark:text-rose-400", sign: "−" },
  changed: { badge: "bg-amber-500/15 text-amber-700 dark:text-amber-400", sign: "~" },
};

export function JsonDiff({ icon }: JsonDiffProps) {
  const { dict, language } = useLanguage();
  const isVi = language === "vi";

  const [left, setLeft] = useState(SAMPLE_LEFT);
  const [right, setRight] = useState(SAMPLE_RIGHT);
  const [arrayMode, setArrayMode] = useState<"index" | "set">("index");

  const outcome = useMemo(() => diffJsonText(left, right, arrayMode), [left, right, arrayMode]);

  const t = {
    title: isVi ? "So sánh JSON theo cấu trúc" : "Structural JSON Diff",
    description: isVi
      ? "So sánh hai JSON theo khóa và giá trị — bỏ qua thứ tự khóa, định dạng và khoảng trắng."
      : "Compare two JSON documents by key and value — ignoring key order, formatting and whitespace.",
    original: isVi ? "JSON gốc (trái)" : "Original JSON (left)",
    modified: isVi ? "JSON mới (phải)" : "Modified JSON (right)",
    swap: isVi ? "Đổi chỗ" : "Swap",
    arrays: isVi ? "So sánh mảng" : "Compare arrays",
    byIndex: isVi ? "Theo vị trí" : "By position",
    unordered: isVi ? "Bỏ qua thứ tự" : "Ignore order",
    added: isVi ? "Thêm" : "Added",
    removed: isVi ? "Xóa" : "Removed",
    changed: isVi ? "Sửa" : "Changed",
    identical: isVi ? "Hai JSON giống hệt nhau về cấu trúc và giá trị." : "The two documents are structurally identical.",
    leftError: isVi ? "JSON bên trái không hợp lệ" : "Left JSON is invalid",
    rightError: isVi ? "JSON bên phải không hợp lệ" : "Right JSON is invalid",
    differences: isVi ? "Khác biệt" : "Differences",
  };

  const kindLabel: Record<DiffKind, string> = { added: t.added, removed: t.removed, changed: t.changed };

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="json-diff"
            value={{ left, right, arrayMode }}
            apply={(s) => {
              if (typeof s?.left === "string") setLeft(s.left);
              if (typeof s?.right === "string") setRight(s.right);
              if (s?.arrayMode === "index" || s?.arrayMode === "set") setArrayMode(s.arrayMode);
            }}
          />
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
            <span className="hidden sm:inline">{t.swap}</span>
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
            <span className="hidden sm:inline">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        outcome.ok ? (
          <>
            <span className="font-mono text-emerald-600 dark:text-emerald-400">+{outcome.result.counts.added}</span>
            <span className="font-mono text-rose-600 dark:text-rose-400">−{outcome.result.counts.removed}</span>
            <span className="font-mono text-amber-600 dark:text-amber-400">~{outcome.result.counts.changed}</span>
          </>
        ) : (
          <span className="font-medium text-destructive">{isVi ? "JSON không hợp lệ" : "Invalid JSON"}</span>
        )
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <div className="flex shrink-0 flex-wrap items-center gap-2 rounded-lg border border-border bg-card/40 px-3 py-2">
          <span className="text-xs font-medium text-muted-foreground">{t.arrays}</span>
          {(["index", "set"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setArrayMode(mode)}
              aria-pressed={arrayMode === mode}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                arrayMode === mode
                  ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {mode === "index" ? t.byIndex : t.unordered}
            </button>
          ))}
        </div>

        <div className="grid shrink-0 grid-cols-1 gap-3 lg:grid-cols-2">
          {([
            { id: "left", label: t.original, value: left, set: setLeft, bad: !outcome.ok && outcome.side === "left" },
            { id: "right", label: t.modified, value: right, set: setRight, bad: !outcome.ok && outcome.side === "right" },
          ] as const).map((pane) => (
            <div key={pane.id} className="flex flex-col gap-1.5">
              <label htmlFor={`diff-${pane.id}`} className="text-xs font-semibold text-foreground">
                {pane.label}
              </label>
              <textarea
                id={`diff-${pane.id}`}
                value={pane.value}
                onChange={(e) => pane.set(e.target.value)}
                spellCheck={false}
                rows={10}
                className={cn(
                  "min-h-[180px] w-full resize-y rounded-lg border bg-background p-3 font-mono text-xs leading-relaxed outline-none transition-all",
                  pane.bad
                    ? "border-destructive/50 focus:ring-2 focus:ring-destructive/20"
                    : "border-input focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
                )}
              />
            </div>
          ))}
        </div>

        <section className="flex min-h-[160px] flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
          <h3 className="text-xs font-semibold text-foreground">{t.differences}</h3>
          {!outcome.ok ? (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-destructive">
                  {outcome.side === "left" ? t.leftError : t.rightError}
                </p>
                <p className="break-words font-mono text-xs text-destructive">{outcome.message}</p>
              </div>
            </div>
          ) : outcome.result.identical ? (
            <p className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-xs text-emerald-700 dark:text-emerald-400">
              <Check className="size-4" />
              {t.identical}
            </p>
          ) : (
            <ul className="divide-y divide-border/40 rounded-lg border border-border/60">
              {outcome.result.changes.map((change, i) => (
                <li key={`${change.path}-${i}`} className="flex flex-col gap-1 px-3 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-bold uppercase", KIND_STYLE[change.kind].badge)}>
                      {KIND_STYLE[change.kind].sign} {kindLabel[change.kind]}
                    </span>
                    <code className="break-all font-mono text-xs font-semibold text-foreground">{change.path}</code>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
                    {change.kind !== "added" && (
                      <span className="break-all rounded bg-rose-500/10 px-1.5 py-0.5 text-rose-700 dark:text-rose-400">
                        {formatValue(change.before)}
                      </span>
                    )}
                    {change.kind === "changed" && <span className="text-muted-foreground">→</span>}
                    {change.kind !== "removed" && (
                      <span className="break-all rounded bg-emerald-500/10 px-1.5 py-0.5 text-emerald-700 dark:text-emerald-400">
                        {formatValue(change.after)}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </ToolLayout>
  );
}
