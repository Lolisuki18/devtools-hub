"use client";

import { useState, useMemo, useRef } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Eraser,
  HelpCircle,
  Layers,
  Replace,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/share-button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";
import { REGEX_PRESETS, type RegexPreset } from "@/lib/regex-presets";
import {
  executeRegex,
  executeSubstitution,
  createHighlightSegments,
  type RegexMatchGroup,
} from "@/lib/regex-utils";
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
  const { dict, language } = useLanguage();
  const t = dict.regexTester;

  const defaultPreset = REGEX_PRESETS[0];

  const [pattern, setPattern] = useState(defaultPreset.pattern);
  const [flags, setFlags] = useState(defaultPreset.flags);
  const [testString, setTestString] = useState(defaultPreset.sampleText);
  const [replacement, setReplacement] = useState(defaultPreset.replacePattern ?? "[$&]");
  const [activeTab, setActiveTab] = useState<"matches" | "explanation" | "replace" | "presets">("matches");
  const [copiedGroupKey, setCopiedGroupKey] = useState<string | null>(null);

  const backdropRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Synchronize scroll between transparent textarea and background highlight backdrop
  const handleSyncScroll = () => {
    if (backdropRef.current && textareaRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
      backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  // Execute regex parsing with ReDoS safeguards
  const parseResult = useMemo(() => {
    return executeRegex(pattern, flags, testString);
  }, [pattern, flags, testString]);

  // Execute substitution preview
  const substitutionResult = useMemo(() => {
    return executeSubstitution(pattern, flags, testString, replacement);
  }, [pattern, flags, testString, replacement]);

  // Generate segments for visual highlighting
  const highlightSegments = useMemo(() => {
    return createHighlightSegments(testString, parseResult.matches);
  }, [testString, parseResult.matches]);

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
    try {
      await navigator.clipboard.writeText(JSON.stringify(parseResult.matches, null, 2));
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleCopySubstitutedText = async () => {
    try {
      await navigator.clipboard.writeText(substitutionResult.result);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleCopyRegexLiteral = async () => {
    try {
      await navigator.clipboard.writeText(`/${pattern}/${flags}`);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleCopyText = async (text: string, key?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (key) {
        setCopiedGroupKey(key);
        setTimeout(() => setCopiedGroupKey(null), 1500);
      }
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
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
              {testString.split("\n").length} {language === "vi" ? "dòng" : "lines"}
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
                  {language === "vi"
                    ? "Cờ g (Global) đang tắt — Regex chỉ dừng lại ở kết quả đầu tiên."
                    : "Global flag (g) is off — Regex will only match the first occurrence."}
                </span>
              </div>
              <button
                type="button"
                onClick={() => toggleFlag("g")}
                className="shrink-0 font-semibold underline underline-offset-2 hover:opacity-80 text-amber-900 dark:text-amber-100 cursor-pointer"
              >
                {language === "vi" ? "Bật cờ g ngay" : "Turn on 'g'"}
              </button>
            </div>
          )}

          {/* Regex Validation Error Banner */}
          {!parseResult.isValid && parseResult.error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-1.5 text-xs text-destructive">
              <AlertCircle className="size-3.5 shrink-0" />
              <span className="font-mono">{parseResult.error}</span>
            </div>
          )}
        </div>

        {/* 2-Column Main Workspace */}
        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Left Column: Live Synchronized Backdrop Highlight Editor */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
            <div className="flex shrink-0 items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-medium text-foreground">
                  {dict.common.input}
                </h2>
                <Badge variant="outline" className="text-[10px] h-5 px-1.5">
                  {testString.length} chars
                </Badge>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="hidden sm:flex items-center gap-1 text-[11px] text-muted-foreground bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  <span className="relative flex size-1.5">
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500"></span>
                  </span>
                  <span>Highlight thời gian thực</span>
                </div>

                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleInsertSample}
                  className="text-xs gap-1 text-muted-foreground hover:text-foreground"
                >
                  <Sparkles className="size-3" />
                  <span>{t.insertSample}</span>
                </Button>
              </div>
            </div>

            {/* Pinned height box: Backdrop highlight layer + transparent textarea layer */}
            <div className="relative min-h-[350px] lg:min-h-0 flex-1 overflow-hidden rounded-lg border border-input bg-card/40 focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
              {/* Layer 1 (Underneath): Real-time Highlight Backdrop */}
              <div
                ref={backdropRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 size-full overflow-hidden p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap break-all select-none"
              >
                {highlightSegments.map((segment, idx) => {
                  if (segment.isMatch) {
                    return (
                      <mark
                        key={idx}
                        className="rounded-[2px] bg-emerald-500/25 text-transparent ring-1 ring-emerald-500/50 dark:bg-emerald-500/35"
                      >
                        {segment.text}
                      </mark>
                    );
                  }
                  return (
                    <span key={idx} className="text-transparent">
                      {segment.text}
                    </span>
                  );
                })}
                {/* Ensure newline at end matches textarea height */}
                {testString.endsWith("\n") && (
                  <span className="text-transparent">{"\n"}</span>
                )}
              </div>

              {/* Layer 2 (On Top): Transparent interactive Textarea */}
              <textarea
                ref={textareaRef}
                value={testString}
                onChange={(e) => setTestString(e.target.value)}
                onScroll={handleSyncScroll}
                placeholder={t.testStringPlaceholder}
                spellCheck={false}
                className="absolute inset-0 size-full resize-none overflow-y-auto bg-transparent p-4 font-mono text-sm leading-relaxed text-foreground caret-foreground outline-none whitespace-pre-wrap break-all"
              />
            </div>
          </div>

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
                  <div className="space-y-3.5">
                    {parseResult.matches.length > 0 && !flags.includes("g") && (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-amber-500/10 border border-amber-500/25 p-2.5 text-xs text-amber-800 dark:text-amber-200">
                        <div className="flex items-center gap-2 min-w-0">
                          <AlertCircle className="size-4 shrink-0 text-amber-700 dark:text-amber-400" />
                          <span className="truncate">
                            {language === "vi"
                              ? "Cờ g (Global) chưa bật: Biểu thức chỉ tìm 1 kết quả đầu tiên."
                              : "Global flag (g) is off: Regex only matched the first occurrence."}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFlag("g")}
                          className="shrink-0 rounded bg-amber-500/20 px-2.5 py-1 font-semibold text-amber-900 dark:text-amber-100 hover:bg-amber-500/30 transition-colors cursor-pointer"
                        >
                          {language === "vi" ? "Bật cờ g để quét toàn bộ" : "Enable 'g' flag"}
                        </button>
                      </div>
                    )}

                    {parseResult.matches.length === 0 ? (
                      <div className="flex h-full flex-col items-center justify-center py-16 text-center text-sm text-muted-foreground">
                        <Layers className="size-8 opacity-40 mb-2" />
                        <p>{t.noMatches}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Hãy kiểm tra lại biểu thức hoặc cờ /flags của bạn.
                        </p>
                      </div>
                    ) : (
                      parseResult.matches.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-border/80 bg-card/85 p-3.5 shadow-2xs hover:border-emerald-500/40 transition-colors"
                        >
                          {/* Match Header */}
                          <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b border-border/40">
                            <span className="font-semibold text-foreground flex items-center gap-1.5">
                              <span className="flex size-4 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                                {idx + 1}
                              </span>
                              <span>Khớp #{idx + 1}</span>
                            </span>
                            <span className="font-mono text-[11px]">
                              Vị trí: [{item.index} – {item.index + item.length}] ({item.length} ký tự)
                            </span>
                          </div>

                          {/* Full Match Value */}
                          <div className="mt-2.5">
                            <div className="flex items-center justify-between pb-1">
                              <span className="text-[11px] font-medium text-muted-foreground">
                                {t.fullMatch}:
                              </span>
                              <button
                                onClick={() => handleCopyText(item.match, `match-${idx}`)}
                                className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                              >
                                {copiedGroupKey === `match-${idx}` ? (
                                  <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                                ) : (
                                  <Copy className="size-3" />
                                )}
                                <span>{copiedGroupKey === `match-${idx}` ? "Đã chép" : "Chép"}</span>
                              </button>
                            </div>
                            <div className="font-mono text-sm break-all font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/5 dark:bg-emerald-500/10 p-2.5 rounded-md border border-emerald-500/20">
                              {item.match}
                            </div>
                          </div>

                          {/* Capture Groups Detailed Breakdown */}
                          {item.groups.length > 0 && (
                            <div className="mt-3 pt-2.5 border-t border-border/40 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold text-foreground flex items-center gap-1">
                                  <span>{t.captureGroups}</span>
                                  <Badge variant="outline" className="text-[9px] h-4 px-1">
                                    {item.groups.length}
                                  </Badge>
                                </span>
                              </div>

                              <div className="space-y-1.5">
                                {item.groups.map((grp: RegexMatchGroup) => {
                                  const groupKey = `m${idx}-g${grp.number}`;
                                  return (
                                    <div
                                      key={grp.number}
                                      className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-muted/30 px-2.5 py-1.5 text-xs font-mono"
                                    >
                                      <div className="flex items-center gap-2 min-w-0 flex-1">
                                        <Badge
                                          variant="secondary"
                                          className="shrink-0 font-mono text-[10px] h-4.5 px-1.5 bg-background border border-border/80"
                                        >
                                          {grp.name ? `$<${grp.name}>` : `$${grp.number}`}
                                        </Badge>
                                        <span className="truncate font-medium text-foreground">
                                          {grp.value ? grp.value : <em className="text-muted-foreground">rỗng (&quot;&quot;)</em>}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-2 shrink-0">
                                        {grp.start !== undefined && grp.end !== undefined && (
                                          <span className="text-[10px] text-muted-foreground">
                                            [{grp.start} – {grp.end}]
                                          </span>
                                        )}
                                        <button
                                          onClick={() => handleCopyText(grp.value, groupKey)}
                                          title={t.copyGroup}
                                          className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
                                        >
                                          {copiedGroupKey === groupKey ? (
                                            <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                                          ) : (
                                            <Copy className="size-3" />
                                          )}
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tab 2: Regex Explanation (Giải thích biểu thức) */}
                {activeTab === "explanation" && (
                  <div className="space-y-3">
                    <div className="border-b border-border/40 pb-2">
                      <p className="text-xs text-muted-foreground">
                        Phân tích chi tiết từng token, lượng từ và nhóm của biểu thức{" "}
                        <code className="font-mono text-foreground font-semibold">
                          /{pattern}/{flags}
                        </code>
                        :
                      </p>
                    </div>

                    {explanationItems.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16 text-center text-sm text-muted-foreground">
                        <HelpCircle className="size-8 opacity-40 mb-2" />
                        <p>{t.noExplanation}</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {explanationItems.map((item, idx) => {
                          const categoryColors: Record<string, string> = {
                            anchor: "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300",
                            class: "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold",
                            quantifier: "border-purple-500/40 bg-purple-500/15 text-purple-800 dark:text-purple-300 font-semibold",
                            group: "border-blue-500/40 bg-blue-500/15 text-blue-800 dark:text-blue-300",
                            operator: "border-orange-500/40 bg-orange-500/15 text-orange-800 dark:text-orange-300",
                            literal: "border-border/80 bg-muted/60 text-muted-foreground",
                            flag: "border-teal-500/40 bg-teal-500/15 text-teal-800 dark:text-teal-300",
                          };

                          const categoryLabels: Record<string, { vi: string; en: string }> = {
                            anchor: { vi: "Neo ranh giới", en: "Anchor" },
                            class: { vi: "Tập ký tự", en: "Character Class" },
                            quantifier: { vi: "Lượng từ", en: "Quantifier" },
                            group: { vi: "Nhóm bẫy", en: "Capture Group" },
                            operator: { vi: "Toán tử", en: "Operator" },
                            literal: { vi: "Ký tự gốc", en: "Literal" },
                            flag: { vi: "Cờ bổ trợ", en: "Flag" },
                          };

                          return (
                            <div
                              key={idx}
                              className="rounded-lg border border-border/70 bg-card/75 p-3 hover:border-emerald-500/30 transition-colors space-y-1.5 shadow-2xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <Badge
                                    variant="outline"
                                    className={cn(
                                      "font-mono text-xs px-2.5 py-0.5 shadow-2xs shrink-0",
                                      categoryColors[item.category]
                                    )}
                                  >
                                    {item.raw}
                                  </Badge>
                                  <span className="font-semibold text-xs text-foreground truncate">
                                    {language === "vi" ? item.titleVi : item.titleEn}
                                  </span>
                                </div>
                                <span className="text-[10px] font-medium text-muted-foreground shrink-0 bg-muted/40 px-2 py-0.5 rounded-full border border-border/40">
                                  {language === "vi" ? categoryLabels[item.category]?.vi : categoryLabels[item.category]?.en}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground leading-relaxed pl-0.5">
                                {language === "vi" ? item.descVi : item.descEn}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 3: Replace Mode */}
                {activeTab === "replace" && (
                  <div className="flex flex-col gap-3 h-full">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">
                        {t.substitution}
                      </label>
                      <input
                        type="text"
                        value={replacement}
                        onChange={(e) => setReplacement(e.target.value)}
                        placeholder={t.replacePlaceholder}
                        className="h-9 w-full rounded-md border border-input bg-background/80 px-3 font-mono text-sm outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500"
                        spellCheck={false}
                      />
                      <span className="text-[11px] text-muted-foreground">
                        Dùng <code className="font-mono text-foreground font-semibold">$&amp;</code> để chèn chuỗi khớp, <code className="font-mono text-foreground font-semibold">$1</code>, <code className="font-mono text-foreground font-semibold">$2</code> cho nhóm.
                      </span>
                    </div>

                    <div className="flex-1 flex flex-col gap-1.5 pt-2 border-t border-border/50">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-muted-foreground">
                          {t.substitutedOutput}
                        </label>
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={handleCopySubstitutedText}
                          className="gap-1 text-xs"
                        >
                          <Copy className="size-3" />
                          <span>{t.copyReplaced}</span>
                        </Button>
                      </div>
                      <div className="flex-1 rounded-md border border-input bg-background/50 p-3 font-mono text-sm leading-relaxed overflow-y-auto whitespace-pre-wrap break-all text-foreground">
                        {substitutionResult.result}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 4: Presets & Cheat Sheet */}
                {activeTab === "presets" && (
                  <div className="space-y-2.5">
                    <p className="text-xs text-muted-foreground mb-3">
                      Chọn một mẫu có sẵn bên dưới để nạp biểu thức và văn bản mẫu thử nghiệm ngay lập tức:
                    </p>

                    <div className="grid grid-cols-1 gap-2.5">
                      {REGEX_PRESETS.map((preset) => (
                        <div
                          key={preset.id}
                          className="group flex flex-col justify-between gap-2 rounded-lg border border-border/70 bg-card/60 p-3 hover:border-emerald-500/50 hover:bg-card transition-all"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-semibold text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                {language === "vi" ? preset.titleVi : preset.titleEn}
                              </h4>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {language === "vi"
                                  ? preset.descriptionVi
                                  : preset.descriptionEn}
                              </p>
                            </div>
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => handleApplyPreset(preset)}
                              className="shrink-0 text-xs gap-1 border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium"
                            >
                              <Sparkles className="size-3" />
                              <span>{t.applyPreset}</span>
                            </Button>
                          </div>

                          <div className="rounded bg-muted/40 px-2 py-1 font-mono text-xs text-muted-foreground truncate border border-border/40">
                            /{preset.pattern}/{preset.flags}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
