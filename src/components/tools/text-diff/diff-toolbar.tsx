"use client";

import { Columns2,GitCompare,PencilLine,Rows3 } from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import type { DiffGranularity,DiffViewMode } from "@/lib/diff-utils";

interface DiffToolbarProps {
  activeTab: "diff" | "editor";
  setActiveTab: (tab: "diff" | "editor") => void;
  viewMode: DiffViewMode;
  setViewMode: (mode: DiffViewMode) => void;
  granularity: DiffGranularity;
  setGranularity: (g: DiffGranularity) => void;
  ignoreWhitespace: boolean;
  setIgnoreWhitespace: (v: boolean) => void;
  caseSensitive: boolean;
  setCaseSensitive: (v: boolean) => void;
  totalChanges: number;
}

/** Mode switcher, view/granularity toggles and the ignore options of the text diff tool. */
export function DiffToolbar({
  activeTab,
  setActiveTab,
  viewMode,
  setViewMode,
  granularity,
  setGranularity,
  ignoreWhitespace,
  setIgnoreWhitespace,
  caseSensitive,
  setCaseSensitive,
  totalChanges,
}: DiffToolbarProps) {
  const { dict } = useLanguage();
  const t = dict.textDiffChecker;
  const diffResult = { stats: { totalChanges } };

  return (
        <div className="rounded-xl border border-border/80 bg-card/60 p-2.5 shadow-xs backdrop-blur-xs flex flex-wrap items-center justify-between gap-3 shrink-0">
          {/* Left: View Mode & Main Tab Switcher */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Primary Mode Switcher: Editor vs Diff */}
            <div className="flex items-center gap-1 rounded-lg border border-border/80 bg-muted/60 p-1 text-xs shadow-2xs">
              <button
                type="button"
                onClick={() => setActiveTab("editor")}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition-all cursor-pointer",
                  activeTab === "editor"
                    ? "bg-card text-foreground shadow-xs border border-border/80"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <PencilLine className="size-3.5" />
                <span>{t.tabEdit}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("diff")}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition-all cursor-pointer",
                  activeTab === "diff"
                    ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 shadow-xs border border-emerald-500/40"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <GitCompare className="size-3.5" />
                <span>{t.tabDiff}</span>
                {diffResult.stats.totalChanges > 0 && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-1.5 py-0.2 text-[10px] font-mono font-bold text-emerald-800 dark:text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {diffResult.stats.totalChanges}
                  </span>
                )}
              </button>
            </div>

            <div className="h-5 w-px bg-border/80 hidden sm:block" />

            {/* Split (Side-by-side) vs Unified (Inline) Toggle */}
            <div className="flex items-center gap-1 rounded-lg border border-border/70 bg-muted/30 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("split")}
                title={t.viewSplit}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer",
                  viewMode === "split"
                    ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-500/30 shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Columns2 className="size-3.5" />
                <span className="sr-only sm:not-sr-only">{t.viewSplit}</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("unified")}
                title={t.viewUnified}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer",
                  viewMode === "unified"
                    ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-500/30 shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Rows3 className="size-3.5" />
                <span className="sr-only sm:not-sr-only">{t.viewUnified}</span>
              </button>
            </div>

            {/* Granularity Toggle */}
            <div className="flex items-center gap-1 rounded-lg border border-border/70 bg-muted/30 p-0.5 text-xs">
              {(
                [
                  { id: "lines", label: t.granularityLines },
                  { id: "words", label: t.granularityWords },
                  { id: "chars", label: t.granularityChars },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGranularity(item.id)}
                  className={cn(
                    "rounded-md px-2 py-1 font-medium transition-colors cursor-pointer",
                    granularity === item.id
                      ? "bg-card text-foreground font-semibold shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Ignore Options Switches */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {/* Ignore Whitespace */}
            <label className="flex items-center gap-1.5 select-none cursor-pointer text-muted-foreground hover:text-foreground">
              <input
                type="checkbox"
                checked={ignoreWhitespace}
                onChange={(e) => setIgnoreWhitespace(e.target.checked)}
                className="size-3.5 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
              />
              <span>{t.ignoreWhitespace}</span>
            </label>

            {/* Case Sensitive */}
            <label className="flex items-center gap-1.5 select-none cursor-pointer text-muted-foreground hover:text-foreground">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(e) => setCaseSensitive(e.target.checked)}
                className="size-3.5 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
              />
              <span>{t.caseSensitive}</span>
            </label>
          </div>
        </div>
  );
}
