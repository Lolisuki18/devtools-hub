"use client";

import { STRINGS } from "./node-detail-panel.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import {
Flame,
AlertTriangle,
Lightbulb,HardDrive,
Clock,Filter,Database,
Layers,
X
} from "lucide-react";
import { type ExplainNode } from "@/lib/sql-explain-utils";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface NodeDetailPanelProps {
  node: ExplainNode | null;
  totalQueryTime: number;
  onClose?: () => void;
}

export function NodeDetailPanel({
  node,
  onClose,
}: NodeDetailPanelProps) {
  const ui = useToolStrings(STRINGS);
  const { language } = useLanguage();

  if (!node) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center border rounded-xl border-dashed border-border bg-card/30 text-muted-foreground">
        <Layers className="w-10 h-10 stroke-1 opacity-40 mb-3" />
        <p className="text-sm font-medium text-foreground">
          {ui.noPlanNodeSelected}
        </p>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
          {ui.clickOnAnyOperationNode}
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col rounded-xl border border-border/80 bg-card/60 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3.5 border-b border-border/70 bg-muted/40">
        <div className="flex items-center gap-2 min-w-0">
          <Badge
            variant="outline"
            className={`font-mono text-xs px-2 py-0.5 font-bold ${
              node.isBottleneck
                ? "border-red-500/40 bg-red-500/10 text-red-800 dark:text-red-400"
                : "border-primary/40 bg-primary/10 text-primary"
            }`}
          >
            {node.nodeType}
          </Badge>
          {node.relationName && (
            <span className="text-xs font-semibold text-foreground truncate">
              {node.schema ? `${node.schema}.` : ""}
              {node.relationName}
              {node.alias && node.alias !== node.relationName ? ` (${node.alias})` : ""}
            </span>
          )}
        </div>

        {onClose && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            className="size-7 text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </Button>
        )}
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs" tabIndex={0}>
        {/* Issues & Actionable Optimization Tips */}
        {node.issues.length > 0 && (
          <div className="space-y-2">
            <div className="font-semibold text-foreground flex items-center gap-1.5 text-xs">
              <Lightbulb className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <span>{ui.actionableTuningTips}</span>
            </div>

            {node.issues.map((issue, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                  issue.type === "critical"
                    ? "border-red-500/30 bg-red-500/10 text-red-800 dark:text-red-300"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  {issue.type === "critical" ? (
                    <Flame className="w-3.5 h-3.5 shrink-0 fill-current" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{language === "vi" ? issue.titleVi : issue.titleEn}</span>
                </div>
                <p className="leading-relaxed">{language === "vi" ? issue.descriptionVi : issue.descriptionEn}</p>
                <div className="pt-1 border-t border-current/20 flex items-start gap-1 font-medium">
                  <span className="font-bold text-[11px] shrink-0">
                    {ui.action}
                  </span>
                  <span className="font-mono text-[11px] leading-relaxed select-all">
                    {language === "vi" ? issue.recommendationVi : issue.recommendationEn}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Timings Section */}
        <div className="space-y-2">
          <div className="font-semibold text-foreground flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-primary" />
            <span>{ui.actualTimings}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-muted/40 p-2.5 rounded-lg border border-border/60">
            <div>
              <div className="text-[11px] text-muted-foreground">{ui.exclusiveTime}</div>
              <div className="font-mono font-bold text-sm text-foreground">
                {node.exclusiveTime.toFixed(2)} ms
              </div>
            </div>
            <div>
              <div className="text-[11px] text-muted-foreground">{ui.ofQueryTime}</div>
              <div className={`font-mono font-bold text-sm ${node.percentOfTotal >= 30 ? "text-red-700 dark:text-red-400" : "text-foreground"}`}>
                {node.percentOfTotal.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-muted-foreground">{ui.inclusiveTime}</div>
              <div className="font-mono text-xs text-muted-foreground">
                {node.inclusiveTime.toFixed(2)} ms
              </div>
            </div>
            <div>
              <div className="text-[11px] text-muted-foreground">{ui.loopsCount}</div>
              <div className="font-mono text-xs text-muted-foreground">
                {node.actualLoops || 1}
              </div>
            </div>
          </div>
        </div>

        {/* Rows & Statistics Estimation Accuracy */}
        <div className="space-y-2">
          <div className="font-semibold text-foreground flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-primary" />
              <span>{ui.rowEstimationAccuracy}</span>
            </span>
            {node.isStaleStats && (
              <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-400 text-[10px] h-4.5 px-1.5">
                {ui.staleStats}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 bg-muted/40 p-2.5 rounded-lg border border-border/60 text-center font-mono">
            <div>
              <div className="text-[10px] text-muted-foreground">{ui.planned}</div>
              <div className="text-xs font-semibold text-foreground mt-0.5">
                {node.planRows.toLocaleString("en-US")}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground">{ui.actual}</div>
              <div className="text-xs font-semibold text-foreground mt-0.5">
                {node.actualRows !== undefined ? node.actualRows.toLocaleString("en-US") : "N/A"}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground">{ui.multiplier}</div>
              <div className={`text-xs font-bold mt-0.5 ${node.isStaleStats ? "text-amber-700 dark:text-amber-400" : "text-emerald-700 dark:text-emerald-400"}`}>
                {node.actualRows !== undefined ? `${node.estimationFactor.toFixed(1)}x` : "1.0x"}
              </div>
            </div>
          </div>
        </div>

        {/* Buffers & Cache I/O */}
        {node.buffers && (
          <div className="space-y-2">
            <div className="font-semibold text-foreground flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                <span>{ui.bufferIOCacheHit}</span>
              </span>
              <span className="font-mono text-xs font-bold text-foreground">
                {node.buffers.hitRatio.toFixed(1)}% RAM
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-muted/40 p-2.5 rounded-lg border border-border/60 font-mono text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Shared Hit (RAM):</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400">{node.buffers.sharedHit.toLocaleString("en-US")}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Shared Read (Disk):</span>
                <span className={`font-bold ${node.buffers.sharedRead > 0 ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground"}`}>
                  {node.buffers.sharedRead.toLocaleString("en-US")}
                </span>
              </div>
              {node.buffers.sharedDirtied > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Dirtied:</span>
                  <span>{node.buffers.sharedDirtied}</span>
                </div>
              )}
              {node.buffers.sharedWritten > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Written:</span>
                  <span>{node.buffers.sharedWritten}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Conditions (Filter, Index Cond, Sort) */}
        {(node.filter || node.indexCond || node.hashCond || node.sortKey) && (
          <div className="space-y-2">
            <div className="font-semibold text-foreground flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-primary" />
              <span>{ui.predicatesIndexes}</span>
            </div>

            <div className="space-y-2 bg-muted/30 p-2.5 rounded-lg border border-border/60">
              {node.indexName && (
                <div>
                  <span className="text-[10px] text-muted-foreground block">{ui.indexName}</span>
                  <code className="text-[11px] font-mono font-semibold text-primary">{node.indexName}</code>
                </div>
              )}

              {node.indexCond && (
                <div>
                  <span className="text-[10px] text-muted-foreground block">Index Cond:</span>
                  <code className="text-[11px] font-mono text-foreground break-all">{node.indexCond}</code>
                </div>
              )}

              {node.filter && (
                <div>
                  <span className="text-[10px] text-muted-foreground block">Filter:</span>
                  <code className="text-[11px] font-mono text-foreground break-all">{node.filter}</code>
                  {node.rowsRemovedByFilter !== undefined && (
                    <div className="text-[11px] text-red-700 dark:text-red-400 mt-1 font-medium">
                      ⚠️ {ui.removed}
                      <strong>{node.rowsRemovedByFilter.toLocaleString("en-US")}</strong>
                      {ui.rowsByFilter}
                    </div>
                  )}
                </div>
              )}

              {node.hashCond && (
                <div>
                  <span className="text-[10px] text-muted-foreground block">Hash Cond:</span>
                  <code className="text-[11px] font-mono text-foreground break-all">{node.hashCond}</code>
                </div>
              )}

              {node.sortKey && node.sortKey.length > 0 && (
                <div>
                  <span className="text-[10px] text-muted-foreground block">Sort Key:</span>
                  <code className="text-[11px] font-mono text-foreground">{node.sortKey.join(", ")}</code>
                  {node.sortMethod && (
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      Method: <span className="font-semibold text-foreground">{node.sortMethod}</span>
                      {node.sortSpaceUsed ? ` (${node.sortSpaceUsed} kB ${node.sortSpaceType || ""})` : ""}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Cost & Planner Units */}
        <div className="space-y-1.5 pt-2 border-t border-border/50 text-[11px] text-muted-foreground font-mono flex items-center justify-between">
          <span>Cost: {node.startupCost.toFixed(2)} .. {node.totalCost.toFixed(2)}</span>
          <span>Width: {node.planWidth} bytes</span>
        </div>
      </div>
    </div>
  );
}
