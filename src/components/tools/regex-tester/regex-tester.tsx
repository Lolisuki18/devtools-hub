"use client";

import { useMemo, useState } from "react";
import { AlertCircle, BookOpen, CheckCircle2, Copy, Eraser, HelpCircle, Layers, Replace, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { STRINGS } from "./regex-tester.strings";
import { RegexExplanationTab } from "./regex-explanation-tab";
import { RegexMatchesTab } from "./regex-matches-tab";
import { RegexPresetsTab } from "./regex-presets-tab";
import { RegexReplaceTab } from "./regex-replace-tab";
import { RegexTestEditor } from "./regex-test-editor";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/share-button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { localizeError } from "@/lib/error-i18n";
import { REGEX_PRESETS, type RegexPreset } from "@/lib/regex-presets";
import { createHighlightSegments } from "@/lib/regex-utils";
import { REGEX_TIMEOUT_MS, useRegexRun } from "@/lib/use-regex-run";
import { explainRegexPattern } from "@/lib/regex-explainer";

interface RegexTesterProps {
  icon: LucideIcon;
}

const AVAILABLE_FLAGS = [
  { flag: "g", label: "g", descVi: "Global (tìm tất cả kết quả)", descEn: "Global search (find all matches)" },
  { flag: "i", label: "i", descVi: "Case-insensitive (không phân biệt hoa/thường)", descEn: "Case-insensitive search" },
  { flag: "m", label: "m", descVi: "Multiline (^ và $ khớp đầu/cuối mỗi dòng)", descEn: "Multiline (^ and $ match start/end of each line)" },
  { flag: "s", label: "s", descVi: "DotAll (. khớp cả dấu xuống dòng)", descEn: "DotAll (. matches newline characters)" },
  { flag: "u", label: "u", descVi: "Unicode (hỗ trợ đầy đủ UTF-16)", descEn: "Unicode (enable full UTF-16 compliance)" },
] as const;

export function RegexTester({ icon }: RegexTesterProps) {
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const { dict, language } = useLanguage();
  const t = dict.regexTester;

  const defaultPreset = REGEX_PRESETS[0];

  const [pattern, setPattern] = useState(defaultPreset.pattern);
  const [flags, setFlags] = useState(defaultPreset.flags);
  const [testString, setTestString] = useState(defaultPreset.sampleText);
  const [replacement, setReplacement] = useState(defaultPreset.replacePattern ?? "[$&]");
  const [activeTab, setActiveTab] = useState<"matches" | "explanation" | "replace" | "presets">("matches");

  // The match runs in a worker that is stopped after a timeout, so a catastrophic pattern cannot freeze the page.
  const { run, status } = useRegexRun(pattern, flags, testString, replacement);
  const timedOut = status === "timeout";
  const parseResult = useMemo(() => (timedOut ? { isValid: true, matches: [] } : (run?.parse ?? { isValid: true, matches: [] })), [run, timedOut]);
  const substitutionResult = timedOut || !run ? { success: true, result: testString } : run.substitution;

  // Highlight only once the result belongs to the text on screen, otherwise the offsets would not line up.
  const highlightSegments = useMemo(() => {
    return createHighlightSegments(testString, status === "done" ? parseResult.matches : []);
  }, [testString, status, parseResult.matches]);

  // Breakdown pattern into educational explanation tokens
  const explanationItems = useMemo(() => {
    return explainRegexPattern(pattern, flags);
  }, [pattern, flags]);

  // Toggle individual regex flag with standard flag order
  const toggleFlag = (flagChar: string) => {
    let nextFlags = flags.includes(flagChar)
      ? flags.replace(flagChar, "")
      : flags + flagChar;
    const FLAG_ORDER = ["g", "i", "m", "s", "u"];
    nextFlags = FLAG_ORDER.filter((f) => nextFlags.includes(f)).join("");
    setFlags(nextFlags);
  };

  const handleApplyPreset = (preset: RegexPreset) => {
    setPattern(preset.pattern);
    setFlags(preset.flags);
    setTestString(preset.sampleText);
    if (preset.replacePattern) {
      setReplacement(preset.replacePattern);
    }
    setActiveTab("matches");
    toast.success(
      language === "vi"
        ? `Đã áp dụng mẫu "${preset.titleVi}"`
        : `Applied preset "${preset.titleEn}"`
    );
  };

  const handleCopyMatchesJson = async () => {
    if (!parseResult.matches.length) return;
    await copy(JSON.stringify(parseResult.matches, null, 2));
  };

  const handleCopyRegexLiteral = async () => {
    await copy(`/${pattern}/${flags}`);
  };

  const handleClearAll = () => {
    setPattern("");
    setTestString("");
    setReplacement("");
    setFlags("gi");
  };

  const handleInsertSample = () => {
    setPattern(defaultPreset.pattern);
    setFlags(defaultPreset.flags);
    setTestString(defaultPreset.sampleText);
    if (defaultPreset.replacePattern) {
      setReplacement(defaultPreset.replacePattern);
    }
  };

  return (
    <ToolLayout
      title={dict.tools["regex-tester"].title}
      description={dict.tools["regex-tester"].description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="regex-tester"
            value={{ pattern, flags, testString, replacement }}
            apply={(s) => {
              if (typeof s?.pattern === "string") setPattern(s.pattern);
              if (typeof s?.flags === "string") setFlags(s.flags);
              if (typeof s?.testString === "string") setTestString(s.testString);
              if (typeof s?.replacement === "string") setReplacement(s.replacement);
            }}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyRegexLiteral}
            className="gap-1.5"
          >
            <Copy className="size-3.5" />
            <span>Copy /{pattern ? "..." : ""}/{flags}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            className="gap-1.5"
          >
            <Eraser className="size-3.5" />
            {t.clear}
          </Button>
        </>
      }
      statusBar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-mono text-foreground font-semibold">
              /{pattern}/{flags}
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground" suppressHydrationWarning>
              {testString.length.toLocaleString("en-US")} {dict.common.chars}
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">
              {testString.split("\n").length} {ui.lines}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!parseResult.isValid ? (
              <span className="inline-flex items-center gap-1.5 text-destructive font-medium">
                <AlertCircle className="size-3.5" />
                {t.invalidRegex}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="size-3.5" />
                {t.matchCount(parseResult.matches.length)}
              </span>
            )}
          </div>
        </div>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
        {/* Top Control Bar: Regular Expression Input & Flags */}
        <div className="rounded-xl border border-border/80 bg-card/60 p-3 shadow-xs backdrop-blur-xs flex flex-col gap-2.5 shrink-0">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {/* Regex Input Box with Delimiters */}
            <div className="relative flex flex-1 items-center rounded-lg border border-input bg-background/80 px-3 shadow-2xs focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
              <span className="font-mono text-base font-bold text-muted-foreground select-none pr-1">
                /
              </span>
              <input
                type="text"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder={t.patternPlaceholder}
                className="h-9 w-full bg-transparent font-mono text-sm outline-none placeholder:text-muted-foreground/60 text-foreground"
                spellCheck={false}
              />
              <span className="font-mono text-base font-bold text-muted-foreground select-none px-1">
                /
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 select-none pl-0.5">
                {flags}
              </span>
            </div>

            {/* Flags toggle buttons */}
            <div className="flex items-center gap-1 self-start sm:self-auto">
              {AVAILABLE_FLAGS.map(({ flag, label, descVi, descEn }) => {
                const isActive = flags.includes(flag);
                return (
                  <button
                    key={flag}
                    onClick={() => toggleFlag(flag)}
                    title={language === "vi" ? descVi : descEn}
                    className={cn(
                      "size-8 rounded-md font-mono text-xs font-semibold transition-all cursor-pointer",
                      isActive
                        ? "border border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 shadow-2xs"
                        : "border border-border/60 bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Global Flag Notice if 'g' is turned off */}
          {parseResult.isValid && !flags.includes("g") && (
            <div className="flex items-center justify-between gap-2 rounded-md bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 text-xs text-amber-800 dark:text-amber-200">
              <div className="flex items-center gap-1.5 min-w-0">
                <AlertCircle className="size-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
                <span className="truncate">
                  {ui.globalFlagGIsOff}
                </span>
              </div>
              <button
                type="button"
                onClick={() => toggleFlag("g")}
                className="shrink-0 font-semibold underline underline-offset-2 hover:opacity-80 text-amber-900 dark:text-amber-100 cursor-pointer"
              >
                {ui.turnOnG}
              </button>
            </div>
          )}

          {timedOut && (
            <div role="alert" className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-1.5 text-xs text-destructive">
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{fmt(ui.timedOut, { sec: REGEX_TIMEOUT_MS / 1000 })}</span>
            </div>
          )}

          {/* Regex Validation Error Banner */}
          {!parseResult.isValid && parseResult.error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-1.5 text-xs text-destructive">
              <AlertCircle className="size-3.5 shrink-0" />
              <span className="font-mono">{localizeError(parseResult.error, language)}</span>
            </div>
          )}
        </div>

        {/* 2-Column Main Workspace */}
        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Left Column: Live Synchronized Backdrop Highlight Editor */}
          <RegexTestEditor testString={testString} setTestString={setTestString} segments={highlightSegments} onInsertSample={handleInsertSample} />

          {/* Right Column: Tabbed Output Panels */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
            {/* Tabs Header */}
            <div className="flex shrink-0 items-center justify-between">
              <div className="flex items-center gap-1 rounded-lg border border-border/70 bg-muted/20 p-0.5 text-xs">
                {/* Tab: Matches */}
                <button
                  onClick={() => setActiveTab("matches")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer",
                    activeTab === "matches"
                      ? "bg-card text-foreground font-semibold shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Layers className="size-3.5" />
                  <span>{t.matchesTab}</span>
                  <Badge
                    variant="secondary"
                    className="ml-0.5 h-4 px-1 text-[10px]"
                  >
                    {parseResult.matches.length}
                  </Badge>
                </button>

                {/* Tab: Explanation */}
                <button
                  onClick={() => setActiveTab("explanation")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer",
                    activeTab === "explanation"
                      ? "bg-card text-foreground font-semibold shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <HelpCircle className="size-3.5" />
                  <span>{t.explanationTab}</span>
                  {explanationItems.length > 0 && (
                    <Badge
                      variant="outline"
                      className="ml-0.5 h-4 px-1 text-[10px] text-muted-foreground"
                    >
                      {explanationItems.length}
                    </Badge>
                  )}
                </button>

                {/* Tab: Replace */}
                <button
                  onClick={() => setActiveTab("replace")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer",
                    activeTab === "replace"
                      ? "bg-card text-foreground font-semibold shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Replace className="size-3.5" />
                  <span>{t.replaceTab}</span>
                </button>

                {/* Tab: Presets */}
                <button
                  onClick={() => setActiveTab("presets")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer",
                    activeTab === "presets"
                      ? "bg-card text-foreground font-semibold shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <BookOpen className="size-3.5" />
                  <span>{t.cheatSheetTab}</span>
                </button>
              </div>

              {activeTab === "matches" && parseResult.matches.length > 0 && (
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleCopyMatchesJson}
                  className="gap-1 text-xs text-muted-foreground"
                >
                  <Copy className="size-3" />
                  <span>JSON</span>
                </Button>
              )}
            </div>

            {/* Pinned height tab content */}
            <div className="relative min-h-[350px] lg:min-h-0 flex-1">
              <div className="absolute inset-0 overflow-y-auto rounded-lg border border-input bg-card/30 p-4">
                {/* Tab 1: Matches List with Capture Groups */}
                {activeTab === "matches" && (
                    <RegexMatchesTab matches={parseResult.matches} flags={flags} onEnableGlobal={() => toggleFlag("g")} />
                )}

                {/* Tab 2: Regex Explanation (Giải thích biểu thức) */}
                {activeTab === "explanation" && (
                    <RegexExplanationTab items={explanationItems} pattern={pattern} flags={flags} />
                )}

                {/* Tab 3: Replace Mode */}
                {activeTab === "replace" && (
                    <RegexReplaceTab replacement={replacement} setReplacement={setReplacement} result={substitutionResult.result} />
                )}

                {/* Tab 4: Presets & Cheat Sheet */}
                {activeTab === "presets" && (
                    <RegexPresetsTab onApply={handleApplyPreset} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
