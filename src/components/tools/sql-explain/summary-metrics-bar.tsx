"use client";

import {
Clock,
Zap,
HardDrive,Flame,
CheckCircle2,
CalendarClock
} from "lucide-react";
import { type ExplainSummary,type ExplainNode } from "@/lib/sql-explain-utils";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";

interface SummaryMetricsBarProps {
  summary: ExplainSummary;
  onSelectNode: (node: ExplainNode) => void;
}

export function SummaryMetricsBar({
  summary,
  onSelectNode,
}: SummaryMetricsBarProps) {
  const { language } = useLanguage();

  const isSlow = summary.totalExecutionTime >= 100;
  const isModerate = summary.totalExecutionTime >= 20 && summary.totalExecutionTime < 100;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {/* 1. Total Execution Time */}
      <div className="p-3 rounded-xl border border-border/70 bg-card/60 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 font-medium">
            <Clock className="w-3.5 h-3.5 text-primary" />
            {language === "vi" ? "Thời gian chạy" : "Execution Time"}
          </span>
          {isSlow ? (
            <Badge variant="outline" className="border-red-500/30 bg-red-500/10 text-red-800 dark:text-red-400 text-[10px] h-4.5 px-1.5">
              {language === "vi" ? "Chậm" : "Slow"}
            </Badge>
          ) : isModerate ? (
            <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-400 text-[10px] h-4.5 px-1.5">
              {language === "vi" ? "Trung bình" : "Medium"}
            </Badge>
          ) : (
            <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 text-[10px] h-4.5 px-1.5">
              {language === "vi" ? "Nhanh" : "Fast"}
            </Badge>
          )}
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-xl font-bold font-mono text-foreground tracking-tight">
            {summary.totalExecutionTime.toFixed(2)}
          </span>
          <span className="text-xs text-muted-foreground font-mono">ms</span>
        </div>
        <div className="mt-1 text-[10px] text-muted-foreground flex items-center gap-1">
          <CalendarClock className="w-3 h-3 text-muted-foreground" />
          <span>
            {language === "vi" ? "Lập kế hoạch: " : "Planning: "}
            <strong className="font-mono text-foreground">{summary.planningTime.toFixed(2)} ms</strong>
          </span>
        </div>
      </div>

      {/* 2. Total Cost */}
      <div className="p-3 rounded-xl border border-border/70 bg-card/60 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 font-medium">
            <Zap className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            {language === "vi" ? "Tổng chi phí (Cost)" : "Estimated Cost"}
          </span>
          <span className="text-[10px] font-mono text-muted-foreground">
            {summary.totalNodes} {language === "vi" ? "nút" : "nodes"}
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-xl font-bold font-mono text-foreground tracking-tight">
            {summary.totalCost.toLocaleString("en-US", { maximumFractionDigits: 1 })}
          </span>
          <span className="text-xs text-muted-foreground font-mono">pts</span>
        </div>
        <div className="mt-1 text-[10px] text-muted-foreground">
          {language === "vi" ? "Ước lượng của Optimizer" : "PostgreSQL planner units"}
        </div>
      </div>

      {/* 3. Cache Hit Ratio */}
      <div className="p-3 rounded-xl border border-border/70 bg-card/60 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 font-medium">
            <HardDrive className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            {language === "vi" ? "Trúng Cache (RAM)" : "Cache Hit Ratio"}
          </span>
          <span className="text-[10px] font-mono text-muted-foreground">Buffers</span>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span
            className={`text-xl font-bold font-mono tracking-tight ${
              summary.overallCacheHitRatio >= 95
                ? "text-emerald-700 dark:text-emerald-400"
                : summary.overallCacheHitRatio >= 80
                ? "text-amber-700 dark:text-amber-400"
                : "text-red-700 dark:text-red-400"
            }`}
          >
            {summary.overallCacheHitRatio.toFixed(1)}%
          </span>
        </div>
        {/* Progress bar */}
        <div className="mt-1.5 w-full h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              summary.overallCacheHitRatio >= 95
                ? "bg-emerald-500"
                : summary.overallCacheHitRatio >= 80
                ? "bg-amber-500"
                : "bg-red-500"
            }`}
            style={{ width: `${Math.max(5, summary.overallCacheHitRatio)}%` }}
          />
        </div>
      </div>

      {/* 4. Primary Bottleneck or Issues */}
      <div
        onClick={() => {
          if (summary.primaryBottleneck) {
            onSelectNode(summary.primaryBottleneck);
          }
        }}
        className={`p-3 rounded-xl border shadow-xs flex flex-col justify-between transition-colors ${
          summary.primaryBottleneck
            ? "border-red-500/30 bg-red-500/5 hover:bg-red-500/10 cursor-pointer"
            : "border-border/70 bg-card/60"
        }`}
      >
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 font-medium text-red-700 dark:text-red-400">
            <Flame className="w-3.5 h-3.5 fill-current animate-pulse" />
            {language === "vi" ? "Điểm nghẽn lớn nhất" : "Top Bottleneck"}
          </span>
          {summary.criticalIssuesCount > 0 && (
            <Badge variant="outline" className="border-red-500/40 bg-red-500/15 text-red-800 dark:text-red-400 text-[10px] h-4 px-1 font-mono">
              {summary.criticalIssuesCount} {language === "vi" ? "lỗi" : "issues"}
            </Badge>
          )}
        </div>
        {summary.primaryBottleneck ? (
          <div className="mt-1.5 space-y-0.5">
            <div className="text-sm font-semibold text-foreground truncate" title={summary.primaryBottleneck.nodeType}>
              {summary.primaryBottleneck.nodeType}
              {summary.primaryBottleneck.relationName ? ` (${summary.primaryBottleneck.relationName})` : ""}
            </div>
            <div className="text-xs font-mono text-red-700 dark:text-red-400 font-medium">
              {summary.primaryBottleneck.percentOfTotal.toFixed(1)}% ({summary.primaryBottleneck.exclusiveTime.toFixed(1)} ms)
            </div>
          </div>
        ) : (
          <div className="mt-2 text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-4 h-4" />
            <span>{language === "vi" ? "Kế hoạch tối ưu" : "No bottleneck"}</span>
          </div>
        )}
        <div className="mt-1 text-[10px] text-muted-foreground">
          {language === "vi" ? "Nhấp để xem gợi ý tối ưu" : "Click to view advice"}
        </div>
      </div>
    </div>
  );
}
