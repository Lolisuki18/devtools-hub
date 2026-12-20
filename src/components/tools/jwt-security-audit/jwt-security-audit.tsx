"use client";

import { OpenInMenu } from "@/components/shared/open-in-menu";
import { useHandoff } from "@/lib/use-handoff";
import { useTextFileDrop } from "@/lib/use-file-drop";
import { STRINGS } from "./jwt-security-audit.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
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
import { localizeError } from "@/lib/error-i18n";
import { useCopy } from "@/lib/use-copy";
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
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const { language } = useLanguage();

  const [rawToken, setRawToken] = useState<string>(JWT_PRESETS[0].token);
  useHandoff("jwt-security-audit", (text) => setRawToken(text.trim()));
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
    if (await copy(text, undefined, ui.copiedToClipboard)) {
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 2000);
    }
  };

  // Human-readable timestamp helper for the Claims Inspector
  const humanTimestamps = useMemo(() => {
    if (!decoded?.payload) return [];
    const items = [];

    if (typeof decoded.payload.iat === "number") {
      items.push({
        claim: "iat",
        label: ui.issuedAt,
        unix: decoded.payload.iat,
        human: new Date(decoded.payload.iat * 1000).toLocaleString(
          (language === "vi" ? "vi-VN" : "en-US")
        ),
      });
    }

    if (typeof decoded.payload.nbf === "number") {
      items.push({
        claim: "nbf",
        label: ui.notBefore,
        unix: decoded.payload.nbf,
        human: new Date(decoded.payload.nbf * 1000).toLocaleString(
          (language === "vi" ? "vi-VN" : "en-US")
        ),
      });
    }

    if (typeof decoded.payload.exp === "number") {
      items.push({
        claim: "exp",
        label: ui.expiresAt,
        unix: decoded.payload.exp,
        human: new Date(decoded.payload.exp * 1000).toLocaleString(
          (language === "vi" ? "vi-VN" : "en-US")
        ),
      });
    }

    return items;
  }, [decoded, language, ui]);

  const fileDrop = useTextFileDrop((text) => {
    setRawToken(text.trim());
    setActivePreset("");
  });

  return (
    <ToolLayout
      title={
        ui.jwtSecurityAuditSignatureSimulator
      }
      description={
        ui.interactiveEducationalAndDefensiveAuditing
      }
      icon={Icon}
      actions={
        <>
          <OpenInMenu text={rawToken} targets={["jwt-decoder"]} />
          {/* Presets dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-primary" />
              <span>{ui.testPresets}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {ui.selectTokenScenarioForSecurity}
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
            title={ui.copyJwt}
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
            title={ui.clearContent}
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
                  {ui.encodedJwtInput}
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
                {ui.presets}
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
                  <span>{ui.rawTokenString}</span>
                  <span className="font-mono">{rawToken.length} chars</span>
                </div>

                <textarea
                  {...fileDrop}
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
                    <span className="flex-1 leading-relaxed">{localizeError(errorMsg, language)}</span>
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
                        {ui.noSignature}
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
                      {ui.decodedTimestamps}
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
                  {ui.securityAuditSignatureVerification}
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
                    {ui.noJwtLoaded}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                    {ui.pasteAJwtTokenOn}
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
