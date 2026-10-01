"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ShieldCheck,
  Sparkles,
  Eraser,
  Copy,
  Check,
  AlertCircle,
  FileCode2,
  ChevronDown,
  Lock,
  Layers,
  Flame,
  AlertTriangle,
  Lightbulb,
  FileText,
  KeyRound,
  Eye,
  type LucideIcon,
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
  const [decoded, setDecoded] = useState<DecodedJwt | null>(null);
  const [auditReport, setAuditReport] = useState<JwtAuditReport | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [defaultSecret, setDefaultSecret] = useState<string>(
    JWT_PRESETS[0].secretHint || ""
  );

  // Parse and audit on change or mount
  useEffect(() => {
    handleProcessToken(rawToken);
  }, [rawToken]);

  const handleProcessToken = (tokenStr: string) => {
    const trimmed = tokenStr.trim();
    if (!trimmed) {
      setDecoded(null);
      setAuditReport(null);
      setErrorMsg(null);
      return;
    }

    try {
      const dec = parseJwt(trimmed);
      const rep = auditJwt(dec);
      setDecoded(dec);
      setAuditReport(rep);
      setErrorMsg(null);
    } catch (err: any) {
      setErrorMsg(err?.message || "Không thể phân tích định dạng JWT.");
      setDecoded(null);
      setAuditReport(null);
    }
  };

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
    setDecoded(null);
    setAuditReport(null);
    setErrorMsg(null);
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
              <Check className="size-3.5 text-emerald-500" />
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
        {/* Split View Container */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
          {/* LEFT COLUMN: Input Token & Decoded Parts (col-span-6) */}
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
                <span className="text-rose-500 font-semibold">Header</span>
                <span className="text-muted-foreground">.</span>
                <span className="text-purple-500 font-semibold">Payload</span>
                <span className="text-muted-foreground">.</span>
                <span className="text-cyan-500 font-semibold">Signature</span>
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

            {/* Scrollable inputs & decoded JSON viewers */}
            <div className="flex min-h-0 flex-1 flex-col p-3.5 overflow-y-auto space-y-4">
              {/* Raw JWT Input with Colored parts */}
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
                  className="h-24 w-full resize-none rounded-lg border border-border bg-background p-2.5 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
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
                    <span className="text-xs font-semibold text-rose-500 flex items-center gap-1.5">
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
                        <Check className="size-3 text-emerald-500" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      <span>Copy</span>
                    </button>
                  </div>
                  <pre className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3 font-mono text-xs text-rose-950 dark:text-rose-100 overflow-x-auto leading-relaxed">
                    {JSON.stringify(decoded.header, null, 2)}
                  </pre>
                </div>
              )}

              {/* Decoded Payload Box */}
              {decoded && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-purple-500 flex items-center gap-1.5">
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
                        <Check className="size-3 text-emerald-500" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      <span>Copy</span>
                    </button>
                  </div>
                  <pre className="rounded-lg border border-purple-500/30 bg-purple-500/5 p-3 font-mono text-xs text-purple-950 dark:text-purple-100 overflow-x-auto leading-relaxed">
                    {JSON.stringify(decoded.payload, null, 2)}
                  </pre>
                </div>
              )}

              {/* Signature Box */}
              {decoded && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-cyan-500 flex items-center gap-1.5">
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
                          <Check className="size-3 text-emerald-500" />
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
            </div>
          </div>

          {/* RIGHT COLUMN: Audit Matrix & Verification Sandbox (col-span-6) */}
          <div className="flex h-full min-h-0 flex-col gap-3 lg:col-span-6 overflow-y-auto">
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
              <div className="h-full flex flex-col items-center justify-center p-8 text-center rounded-xl border border-dashed border-border bg-card/30">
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
    </ToolLayout>
  );
}
