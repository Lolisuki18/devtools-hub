"use client";

import { useMemo, useState } from "react";
import hljs from "highlight.js";
import {
  Check,
  Copy,
  Download,
  FileCode2,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
  generateRawHeader,
  generateNextJsConfig,
  generateNextJsMiddleware,
  generateHtmlMeta,
  generateNginxConfig,
  evaluateCspSecurity,
  type CspState,
} from "@/lib/csp-builder-utils";

type OutputFormat = "raw" | "next-config" | "next-middleware" | "html-meta" | "nginx";

interface CspOutputViewerProps {
  state: CspState;
}

export function CspOutputViewer({ state }: CspOutputViewerProps) {
  const { dict, language } = useLanguage();
  const [activeFormat, setActiveFormat] = useState<OutputFormat>("raw");
  const [copied, setCopied] = useState(false);
  const [showAuditDetails, setShowAuditDetails] = useState(false);

  const securityAudit = useMemo(
    () => evaluateCspSecurity(state, language),
    [state, language]
  );

  const outputCode = useMemo(() => {
    switch (activeFormat) {
      case "raw":
        return generateRawHeader(state);
      case "next-config":
        return generateNextJsConfig(state);
      case "next-middleware":
        return generateNextJsMiddleware(state);
      case "html-meta":
        return generateHtmlMeta(state);
      case "nginx":
        return generateNginxConfig(state);
      default:
        return "";
    }
  }, [state, activeFormat]);

  const highlightLang = useMemo(() => {
    switch (activeFormat) {
      case "next-config":
        return "javascript";
      case "next-middleware":
        return "typescript";
      case "html-meta":
        return "xml";
      case "nginx":
        return "nginx";
      case "raw":
      default:
        return "http";
    }
  }, [activeFormat]);

  const highlightedHtml = useMemo(() => {
    if (!outputCode) return "";
    try {
      return hljs.highlight(outputCode, { language: highlightLang }).value;
    } catch {
      return outputCode
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }
  }, [outputCode, highlightLang]);

  const lines = useMemo(() => {
    if (!outputCode) return [];
    return outputCode.split("\n");
  }, [outputCode]);

  const handleCopy = async () => {
    if (!outputCode) return;
    try {
      await navigator.clipboard.writeText(outputCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleDownload = () => {
    if (!outputCode) return;
    try {
      let filename = "csp-header.txt";
      let mimeType = "text/plain";
      if (activeFormat === "next-config") {
        filename = "next.config.js";
        mimeType = "application/javascript";
      } else if (activeFormat === "next-middleware") {
        filename = "middleware.ts";
        mimeType = "application/typescript";
      } else if (activeFormat === "html-meta") {
        filename = "csp-meta.html";
        mimeType = "text/html";
      } else if (activeFormat === "nginx") {
        filename = "csp-nginx.conf";
        mimeType = "text/plain";
      }

      const blob = new Blob([outputCode], { type: `${mimeType};charset=utf-8` });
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
      {/* Header with format switcher */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-3.5 py-2">
        {/* Left: Tab options */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { id: "raw", label: "Raw Header" },
            { id: "next-config", label: "next.config.js" },
            { id: "next-middleware", label: "middleware.ts" },
            { id: "html-meta", label: "HTML Meta" },
            { id: "nginx", label: "Nginx" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFormat(tab.id as OutputFormat)}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeFormat === tab.id
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 ml-auto">
          <Button
            variant="ghost"
            size="xs"
            onClick={handleDownload}
            disabled={!outputCode}
            className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
            title="Download file"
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
            disabled={!outputCode}
            className="h-7 text-xs gap-1.5 font-medium border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400"
          >
            {copied ? (
              <Check className="size-3.5 text-emerald-600" />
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

      {/* Security Scorecard Bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-border/60 bg-card/80 px-3.5 py-1.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-muted-foreground">
            {language === "vi" ? "Điểm đánh giá bảo mật:" : "Security Rating:"}
          </span>
          <Badge
            variant="outline"
            className={`font-mono text-xs font-bold px-2 py-0.5 border ${securityAudit.colorClass}`}
          >
            Grade {securityAudit.score}
          </Badge>
          {securityAudit.warnings.length > 0 && (
            <span className="flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium hidden sm:flex">
              <AlertTriangle className="size-3.5" />
              <span>
                {securityAudit.warnings.length} {language === "vi" ? "cảnh báo" : "warnings"}
              </span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowAuditDetails(!showAuditDetails)}
          className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground font-medium transition-colors cursor-pointer"
        >
          <span>
            {showAuditDetails
              ? language === "vi"
                ? "Ẩn phân tích"
                : "Hide Audit"
              : language === "vi"
              ? "Xem chi tiết bảo mật"
              : "Audit Details"}
          </span>
          {showAuditDetails ? (
            <ChevronUp className="size-3" />
          ) : (
            <ChevronDown className="size-3" />
          )}
        </button>
      </div>

      {/* Expandable Audit Details Drawer */}
      {showAuditDetails && (
        <div className="border-b border-border/70 bg-muted/30 p-3 space-y-2 text-xs max-h-48 overflow-y-auto shrink-0">
          {securityAudit.warnings.length > 0 && (
            <div className="space-y-1">
              <span className="font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                <AlertTriangle className="size-3.5" />
                {language === "vi" ? "Cần lưu ý / Cảnh báo:" : "Warnings:"}
              </span>
              <ul className="list-disc list-inside space-y-0.5 pl-1 text-muted-foreground leading-relaxed text-[11px]">
                {securityAudit.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {securityAudit.recommendations.length > 0 && (
            <div className="space-y-1">
              <span className="font-semibold text-sky-600 dark:text-sky-400 flex items-center gap-1">
                <Info className="size-3.5" />
                {language === "vi" ? "Khuyến nghị cải thiện:" : "Recommendations:"}
              </span>
              <ul className="list-disc list-inside space-y-0.5 pl-1 text-muted-foreground leading-relaxed text-[11px]">
                {securityAudit.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-1">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="size-3.5" />
              {language === "vi" ? "Điểm mạnh đã cấu hình:" : "Passed checks:"}
            </span>
            <ul className="list-disc list-inside space-y-0.5 pl-1 text-muted-foreground leading-relaxed text-[11px]">
              {securityAudit.passes.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Body Code Area */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-background/50">
        <div className="absolute inset-0 overflow-auto font-mono text-xs leading-relaxed flex">
          {/* Line numbers */}
          <div
            aria-hidden="true"
            className="select-none shrink-0 py-3 pl-3 pr-3 text-right text-muted-foreground/40 border-r border-border/50 font-mono bg-muted/10 text-[11px]"
          >
            {lines.map((_, i) => (
              <div key={i} className="leading-relaxed">
                {i + 1}
              </div>
            ))}
          </div>

          {/* Highlighted code */}
          <div className="min-w-0 flex-1 p-3 overflow-x-auto whitespace-pre font-mono text-foreground leading-relaxed">
            <code
              className="hljs leading-relaxed"
              dangerouslySetInnerHTML={{ __html: highlightedHtml }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
