"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  Eraser,
  Sparkles,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
  parseCurl,
  formatCurlCommand,
  generateCodeFromCurl,
  CURL_PRESETS,
  type CurlCodePreset,
  type CurlTargetLanguage,
  getTargetLanguageMetadata,
} from "@/lib/curl-to-code-utils";
import { CurlParsedSummary } from "@/components/tools/curl-to-code/curl-parsed-summary";
import { CurlCodeViewer } from "@/components/tools/curl-to-code/curl-code-viewer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CurlToCodeProps {
  icon: LucideIcon;
}

export function CurlToCode({ icon }: CurlToCodeProps) {
  const { dict, language } = useLanguage();

  // Load first sample preset as initial state
  const initialPreset = CURL_PRESETS[0];
  const [rawCurl, setRawCurl] = useState(initialPreset.curl);
  const [targetLang, setTargetLang] = useState<CurlTargetLanguage>("javascript-fetch");

  // Sync scroll for line numbers
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const handleSyncScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  // Line numbers calculation
  const inputLines = useMemo(() => {
    if (!rawCurl) return [1];
    return rawCurl.split("\n").map((_, i) => i + 1);
  }, [rawCurl]);

  // Real-time parsing of cURL
  const parsed = useMemo(() => {
    return parseCurl(rawCurl, language);
  }, [rawCurl, language]);

  // Generated code calculation
  const generatedCode = useMemo(() => {
    if (!rawCurl.trim()) return "";
    return generateCodeFromCurl(parsed, targetLang, language);
  }, [rawCurl, parsed, targetLang, language]);

  // Handlers
  const handleApplyPreset = (preset: CurlCodePreset) => {
    setRawCurl(preset.curl);
    toast.success(
      language === "vi"
        ? `Đã nạp mẫu "${preset.nameVi}"`
        : `Loaded preset "${preset.nameEn}"`
    );
  };

  const handleFormatCurl = () => {
    if (!parsed.isValid) {
      toast.error(
        language === "vi"
          ? "Không thể format: Lệnh cURL chưa hợp lệ"
          : "Cannot format: Invalid cURL command"
      );
      return;
    }
    const formatted = formatCurlCommand(parsed);
    setRawCurl(formatted);
    toast.success(
      language === "vi" ? "Đã định dạng lệnh cURL" : "Formatted cURL command"
    );
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRawCurl(text.trim());
        toast.success(
          language === "vi"
            ? "Đã dán lệnh cURL từ clipboard"
            : "Pasted cURL from clipboard"
        );
      }
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleClearAll = () => {
    setRawCurl("");
    toast.info(dict.common.clear);
  };

  const handleCopyGeneratedCode = async () => {
    if (!generatedCode || !parsed.isValid) return;
    try {
      await navigator.clipboard.writeText(generatedCode);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleUpdateUrl = useCallback(
    (newUrl: string) => {
      if (!parsed.url) return;
      setRawCurl((prev) => {
        if (prev.includes(parsed.url)) {
          return prev.replace(parsed.url, newUrl);
        }
        return prev;
      });
    },
    [parsed.url]
  );

  const meta = getTargetLanguageMetadata(targetLang);

  return (
    <ToolLayout
      title={
        language === "vi"
          ? "Chuyển đổi cURL sang Code"
          : "cURL to Code Converter"
      }
      description={
        language === "vi"
          ? "Chuyển lệnh cURL thành mã gọi API cho JavaScript (Fetch, Axios), C# HttpClient, Dart và Python."
          : "Convert raw cURL commands into idiomatic API request code for JavaScript (Fetch, Axios), C# HttpClient, Dart, and Python."
      }
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="curl-to-code"
            value={{ rawCurl, targetLang }}
            apply={(s) => {
              if (typeof s?.rawCurl === "string") setRawCurl(s.rawCurl);
              if (typeof s?.targetLang === "string") setTargetLang(s.targetLang);
            }}
          />
          {/* Sample Presets Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                {language === "vi" ? "Chèn cURL mẫu" : "Load Sample"}
              </span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {language === "vi" ? "Chọn lệnh cURL mẫu" : "Select Sample cURL"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {CURL_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className="flex flex-col items-start gap-0.5 py-2 cursor-pointer"
                >
                  <span className="font-medium text-xs text-foreground">
                    {language === "vi" ? preset.nameVi : preset.nameEn}
                  </span>
                  <span className="text-[11px] text-muted-foreground line-clamp-1">
                    {language === "vi" ? preset.descriptionVi : preset.descriptionEn}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Copy Generated Code */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyGeneratedCode}
            disabled={!generatedCode || !parsed.isValid}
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
            {/* cURL Validity */}
            {!rawCurl.trim() ? (
              <span className="text-muted-foreground">
                {language === "vi" ? "Chờ nhập lệnh cURL..." : "Waiting for cURL command..."}
              </span>
            ) : parsed.isValid ? (
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>
                  {language === "vi" ? "cURL hợp lệ" : "Valid cURL"}
                </span>
                <Badge variant="outline" className="font-mono text-[10px] ml-1 font-bold">
                  {parsed.method}
                </Badge>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-medium">
                <span className="size-2 rounded-full bg-rose-500 animate-pulse" />
                <span>
                  {language === "vi" ? "Lỗi cú pháp cURL" : "Invalid cURL Syntax"}
                </span>
              </div>
            )}

            <span className="text-muted-foreground/40">•</span>

            <span className="font-mono text-muted-foreground text-[11px]" suppressHydrationWarning>
              {rawCurl.length.toLocaleString("en-US")} {dict.common.chars} ({inputLines.length} {language === "vi" ? "dòng" : "lines"})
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
              {meta.name}
            </Badge>
          </div>
        </div>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
        {/* 2-Column Split Workspace */}
        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* LEFT COLUMN: cURL Input Editor & Parsed Preview */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            {/* Input Header & Action Buttons */}
            <div className="flex shrink-0 items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Terminal className="size-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-xs font-semibold text-foreground">
                  {language === "vi" ? "Lệnh cURL đầu vào" : "Raw cURL Command"}
                </h3>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleFormatCurl}
                  disabled={!rawCurl || !parsed.isValid}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                  title="Format cURL with line continuations"
                >
                  <Sparkles className="size-3" />
                  <span className="hidden sm:inline">Format cURL</span>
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
            <div className="relative min-h-[220px] flex-1 overflow-hidden rounded-lg border border-border/80 bg-background/70 focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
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
                  value={rawCurl}
                  onChange={(e) => setRawCurl(e.target.value)}
                  onScroll={handleSyncScroll}
                  placeholder={
                    language === "vi"
                      ? 'Dán lệnh cURL vào đây (ví dụ: curl -X POST "https://api.example.com/data" -H "Content-Type: application/json" -d \'{"id": 1}\')...'
                      : 'Paste cURL command here (e.g. curl -X POST "https://api.example.com/data" -H "Content-Type: application/json" -d \'{"id": 1}\')...'
                  }
                  spellCheck={false}
                  className="min-h-0 flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/45 outline-none overflow-auto"
                />
              </div>
            </div>

            {/* Inline Warning Banner if invalid cURL */}
            {!parsed.isValid && parsed.error && rawCurl.trim() && (
              <div className="flex items-center gap-2 rounded-md bg-destructive/10 border border-destructive/20 px-3 py-1.5 text-xs text-destructive shrink-0">
                <AlertCircle className="size-3.5 shrink-0" />
                <span className="font-mono text-[11px] leading-snug">
                  {parsed.error}
                </span>
              </div>
            )}

            {/* Parsed cURL Summary Card */}
            {parsed.isValid && (
              <div className="shrink-0 max-h-[280px] overflow-auto">
                <CurlParsedSummary parsed={parsed} onUpdateUrl={handleUpdateUrl} />
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Output Code Viewer */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
            <CurlCodeViewer
              code={generatedCode}
              targetLanguage={targetLang}
              onSelectLanguage={setTargetLang}
              isValid={parsed.isValid}
              error={parsed.error}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
