"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import {
  AlertCircle,
  Braces,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Download,
  Eraser,
  FileCode2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
  convertJsonToCode,
  DEFAULT_CONVERTER_OPTIONS,
  JSON_CODE_PRESETS,
  type JsonCodePreset,
  type JsonToCodeOptions,
  getLanguageDisplayName,
  getLanguageFileExtension,
} from "@/lib/json-to-code-utils";
import { ConverterOptions } from "@/components/tools/json-to-code/converter-options";
import { CodeOutputViewer } from "@/components/tools/json-to-code/code-output-viewer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface JsonToCodeProps {
  icon: LucideIcon;
}

export function JsonToCode({ icon }: JsonToCodeProps) {
  const { dict, language } = useLanguage();

  // Load first sample preset as initial state
  const initialPreset = JSON_CODE_PRESETS[0];
  const [rawJson, setRawJson] = useState(initialPreset.json);
  const [options, setOptions] = useState<JsonToCodeOptions>({
    ...DEFAULT_CONVERTER_OPTIONS,
    typeName: initialPreset.typeName,
  });

  const [generatedCode, setGeneratedCode] = useState("");
  const [conversionError, setConversionError] = useState<string | undefined>();
  const [isGenerating, setIsGenerating] = useState(false);

  // Line numbers sync scroll
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const handleSyncScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  // JSON input lines calculation
  const inputLines = useMemo(() => {
    if (!rawJson) return [1];
    return rawJson.split("\n").map((_, i) => i + 1);
  }, [rawJson]);

  // Realtime JSON validation check
  const jsonValidation = useMemo(() => {
    const trimmed = rawJson.trim();
    if (!trimmed) {
      return { isValid: false, isEmpty: true };
    }
    try {
      JSON.parse(trimmed);
      return { isValid: true, isEmpty: false };
    } catch (err) {
      return {
        isValid: false,
        isEmpty: false,
        error: err instanceof Error ? err.message : "Cú pháp JSON không hợp lệ",
      };
    }
  }, [rawJson]);

  // Debounced code generation
  const runConversion = useCallback(
    async (jsonContent: string, currentOptions: JsonToCodeOptions) => {
      const trimmed = jsonContent.trim();
      if (!trimmed) {
        setGeneratedCode("");
        setConversionError(undefined);
        return;
      }

      setIsGenerating(true);
      try {
        const result = await convertJsonToCode(trimmed, currentOptions);
        setGeneratedCode(result.code);
        setConversionError(result.error);
      } catch (err) {
        setGeneratedCode("");
        setConversionError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsGenerating(false);
      }
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      runConversion(rawJson, options);
    }, 150);

    return () => clearTimeout(timer);
  }, [rawJson, options, runConversion]);

  // Handlers
  const handleApplyPreset = (preset: JsonCodePreset) => {
    setRawJson(preset.json);
    setOptions((prev) => ({
      ...prev,
      typeName: preset.typeName,
    }));
    toast.success(
      language === "vi"
        ? `Đã nạp mẫu "${preset.nameVi}"`
        : `Loaded preset "${preset.nameEn}"`
    );
  };

  const handleFormatJson = () => {
    try {
      const parsed = JSON.parse(rawJson);
      setRawJson(JSON.stringify(parsed, null, 2));
      toast.success(
        language === "vi" ? "Đã định dạng JSON" : "Formatted JSON"
      );
    } catch {
      toast.error(
        language === "vi"
          ? "Không thể format: JSON đang có lỗi cú pháp"
          : "Cannot format: Invalid JSON syntax"
      );
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRawJson(text.trim());
        toast.success(
          language === "vi"
            ? "Đã dán JSON từ clipboard"
            : "Pasted JSON from clipboard"
        );
      }
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleClearAll = () => {
    setRawJson("");
    setGeneratedCode("");
    setConversionError(undefined);
    toast.info(dict.common.clear);
  };

  const handleCopyGeneratedCode = async () => {
    if (!generatedCode) return;
    try {
      await navigator.clipboard.writeText(generatedCode);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const langDisplayName = getLanguageDisplayName(options.targetLanguage);
  const ext = getLanguageFileExtension(options.targetLanguage);

  return (
    <ToolLayout
      title={
        language === "vi"
          ? "Chuyển đổi JSON sang Code"
          : "JSON to Code Converter"
      }
      description={
        language === "vi"
          ? "Tự động sinh model, interface và class (TypeScript, C#, Java, Dart) từ chuỗi JSON thô."
          : "Generate strongly typed models, interfaces, and classes (TypeScript, C#, Java, Dart) from JSON."
      }
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="json-to-code"
            value={{ rawJson, options }}
            apply={(s) => {
              if (typeof s?.rawJson === "string") setRawJson(s.rawJson);
              if (s?.options && typeof s.options === "object") setOptions((o) => ({ ...o, ...s.options }));
            }}
          />
          {/* Sample Presets Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                {language === "vi" ? "Chèn JSON mẫu" : "Load Sample"}
              </span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {language === "vi" ? "Chọn mẫu JSON thử nghiệm" : "Select Sample JSON"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {JSON_CODE_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className="flex items-center justify-between py-2 cursor-pointer"
                >
                  <span className="font-medium text-xs text-foreground">
                    {language === "vi" ? preset.nameVi : preset.nameEn}
                  </span>
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {preset.typeName}
                  </Badge>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Copy Generated Code */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyGeneratedCode}
            disabled={!generatedCode || !!conversionError}
            className="gap-1.5"
          >
            <Copy className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">
              {language === "vi" ? "Sao chép mã" : "Copy Code"}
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
            <span className="hidden sm:inline">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            {/* JSON Validation Status */}
            {jsonValidation.isEmpty ? (
              <span className="text-muted-foreground">
                {language === "vi" ? "Chờ nhập dữ liệu JSON..." : "Waiting for JSON..."}
              </span>
            ) : jsonValidation.isValid ? (
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>
                  {language === "vi" ? "JSON hợp lệ" : "Valid JSON"}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-medium">
                <span className="size-2 rounded-full bg-rose-500 animate-pulse" />
                <span>
                  {language === "vi" ? "Lỗi cú pháp JSON" : "Invalid JSON"}
                </span>
              </div>
            )}

            <span className="text-muted-foreground/40">•</span>

            <span className="font-mono text-muted-foreground text-[11px]" suppressHydrationWarning>
              {rawJson.length.toLocaleString("en-US")} {dict.common.chars} ({inputLines.length} {language === "vi" ? "dòng" : "lines"})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">
              {language === "vi" ? "Ngôn ngữ đích:" : "Target:"}
            </span>
            <Badge
              variant="outline"
              className="h-5 px-1.5 font-mono text-[10px] font-bold border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            >
              {langDisplayName} ({ext})
            </Badge>
          </div>
        </div>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
        {/* Responsive 2-Column Split Workspace */}
        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* LEFT COLUMN: Raw JSON Input Editor */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            {/* Input Header & Root Model Name Config */}
            <div className="flex shrink-0 items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Braces className="size-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-xs font-semibold text-foreground">
                  {language === "vi" ? "Dữ liệu JSON đầu vào" : "Raw JSON Input"}
                </h3>
              </div>

              {/* Root Type Name Input */}
              <div className="flex items-center gap-1.5">
                <label className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
                  {language === "vi" ? "Tên Model:" : "Type Name:"}
                </label>
                <input
                  type="text"
                  value={options.typeName}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      typeName: e.target.value.replace(/[^a-zA-Z0-9_]/g, ""),
                    })
                  }
                  placeholder="Root"
                  className="h-7 w-28 rounded-md border border-input bg-background/80 px-2 font-mono text-xs font-bold text-foreground outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 shadow-2xs"
                />
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleFormatJson}
                  disabled={!rawJson || !jsonValidation.isValid}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                  title="Format JSON (Prettify)"
                >
                  <Sparkles className="size-3" />
                  <span className="hidden sm:inline">Format</span>
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handlePasteClipboard}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  <span>{language === "vi" ? "Dán" : "Paste"}</span>
                </Button>
              </div>
            </div>

            {/* Monaco-like Editor with Line Numbers */}
            <div className="relative min-h-[300px] lg:min-h-0 flex-1 overflow-hidden rounded-lg border border-border/80 bg-background/70 focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
              <div className="flex h-full size-full">
                {/* Line numbers gutter */}
                <div
                  ref={lineNumbersRef}
                  aria-hidden="true"
                  className="select-none shrink-0 py-3 pl-3 pr-2.5 text-right text-muted-foreground/35 border-r border-border/40 font-mono bg-muted/15 text-xs overflow-hidden"
                >
                  {inputLines.map((num) => (
                    <div key={num} className="leading-relaxed">
                      {num}
                    </div>
                  ))}
                </div>

                {/* Textarea input */}
                <textarea
                  ref={textareaRef}
                  value={rawJson}
                  onChange={(e) => setRawJson(e.target.value)}
                  onScroll={handleSyncScroll}
                  placeholder={
                    language === "vi"
                      ? 'Dán hoặc gõ chuỗi JSON vào đây (ví dụ: {"id": 1, "name": "DevForge"})...'
                      : 'Paste or type JSON here (e.g. {"id": 1, "name": "DevForge"})...'
                  }
                  spellCheck={false}
                  className="min-h-0 flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/45 outline-none overflow-auto"
                />
              </div>
            </div>

            {/* JSON Validation Error Alert Banner */}
            {!jsonValidation.isValid && jsonValidation.error && (
              <div className="flex items-center gap-2 rounded-md bg-destructive/10 border border-destructive/20 px-3 py-1.5 text-xs text-destructive shrink-0">
                <AlertCircle className="size-3.5 shrink-0" />
                <span className="font-mono text-[11px] leading-snug">
                  {jsonValidation.error}
                </span>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Output Language Options & Code Viewer */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
            {/* Options Toolbar */}
            <ConverterOptions options={options} onChange={setOptions} />

            {/* Code Output Viewer */}
            <CodeOutputViewer
              code={generatedCode}
              language={options.targetLanguage}
              typeName={options.typeName}
              isGenerating={isGenerating}
              error={conversionError}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
