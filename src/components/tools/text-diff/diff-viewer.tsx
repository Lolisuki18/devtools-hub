"use client";

import { STRINGS } from "./diff-viewer.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { CheckCircle2,FileQuestion,PencilLine,Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
DiffViewMode,
SplitDiffRow,
UnifiedDiffLine,
DiffStats,
} from "@/lib/diff-utils";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";

interface DiffViewerProps {
  viewMode: DiffViewMode;
  splitRows: SplitDiffRow[];
  unifiedLines: UnifiedDiffLine[];
  stats: DiffStats;
  onLoadSample?: () => void;
  onSwitchToEdit?: () => void;
}

export function DiffViewer({
  viewMode,
  splitRows,
  unifiedLines,
  stats,
  onLoadSample,
  onSwitchToEdit,
}: DiffViewerProps) {
  const ui = useToolStrings(STRINGS);
  const { language } = useLanguage();

  // 1. Empty state (no input on either side)
  if (stats.isEmpty) {
    return (
      <div className="flex size-full min-h-[350px] flex-col items-center justify-center p-8 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-muted/50 border border-border/60 text-muted-foreground shadow-2xs mb-4">
          <FileQuestion className="size-7 opacity-75" />
        </div>
        <h3 className="text-base font-semibold text-foreground">
          {ui.noTextToCompare}
        </h3>
        <p className="mt-1.5 max-w-md text-xs text-muted-foreground leading-relaxed">
          {ui.enterOrPasteTextInto}
        </p>
        <div className="mt-5 flex items-center gap-2.5">
          {onLoadSample && (
            <Button
              size="sm"
              onClick={onLoadSample}
              className="gap-1.5 bg-emerald-700 hover:bg-emerald-700 text-white shadow-xs"
            >
              <Sparkles className="size-3.5" />
              <span>{ui.loadSample}</span>
            </Button>
          )}
          {onSwitchToEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={onSwitchToEdit}
              className="gap-1.5"
            >
              <span>{ui.openEditor}</span>
            </Button>
          )}
        </div>
      </div>
    );
  }

  // 2. Identical state (0 changes)
  if (stats.isIdentical) {
    return (
      <div className="flex size-full min-h-[350px] flex-col items-center justify-center p-8 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-800 dark:text-emerald-400 shadow-2xs mb-4">
          <CheckCircle2 className="size-7" />
        </div>
        <h3 className="text-base font-semibold text-emerald-700 dark:text-emerald-300">
          {ui.textsAreCompletelyIdentical}
        </h3>
        <p className="mt-1.5 max-w-md text-xs text-muted-foreground leading-relaxed">
          {language === "vi"
            ? `Cả hai văn bản đều có ${stats.originalLines} dòng giống hệt nhau, không có bất kỳ ký tự nào bị thay đổi.`
            : `Both files contain ${stats.originalLines} identical lines with zero modifications.`}
        </p>
        {onSwitchToEdit && (
          <Button
            variant="outline"
            size="sm"
            onClick={onSwitchToEdit}
            className="mt-5 text-xs"
          >
            {ui.editTexts}
          </Button>
        )}
      </div>
    );
  }

  // 3. Split (Side-by-side) View
  if (viewMode === "split") {
    return (
      <div className="size-full overflow-auto font-mono text-xs leading-relaxed select-text">
        {/* Sticky Pane Headers */}
        <div className="sticky top-0 z-10 grid grid-cols-2 divide-x divide-border/60 border-b border-border/80 bg-muted/80 backdrop-blur-xs text-[11px] font-semibold text-muted-foreground select-none">
          <div className="flex items-center justify-between px-3 py-1.5">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-rose-500/80" />
              <span>{ui.originalText}</span>
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {stats.originalLines} {ui.lines}
            </span>
          </div>

          <div className="flex items-center justify-between px-3 py-1.5">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-500/80" />
              <span>{ui.modifiedText}</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-muted-foreground">
                {stats.modifiedLines} {ui.lines}
              </span>
              {onSwitchToEdit && (
                <button
                  type="button"
                  onClick={onSwitchToEdit}
                  className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors cursor-pointer"
                  title={ui.backToEditor}
                >
                  <PencilLine className="size-3" />
                  <span>{ui.edit}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Rows Table */}
        <div className="min-w-full divide-y divide-border/20">
          {splitRows.map((row) => {
            const left = row.left;
            const right = row.right;

            const isLeftRemoved = left.type === "removed";
            const isRightAdded = right.type === "added";
            const isLeftEmpty = left.type === "empty";
            const isRightEmpty = right.type === "empty";

            return (
              <div
                key={row.id}
                className="grid grid-cols-2 divide-x divide-border/30 hover:bg-muted/15 transition-colors"
              >
                {/* Left Side (Original / Old) */}
                <div
                  className={cn(
                    "flex items-stretch min-w-0 min-h-[22px]",
                    isLeftRemoved && "bg-rose-500/10 dark:bg-rose-950/20 text-rose-950 dark:text-rose-200",
                    isLeftEmpty && "bg-muted/20 dark:bg-muted/10 opacity-40 select-none"
                  )}
                >
                  {/* Left Line Number */}
                  <span className="w-10 shrink-0 text-right pr-2 py-0.5 select-none font-mono text-[10px] text-muted-foreground border-r border-border/30 bg-background/30">
                    {left.lineNumber ?? ""}
                  </span>

                  {/* Left Marker (- or space) */}
                  <span
                    className={cn(
                      "w-5 shrink-0 text-center py-0.5 select-none font-bold text-[11px]",
                      isLeftRemoved ? "text-rose-700 dark:text-rose-400" : "text-muted-foreground"
                    )}
                  >
                    {isLeftRemoved ? "-" : ""}
                  </span>

                  {/* Left Text with intra-line parts */}
                  <div className="flex-1 px-1.5 py-0.5 whitespace-pre-wrap break-all min-w-0">
                    {left.parts ? (
                      left.parts.map((p, pIdx) =>
                        p.removed ? (
                          <mark
                            key={pIdx}
                            className="rounded-[2px] bg-rose-500/30 dark:bg-rose-500/40 text-rose-950 dark:text-rose-100 font-semibold ring-1 ring-rose-500/40"
                          >
                            {p.value}
                          </mark>
                        ) : (
                          <span key={pIdx}>{p.value}</span>
                        )
                      )
                    ) : (
                      <span>{left.text}</span>
                    )}
                  </div>
                </div>

                {/* Right Side (Modified / New) */}
                <div
                  className={cn(
                    "flex items-stretch min-w-0 min-h-[22px]",
                    isRightAdded && "bg-emerald-500/10 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-200",
                    isRightEmpty && "bg-muted/20 dark:bg-muted/10 opacity-40 select-none"
                  )}
                >
                  {/* Right Line Number */}
                  <span className="w-10 shrink-0 text-right pr-2 py-0.5 select-none font-mono text-[10px] text-muted-foreground border-r border-border/30 bg-background/30">
                    {right.lineNumber ?? ""}
                  </span>

                  {/* Right Marker (+ or space) */}
                  <span
                    className={cn(
                      "w-5 shrink-0 text-center py-0.5 select-none font-bold text-[11px]",
                      isRightAdded ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"
                    )}
                  >
                    {isRightAdded ? "+" : ""}
                  </span>

                  {/* Right Text with intra-line parts */}
                  <div className="flex-1 px-1.5 py-0.5 whitespace-pre-wrap break-all min-w-0">
                    {right.parts ? (
                      right.parts.map((p, pIdx) =>
                        p.added ? (
                          <mark
                            key={pIdx}
                            className="rounded-[2px] bg-emerald-500/30 dark:bg-emerald-500/40 text-emerald-950 dark:text-emerald-100 font-semibold ring-1 ring-emerald-500/40"
                          >
                            {p.value}
                          </mark>
                        ) : (
                          <span key={pIdx}>{p.value}</span>
                        )
                      )
                    ) : (
                      <span>{right.text}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. Unified (Inline) View
  return (
    <div className="size-full overflow-auto font-mono text-xs leading-relaxed select-text">
      {/* Sticky Pane Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border/80 bg-muted/80 backdrop-blur-xs px-3 py-1.5 text-[11px] font-semibold text-muted-foreground select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-emerald-500/80" />
            <span>{ui.unifiedDiff}</span>
          </span>
          <span className="text-muted-foreground/50">•</span>
          <span>
            +{stats.added} / -{stats.removed}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground">
            {unifiedLines.length} {ui.rows}
          </span>
          {onSwitchToEdit && (
            <button
              type="button"
              onClick={onSwitchToEdit}
              className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors cursor-pointer"
              title={ui.backToEditor}
            >
              <PencilLine className="size-3" />
              <span>{ui.edit}</span>
            </button>
          )}
        </div>
      </div>

      {/* Unified Lines Table */}
      <div className="min-w-full divide-y divide-border/20">
        {unifiedLines.map((line) => {
          const isAdded = line.type === "added";
          const isRemoved = line.type === "removed";

          return (
            <div
              key={line.id}
              className={cn(
                "flex items-stretch min-h-[22px] transition-colors",
                isAdded && "bg-emerald-500/10 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-200",
                isRemoved && "bg-rose-500/10 dark:bg-rose-950/20 text-rose-950 dark:text-rose-200",
                !isAdded && !isRemoved && "hover:bg-muted/15"
              )}
            >
              {/* Old Line Number */}
              <span className="w-10 shrink-0 text-right pr-2 py-0.5 select-none font-mono text-[10px] text-muted-foreground border-r border-border/30 bg-background/30">
                {line.oldLineNumber ?? ""}
              </span>

              {/* New Line Number */}
              <span className="w-10 shrink-0 text-right pr-2 py-0.5 select-none font-mono text-[10px] text-muted-foreground border-r border-border/30 bg-background/30">
                {line.newLineNumber ?? ""}
              </span>

              {/* Marker (+, -, space) */}
              <span
                className={cn(
                  "w-6 shrink-0 text-center py-0.5 select-none font-bold text-[11px]",
                  isAdded && "text-emerald-700 dark:text-emerald-400",
                  isRemoved && "text-rose-700 dark:text-rose-400",
                  !isAdded && !isRemoved && "text-muted-foreground"
                )}
              >
                {isAdded ? "+" : isRemoved ? "-" : " "}
              </span>

              {/* Text content */}
              <div className="flex-1 px-2 py-0.5 whitespace-pre-wrap break-all min-w-0">
                {line.parts ? (
                  line.parts.map((p, pIdx) => {
                    if (p.added) {
                      return (
                        <mark
                          key={pIdx}
                          className="rounded-[2px] bg-emerald-500/30 dark:bg-emerald-500/40 text-emerald-950 dark:text-emerald-100 font-semibold ring-1 ring-emerald-500/40"
                        >
                          {p.value}
                        </mark>
                      );
                    }
                    if (p.removed) {
                      return (
                        <mark
                          key={pIdx}
                          className="rounded-[2px] bg-rose-500/30 dark:bg-rose-500/40 text-rose-950 dark:text-rose-100 font-semibold ring-1 ring-rose-500/40"
                        >
                          {p.value}
                        </mark>
                      );
                    }
                    return <span key={pIdx}>{p.value}</span>;
                  })
                ) : (
                  <span>{line.text}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
