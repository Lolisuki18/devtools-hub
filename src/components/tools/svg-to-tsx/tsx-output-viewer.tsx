"use client";

import { useMemo, useState } from "react";
import hljs from "@/lib/highlight";
import { AlertCircle, Check, Copy, Download, FileCode2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";

interface TsxOutputViewerProps {
  code: string;
  error?: string;
  componentName: string;
}

export function TsxOutputViewer({ code, error, componentName }: TsxOutputViewerProps) {
  const { language } = useLanguage();
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => (code ? code.split("\n") : []), [code]);

  const highlightedHtml = useMemo(() => {
    if (!code) return "";
    try {
      return hljs.highlight(code, { language: "typescript" }).value;
    } catch {
      return code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
  }, [code]);

  async function handleCopy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(language === "vi" ? "Đã sao chép mã TSX" : "Copied TSX code");
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép" : "Failed to copy");
    }
  }

  function handleDownload() {
    if (!code) return;
    try {
      const filename = `${componentName || "Icon"}.tsx`;
      const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(language === "vi" ? `Đã tải về ${filename}` : `Downloaded ${filename}`);
    } catch {
      toast.error(language === "vi" ? "Không thể tải tệp" : "Failed to download");
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-2 rounded-xl border border-input bg-card/60 p-3 shadow-xs">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileCode2 className="size-4 text-emerald-700 dark:text-emerald-400" />
          <span className="font-mono text-xs font-semibold text-foreground">
            {componentName || "Icon"}.tsx
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="xs"
            onClick={handleDownload}
            disabled={!code || !!error}
            className="h-7 gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <Download className="size-3" />
            <span className="hidden sm:inline">{language === "vi" ? "Tải về" : "Download"}</span>
          </Button>
          <Button
            variant="outline"
            size="xs"
            onClick={handleCopy}
            disabled={!code || !!error}
            className="h-7 gap-1 text-xs"
          >
            {copied ? (
              <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3" />
            )}
            <span>{copied ? (language === "vi" ? "Đã chép" : "Copied") : language === "vi" ? "Sao chép" : "Copy"}</span>
          </Button>
        </div>
      </div>

      <div className="relative min-h-[220px] lg:min-h-0 flex-1 overflow-hidden rounded-lg border border-border/80 bg-background/80">
        {error ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center gap-2">
            <AlertCircle className="size-8 text-destructive/60" />
            <p className="text-xs font-mono text-destructive">{error}</p>
          </div>
        ) : !code ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center text-muted-foreground gap-2">
            <FileCode2 className="size-8 text-muted-foreground/30" />
            <p className="text-xs">
              {language === "vi"
                ? "Dán mã SVG vào khung bên trái để sinh component React."
                : "Paste SVG markup on the left to generate a React component."}
            </p>
          </div>
        ) : (
          <div className="flex h-full overflow-auto text-xs leading-relaxed font-mono" tabIndex={0}>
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
            <pre className="flex-1 p-3 overflow-visible whitespace-pre select-text">
              <code className="hljs language-typescript" dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
