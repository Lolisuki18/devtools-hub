"use client";

import { useState } from "react";
import {
ChevronRight,
ChevronDown,
Flame,
AlertTriangle,
Layers,
Database,ArrowRightLeft,
ArrowUpDown,
Calculator,
SlidersHorizontal
} from "lucide-react";
import { type ExplainNode } from "@/lib/sql-explain-utils";
import { useLanguage } from "@/components/language-provider";

interface PlanTreeViewProps {
  rootNode: ExplainNode;
  selectedNode: ExplainNode | null;
  onSelectNode: (node: ExplainNode) => void;
  totalQueryTime: number;
}

// Icon helper by Node Type
type NodeIconKind = "scan" | "join" | "sort" | "aggregate" | "limit" | "other";

const NODE_ICONS: Record<NodeIconKind, typeof Database> = {
  scan: Database,
  join: ArrowRightLeft,
  sort: ArrowUpDown,
  aggregate: Calculator,
  limit: SlidersHorizontal,
  other: Layers,
};

function getNodeIconKind(nodeType: string): NodeIconKind {
  const lower = nodeType.toLowerCase();
  if (lower.includes("scan")) return "scan";
  if (lower.includes("join") || lower.includes("loop")) return "join";
  if (lower.includes("sort")) return "sort";
  if (lower.includes("aggregate") || lower.includes("group")) return "aggregate";
  if (lower.includes("limit")) return "limit";
  return "other";
}

// Badge color by Node Type
function getNodeBadgeColor(nodeType: string, isBottleneck: boolean) {
  if (isBottleneck) {
    return "border-red-500/50 bg-red-500/10 text-red-800 dark:text-red-400";
  }
  const lower = nodeType.toLowerCase();
  if (lower.includes("scan")) {
    return "border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300";
  }
  if (lower.includes("join") || lower.includes("loop")) {
    return "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300";
  }
  if (lower.includes("sort")) {
    return "border-cyan-500/40 bg-cyan-500/10 text-cyan-800 dark:text-cyan-300";
  }
  if (lower.includes("aggregate") || lower.includes("group")) {
    return "border-purple-500/40 bg-purple-500/10 text-purple-800 dark:text-purple-300";
  }
  return "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300";
}

interface TreeNodeItemProps {
  node: ExplainNode;
  selectedNode: ExplainNode | null;
  onSelectNode: (node: ExplainNode) => void;
  collapsedIds: Set<string>;
  onToggleCollapse: (id: string) => void;
  totalQueryTime: number;
  depth?: number;
}

