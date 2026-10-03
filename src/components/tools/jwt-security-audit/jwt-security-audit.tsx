"use client";

import { useState,useMemo } from "react";
import {
ShieldCheck,
Sparkles,
Eraser,
Copy,
Check,
AlertCircle,
FileCode2,
ChevronDown,Calendar,type LucideIcon
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
DropdownMenu,
DropdownMenuContent,
DropdownMenuItem,
DropdownMenuLabel,
DropdownMenuSeparator,
DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
parseJwt,
auditJwt,
JWT_PRESETS,
type DecodedJwt,
type JwtAuditReport,
type JwtPreset,
} from "@/lib/jwt-audit-utils";
import { useIsClient } from "@/lib/use-is-client";
import { AuditReportCard } from "./audit-report-card";
import { SignatureVerifier } from "./signature-verifier";

interface JwtSecurityAuditProps {
  icon?: LucideIcon;
}

export function JwtSecurityAudit({
  icon: Icon = ShieldCheck,
}: JwtSecurityAuditProps) {
  const { language } = useLanguage();

  const [rawToken, setRawToken] = useState<string>(JWT_PRESETS[0].token);
  const [activePreset, setActivePreset] = useState<string>(JWT_PRESETS[0].id);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [defaultSecret, setDefaultSecret] = useState<string>(
    JWT_PRESETS[0].secretHint || ""
  );

  const isClient = useIsClient();

  // Parse and audit whenever the token changes (derived state, no effect needed)
  const { decoded, auditReport, errorMsg } = useMemo<{
    decoded: DecodedJwt | null;
    auditReport: JwtAuditReport | null;
    errorMsg: string | null;
  }>(() => {
    const trimmed = rawToken.trim();
    // The audit depends on the current time and locale, so it only runs in the browser (not in the prerender).
    if (!isClient || !trimmed) return { decoded: null, auditReport: null, errorMsg: null };
    try {
      const dec = parseJwt(trimmed);
      return { decoded: dec, auditReport: auditJwt(dec), errorMsg: null };
    } catch (caught) {
      const err = caught as Error | undefined;
      return {
        decoded: null,
        auditReport: null,
        errorMsg: err?.message || "Không thể phân tích định dạng JWT.",
      };
    }
  }, [isClient, rawToken]);

  const handleApplyPreset = (preset: JwtPreset) => {
    setActivePreset(preset.id);
    setRawToken(preset.token);
    setDefaultSecret(preset.secretHint || "");
    toast.info(
      language === "vi"
        ? `Đã áp dụng mẫu: ${preset.nameVi}`
        : `Applied preset: ${preset.nameEn}`
    );
  };

  const handleClear = () => {
    setRawToken("");
    setActivePreset("");
    setDefaultSecret("");
  };

  const handleCopy = async (text: string, section: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 2000);
      toast.success(
        language === "vi" ? "Đã sao chép vào clipboard" : "Copied to clipboard"
      );
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép" : "Failed to copy");
    }
  };

  // Human-readable timestamp helper for the Claims Inspector
  const humanTimestamps = useMemo(() => {
    if (!decoded?.payload) return [];
    const items = [];

    if (typeof decoded.payload.iat === "number") {
      items.push({
        claim: "iat",
        label: language === "vi" ? "Thời điểm phát hành (Issued At)" : "Issued At",
        unix: decoded.payload.iat,
        human: new Date(decoded.payload.iat * 1000).toLocaleString(
          language === "vi" ? "vi-VN" : "en-US"
        ),
      });
    }

    if (typeof decoded.payload.nbf === "number") {
      items.push({
        claim: "nbf",
        label: language === "vi" ? "Hiệu lực từ (Not Before)" : "Not Before",
        unix: decoded.payload.nbf,
        human: new Date(decoded.payload.nbf * 1000).toLocaleString(
          language === "vi" ? "vi-VN" : "en-US"
        ),
      });
    }

    if (typeof decoded.payload.exp === "number") {
      items.push({
        claim: "exp",
        label: language === "vi" ? "Thời điểm hết hạn (Expires At)" : "Expires At",
        unix: decoded.payload.exp,
        human: new Date(decoded.payload.exp * 1000).toLocaleString(
          language === "vi" ? "vi-VN" : "en-US"
        ),
      });
    }

    return items;
  }, [decoded, language]);

  return (
    <ToolLayout
      title={
        language === "vi"
          ? "Kiểm toán bảo mật JWT & Xác thực chữ ký số"
          : "JWT Security Audit & Signature Simulator"
      }
      description={
        language === "vi"
          ? "Công cụ phân tích phòng thủ chuyên sâu cho JSON Web Tokens 100% trên trình duyệt: phát hiện lỗ hổng alg: none, kiểm tra hạn sử dụng, dò quét rò rỉ dữ liệu và xác thực chữ ký HMAC-SHA256 qua Web Crypto API."
          : "Interactive educational and defensive auditing tool for JSON Web Tokens: detects alg: none, checks claim expiration, flags sensitive data leaks, and validates HMAC-SHA256 signatures via Web Crypto API."
      }
      icon={Icon}
      actions={
        <>
          {/* Presets dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-primary" />
              <span>{language === "vi" ? "Mẫu kiểm thử" : "Test Presets"}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {language === "vi"
                  ? "Chọn kịch bản token để kiểm toán bảo mật"
                  : "Select Token Scenario for Security Audit"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {JWT_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className="flex flex-col items-start py-2 cursor-pointer gap-0.5"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-medium text-xs text-foreground">
                      {language === "vi" ? preset.nameVi : preset.nameEn}
                    </span>
                    <Badge variant="outline" className="text-[10px] h-4 px-1 font-mono">
                      {preset.id.split("-")[1] || "jwt"}
                    </Badge>
                  </div>
                  <span className="text-[10px] text-muted-foreground line-clamp-1">
                    {language === "vi" ? preset.descVi : preset.descEn}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Copy Full Token */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCopy(rawToken, "full-token")}
            disabled={!rawToken}
            className="h-8 px-2 text-muted-foreground hover:text-foreground"
            title={language === "vi" ? "Sao chép JWT" : "Copy JWT"}
          >
            {copiedSection === "full-token" ? (
              <Check className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </Button>

          {/* Clear */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={!rawToken && !decoded}
            className="h-8 px-2 text-muted-foreground hover:text-foreground"
            title={language === "vi" ? "Xóa nội dung" : "Clear content"}
          >
            <Eraser className="size-3.5" />
          </Button>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-col gap-3">
        {/* Split View Container: h-full min-h-0 with equal-height columns */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12 h-full">
          {/* LEFT PANEL: Input Token, Decoded Parts & Timestamps Inspector (col-span-6) */}
          <div className="flex h-full min-h-0 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden lg:col-span-6">
            {/* Header Toolbar */}
            <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <FileCode2 className="size-4 text-primary" />
                <span className="font-mono text-xs font-bold text-foreground">
                  {language === "vi" ? "Đầu vào JWT (Mã hóa Base64URL)" : "Encoded JWT Input"}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-mono">
                <span className="text-rose-700 dark:text-rose-400 font-semibold">Header</span>
                <span className="text-muted-foreground">.</span>
                <span className="text-purple-700 dark:text-purple-400 font-semibold">Payload</span>
                <span className="text-muted-foreground">.</span>
                <span className="text-cyan-700 dark:text-cyan-400 font-semibold">Signature</span>
              </div>
            </div>

            {/* Quick Presets Bar */}
            <div className="shrink-0 border-b border-border/50 bg-background/40 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[11px] text-muted-foreground whitespace-nowrap mr-1">
                {language === "vi" ? "Mẫu nhanh:" : "Presets:"}
              </span>
              {JWT_PRESETS.map((p) => {
                const isSelected = activePreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleApplyPreset(p)}
                    className={`shrink-0 text-[11px] px-2.5 py-0.5 rounded-full border transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {language === "vi" ? p.nameVi : p.nameEn}
                  </button>
                );
              })}
            </div>

            {/* Scrollable content area */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3.5">
              {/* Raw JWT Input with Character Counter */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{language === "vi" ? "Chuỗi Token nguyên bản:" : "Raw Token String:"}</span>
                  <span className="font-mono">{rawToken.length} chars</span>
                </div>

                <textarea
                  value={rawToken}
                  onChange={(e) => {
                    setRawToken(e.target.value);
                    setActivePreset("");
                  }}
                  placeholder="Paste JWT here (e.g. eyJhbGciOi...)"
                  className="min-h-[85px] w-full resize-none rounded-lg border border-border bg-background p-2.5 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
                />

                {errorMsg && (
                  <div className="p-2.5 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive text-xs flex items-start gap-2">
                    <AlertCircle className="size-4 shrink-0 mt-0.5" />
                    <span className="flex-1 leading-relaxed">{errorMsg}</span>
                  </div>
                )}
              </div>

              {/* Decoded Header Box */}
              {decoded && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-rose-500" />
                      Header (JOSE Metadata)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(JSON.stringify(decoded.header, null, 2), "header")
                      }
                      className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      {copiedSection === "header" ? (
                        <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      <span>Copy</span>
                    </button>
                  </div>
                  <pre className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-2.5 font-mono text-xs text-rose-950 dark:text-rose-100 overflow-x-auto leading-relaxed">
                    {JSON.stringify(decoded.header, null, 2)}
                  </pre>
                </div>
              )}

              {/* Decoded Payload Box */}
              {decoded && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-purple-700 dark:text-purple-400 flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-purple-500" />
                      Payload (Claims & User Data)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(JSON.stringify(decoded.payload, null, 2), "payload")
                      }
                      className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      {copiedSection === "payload" ? (
                        <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      <span>Copy</span>
                    </button>
                  </div>
                  <pre className="rounded-lg border border-purple-500/30 bg-purple-500/5 p-2.5 font-mono text-xs text-purple-950 dark:text-purple-100 overflow-x-auto leading-relaxed">
                    {JSON.stringify(decoded.payload, null, 2)}
                  </pre>
                </div>
              )}

              {/* Signature Box */}
              {decoded && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-cyan-700 dark:text-cyan-400 flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-cyan-500" />
                      Signature (Base64URL)
                    </span>
                    {decoded.signatureB64 && (
                      <button
                        type="button"
                        onClick={() => handleCopy(decoded.signatureB64, "sig")}
                        className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1"
                      >
                        {copiedSection === "sig" ? (
                          <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                        ) : (
                          <Copy className="size-3" />
                        )}
                        <span>Copy</span>
                      </button>
                    )}
                  </div>
                  <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-2.5 font-mono text-xs text-cyan-950 dark:text-cyan-100 break-all leading-relaxed">
                    {decoded.signatureB64 || (
                      <span className="text-muted-foreground italic">
                        {language === "vi" ? "[Không có chữ ký số]" : "[No Signature]"}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Claims & Timestamps Inspector */}
              {decoded && humanTimestamps.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <Calendar className="size-3.5 text-primary" />
                      {language === "vi"
                        ? "Giải mã mốc thời gian (Decoded Timestamps)"
                        : "Decoded Timestamps"}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono">Unix → Local</span>
                  </div>

                  <div className="rounded-lg border border-border/70 bg-muted/30 p-2.5 space-y-1.5">
                    {humanTimestamps.map((ts) => (
                      <div
                        key={ts.claim}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs border-b border-border/40 pb-1 last:border-none last:pb-0"
                      >
                        <div className="flex items-center gap-1.5 font-mono">
                          <Badge variant="outline" className="text-[10px] h-4 px-1 font-bold">
                            {ts.claim}
                          </Badge>
                          <span className="text-muted-foreground text-[11px]">{ts.label}:</span>
                        </div>
                        <div className="font-mono text-[11px] text-foreground font-medium flex items-center gap-1.5">
                          <span className="text-primary">{ts.human}</span>
                          <span className="text-muted-foreground text-[10px]">({ts.unix})</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANEL: Audit Matrix & Verification Sandbox (col-span-6) */}
          <div className="flex h-full min-h-0 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden lg:col-span-6">
            {/* Header Toolbar */}
            <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" />
                <span className="font-mono text-xs font-bold text-foreground">
                  {language === "vi"
                    ? "Kiểm toán bảo mật & Xác thực chữ ký"
                    : "Security Audit & Signature Verification"}
                </span>
              </div>

              {auditReport && (
                <div className="flex items-center gap-2 font-mono text-xs">
                  <Badge
                    variant="outline"
                    className={`font-mono text-[10px] h-4.5 px-2 font-bold ${
                      auditReport.score >= 80
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400"
                        : auditReport.score >= 50
                        ? "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-400"
                        : "border-red-500/40 bg-red-500/10 text-red-800 dark:text-red-400"
                    }`}
                  >
                    Score: {auditReport.score}/100
                  </Badge>
                </div>
              )}
            </div>

            {/* Scrollable Right Content */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3.5">
              {auditReport && decoded ? (
                <>
                  {/* 1. Audit Report Card (Score, Expiration, Vulnerabilities) */}
                  <AuditReportCard report={auditReport} />

                  {/* 2. Signature Verifier & Web Crypto Simulator */}
                  <SignatureVerifier
                    decoded={decoded}
                    defaultSecret={defaultSecret}
                    onTokenUpdated={(newToken) => {
                      setRawToken(newToken);
                    }}
                  />
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-8 text-center rounded-xl border border-dashed border-border bg-card/30">
                  <ShieldCheck className="size-12 text-muted-foreground/40 mb-3 stroke-1" />
                  <p className="text-sm font-semibold text-foreground">
                    {language === "vi" ? "Chưa có token nào được nạp" : "No JWT Loaded"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                    {language === "vi"
                      ? "Dán chuỗi JWT ở khung bên trái hoặc chọn một kịch bản mẫu để thực hiện kiểm toán bảo mật."
                      : "Paste a JWT token on the left or select a sample preset to run security audit."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
