"use client";

import { STRINGS } from "./diff-stats.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { CheckCircle2,Minus,Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { DiffStats } from "@/lib/diff-utils";

interface DiffStatsProps {
  stats: DiffStats;
  className?: string;
  compact?: boolean;
}

export function DiffStatsBadge({ stats, className, compact = false }: DiffStatsProps) {
  const ui = useToolStrings(STRINGS);

  if (stats.isEmpty) {
    return (
      <span className={cn("text-xs text-muted-foreground", className)}>
        {ui.noContent}
      </span>
    );
  }

  if (stats.isIdentical) {
    return (
      <div className={cn("flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium", className)}>
        <CheckCircle2 className="size-3.5" />
        <span>
          {ui.textsAreIdentical0Differences}
        </span>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-1.5 text-xs font-mono", className)}>
      {/* Additions */}
      <Badge
        variant="outline"
        className="h-5 px-1.5 gap-1 border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-semibold"
      >
        <Plus className="size-3" />
        <span>
          {stats.added} {compact ? "" : ui.added}
        </span>
      </Badge>

      {/* Deletions */}
      <Badge
        variant="outline"
        className="h-5 px-1.5 gap-1 border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-300 font-semibold"
      >
        <Minus className="size-3" />
        <span>
          {stats.removed} {compact ? "" : ui.removed}
        </span>
      </Badge>

      {/* Unchanged (optional in compact mode) */}
      {!compact && stats.unchanged > 0 && (
        <Badge
          variant="outline"
          className="h-5 px-1.5 border-border/70 bg-muted/40 text-muted-foreground font-normal"
        >
          <span>
            {stats.unchanged} {ui.unchanged}
          </span>
        </Badge>
      )}
    </div>
  );
}
