"use client";

import { STRINGS } from "./text-diff-checker.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useState,useMemo } from "react";
import {
ArrowLeftRight,ChevronDown,Copy,
Eraser,
FileCode,
FileJson,
FileText,Sparkles,
type LucideIcon
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { useDiffRun } from "@/lib/use-diff-run";
import {

DIFF_PRESETS,
type DiffGranularity,
type DiffOptions,
type DiffPreset,
type DiffViewMode,
} from "@/lib/diff-utils";
import { DiffStatsBadge } from "./diff-stats";
import { DiffViewer } from "./diff-viewer";
import { DiffToolbar } from "./diff-toolbar";
import { DiffEditor } from "./diff-editor";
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

  // Calculate diff using optimized engine
  const diffOptions: DiffOptions = useMemo(
    () => ({
      viewMode,
      granularity,
      ignoreWhitespace,
      caseSensitive,
    }),
    [viewMode, granularity, ignoreWhitespace, caseSensitive]
  );

  // Small inputs are diffed at once, large ones in a worker (the diff is quadratic in the number of lines).
  const { result: diffResult, computing } = useDiffRun(originalText, modifiedText, diffOptions);

  // Actions
  const handleSwap = () => {
    const temp = originalText;
    setOriginalText(modifiedText);
    setModifiedText(temp);
    toast.success(
      ui.swappedOriginalAndModifiedTexts
    );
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
        : `Loaded sample "${preset.titleEn}"`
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

  return (
    <ToolLayout
      title={dict.tools["text-diff-checker"].title}
      description={dict.tools["text-diff-checker"].description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="text-diff-checker"
            value={{ originalText, modifiedText, viewMode, granularity, ignoreWhitespace, caseSensitive }}
            apply={(s) => {
              if (typeof s?.originalText === "string") setOriginalText(s.originalText);
              if (typeof s?.modifiedText === "string") setModifiedText(s.modifiedText);
              if (s?.viewMode === "split" || s?.viewMode === "unified") setViewMode(s.viewMode);
              if (s?.granularity === "lines" || s?.granularity === "words" || s?.granularity === "chars") setGranularity(s.granularity);
              if (typeof s?.ignoreWhitespace === "boolean") setIgnoreWhitespace(s.ignoreWhitespace);
              if (typeof s?.caseSensitive === "boolean") setCaseSensitive(s.caseSensitive);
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
            <span className="sr-only sm:not-sr-only">{t.swap}</span>
          </Button>

          {/* Load Sample Presets Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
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
                      <span>{language === "vi" ? preset.titleVi : preset.titleEn}</span>
                    </div>
                    <span className="text-[11px] text-muted-foreground line-clamp-1 pl-5.5">
                      {language === "vi" ? preset.descriptionVi : preset.descriptionEn}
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
            <span className="sr-only sm:not-sr-only">{t.copyResult}</span>
          </Button>

          {/* Clear Both */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearBoth}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{t.clearBoth}</span>
          </Button>
        </>
      }
      statusBar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <DiffStatsBadge stats={diffResult.stats} />
            {computing && (
              <span role="status" className="animate-pulse text-muted-foreground">
                {ui.computing}
              </span>
            )}
            <span className="text-muted-foreground/50">•</span>
            <span className="text-muted-foreground">
              {originalLineCount} {ui.originalLines} / {modifiedLineCount} {ui.modifiedLines}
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
        <DiffToolbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          viewMode={viewMode}
          setViewMode={setViewMode}
          granularity={granularity}
          setGranularity={setGranularity}
          ignoreWhitespace={ignoreWhitespace}
          setIgnoreWhitespace={setIgnoreWhitespace}
          caseSensitive={caseSensitive}
          setCaseSensitive={setCaseSensitive}
          totalChanges={diffResult.stats.totalChanges}
        />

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

          {activeTab === "editor" && (
            <DiffEditor
              originalText={originalText}
              modifiedText={modifiedText}
              setOriginalText={setOriginalText}
              setModifiedText={setModifiedText}
              onShowDiff={() => setActiveTab("diff")}
              stats={diffResult.stats}
            />
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
