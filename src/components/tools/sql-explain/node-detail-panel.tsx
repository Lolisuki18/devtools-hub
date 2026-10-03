"use client";

import React from "react";
import {
  Flame,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  HardDrive,
  Clock,
  Zap,
  Filter,
  ArrowRight,
  Database,
  Layers,
  X,
  Code2,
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
  totalQueryTime,
  onClose,
}: NodeDetailPanelProps) {
  const { language } = useLanguage();

  if (!node) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center border rounded-xl border-dashed border-border bg-card/30 text-muted-foreground">
        <Layers className="w-10 h-10 stroke-1 opacity-40 mb-3" />
        <p className="text-sm font-medium text-foreground">
          {language === "vi" ? "Chưa chọn nút thực thi nào" : "No Plan Node Selected"}
        </p>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
          {language === "vi"
            ? "Nhấp vào bất kỳ nút nào trên sơ đồ cây bên trái để xem chi tiết chi phí, thời gian, bộ đệm RAM/đĩa và gợi ý tối ưu."
            : "Click on any operation node in the plan tree to view cost, timings, buffer usage, and tuning advice."}
        </p>
      </div>
    );
  }

  const isCritical = node.issues.some((i) => i.type === "critical");
  const isWarning = node.issues.some((i) => i.type === "warning");

  return (
    <div className="h-full flex flex-col rounded-xl border border-border/80 bg-card/60 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3.5 border-b border-border/70 bg-muted/40">
        <div className="flex items-center gap-2 min-w-0">
          <Badge
            variant="outline"
            className={`font-mono text-xs px-2 py-0.5 font-bold ${
              node.isBottleneck
                ? "border-red-500/40 bg-red-500/10 text-red-500"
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
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {/* Issues & Actionable Optimization Tips */}
        {node.issues.length > 0 && (
          <div className="space-y-2">
            <div className="font-semibold text-foreground flex items-center gap-1.5 text-xs">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span>{language === "vi" ? "Gợi ý tối ưu hóa (Optimization Tips)" : "Actionable Tuning Tips"}</span>
            </div>

            {node.issues.map((issue, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                  issue.type === "critical"
                    ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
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
                <p className="leading-relaxed opacity-90">{language === "vi" ? issue.descriptionVi : issue.descriptionEn}</p>
                <div className="pt-1 border-t border-current/20 flex items-start gap-1 font-medium">
                  <span className="font-bold text-[11px] shrink-0">
                    {language === "vi" ? "Giải pháp: " : "Action: "}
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
            <span>{language === "vi" ? "Thời gian thực thi (Actual Timings)" : "Actual Timings"}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-muted/40 p-2.5 rounded-lg border border-border/60">
            <div>
              <div className="text-[11px] text-muted-foreground">{language === "vi" ? "Thời gian riêng (Exclusive)" : "Exclusive Time"}</div>
              <div className="font-mono font-bold text-sm text-foreground">
                {node.exclusiveTime.toFixed(2)} ms
              </div>
            </div>
            <div>
              <div className="text-[11px] text-muted-foreground">{language === "vi" ? "Tỷ lệ trên tổng truy vấn" : "% of Query Time"}</div>
              <div className={`font-mono font-bold text-sm ${node.percentOfTotal >= 30 ? "text-red-500" : "text-foreground"}`}>
                {node.percentOfTotal.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-muted-foreground">{language === "vi" ? "Tổng thời gian (Inclusive)" : "Inclusive Time"}</div>
              <div className="font-mono text-xs text-muted-foreground">
                {node.inclusiveTime.toFixed(2)} ms
              </div>
            </div>
            <div>
              <div className="text-[11px] text-muted-foreground">{language === "vi" ? "Số vòng lặp (Loops)" : "Loops Count"}</div>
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
              <span>{language === "vi" ? "Độ chính xác ước lượng số dòng" : "Row Estimation Accuracy"}</span>
            </span>
            {node.isStaleStats && (
              <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-500 text-[10px] h-4.5 px-1.5">
                {language === "vi" ? "Cần chạy ANALYZE" : "Stale Stats"}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 bg-muted/40 p-2.5 rounded-lg border border-border/60 text-center font-mono">
            <div>
              <div className="text-[10px] text-muted-foreground">{language === "vi" ? "Kế hoạch (Plan)" : "Planned"}</div>
              <div className="text-xs font-semibold text-foreground mt-0.5">
                {node.planRows.toLocaleString("en-US")}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground">{language === "vi" ? "Thực tế (Actual)" : "Actual"}</div>
              <div className="text-xs font-semibold text-foreground mt-0.5">
                {node.actualRows !== undefined ? node.actualRows.toLocaleString("en-US") : "N/A"}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground">{language === "vi" ? "Chênh lệch" : "Multiplier"}</div>
              <div className={`text-xs font-bold mt-0.5 ${node.isStaleStats ? "text-amber-500" : "text-emerald-500"}`}>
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
                <HardDrive className="w-3.5 h-3.5 text-blue-500" />
                <span>{language === "vi" ? "Bộ đệm I/O & Tỷ lệ trúng RAM (Buffers)" : "Buffer I/O & Cache Hit"}</span>
              </span>
              <span className="font-mono text-xs font-bold text-foreground">
                {node.buffers.hitRatio.toFixed(1)}% RAM
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-muted/40 p-2.5 rounded-lg border border-border/60 font-mono text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Shared Hit (RAM):</span>
                <span className="font-bold text-emerald-500">{node.buffers.sharedHit.toLocaleString("en-US")}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Shared Read (Disk):</span>
                <span className={`font-bold ${node.buffers.sharedRead > 0 ? "text-amber-500" : "text-muted-foreground"}`}>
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
              <span>{language === "vi" ? "Điều kiện lọc & Chỉ mục (Predicates)" : "Predicates & Indexes"}</span>
            </div>

            <div className="space-y-2 bg-muted/30 p-2.5 rounded-lg border border-border/60">
              {node.indexName && (
                <div>
                  <span className="text-[10px] text-muted-foreground block">{language === "vi" ? "Tên chỉ mục (Index Name):" : "Index Name:"}</span>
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
                    <div className="text-[11px] text-red-500 dark:text-red-400 mt-1 font-medium">
                      ⚠️ {language === "vi" ? "Đã loại bỏ " : "Removed "}
                      <strong>{node.rowsRemovedByFilter.toLocaleString("en-US")}</strong>
                      {language === "vi" ? " dòng không thỏa mãn điều kiện Filter" : " rows by Filter"}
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
