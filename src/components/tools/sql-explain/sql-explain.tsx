"use client";

import { useTextFileDrop } from "@/lib/use-file-drop";
import { STRINGS } from "./sql-explain.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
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
import { localizeError } from "@/lib/error-i18n";
import { useCopy } from "@/lib/use-copy";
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
  const ui = useToolStrings(STRINGS);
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
  const { copy, copiedKey } = useCopy(2000);
  const copied = copiedKey === "main";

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
          (ui.failedToParseExplainPlan)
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
    await copy(rawInput, "main", ui.copiedToClipboard);
};

  const fileDrop = useTextFileDrop((text) => {
    setRawInput(text);
    setActivePreset("");
  });

  return (
    <ToolLayout
      title={
        ui.postgresqlExplainAnalyzeVisualizer
      }
      description={
        ui.parsePostgresqlExplainAnalyzeJson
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
              <span>{ui.samplePlans}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {ui.selectSampleExecutionPlan}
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
            title={ui.copyPlanText}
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
            title={ui.clearContent}
          >
            <Eraser className="size-3.5" />
          </Button>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto p-4 lg:overflow-visible">
        {/* Split View Container */}
        <div className="grid shrink-0 grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:shrink lg:grid-cols-12">
          {/* LEFT COLUMN: Input Textarea & Preset Chips (col-span-5) */}
          <div className="flex h-[460px] min-h-0 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden lg:col-span-5 lg:h-full">
            {/* Header toolbar */}
            <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <FileCode2 className="size-4 text-primary" />
                <span className="font-mono text-xs font-bold text-foreground">
                  {ui.explainOutput}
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
                {ui.presets}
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
              <textarea {...fileDrop}
                value={rawInput}
                onChange={(e) => {
                  setRawInput(e.target.value);
                  setActivePreset("");
                }}
                placeholder={
                  ui.pastePostgresqlExplainAnalyzeBuffers
                }
                className="h-full min-h-[260px] w-full resize-none font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/60 bg-transparent focus:outline-none"
              />

              {errorMsg && (
                <div className="mt-2 p-2.5 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="flex-1 leading-relaxed">{localizeError(errorMsg, language)}</span>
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
                  {ui.parseVisualizePlan}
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
                        <span>{ui.planTree}</span>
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
                        <span>{ui.issues}</span>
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
                        <span>{ui.nodeDetail}</span>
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
                        {ui.inspectSelected}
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
                              {ui.excellentExecutionPlan}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {ui.noLargeSeqScansStale}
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
                  {ui.noExecutionPlanLoaded}
                </p>
                <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                  {ui.pastePostgresqlExplainAnalyzeOutput}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