function TreeNodeItem({
  node,
  selectedNode,
  onSelectNode,
  collapsedIds,
  onToggleCollapse,
  totalQueryTime,
  depth = 0,
}: TreeNodeItemProps) {
  const { language } = useLanguage();
  const isSelected = selectedNode?.id === node.id;
  const isCollapsed = collapsedIds.has(node.id);
  const hasChildren = node.children.length > 0;
  const Icon = NODE_ICONS[getNodeIconKind(node.nodeType)];

  const criticalCount = node.issues.filter((i) => i.type === "critical").length;
  const warningCount = node.issues.filter((i) => i.type === "warning").length;

  // Percentage bar styling
  const pct = node.percentOfTotal;
  const isBottleneck = node.isBottleneck;
  const barColor = isBottleneck
    ? "bg-red-500"
    : pct >= 15
    ? "bg-amber-500"
    : pct >= 5
    ? "bg-blue-500"
    : "bg-emerald-500/60";

  return (
    <div className="flex flex-col">
      <div
        className={`group relative flex items-start gap-2.5 rounded-xl border p-2.5 transition-all cursor-pointer ${
          isSelected
            ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary/40"
            : isBottleneck
            ? "border-red-500/40 bg-red-500/5 hover:bg-red-500/10"
            : "border-border/70 bg-card/40 hover:bg-muted/50 hover:border-border"
        }`}
        style={{ marginLeft: `${depth * 20}px` }}
        onClick={() => onSelectNode(node)}
      >
        {/* Branch / Collapse Toggle button */}
        <div className="pt-0.5 shrink-0 flex items-center">
          {hasChildren ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCollapse(node.id);
              }}
              aria-label={isCollapsed ? "Expand" : "Collapse"}
        aria-expanded={!isCollapsed}
        className="size-5 rounded flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              
            >
              {isCollapsed ? (
                <ChevronRight className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )}
            </button>
          ) : (
            <div className="size-5 flex items-center justify-center">
              <span className="size-1.5 rounded-full bg-border" />
            </div>
          )}
        </div>

        {/* Node Details Body */}
        <div className="flex-1 min-w-0 space-y-1.5">
          {/* Top Line: Node Type, Target relation, and Alert chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 font-mono text-[11px] font-bold px-2 py-0.5 rounded-md border ${getNodeBadgeColor(
                node.nodeType,
                isBottleneck
              )}`}
            >
              <Icon className="size-3 shrink-0" />
              <span>{node.nodeType}</span>
            </span>

            {node.relationName && (
              <span className="text-xs font-semibold text-foreground truncate">
                {node.schema ? `${node.schema}.` : ""}
                {node.relationName}
                {node.alias && node.alias !== node.relationName ? ` (${node.alias})` : ""}
              </span>
            )}

            {node.indexName && (
              <span className="font-mono text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded border border-border/50 truncate max-w-[200px]" title={node.indexName}>
                using {node.indexName}
              </span>
            )}

            {/* Warning / Bottleneck Badges */}
            {isBottleneck && (
              <span className="inline-flex items-center gap-1 rounded-full border border-red-500/40 bg-red-500/15 px-2 py-0.5 text-[10px] font-bold text-red-800 dark:text-red-400">
                <Flame className="size-3 fill-current animate-pulse" />
                <span>{language === "vi" ? "Điểm nghẽn" : "Bottleneck"}</span>
              </span>
            )}

            {criticalCount > 0 && !isBottleneck && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-red-500/30 bg-red-500/10 px-1.5 py-0.5 text-[10px] font-medium text-red-800 dark:text-red-400">
                <AlertTriangle className="size-3" />
                <span>{criticalCount}</span>
              </span>
            )}

            {warningCount > 0 && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-400">
                <AlertTriangle className="size-3" />
                <span>{warningCount}</span>
              </span>
            )}
          </div>

          {/* Timing Percentage Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
              <div className="flex items-center gap-2">
                <span>
                  {language === "vi" ? "Riêng: " : "Exclusive: "}
                  <strong className="text-foreground">{node.exclusiveTime.toFixed(2)} ms</strong>
                </span>
                {node.inclusiveTime > node.exclusiveTime && (
                  <span className="text-[10px] opacity-70">
                    ({language === "vi" ? "kèm con: " : "total: "}{node.inclusiveTime.toFixed(2)} ms)
                  </span>
                )}
              </div>
              <span className={`font-bold ${isBottleneck ? "text-red-700 dark:text-red-400" : "text-foreground"}`}>
                {pct.toFixed(1)}%
              </span>
            </div>

            {/* Bar */}
            <div className="w-full h-1.5 bg-muted/60 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                style={{ width: `${Math.max(2, pct)}%` }}
              />
            </div>
          </div>

          {/* Quick Metrics Line (Rows & Buffers) */}
          <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-muted-foreground pt-0.5">
            {node.actualRows !== undefined ? (
              <span>
                {language === "vi" ? "Dòng thực tế: " : "Rows: "}
                <strong className="text-foreground">{node.actualRows.toLocaleString("en-US")}</strong>
                <span> ({language === "vi" ? "kế hoạch" : "planned"}: {node.planRows.toLocaleString("en-US")})</span>
              </span>
            ) : (
              <span>
                {language === "vi" ? "Dòng ước lượng: " : "Est. rows: "}
                <strong className="text-foreground">{node.planRows.toLocaleString("en-US")}</strong>
              </span>
            )}

            {node.buffers && (
              <span>
                Cache:{" "}
                <strong className={node.buffers.hitRatio >= 90 ? "text-emerald-700 dark:text-emerald-400" : "text-amber-800 dark:text-amber-400"}>
                  {node.buffers.hitRatio.toFixed(0)}%
                </strong>
                <span> ({node.buffers.sharedHit} hit / {node.buffers.sharedRead} read)</span>
              </span>
            )}

            {node.rowsRemovedByFilter !== undefined && node.rowsRemovedByFilter > 0 && (
              <span className="text-amber-800 dark:text-amber-400 font-medium">
                -{node.rowsRemovedByFilter.toLocaleString("en-US")} {language === "vi" ? "dòng lọc bỏ" : "filtered"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Render Children Recursively if not collapsed */}
      {hasChildren && !isCollapsed && (
        <div className="mt-1 space-y-1 relative pl-2">
          {node.children.map((child) => (
            <TreeNodeItem
              key={child.id}
              node={child}
              selectedNode={selectedNode}
              onSelectNode={onSelectNode}
              collapsedIds={collapsedIds}
              onToggleCollapse={onToggleCollapse}
              totalQueryTime={totalQueryTime}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function PlanTreeView({
  rootNode,
  selectedNode,
  onSelectNode,
  totalQueryTime,
}: PlanTreeViewProps) {
  const { language } = useLanguage();
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  const handleToggleCollapse = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    setCollapsedIds(new Set());
  };

  const handleCollapseAll = () => {
    const allIds = new Set<string>();
    function collect(n: ExplainNode) {
      if (n.children.length > 0) allIds.add(n.id);
      n.children.forEach(collect);
    }
    collect(rootNode);
    setCollapsedIds(allIds);
  };

  return (
    <div className="flex flex-col h-full rounded-xl border border-border/80 bg-card/50 shadow-xs overflow-hidden">
      {/* Top Toolbar */}
      <div className="flex items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2 shrink-0">
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-primary" />
          <span className="font-mono text-xs font-bold text-foreground">
            {language === "vi" ? "Sơ đồ cây các thao tác (Plan Tree)" : "Plan Tree Hierarchy"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={handleExpandAll}
            className="px-2 py-0.5 rounded text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            {language === "vi" ? "Mở rộng tất cả" : "Expand All"}
          </button>
          <span className="text-border">|</span>
          <button
            type="button"
            onClick={handleCollapseAll}
            className="px-2 py-0.5 rounded text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            {language === "vi" ? "Thu gọn" : "Collapse All"}
          </button>
        </div>
      </div>

      {/* Tree Content */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-1.5">
        <TreeNodeItem
          node={rootNode}
          selectedNode={selectedNode}
          onSelectNode={onSelectNode}
          collapsedIds={collapsedIds}
          onToggleCollapse={handleToggleCollapse}
          totalQueryTime={totalQueryTime}
          depth={0}
        />
      </div>
    </div>
  );
}
