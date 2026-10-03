"use client";

import { useState,useMemo } from "react";
import {
Network,
Sparkles,
Play,
Eraser,
Copy,
Check,
AlertCircle,
FileCode2,
ChevronDown,
Layers,
Flame,
AlertTriangle,
Lightbulb,SlidersHorizontal,
type LucideIcon
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
DropdownMenu,
DropdownMenuContent,
DropdownMenuItem,
DropdownMenuLabel,
DropdownMenuSeparator,
DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
parseExplainPlan,
EXPLAIN_PRESETS,
type ParsedExplainResult,
type ExplainNode,
type ExplainPreset,
} from "@/lib/sql-explain-utils";
import { SummaryMetricsBar } from "./summary-metrics-bar";
import { PlanTreeView } from "./plan-tree-view";
import { NodeDetailPanel } from "./node-detail-panel";

interface SqlExplainVisualizerProps {
  icon?: LucideIcon;
}

export function SqlExplainVisualizer({
  icon: Icon = Network,
}: SqlExplainVisualizerProps) {
  const { language } = useLanguage();

  const [rawInput, setRawInput] = useState<string>(EXPLAIN_PRESETS[0].query);
  const [activePreset, setActivePreset] = useState<string>(EXPLAIN_PRESETS[0].id);
  // Parse the default preset once, synchronously, instead of in a mount effect.
  const [initialParse] = useState(() => {
    try {
      const res = parseExplainPlan(EXPLAIN_PRESETS[0].query.trim());
      return { result: res, node: res.summary.primaryBottleneck ?? res.rootNode };
    } catch {
      return { result: null, node: null };
    }
  });
  const [parsedResult, setParsedResult] = useState<ParsedExplainResult | null>(initialParse.result);
  const [selectedNode, setSelectedNode] = useState<ExplainNode | null>(initialParse.node);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"tree" | "issues" | "detail">("tree");
  const [copied, setCopied] = useState(false);

  // Auto detect format (JSON vs TEXT)
  const detectedFormat = useMemo(() => {
    const trimmed = rawInput.trim();
    if (!trimmed) return "none";
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) return "JSON";
    return "TEXT";
  }, [rawInput]);


  const handleParsePlan = (inputToParse?: string) => {
    const text = (inputToParse ?? rawInput).trim();
    if (!text) {
      setParsedResult(null);
      setSelectedNode(null);
      setErrorMsg(null);
      return;
    }

    try {
      const res = parseExplainPlan(text);
      setParsedResult(res);
      setErrorMsg(null);

      // Default select the primary bottleneck if found, otherwise root
      if (res.summary.primaryBottleneck) {
        setSelectedNode(res.summary.primaryBottleneck);
      } else {
        setSelectedNode(res.rootNode);
      }
    } catch (caught) {
      const err = caught as Error | undefined;
      setErrorMsg(
        err?.message ||
          (language === "vi"
            ? "Không thể phân tích kết quả EXPLAIN. Vui lòng kiểm tra lại định dạng."
            : "Failed to parse EXPLAIN plan. Please check the format.")
      );
      setParsedResult(null);
      setSelectedNode(null);
    }
  };

  const handleApplyPreset = (preset: ExplainPreset) => {
    setActivePreset(preset.id);
    setRawInput(preset.query);
    handleParsePlan(preset.query);
    toast.info(
      language === "vi"
        ? `Đã áp dụng mẫu: ${preset.nameVi}`
        : `Applied preset: ${preset.nameEn}`
    );
  };

  const handleClear = () => {
    setRawInput("");
    setParsedResult(null);
    setSelectedNode(null);
    setErrorMsg(null);
    setActivePreset("");
  };

  const handleCopyInput = async () => {
    if (!rawInput) return;
    try {
      await navigator.clipboard.writeText(rawInput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(
        language === "vi" ? "Đã sao chép vào clipboard" : "Copied to clipboard"
      );
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép" : "Failed to copy");
    }
  };

  return (
    <ToolLayout
      title={
        language === "vi"
          ? "Trực quan hóa PostgreSQL EXPLAIN ANALYZE"
          : "PostgreSQL EXPLAIN ANALYZE Visualizer"
      }
      description={
        language === "vi"
          ? "Phân tích cú pháp kế hoạch thực thi EXPLAIN (JSON hoặc Text), trực quan hóa sơ đồ cây, phát hiện điểm nghẽn (Bottlenecks) và đưa ra gợi ý tối ưu chỉ mục (Index) tức thì."
          : "Parse PostgreSQL EXPLAIN ANALYZE (JSON/Text), visualize execution plan tree, highlight primary bottlenecks, buffer cache hits, and get actionable tuning advice."
      }
      icon={Icon}
      actions={
        <>
          <ShareButton persistKey="sql-explain-visualizer"
            value={rawInput}
            apply={(s) => {
              if (typeof s === "string") {
                setRawInput(s);
                handleParsePlan(s);
              }
            }}
          />
          {/* Presets dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-primary" />
              <span>{language === "vi" ? "Mẫu kế hoạch" : "Sample Plans"}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {language === "vi"
                  ? "Chọn mẫu kịch bản truy vấn để kiểm thử"
                  : "Select Sample Execution Plan"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {EXPLAIN_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className="flex flex-col items-start py-2 cursor-pointer gap-0.5"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-medium text-xs text-foreground">
                      {language === "vi" ? preset.nameVi : preset.nameEn}
                    </span>
                    <Badge variant="outline" className="text-[10px] h-4 px-1 font-mono uppercase">
                      {preset.format}
                    </Badge>
                  </div>
                  <span className="text-[10px] text-muted-foreground line-clamp-1">
                    {language === "vi" ? preset.descriptionVi : preset.descriptionEn}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Copy input */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopyInput}
            disabled={!rawInput}
            className="h-8 px-2 text-muted-foreground hover:text-foreground"
            title={language === "vi" ? "Sao chép kế hoạch" : "Copy plan text"}
          >
            {copied ? <Check className="size-3.5 text-emerald-700 dark:text-emerald-400" /> : <Copy className="size-3.5" />}
          </Button>

          {/* Clear */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={!rawInput && !parsedResult}
            className="h-8 px-2 text-muted-foreground hover:text-foreground"
            title={language === "vi" ? "Xóa nội dung" : "Clear content"}
          >
            <Eraser className="size-3.5" />
          </Button>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-col gap-3">
        {/* Split View Container */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
          {/* LEFT COLUMN: Input Textarea & Preset Chips (col-span-5) */}
          <div className="flex h-full min-h-0 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden lg:col-span-5">
            {/* Header toolbar */}
            <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <FileCode2 className="size-4 text-primary" />
                <span className="font-mono text-xs font-bold text-foreground">
                  {language === "vi" ? "Đầu vào EXPLAIN (Text / JSON)" : "EXPLAIN Output"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {detectedFormat !== "none" && (
                  <Badge variant="outline" className="font-mono text-[10px] h-4.5 px-1.5 uppercase font-bold">
                    {detectedFormat}
                  </Badge>
                )}
              </div>
            </div>

            {/* Quick Preset Chips */}
            <div className="shrink-0 border-b border-border/50 bg-background/40 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[11px] text-muted-foreground whitespace-nowrap mr-1">
                {language === "vi" ? "Mẫu nhanh:" : "Presets:"}
              </span>
              {EXPLAIN_PRESETS.map((preset) => {
                const isSelected = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className={`shrink-0 text-[11px] px-2.5 py-0.5 rounded-full border transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {language === "vi" ? preset.nameVi : preset.nameEn}
                  </button>
                );
              })}
            </div>

            {/* Textarea container */}
            <div className="flex min-h-0 flex-1 flex-col p-3 overflow-y-auto">
              <textarea
                value={rawInput}
                onChange={(e) => {
                  setRawInput(e.target.value);
                  setActivePreset("");
                }}
                placeholder={
                  language === "vi"
                    ? "Dán kết quả lệnh EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON/TEXT) vào đây..."
                    : "Paste PostgreSQL EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON/TEXT) output here..."
                }
                className="h-full min-h-[260px] w-full resize-none font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/60 bg-transparent focus:outline-none"
              />

              {errorMsg && (
                <div className="mt-2 p-2.5 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="flex-1 leading-relaxed">{errorMsg}</span>
                </div>
              )}
            </div>

            {/* Parse CTA Footer */}
            <div className="shrink-0 border-t border-border/70 bg-muted/40 p-3">
              <Button
                type="button"
                onClick={() => handleParsePlan()}
                disabled={!rawInput.trim()}
                className="w-full gap-2 text-sm font-semibold shadow-xs"
              >
                <Play className="size-4 fill-current" />
                <span>
                  {language === "vi" ? "Phân tích & Trực quan hóa" : "Parse & Visualize Plan"}
                </span>
              </Button>
            </div>
          </div>

          {/* RIGHT COLUMN: Summary Metrics, Tree & Detail Inspector (col-span-7) */}
          <div className="flex h-full min-h-0 flex-col gap-3 lg:col-span-7">
            {parsedResult ? (
              <>
                {/* 1. Top Summary Metrics */}
                <div className="shrink-0">
                  <SummaryMetricsBar
                    summary={parsedResult.summary}
                    onSelectNode={(node) => {
                      setSelectedNode(node);
                      setActiveTab("detail");
                    }}
                  />
                </div>

                {/* 2. Visualizer Tabs & Content Container */}
                <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
                  {/* Tabs Header */}
                  <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3 py-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setActiveTab("tree")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                          activeTab === "tree"
                            ? "bg-background text-foreground shadow-xs border border-border/60"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Layers className="size-3.5 text-primary" />
                        <span>{language === "vi" ? "Sơ đồ cây (Tree)" : "Plan Tree"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("issues")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                          activeTab === "issues"
                            ? "bg-background text-foreground shadow-xs border border-border/60"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <AlertTriangle className="size-3.5 text-amber-700 dark:text-amber-400" />
                        <span>{language === "vi" ? "Vấn đề & Cảnh báo" : "Issues"}</span>
                        {parsedResult.summary.allIssues.length > 0 && (
                          <Badge variant="outline" className="font-mono text-[10px] h-4 px-1 ml-0.5">
                            {parsedResult.summary.allIssues.length}
                          </Badge>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("detail")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                          activeTab === "detail"
                            ? "bg-background text-foreground shadow-xs border border-border/60"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <SlidersHorizontal className="size-3.5 text-primary" />
                        <span>{language === "vi" ? "Chi tiết nút" : "Node Detail"}</span>
                        {selectedNode && (
                          <span className="text-[10px] text-muted-foreground font-mono truncate max-w-[100px]">
                            ({selectedNode.nodeType})
                          </span>
                        )}
                      </button>
                    </div>

                    {selectedNode && activeTab !== "detail" && (
                      <button
                        type="button"
                        onClick={() => setActiveTab("detail")}
                        className="text-[11px] text-primary hover:underline font-medium"
                      >
                        {language === "vi" ? "Xem chi tiết nút đã chọn →" : "Inspect selected →"}
                      </button>
                    )}
                  </div>

                  {/* Tab Body */}
                  <div className="flex-1 min-h-0 p-3 overflow-hidden">
                    {activeTab === "tree" && (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 h-full min-h-0">
                        {/* Tree view on left 7 cols, detail inspector on right 5 cols */}
                        <div className="lg:col-span-7 h-full min-h-0">
                          <PlanTreeView
                            rootNode={parsedResult.rootNode}
                            selectedNode={selectedNode}
                            onSelectNode={(node) => setSelectedNode(node)}
                            totalQueryTime={parsedResult.summary.totalExecutionTime}
                          />
                        </div>
                        <div className="lg:col-span-5 h-full min-h-0">
                          <NodeDetailPanel
                            node={selectedNode}
                            totalQueryTime={parsedResult.summary.totalExecutionTime}
                          />
                        </div>
                      </div>
                    )}

                    {activeTab === "issues" && (
                      <div className="h-full overflow-y-auto space-y-3 p-1">
                        {parsedResult.summary.allIssues.length === 0 ? (
                          <div className="p-8 text-center text-muted-foreground">
                            <Sparkles className="size-8 mx-auto text-emerald-700 dark:text-emerald-400 opacity-60 mb-2" />
                            <p className="text-sm font-semibold text-foreground">
                              {language === "vi" ? "Kế hoạch thực thi rất tốt!" : "Excellent Execution Plan!"}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {language === "vi"
                                ? "Không phát hiện thấy Seq Scan lớn, Stale Statistics hoặc Disk Spill nào."
                                : "No large Seq Scans, Stale Statistics, or Disk Spills detected."}
                            </p>
                          </div>
                        ) : (
                          parsedResult.summary.allIssues.map((item, idx) => (
                            <div
                              key={idx}
                              onClick={() => {
                                setSelectedNode(item.node);
                                setActiveTab("detail");
                              }}
                              className={`p-3.5 rounded-xl border transition-all cursor-pointer hover:shadow-xs ${
                                item.issue.type === "critical"
                                  ? "border-red-500/40 bg-red-500/5 hover:bg-red-500/10"
                                  : "border-amber-500/40 bg-amber-500/5 hover:bg-amber-500/10"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  {item.issue.type === "critical" ? (
                                    <Flame className="size-4 text-red-700 dark:text-red-400 fill-current shrink-0" />
                                  ) : (
                                    <AlertTriangle className="size-4 text-amber-700 dark:text-amber-400 shrink-0" />
                                  )}
                                  <span className="font-semibold text-xs text-foreground">
                                    {language === "vi" ? item.issue.titleVi : item.issue.titleEn}
                                  </span>
                                </div>
                                <Badge variant="outline" className="font-mono text-[10px]">
                                  {item.node.nodeType}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                {language === "vi" ? item.issue.descriptionVi : item.issue.descriptionEn}
                              </p>
                              <div className="mt-2 text-xs font-medium text-foreground bg-muted/50 p-2 rounded-lg border border-border/50 flex items-start gap-1">
                                <Lightbulb className="size-3.5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                                <span>{language === "vi" ? item.issue.recommendationVi : item.issue.recommendationEn}</span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {activeTab === "detail" && (
                      <div className="h-full min-h-0">
                        <NodeDetailPanel
                          node={selectedNode}
                          totalQueryTime={parsedResult.summary.totalExecutionTime}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              /* Empty state before parse */
              <div className="h-full flex flex-col items-center justify-center p-8 text-center rounded-xl border border-dashed border-border bg-card/30">
                <Network className="size-12 text-muted-foreground/40 mb-3 stroke-1" />
                <p className="text-sm font-semibold text-foreground">
                  {language === "vi" ? "Chưa có kế hoạch nào được nạp" : "No Execution Plan Loaded"}
                </p>
                <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                  {language === "vi"
                    ? "Dán kết quả PostgreSQL EXPLAIN ANALYZE ở khung bên trái hoặc chọn một mẫu kịch bản có sẵn để bắt đầu."
                    : "Paste PostgreSQL EXPLAIN ANALYZE output on the left or select a sample preset to begin."}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
