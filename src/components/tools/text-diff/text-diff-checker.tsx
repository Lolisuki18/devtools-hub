"use client";

import { useTextFileDrop } from "@/lib/use-file-drop";
import { STRINGS } from "./text-diff-checker.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useState, useMemo, useRef, useCallback } from "react";
import {
  ArrowLeftRight,
  ChevronDown,
  Columns2,
  Copy,
  Eraser,
  FileCode,
  FileJson,
  FileText,
  GitCompare,
  PencilLine,
  Rows3,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import {
  calculateDiff,
  DIFF_PRESETS,
  type DiffGranularity,
  type DiffOptions,
  type DiffPreset,
  type DiffViewMode,
} from "@/lib/diff-utils";
import { DiffStatsBadge } from "./diff-stats";
import { DiffViewer } from "./diff-viewer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TextDiffCheckerProps {
  icon: LucideIcon;
}

export function TextDiffChecker({ icon }: TextDiffCheckerProps) {
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const { dict, language } = useLanguage();
  const t = dict.textDiffChecker;

  // Initialize with the first rich code preset
  const defaultPreset = DIFF_PRESETS[0];

  const [originalText, setOriginalText] = useState(defaultPreset.original);
  const [modifiedText, setModifiedText] = useState(defaultPreset.modified);

  const [activeTab, setActiveTab] = useState<"diff" | "editor">("diff");
  const [viewMode, setViewMode] = useState<DiffViewMode>("split");
  const [granularity, setGranularity] = useState<DiffGranularity>("words");
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(true);

  // Sync scroll refs for input textareas
  const originalTextareaRef = useRef<HTMLTextAreaElement>(null);
  const modifiedTextareaRef = useRef<HTMLTextAreaElement>(null);
  const isSyncingScrollRef = useRef(false);

  const handleSyncScroll = useCallback((source: "original" | "modified") => {
    if (isSyncingScrollRef.current) return;
    isSyncingScrollRef.current = true;

    const orig = originalTextareaRef.current;
    const mod = modifiedTextareaRef.current;

    if (orig && mod) {
      if (source === "original") {
        mod.scrollTop = orig.scrollTop;
        mod.scrollLeft = orig.scrollLeft;
      } else {
        orig.scrollTop = mod.scrollTop;
        orig.scrollLeft = mod.scrollLeft;
      }
    }

    requestAnimationFrame(() => {
      isSyncingScrollRef.current = false;
    });
  }, []);

  // Calculate diff using optimized engine
  const diffOptions: DiffOptions = useMemo(
    () => ({
      viewMode,
      granularity,
      ignoreWhitespace,
      caseSensitive,
    }),
    [viewMode, granularity, ignoreWhitespace, caseSensitive],
  );

  const diffResult = useMemo(() => {
    return calculateDiff(originalText, modifiedText, diffOptions);
  }, [originalText, modifiedText, diffOptions]);

  // Actions
  const handleSwap = () => {
    const temp = originalText;
    setOriginalText(modifiedText);
    setModifiedText(temp);
    toast.success(ui.swappedOriginalAndModifiedTexts);
  };

  const handleClearBoth = () => {
    setOriginalText("");
    setModifiedText("");
    toast.info(dict.common.clear);
  };

  const handleApplyPreset = (preset: DiffPreset) => {
    setOriginalText(preset.original);
    setModifiedText(preset.modified);
    setActiveTab("diff");
    toast.success(
      language === "vi"
        ? `Đã nạp mẫu "${preset.titleVi}"`
        : `Loaded sample "${preset.titleEn}"`,
    );
  };

  const handleCopyUnifiedDiff = async () => {
    if (!diffResult.unifiedPatch) {
      toast.error(ui.noDiffToCopy);
      return;
    }
    await copy(diffResult.unifiedPatch, undefined, t.copiedUnified);
  };

  const originalLineCount = originalText ? originalText.split("\n").length : 0;
  const modifiedLineCount = modifiedText ? modifiedText.split("\n").length : 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      setActiveTab("diff");
    }
  };

  const fileDrop2 = useTextFileDrop((text) => setModifiedText(text));

  const fileDrop = useTextFileDrop((text) => setOriginalText(text));

  return (
    <ToolLayout
      title={dict.tools["text-diff-checker"].title}
      description={dict.tools["text-diff-checker"].description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="text-diff-checker"
            value={{
              originalText,
              modifiedText,
              viewMode,
              granularity,
              ignoreWhitespace,
              caseSensitive,
            }}
            apply={(s) => {
              if (typeof s?.originalText === "string")
                setOriginalText(s.originalText);
              if (typeof s?.modifiedText === "string")
                setModifiedText(s.modifiedText);
              if (s?.viewMode === "split" || s?.viewMode === "unified")
                setViewMode(s.viewMode);
              if (
                s?.granularity === "lines" ||
                s?.granularity === "words" ||
                s?.granularity === "chars"
              )
                setGranularity(s.granularity);
              if (typeof s?.ignoreWhitespace === "boolean")
                setIgnoreWhitespace(s.ignoreWhitespace);
              if (typeof s?.caseSensitive === "boolean")
                setCaseSensitive(s.caseSensitive);
            }}
          />
          {/* Swap Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleSwap}
            className="gap-1.5"
            title={t.swap}
          >
            <ArrowLeftRight className="size-3.5" />
            <span className="hidden sm:inline">{t.swap}</span>
          </Button>

          {/* Load Sample Presets Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline" size="sm" className="gap-1.5" />
              }
            >
              <Sparkles className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{t.loadSample}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {ui.selectSamplePreset}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {DIFF_PRESETS.map((preset) => {
                const IconComponent =
                  preset.id === "typescript-code"
                    ? FileCode
                    : preset.id === "json-package"
                      ? FileJson
                      : FileText;

                return (
                  <DropdownMenuItem
                    key={preset.id}
                    onClick={() => handleApplyPreset(preset)}
                    className="flex flex-col items-start gap-1 py-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 font-medium text-xs text-foreground">
                      <IconComponent className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                      <span>
                        {language === "vi" ? preset.titleVi : preset.titleEn}
                      </span>
                    </div>
                    <span className="text-[11px] text-muted-foreground line-clamp-1 pl-5.5">
                      {language === "vi"
                        ? preset.descriptionVi
                        : preset.descriptionEn}
                    </span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Copy Unified Diff */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyUnifiedDiff}
            className="gap-1.5"
          >
            <Copy className="size-3.5" />
            <span className="hidden sm:inline">{t.copyResult}</span>
          </Button>

          {/* Clear Both */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearBoth}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="hidden sm:inline">{t.clearBoth}</span>
          </Button>
        </>
      }
      statusBar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <DiffStatsBadge stats={diffResult.stats} />
            <span className="text-muted-foreground/50">•</span>
            <span className="text-muted-foreground">
              {originalLineCount} {ui.originalLines} / {modifiedLineCount}{" "}
              {ui.modifiedLines}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-muted-foreground">
              {granularity === "lines"
                ? ui.lineDiff
                : granularity === "words"
                  ? ui.wordDiff
                  : ui.charDiff}
            </span>
          </div>
        </div>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
        {/* Top Configuration & Mode Controls Bar */}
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
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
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
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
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
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Columns2 className="size-3.5" />
                <span className="hidden sm:inline">{t.viewSplit}</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("unified")}
                title={t.viewUnified}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer",
                  viewMode === "unified"
                    ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-500/30 shadow-2xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Rows3 className="size-3.5" />
                <span className="hidden sm:inline">{t.viewUnified}</span>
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
                      : "text-muted-foreground hover:text-foreground",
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

        {/* Main Content Workspace */}
        <div className="relative min-h-[400px] flex-1 overflow-hidden rounded-xl border border-input bg-card/40 shadow-xs lg:min-h-0">
          {/* TAB 1: Live Diff Result Viewer */}
          {activeTab === "diff" && (
            <div className="absolute inset-0 flex size-full flex-col overflow-hidden">
              <DiffViewer
                viewMode={viewMode}
                splitRows={diffResult.splitRows}
                unifiedLines={diffResult.unifiedLines}
                stats={diffResult.stats}
                onLoadSample={() => handleApplyPreset(DIFF_PRESETS[0])}
                onSwitchToEdit={() => setActiveTab("editor")}
              />
            </div>
          )}

          {/* TAB 2: Side-by-side Synchronized Input Editor */}
          {activeTab === "editor" && (
            <div className="flex size-full flex-col overflow-hidden lg:absolute lg:inset-0">
              {/* Textareas - stacked on mobile, side-by-side on lg+ */}
              <div className="flex flex-1 min-h-0 flex-col lg:grid lg:grid-cols-2 lg:divide-x divide-border/60 divide-y lg:divide-y-0 overflow-auto lg:overflow-hidden">
                {/* Original Text Pane */}
                <div className="flex min-h-[240px] flex-1 flex-col lg:h-full lg:min-h-0">
                  <div className="flex shrink-0 items-center justify-between border-b border-border/60 bg-muted/40 px-3.5 py-2">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-rose-500/80" />
                      <span className="text-xs font-semibold text-foreground">
                        {t.originalTitle}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[10px] h-4.5 px-1.5 font-mono"
                      >
                        {originalLineCount} {t.lines}
                      </Badge>
                    </div>
                    <span
                      className="text-[11px] text-muted-foreground font-mono"
                      suppressHydrationWarning
                    >
                      {originalText.length.toLocaleString("en-US")}{" "}
                      {dict.common.chars}
                    </span>
                  </div>

                  <div className="relative flex-1 min-h-0">
                    <textarea
                      {...fileDrop}
                      ref={originalTextareaRef}
                      value={originalText}
                      onChange={(e) => setOriginalText(e.target.value)}
                      onScroll={() => handleSyncScroll("original")}
                      onKeyDown={handleKeyDown}
                      placeholder={t.originalPlaceholder}
                      spellCheck={false}
                      className="size-full resize-none bg-transparent p-3.5 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/60 outline-none whitespace-pre overflow-auto"
                    />
                  </div>
                </div>

                {/* Modified Text Pane */}
                <div className="flex min-h-[240px] flex-1 flex-col lg:h-full lg:min-h-0">
                  <div className="flex shrink-0 items-center justify-between border-b border-border/60 bg-muted/40 px-3.5 py-2">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-emerald-500/80" />
                      <span className="text-xs font-semibold text-foreground">
                        {t.modifiedTitle}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[10px] h-4.5 px-1.5 font-mono"
                      >
                        {modifiedLineCount} {t.lines}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[11px] text-muted-foreground font-mono"
                        suppressHydrationWarning
                      >
                        {modifiedText.length.toLocaleString("en-US")}{" "}
                        {dict.common.chars}
                      </span>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => setActiveTab("diff")}
                        className="h-5 px-1.5 text-[10px] gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20 font-medium cursor-pointer"
                        title={ui.viewDiffResultsCtrlEnter}
                      >
                        <GitCompare className="size-2.5" />
                        <span>{ui.diff}</span>
                      </Button>
                    </div>
                  </div>

                  <div className="relative flex-1 min-h-0">
                    <textarea
                      {...fileDrop2}
                      ref={modifiedTextareaRef}
                      value={modifiedText}
                      onChange={(e) => setModifiedText(e.target.value)}
                      onScroll={() => handleSyncScroll("modified")}
                      onKeyDown={handleKeyDown}
                      placeholder={t.modifiedPlaceholder}
                      spellCheck={false}
                      className="size-full resize-none bg-transparent p-3.5 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/60 outline-none whitespace-pre overflow-auto"
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Action Bar for Editor */}
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 bg-card/85 backdrop-blur-xs px-4 py-2.5 shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex size-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>
                    {language === "vi"
                      ? diffResult.stats.isEmpty
                        ? "Nhập hoặc dán văn bản vào 2 khung phía trên để bắt đầu so sánh."
                        : `Đã phát hiện ${diffResult.stats.totalChanges} thay đổi (+${diffResult.stats.added} / -${diffResult.stats.removed}).`
                      : diffResult.stats.isEmpty
                        ? "Enter text in both panes to start comparison."
                        : `Found ${diffResult.stats.totalChanges} changes (+${diffResult.stats.added} / -${diffResult.stats.removed}).`}
                  </span>
                  <span className="hidden sm:inline text-muted-foreground/50">
                    •
                  </span>
                  <span className="hidden sm:inline text-muted-foreground">
                    {ui.shortcut}{" "}
                    <kbd className="rounded border border-border/80 bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground">
                      Ctrl + Enter
                    </kbd>
                  </span>
                </div>

                <Button
                  size="sm"
                  onClick={() => setActiveTab("diff")}
                  className="gap-2 bg-emerald-700 hover:bg-emerald-700 text-white font-semibold shadow-xs cursor-pointer px-4 h-8 transition-transform active:scale-95"
                >
                  <GitCompare className="size-3.5" />
                  <span>{ui.viewComparison}</span>
                  {diffResult.stats.totalChanges > 0 && (
                    <span className="rounded-full bg-emerald-800/80 px-1.5 py-0.2 text-[11px] font-mono">
                      +{diffResult.stats.added} -{diffResult.stats.removed}
                    </span>
                  )}
                  <span className="text-emerald-200 font-bold">→</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
