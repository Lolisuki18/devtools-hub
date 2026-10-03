"use client";

import { useMemo, useState } from "react";
import hljs from "@/lib/highlight";
import {
  Check,
  Copy,
  Download,
  FileCode2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";

interface SchemaOutputViewerProps {
  code: string;
  schemaLib: "zod" | "yup";
  schemaName: string;
  isGenerating?: boolean;
  error?: string;
}

export function SchemaOutputViewer({
  code,
  schemaLib,
  schemaName,
  isGenerating = false,
  error,
}: SchemaOutputViewerProps) {
  const { dict, language } = useLanguage();
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => {
    if (!code) return [];
    return code.split("\n");
  }, [code]);

  const highlightedHtml = useMemo(() => {
    if (!code) return "";
    try {
      return hljs.highlight(code, { language: "typescript" }).value;
    } catch {
      return code
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }
  }, [code]);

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

  const handleDownload = () => {
    if (!code) return;
    try {
      const filename = `${schemaName || "schema"}.${schemaLib}.ts`;
      const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success(
        language === "vi" ? `Đã tải về ${filename}` : `Downloaded ${filename}`
      );
    } catch {
      toast.error(
        language === "vi" ? "Không thể tải tệp tin." : "Cannot download file."
      );
    }
  };

  const libBadgeClasses =
    schemaLib === "zod"
      ? "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300"
      : "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300";

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <FileCode2 className="size-4 text-emerald-700 dark:text-emerald-400" />
          <span className="font-mono text-xs font-bold text-foreground">
            {schemaName || "schema"}
            <span className="text-muted-foreground">.{schemaLib}.ts</span>
          </span>
          <Badge
            variant="outline"
            className={`h-4.5 px-1.5 font-mono text-[10px] font-semibold ${libBadgeClasses}`}
          >
            {schemaLib === "zod" ? "Zod" : "Yup"}
          </Badge>
          {isGenerating && (
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Loader2 className="size-3 animate-spin text-emerald-700 dark:text-emerald-400" />
              <span>{language === "vi" ? "Đang tạo..." : "Generating..."}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {code && (
            <span
              className="hidden sm:inline font-mono text-[11px] text-muted-foreground mr-1"
              suppressHydrationWarning
            >
              {lines.length} {language === "vi" ? "dòng" : "lines"} •{" "}
              {code.length.toLocaleString("en-US")}{" "}
              {language === "vi" ? "ký tự" : "chars"}
            </span>
          )}

          <Button
            variant="ghost"
            size="xs"
            onClick={handleDownload}
            disabled={!code || !!error || isGenerating}
            className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
            title={`Download ${schemaName}.${schemaLib}.ts`}
          >
            <Download className="size-3.5" />
            <span className="hidden sm:inline">
              {language === "vi" ? "Tải về" : "Download"}
            </span>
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
            <span>
              {copied
                ? language === "vi"
                  ? "Đã sao chép!"
                  : "Copied!"
                : language === "vi"
                ? "Sao chép"
                : "Copy"}
            </span>
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-background/50">
        {error ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="size-10 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-400 flex items-center justify-center mb-2">
              <ShieldCheck className="size-5" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              {language === "vi" ? "Không thể tạo schema" : "Cannot generate schema"}
            </h4>
            <p className="mt-1 max-w-md text-xs text-muted-foreground font-mono leading-relaxed">
              {error}
            </p>
          </div>
        ) : !code ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center text-muted-foreground">
            <ShieldCheck className="size-8 opacity-40 mb-2" />
            <p className="text-xs">
              {language === "vi"
                ? "Dán JSON vào khung bên trái để tự động tạo schema validation."
                : "Paste JSON on the left to automatically generate a validation schema."}
            </p>
          </div>
        ) : (
          <div className="absolute inset-0 overflow-auto font-mono text-xs leading-relaxed flex" tabIndex={0}>
            {/* Line numbers */}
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

            {/* Highlighted code */}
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
