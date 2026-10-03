"use client";

import { useMemo, useState } from "react";
import hljs from "@/lib/highlight";
import {
  Check,
  Copy,
  Download,
  FileCode2,
  Loader2,
  Terminal,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  type TargetLanguageId,
  getLanguageDisplayName,
  getLanguageFileExtension,
} from "@/lib/json-to-code-utils";
import { useLanguage } from "@/components/language-provider";

interface CodeOutputViewerProps {
  code: string;
  language: TargetLanguageId;
  typeName: string;
  isGenerating?: boolean;
  error?: string;
}

export function CodeOutputViewer({
  code,
  language,
  typeName,
  isGenerating = false,
  error,
}: CodeOutputViewerProps) {
  const { dict } = useLanguage();
  const [copied, setCopied] = useState(false);

  // Split lines for line numbers and syntax highlighting
  const lines = useMemo(() => {
    if (!code) return [];
    return code.split("\n");
  }, [code]);

  // Syntax highlight with highlight.js
  const highlightedHtml = useMemo(() => {
    if (!code) return "";
    try {
      return hljs.highlight(code, { language }).value;
    } catch {
      return code
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }
  }, [code, language]);

  // Copy code to clipboard
  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  // Download code as file
  const handleDownload = () => {
    if (!code) return;
    try {
      const ext = getLanguageFileExtension(language);
      const filename = `${typeName || "Model"}${ext}`;
      const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success(`Đã tải xuống ${filename}`);
    } catch {
      toast.error("Không thể tải xuống tệp mã nguồn.");
    }
  };

  const displayName = getLanguageDisplayName(language);
  const ext = getLanguageFileExtension(language);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
      {/* Top Code Header Bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <FileCode2 className="size-4 text-emerald-700 dark:text-emerald-400" />
          <span className="font-mono text-xs font-bold text-foreground">
            {typeName || "Model"}
            <span className="text-muted-foreground">{ext}</span>
          </span>
          <Badge
            variant="outline"
            className="h-4.5 px-1.5 font-mono text-[10px] font-semibold border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          >
            {displayName}
          </Badge>
          {isGenerating && (
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Loader2 className="size-3 animate-spin text-emerald-700 dark:text-emerald-400" />
              <span>Đang sinh mã...</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5">
          {code && (
            <span className="hidden sm:inline font-mono text-[11px] text-muted-foreground mr-1" suppressHydrationWarning>
              {lines.length} dòng • {code.length.toLocaleString("en-US")} ký tự
            </span>
          )}

          <Button
            variant="ghost"
            size="xs"
            onClick={handleDownload}
            disabled={!code || !!error || isGenerating}
            className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
            title={`Tải xuống ${typeName}${ext}`}
          >
            <Download className="size-3.5" />
            <span className="hidden sm:inline">Tải về</span>
          </Button>

          <Button
            variant="outline"
            size="xs"
            onClick={handleCopy}
            disabled={!code || !!error || isGenerating}
            className="h-7 text-xs gap-1.5 font-medium border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400"
          >
            {copied ? (
              <Check className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3.5" />
            )}
            <span>{copied ? "Đã sao chép" : "Sao chép"}</span>
          </Button>
        </div>
      </div>

      {/* Code Body Area */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-background/50">
        {error ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="size-10 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-400 flex items-center justify-center mb-2">
              <Terminal className="size-5" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              Không thể sinh mã nguồn
            </h4>
            <p className="mt-1 max-w-md text-xs text-muted-foreground font-mono leading-relaxed">
              {error}
            </p>
          </div>
        ) : !code ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center text-muted-foreground">
            <FileCode2 className="size-8 opacity-40 mb-2" />
            <p className="text-xs">
              Nhập hoặc dán chuỗi JSON ở khung bên trái để tự động tạo mã nguồn.
            </p>
          </div>
        ) : (
          <div className="absolute inset-0 overflow-auto font-mono text-xs leading-relaxed flex" tabIndex={0}>
            {/* Left Line Numbers Column */}
            <div
              aria-hidden="true"
              className="select-none shrink-0 py-3 pl-3 pr-3 text-right text-muted-foreground border-r border-border/50 font-mono bg-muted/10 text-[11px]"
            >
              {lines.map((_, i) => (
                <div key={i} className="leading-relaxed">
                  {i + 1}
                </div>
              ))}
            </div>

            {/* Right Highlighted Code */}
            <div className="min-w-0 flex-1 p-3 overflow-x-auto whitespace-pre font-mono text-foreground leading-relaxed" tabIndex={0}>
              <code
                className="hljs leading-relaxed"
                dangerouslySetInnerHTML={{ __html: highlightedHtml }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
