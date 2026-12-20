"use client";

import { useCallback,useRef } from "react";
import { GitCompare } from "lucide-react";

import { STRINGS } from "./text-diff-checker.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTextFileDrop } from "@/lib/use-file-drop";
import type { DiffResult } from "@/lib/diff-utils";

interface DiffEditorProps {
  originalText: string;
  modifiedText: string;
  setOriginalText: (text: string) => void;
  setModifiedText: (text: string) => void;
  onShowDiff: () => void;
  stats: DiffResult["stats"];
}

/** The two synchronized input panes and the bottom action bar of the text diff tool. */
export function DiffEditor({ originalText, modifiedText, setOriginalText, setModifiedText, onShowDiff, stats }: DiffEditorProps) {
  const ui = useToolStrings(STRINGS);
  const { dict, language } = useLanguage();
  const t = dict.textDiffChecker;
  const diffResult = { stats };
  const setActiveTab = (tab: "diff" | "editor") => {
    if (tab === "diff") onShowDiff();
  };

  const originalLineCount = originalText ? originalText.split("\n").length : 0;
  const modifiedLineCount = modifiedText ? modifiedText.split("\n").length : 0;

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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      onShowDiff();
    }
  };

  const fileDrop2 = useTextFileDrop((text) => setModifiedText(text));
  const fileDrop = useTextFileDrop((text) => setOriginalText(text));

  return (
            <div className="flex size-full flex-col overflow-hidden lg:absolute lg:inset-0">
              {/* Textareas — stacked on mobile, side-by-side on lg+ */}
              <div className="flex flex-1 min-h-0 flex-col lg:grid lg:grid-cols-2 lg:divide-x divide-border/60 divide-y lg:divide-y-0 overflow-auto lg:overflow-hidden">
                {/* Original Text Pane */}
                <div className="flex min-h-[240px] flex-1 flex-col lg:h-full lg:min-h-0">
                  <div className="flex shrink-0 items-center justify-between border-b border-border/60 bg-muted/40 px-3.5 py-2">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-rose-500/80" />
                      <span className="text-xs font-semibold text-foreground">
                        {t.originalTitle}
                      </span>
                      <Badge variant="outline" className="text-[10px] h-4.5 px-1.5 font-mono">
                        {originalLineCount} {t.lines}
                      </Badge>
                    </div>
                    <span className="text-[11px] text-muted-foreground font-mono" suppressHydrationWarning>
                      {originalText.length.toLocaleString("en-US")} {dict.common.chars}
                    </span>
                  </div>

                  <div className="relative flex-1 min-h-0">
                    <textarea {...fileDrop}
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
                      <Badge variant="outline" className="text-[10px] h-4.5 px-1.5 font-mono">
                        {modifiedLineCount} {t.lines}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-muted-foreground font-mono" suppressHydrationWarning>
                        {modifiedText.length.toLocaleString("en-US")} {dict.common.chars}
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
                    <textarea {...fileDrop2}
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
                  <span className="hidden sm:inline text-muted-foreground/50">•</span>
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
  );
}
