"use client";

import { useMemo, useState } from "react";
import hljs from "@/lib/highlight";
import {
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  type CurlTargetLanguage,
  getTargetLanguageMetadata,
} from "@/lib/curl-to-code-utils";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";

interface CurlCodeViewerProps {
  code: string;
  targetLanguage: CurlTargetLanguage;
  onSelectLanguage: (target: CurlTargetLanguage) => void;
  isValid: boolean;
  error?: string;
}

const TARGET_LANGUAGES: Array<{
  id: CurlTargetLanguage;
  name: string;
  badge: string;
}> = [
  { id: "javascript-fetch", name: "Fetch API", badge: "JS/TS" },
  { id: "javascript-axios", name: "Axios", badge: "Axios" },
  { id: "csharp-httpclient", name: "C# HttpClient", badge: ".NET" },
  { id: "dart-dio", name: "Dart (Dio)", badge: "Flutter" },
  { id: "python-requests", name: "Python", badge: "Requests" },
];

export function CurlCodeViewer({
  code,
  targetLanguage,
  onSelectLanguage,
  isValid,
  error,
}: CurlCodeViewerProps) {
  const { language: uiLang } = useLanguage();
  const [copied, setCopied] = useState(false);

  const meta = useMemo(() => getTargetLanguageMetadata(targetLanguage), [targetLanguage]);

  const lines = useMemo(() => {
    if (!code) return [];
    return code.split("\n");
  }, [code]);

  // Syntax highlight
  const highlightedHtml = useMemo(() => {
    if (!code) return "";
    try {
      return hljs.highlight(code, { language: meta.highlightLang }).value;
    } catch {
      return code
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }
  }, [code, meta.highlightLang]);

  // Copy handler
  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success(
        uiLang === "vi"
          ? `Đã sao chép mã ${meta.name} vào clipboard`
          : `Copied ${meta.name} code to clipboard`
      );
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(uiLang === "vi" ? "Không thể sao chép" : "Failed to copy");
    }
  };

  // Download handler
  const handleDownload = () => {
    if (!code) return;
    try {
      const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = meta.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(
        uiLang === "vi" ? `Đã tải xuống file ${meta.filename}` : `Downloaded ${meta.filename}`
      );
    } catch {
      toast.error(uiLang === "vi" ? "Không thể tải file" : "Failed to download");
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-2 rounded-xl border border-input bg-card/60 p-3 shadow-xs">
      {/* Top Language Selector Tabs */}
      <div className="flex items-center justify-between gap-2 flex-wrap pb-1 border-b border-border/40 shrink-0">
        <div className="flex items-center gap-1 rounded-lg border border-border/80 bg-muted/50 p-1 text-xs shadow-2xs overflow-x-auto max-w-full">
          {TARGET_LANGUAGES.map((item) => {
            const isActive = targetLanguage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectLanguage(item.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1 font-semibold transition-all cursor-pointer text-xs whitespace-nowrap",
                  isActive
                    ? "bg-card text-foreground shadow-xs border border-border/80 text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                <span>{item.name}</span>
                <span
                  className={cn(
                    "text-[10px] font-mono px-1 py-0.2 rounded font-normal",
                    isActive
                      ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {item.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Toolbar & Filename badge */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <FileCode2 className="size-4 text-emerald-700 dark:text-emerald-400" />
          <span className="font-mono text-xs font-semibold text-foreground">
            {meta.filename}
          </span>
          <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground">
            {meta.name}
          </Badge>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Copy Button */}
          <Button
            variant="outline"
            size="xs"
            onClick={handleCopy}
            disabled={!code || !isValid}
            className="h-7 gap-1 text-xs"
          >
            {copied ? (
              <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3" />
            )}
            <span>{copied ? (uiLang === "vi" ? "Đã chép" : "Copied") : (uiLang === "vi" ? "Sao chép" : "Copy")}</span>
          </Button>

          {/* Download Button */}
          <Button
            variant="ghost"
            size="xs"
            onClick={handleDownload}
            disabled={!code || !isValid}
            className="h-7 gap-1 text-xs text-muted-foreground hover:text-foreground"
            title="Download file"
          >
            <Download className="size-3" />
            <span className="hidden sm:inline">{uiLang === "vi" ? "Tải về" : "Download"}</span>
          </Button>
        </div>
      </div>

      {/* Code Viewer Output Area */}
      <div className="relative min-h-[300px] lg:min-h-0 flex-1 overflow-hidden rounded-lg border border-border/80 bg-background/80 focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
        {/* Error message state */}
        {!isValid && error ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center text-muted-foreground gap-3">
            <div className="flex size-12 items-center justify-center rounded-full bg-rose-500/10 text-rose-800 dark:text-rose-400">
              <Code2 className="size-6" />
            </div>
            <div className="max-w-md">
              <h4 className="font-semibold text-foreground text-sm mb-1">
                {uiLang === "vi" ? "Chưa thể sinh mã" : "Cannot generate code"}
              </h4>
              <p className="text-xs text-rose-700 dark:text-rose-400 font-mono">
                {error}
              </p>
            </div>
          </div>
        ) : !code ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center text-muted-foreground gap-2">
            <Sparkles className="size-8 text-muted-foreground/30 animate-pulse" />
            <p className="text-xs">
              {uiLang === "vi"
                ? "Dán lệnh cURL vào khung bên trái để tự động tạo mã gọi API"
                : "Paste a cURL command on the left to generate API client code"}
            </p>
          </div>
        ) : (
          <div className="flex h-full overflow-auto text-xs leading-relaxed font-mono" tabIndex={0}>
            {/* Line numbers gutter */}
            <div
              aria-hidden="true"
              className="select-none shrink-0 py-3 pl-3 pr-2.5 text-right text-muted-foreground border-r border-border/40 font-mono bg-muted/15"
            >
              {lines.map((_, i) => (
                <div key={i + 1} className="leading-relaxed">
                  {i + 1}
                </div>
              ))}
            </div>

            {/* Syntax highlighted code */}
            <pre className="flex-1 p-3 overflow-visible whitespace-pre select-text">
              <code
                className={`hljs language-${meta.highlightLang}`}
                dangerouslySetInnerHTML={{ __html: highlightedHtml }}
              />
            </pre>
          </div>
        )}
      </div>

      {/* Code stats footer */}
      {code && isValid && (
        <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1 pt-1">
          <span className="font-mono" suppressHydrationWarning>
            {lines.length} {uiLang === "vi" ? "dòng" : "lines"} • {code.length.toLocaleString("en-US")}{" "}
            {uiLang === "vi" ? "ký tự" : "characters"}
          </span>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
            Ready to use
          </span>
        </div>
      )}
    </div>
  );
}
