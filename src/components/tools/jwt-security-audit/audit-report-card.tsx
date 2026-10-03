"use client";

import { useState } from "react";
import {
Flame,
AlertTriangle,
CheckCircle2,
Info,
Clock
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
type JwtAuditReport,type AuditSeverity
} from "@/lib/jwt-audit-utils";

interface AuditReportCardProps {
  report: JwtAuditReport;
}

export function AuditReportCard({ report }: AuditReportCardProps) {
  const { language } = useLanguage();
  const [filterSeverity, setFilterSeverity] = useState<AuditSeverity | "all">("all");

  const filteredFindings = report.findings.filter((f) => {
    if (filterSeverity === "all") return true;
    return f.severity === filterSeverity;
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-700 dark:text-emerald-400 border-emerald-500/40 bg-emerald-500/10";
    if (score >= 50) return "text-amber-700 dark:text-amber-400 border-amber-500/40 bg-amber-500/10";
    return "text-red-700 dark:text-red-400 border-red-500/40 bg-red-500/10";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return language === "vi" ? "Đạt chuẩn an toàn (Secure)" : "Secure Standard";
    if (score >= 50) return language === "vi" ? "Cần cải thiện (Warning)" : "Needs Attention";
    return language === "vi" ? "Nguy hiểm (High Risk)" : "Critical Risk";
  };

  return (
    <div className="rounded-xl border border-border/80 bg-card/60 p-4 space-y-4 shadow-xs">
      {/* Top Header: Score & Expiration Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
        <div className="flex items-center gap-3">
          {/* Circular Score Badge */}
          <div
            className={`flex flex-col items-center justify-center size-14 rounded-2xl border-2 font-mono shrink-0 shadow-sm ${getScoreColor(
              report.score
            )}`}
          >
            <span className="text-xl font-extrabold leading-none">{report.score}</span>
            <span className="text-[9px] font-sans font-semibold uppercase tracking-wider opacity-80">
              / 100
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-foreground">
                {language === "vi" ? "Đánh giá bảo mật Token (Security Audit)" : "Token Security Audit"}
              </h3>
              <Badge
                variant="outline"
                className={`font-semibold text-[10px] h-4.5 px-2 ${getScoreColor(
                  report.score
                )}`}
              >
                {getScoreLabel(report.score)}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {report.criticalCount > 0
                ? language === "vi"
                  ? `Phát hiện ${report.criticalCount} vấn đề nghiêm trọng cần khắc phục ngay.`
                  : `Found ${report.criticalCount} critical vulnerabilities to fix immediately.`
                : language === "vi"
                ? "Không phát hiện lỗ hổng nghiêm trọng nào."
                : "No critical vulnerabilities detected."}
            </p>
          </div>
        </div>

        {/* Expiration Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border/60 bg-muted/40 font-mono text-xs text-muted-foreground shrink-0">
          <Clock className="size-3.5 text-primary" />
          <span>
            {report.expiration.hasExp
              ? report.expiration.isExpired
                ? language === "vi"
                  ? `Hết hạn: ${report.expiration.humanTimeRemainingVi}`
                  : `Expired: ${report.expiration.humanTimeRemainingEn}`
                : language === "vi"
                ? `Thời hạn: ${report.expiration.humanTimeRemainingVi}`
                : `Validity: ${report.expiration.humanTimeRemainingEn}`
              : language === "vi"
              ? "Không có trường exp"
              : "No exp claim"}
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <button
          type="button"
          onClick={() => setFilterSeverity("all")}
          className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
            filterSeverity === "all"
              ? "bg-foreground text-background font-semibold"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          {language === "vi" ? "Tất cả" : "All"} ({report.findings.length})
        </button>

        {report.criticalCount > 0 && (
          <button
            type="button"
            onClick={() => setFilterSeverity("critical")}
            className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 transition-colors ${
              filterSeverity === "critical"
                ? "bg-red-500 text-white font-semibold shadow-xs"
                : "text-red-700 dark:text-red-400 hover:bg-red-500/10"
            }`}
          >
            <Flame className="size-3 fill-current" />
            <span>{language === "vi" ? "Nghiêm trọng" : "Critical"} ({report.criticalCount})</span>
          </button>
        )}

        {report.warningCount > 0 && (
          <button
            type="button"
            onClick={() => setFilterSeverity("warning")}
            className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 transition-colors ${
              filterSeverity === "warning"
                ? "bg-amber-500 text-white font-semibold shadow-xs"
                : "text-amber-700 dark:text-amber-400 hover:bg-amber-500/10"
            }`}
          >
            <AlertTriangle className="size-3" />
            <span>{language === "vi" ? "Cảnh báo" : "Warnings"} ({report.warningCount})</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setFilterSeverity("pass")}
          className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 transition-colors ${
            filterSeverity === "pass"
              ? "bg-emerald-500 text-white font-semibold shadow-xs"
              : "text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10"
          }`}
        >
          <CheckCircle2 className="size-3" />
          <span>{language === "vi" ? "Đạt chuẩn" : "Passed"} ({report.passCount})</span>
        </button>
      </div>

      {/* Findings List */}
      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1" tabIndex={0}>
        {filteredFindings.map((finding) => {
          const isCrit = finding.severity === "critical";
          const isWarn = finding.severity === "warning";
          const isPass = finding.severity === "pass";

          return (
            <div
              key={finding.id}
              className={`p-3 rounded-xl border text-xs space-y-1.5 transition-colors ${
                isCrit
                  ? "border-red-500/40 bg-red-500/5 text-red-950 dark:text-red-100"
                  : isWarn
                  ? "border-amber-500/40 bg-amber-500/5 text-amber-950 dark:text-amber-100"
                  : isPass
                  ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-950 dark:text-emerald-100"
                  : "border-border/60 bg-muted/30 text-foreground"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-foreground">
                  {isCrit ? (
                    <Flame className="size-4 text-red-700 dark:text-red-400 fill-current shrink-0" />
                  ) : isWarn ? (
                    <AlertTriangle className="size-4 text-amber-700 dark:text-amber-400 shrink-0" />
                  ) : isPass ? (
                    <CheckCircle2 className="size-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Info className="size-4 text-primary shrink-0" />
                  )}
                  <span>{language === "vi" ? finding.titleVi : finding.titleEn}</span>
                </div>

                <Badge
                  variant="outline"
                  className={`text-[9px] font-mono uppercase h-4 px-1 ${
                    isCrit
                      ? "border-red-500/40 text-red-700 dark:text-red-400"
                      : isWarn
                      ? "border-amber-500/40 text-amber-700 dark:text-amber-400"
                      : "border-emerald-500/40 text-emerald-700 dark:text-emerald-400"
                  }`}
                >
                  {finding.category}
                </Badge>
              </div>

              <p className="text-muted-foreground leading-relaxed pl-6">
                {language === "vi" ? finding.descriptionVi : finding.descriptionEn}
              </p>

              <div className="mt-1.5 pl-6 pt-1 border-t border-border/40 text-[11px] text-foreground font-mono flex items-start gap-1.5">
                <span className="font-bold text-primary shrink-0">
                  {language === "vi" ? "Khuyến nghị: " : "Action: "}
                </span>
                <span className="leading-relaxed select-all">
                  {language === "vi" ? finding.recommendationVi : finding.recommendationEn}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
