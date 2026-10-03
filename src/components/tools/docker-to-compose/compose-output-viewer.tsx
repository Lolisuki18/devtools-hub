"use client";

import { useMemo,useState } from "react";
import hljs from "@/lib/highlight";
import {
Check,
Copy,
Download,
FileCode2,
Container,
AlertTriangle
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";

interface ComposeOutputViewerProps {
  yaml: string;
  servicesCount: number;
  warnings?: string[];
  errors?: string[];
}

export function ComposeOutputViewer({
  yaml,
  servicesCount,
  warnings = [],
  errors = [],
}: ComposeOutputViewerProps) {
  const { dict, language } = useLanguage();
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => {
    if (!yaml) return [];
    return yaml.split("\n");
  }, [yaml]);

  const highlightedHtml = useMemo(() => {
    if (!yaml) return "";
    try {
      return hljs.highlight(yaml, { language: "yaml" }).value;
    } catch {
      return yaml
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }
  }, [yaml]);

  const handleCopy = async () => {
    if (!yaml) return;
    try {
      await navigator.clipboard.writeText(yaml);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleDownload = () => {
    if (!yaml) return;
    try {
      const filename = "docker-compose.yml";
      const blob = new Blob([yaml], { type: "text/yaml;charset=utf-8" });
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

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <FileCode2 className="size-4 text-emerald-700 dark:text-emerald-400" />
          <span className="font-mono text-xs font-bold text-foreground">
            docker-compose.yml
          </span>
          <Badge
            variant="outline"
            className="h-4.5 px-1.5 font-mono text-[10px] font-semibold border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
          >
            YAML
          </Badge>
          {servicesCount > 0 && (
            <span className="text-[11px] text-muted-foreground hidden sm:inline">
              ({servicesCount} {language === "vi" ? "dịch vụ" : "services"})
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {yaml && (
            <span
              className="hidden sm:inline font-mono text-[11px] text-muted-foreground mr-1"
              suppressHydrationWarning
            >
              {lines.length} {language === "vi" ? "dòng" : "lines"} •{" "}
              {yaml.length.toLocaleString("en-US")}{" "}
              {language === "vi" ? "ký tự" : "chars"}
            </span>
          )}

          <Button
            variant="ghost"
            size="xs"
            onClick={handleDownload}
            disabled={!yaml || errors.length > 0}
            className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
            title="Download docker-compose.yml"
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
            disabled={!yaml || errors.length > 0}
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

      {/* Warnings & Notices */}
      {warnings.length > 0 && (
        <div className="flex items-start gap-2 bg-amber-500/10 border-b border-amber-500/20 px-3 py-1.5 text-[11px] text-amber-800 dark:text-amber-300 shrink-0">
          <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-0.5">
            {warnings.map((w, idx) => (
              <p key={idx}>{w}</p>
            ))}
          </div>
        </div>
      )}

      {/* Body */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-background/50">
        {errors.length > 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="size-10 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              <AlertTriangle className="size-5" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              {language === "vi"
                ? "Không thể chuyển đổi lệnh Docker"
                : "Cannot convert Docker command"}
            </h4>
            <div className="mt-2 max-w-md space-y-1 text-xs text-muted-foreground leading-relaxed">
              {errors.map((err, idx) => (
                <p key={idx} className="font-mono text-destructive">
                  {err}
                </p>
              ))}
            </div>
          </div>
        ) : !yaml ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center text-muted-foreground">
            <Container className="size-8 opacity-40 mb-2" />
            <p className="text-xs">
              {language === "vi"
                ? "Dán lệnh 'docker run' vào khung bên trái để tự động tạo file docker-compose.yml."
                : "Paste a 'docker run' command on the left to generate docker-compose.yml."}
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
