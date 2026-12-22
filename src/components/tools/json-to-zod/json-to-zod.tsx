"use client";

import { useTextFileDrop } from "@/lib/use-file-drop";
import { STRINGS } from "./json-to-zod.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { useState,useMemo,useEffect,useCallback,useRef } from "react";
import {
AlertCircle,
Braces,
ChevronDown,
Copy,
Download,
Eraser,Sparkles,
type LucideIcon
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { formatJson } from "@/lib/json-utils";
import { useCopy } from "@/lib/use-copy";
import {
generateSchemas,
DEFAULT_OPTIONS,
JSON_TO_ZOD_PRESETS,
type JsonToZodOptions,
type JsonToZodPreset,
} from "@/lib/json-to-zod-utils";
import { SchemaOutputViewer } from "@/components/tools/json-to-zod/schema-output-viewer";
import {
DropdownMenu,
DropdownMenuContent,
DropdownMenuItem,
DropdownMenuLabel,
DropdownMenuSeparator,
DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface JsonToZodProps {
  icon: LucideIcon;
}

type ActiveTab = "zod" | "yup";

export function JsonToZod({ icon }: JsonToZodProps) {
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const { dict, language } = useLanguage();

  const initialPreset = JSON_TO_ZOD_PRESETS[0];
  const [rawJson, setRawJson] = useState(initialPreset.json);
  const [options, setOptions] = useState<JsonToZodOptions>({
    ...DEFAULT_OPTIONS,
    schemaName: initialPreset.schemaName,
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>("zod");
  const [zodCode, setZodCode] = useState("");
  const [yupCode, setYupCode] = useState("");
  const [genError, setGenError] = useState<string | undefined>();
  const [isGenerating, setIsGenerating] = useState(false);

  // Line numbers sync
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const handleSyncScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const inputLines = useMemo(() => {
    if (!rawJson) return [1];
    return rawJson.split("\n").map((_, i) => i + 1);
  }, [rawJson]);

  const jsonValidation = useMemo(() => {
    const trimmed = rawJson.trim();
    if (!trimmed) return { isValid: false, isEmpty: true };
    try {
      JSON.parse(trimmed);
      return { isValid: true, isEmpty: false };
    } catch (err) {
      return {
        isValid: false,
        isEmpty: false,
        error: err instanceof Error ? err.message : "Invalid JSON syntax",
      };
    }
  }, [rawJson]);

  const runGeneration = useCallback(
    (jsonContent: string, currentOptions: JsonToZodOptions) => {
      setIsGenerating(true);
      try {
        const result = generateSchemas(jsonContent, currentOptions);
        setZodCode(result.zod);
        setYupCode(result.yup);
        setGenError(result.error);
      } finally {
        setIsGenerating(false);
      }
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      runGeneration(rawJson, options);
    }, 150);
    return () => clearTimeout(timer);
  }, [rawJson, options, runGeneration]);

  // Handlers
  const handleApplyPreset = (preset: JsonToZodPreset) => {
    setRawJson(preset.json);
    setOptions((prev) => ({ ...prev, schemaName: preset.schemaName }));
    toast.success(
      language === "vi"
        ? `Đã nạp mẫu "${preset.nameVi}"`
        : `Loaded preset "${preset.nameEn}"`
    );
  };

  const handleFormatJson = () => {
    try {
      setRawJson(formatJson(rawJson));
      toast.success(ui.formattedJson);
    } catch {
      toast.error(
        ui.cannotFormatInvalidJsonSyntax
      );
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRawJson(text.trim());
        toast.success(
          ui.pastedJsonFromClipboard
        );
      }
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleClearAll = () => {
    setRawJson("");
    setZodCode("");
    setYupCode("");
    setGenError(undefined);
    toast.info(dict.common.clear);
  };

  const activeCode = activeTab === "zod" ? zodCode : yupCode;

  const handleCopyActive = async () => {
    if (!activeCode) return;
    await copy(activeCode);
  };

  const handleDownloadActive = () => {
    if (!activeCode) return;
    try {
      const filename = `${options.schemaName || "schema"}.${activeTab}.ts`;
      const blob = new Blob([activeCode], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success(
        fmt(ui.downloaded, { filename })
      );
    } catch {
      toast.error(
        ui.cannotDownloadFile
      );
    }
  };

  const fileDrop = useTextFileDrop((text) => setRawJson(text));

  return (
    <ToolLayout
      title={
        ui.jsonToValidationSchema
      }
      description={
        ui.autoGenerateStrictZodYup
      }
      icon={icon}
      actions={
        <>
          <ShareButton onHandoff={(text) => setRawJson(text)} persistKey="json-to-zod"
            value={{ rawJson, options, activeTab }}
            apply={(s) => {
              if (typeof s?.rawJson === "string") setRawJson(s.rawJson);
              if (s?.options && typeof s.options === "object") setOptions((o) => ({ ...o, ...s.options }));
              if (s?.activeTab === "zod" || s?.activeTab === "yup") setActiveTab(s.activeTab);
            }}
          />
          {/* Presets */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{ui.loadSample}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {ui.selectSampleJson}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {JSON_TO_ZOD_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className="flex items-center justify-between py-2 cursor-pointer"
                >
                  <span className="font-medium text-xs text-foreground">
                    {language === "vi" ? preset.nameVi : preset.nameEn}
                  </span>
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {preset.schemaName}
                  </Badge>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Copy active schema */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyActive}
            disabled={!activeCode || !!genError}
            className="gap-1.5"
          >
            <Copy className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            <span className="sr-only sm:not-sr-only">
              {ui.copySchema}
            </span>
          </Button>

          {/* Download active schema */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadActive}
            disabled={!activeCode || !!genError}
            className="gap-1.5"
          >
            <Download className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            <span className="sr-only sm:not-sr-only">
              {ui.download}
            </span>
          </Button>

          {/* Clear */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            {jsonValidation.isEmpty ? (
              <span className="text-muted-foreground">
                {ui.waitingForJson}
              </span>
            ) : jsonValidation.isValid ? (
              <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{ui.validJson}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-medium">
                <span className="size-2 rounded-full bg-rose-500 animate-pulse" />
                <span>{ui.invalidJson}</span>
              </div>
            )}
            <span className="text-muted-foreground/40">•</span>
            <span
              className="font-mono text-muted-foreground text-[11px]"
              suppressHydrationWarning
            >
              {rawJson.length.toLocaleString("en-US")} {dict.common.chars} (
              {inputLines.length} {ui.lines})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">
              {ui.schema}
            </span>
            <Badge
              variant="outline"
              className="h-5 px-1.5 font-mono text-[10px] font-bold border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
            >
              {activeTab === "zod" ? "Zod" : "Yup"} / TypeScript
            </Badge>
          </div>
        </div>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
        {/* Config toolbar */}
        <div className="flex shrink-0 flex-wrap items-center gap-3 rounded-xl border border-input bg-card/60 px-4 py-2.5 shadow-xs">
          {/* Schema name */}
          <div className="flex items-center gap-1.5">
            <label className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
              {ui.schemaName}
            </label>
            <input
              type="text"
              value={options.schemaName}
              onChange={(e) =>
                setOptions({
                  ...options,
                  schemaName: e.target.value.replace(/[^a-zA-Z0-9_]/g, ""),
                })
              }
              placeholder="userSchema"
              className="h-7 w-32 rounded-md border border-input bg-background/80 px-2 font-mono text-xs font-bold text-foreground outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 shadow-2xs"
            />
          </div>

          <div className="h-4 w-px bg-border/60" />

          {/* All optional */}
          <label className="flex cursor-pointer items-center gap-1.5 select-none">
            <input
              type="checkbox"
              checked={options.allOptional}
              onChange={(e) =>
                setOptions({ ...options, allOptional: e.target.checked })
              }
              className="size-3.5 accent-emerald-600 cursor-pointer"
            />
            <span className="text-xs text-foreground font-medium">
              {ui.allOptional}
            </span>
          </label>

          {/* Coerce types */}
          <label className="flex cursor-pointer items-center gap-1.5 select-none">
            <input
              type="checkbox"
              checked={options.coerce}
              onChange={(e) =>
                setOptions({ ...options, coerce: e.target.checked })
              }
              className="size-3.5 accent-emerald-600 cursor-pointer"
            />
            <span className="text-xs text-foreground font-medium">
              {ui.coerceTypes}
            </span>
          </label>

          <div className="ml-auto flex items-center gap-1">
            <span className="text-[11px] text-muted-foreground">Output:</span>
            {(["zod", "yup"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer",
                  activeTab === tab
                    ? tab === "zod"
                      ? "bg-violet-500/15 text-violet-800 dark:text-violet-300 ring-1 ring-violet-500/30"
                      : "bg-sky-500/15 text-sky-800 dark:text-sky-300 ring-1 ring-sky-500/30"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab === "zod" ? "Zod" : "Yup"}
              </button>
            ))}
          </div>
        </div>

        {/* Split workspace */}
        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* LEFT: JSON Input */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Braces className="size-4 text-emerald-700 dark:text-emerald-400" />
                <h3 className="text-xs font-semibold text-foreground">
                  {ui.rawJsonInput}
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <Button data-primary-action
                  variant="ghost"
                  size="xs"
                  onClick={handleFormatJson}
                  disabled={!rawJson || !jsonValidation.isValid}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                  title="Format JSON"
                >
                  <Sparkles className="size-3" />
                  <span className="sr-only sm:not-sr-only">Format</span>
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handlePaste}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  <span>{ui.paste}</span>
                </Button>
              </div>
            </div>

            {/* Editor */}
            <div className="relative min-h-[300px] lg:min-h-0 flex-1 overflow-hidden rounded-lg border border-border/80 bg-background/70 focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
              <div className="flex h-full size-full">
                {/* Line numbers */}
                <div
                  ref={lineNumbersRef}
                  aria-hidden="true"
                  className="select-none shrink-0 py-3 pl-3 pr-2.5 text-right text-muted-foreground border-r border-border/40 font-mono bg-muted/15 text-xs overflow-hidden"
                >
                  {inputLines.map((num) => (
                    <div key={num} className="leading-relaxed">
                      {num}
                    </div>
                  ))}
                </div>
                {/* Textarea */}
                <textarea {...fileDrop}
                  ref={textareaRef}
                  value={rawJson}
                  onChange={(e) => setRawJson(e.target.value)}
                  onScroll={handleSyncScroll}
                  placeholder={
                    ui.id1EmailUserExample
                  }
                  spellCheck={false}
                  className="min-h-0 flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/45 outline-none overflow-auto"
                />
              </div>
            </div>

            {/* Validation error */}
            {!jsonValidation.isValid && jsonValidation.error && (
              <div className="flex items-center gap-2 rounded-md bg-destructive/10 border border-destructive/20 px-3 py-1.5 text-xs text-destructive shrink-0">
                <AlertCircle className="size-3.5 shrink-0" />
                <span className="font-mono text-[11px] leading-snug">
                  {localizeError(jsonValidation.error, language)}
                </span>
              </div>
            )}

            {/* Smart inference legend */}
            {jsonValidation.isValid && rawJson.trim() && (
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <span className="text-[10px] text-muted-foreground">Smart infer:</span>
                {(
                  [
                    { label: "@", desc: ".email()", color: "text-rose-700 dark:text-rose-400" },
                    { label: "http", desc: ".url()", color: "text-sky-700 dark:text-sky-400" },
                    { label: "ISO", desc: ".datetime()", color: "text-amber-700 dark:text-amber-400" },
                    { label: "UUID", desc: ".uuid()", color: "text-violet-700 dark:text-violet-400" },
                  ] as const
                ).map((item) => (
                  <span
                    key={item.label}
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted/50 ${item.color}`}
                  >
                    {item.label} → {item.desc}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Schema Output */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
            <SchemaOutputViewer
              code={activeCode}
              schemaLib={activeTab}
              schemaName={options.schemaName}
              isGenerating={isGenerating}
              error={genError && localizeError(genError, language)}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
