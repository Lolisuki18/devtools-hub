"use client";

import { useState, useMemo, useRef, useEffect, useSyncExternalStore } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Copy,
  Eraser,
  Eye,
  EyeOff,
  FileKey2,
  FolderTree,
  KeyRound,
  Layers,
  ShieldCheck,
  ShieldX,
  Sparkles,
  Table,
  User,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";
import { JsonTree } from "@/components/tools/json-formatter/json-tree";
import type { JsonValue } from "@/lib/json-utils";
import {
  decodeJwt,
  verifyJwtSignature,
  JWT_PRESETS,
  type JwtPreset,
} from "@/lib/jwt-utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface JwtDecoderProps {
  icon: LucideIcon;
}

export function JwtDecoder({ icon }: JwtDecoderProps) {
  const { dict, language } = useLanguage();
  const t = dict.jwtDecoder;

  // Initialize with the standard active auth token preset
  const defaultPreset = JWT_PRESETS[0];

  const [rawToken, setRawToken] = useState(defaultPreset.token);
  const [secret, setSecret] = useState(defaultPreset.secret);
  const [isBase64Secret, setIsBase64Secret] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  const [jsonViewMode, setJsonViewMode] = useState<"tree" | "raw">("tree");
  const [activeTab, setActiveTab] = useState<"payload" | "header" | "breakdown">("payload");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  // false during SSR/hydration, true afterwards (avoids a setState-in-effect mount flag)
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const formatDateText = (date: Date | null | undefined) => {
    if (!date) return "";
    if (!isMounted) {
      const y = date.getUTCFullYear();
      const m = String(date.getUTCMonth() + 1).padStart(2, "0");
      const d = String(date.getUTCDate()).padStart(2, "0");
      const hh = String(date.getUTCHours()).padStart(2, "0");
      const mm = String(date.getUTCMinutes()).padStart(2, "0");
      const ss = String(date.getUTCSeconds()).padStart(2, "0");
      return `${y}-${m}-${d} ${hh}:${mm}:${ss} UTC`;
    }
    return date.toLocaleString();
  };

  // Sync scroll for token backdrop
  const backdropRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSyncScroll = () => {
    if (backdropRef.current && textareaRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
      backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  // Decode JWT
  const decodeResult = useMemo(() => {
    return decodeJwt(rawToken, language);
  }, [rawToken, language]);

  // Check if algorithm is RSA (RS256, RS384, RS512) or ECDSA
  const isRsaAlg = useMemo(() => {
    const alg = decodeResult.algorithm.toUpperCase();
    return alg.startsWith("RS") || alg.startsWith("PS");
  }, [decodeResult.algorithm]);

  // Signature Verification State
  const [verificationState, setVerificationState] = useState<{
    status: "verified" | "invalid" | "unsupported" | "empty";
    messageVi: string;
    messageEn: string;
  }>({
    status: "empty",
    messageVi: "Nhập khóa để kiểm tra chữ ký.",
    messageEn: "Enter key to verify signature.",
  });

  useEffect(() => {
    let isCancelled = false;

    async function checkSignature() {
      if (!decodeResult.isValid || !secret.trim()) {
        setVerificationState({
          status: "empty",
          messageVi: isRsaAlg
            ? "Dán Public Key (chuẩn PEM) để xác thực chữ ký RSA."
            : "Nhập secret key để kiểm tra chữ ký.",
          messageEn: isRsaAlg
            ? "Paste RSA Public Key (PEM format) to verify signature."
            : "Enter secret key to verify signature.",
        });
        return;
      }

      const res = await verifyJwtSignature(rawToken, secret, isBase64Secret);
      if (!isCancelled) {
        setVerificationState(res);
      }
    }

    const timer = setTimeout(checkSignature, 150);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [rawToken, secret, isBase64Secret, decodeResult.isValid, isRsaAlg]);

  // Actions
  const handleApplyPreset = (preset: JwtPreset) => {
    setRawToken(preset.token);
    setSecret(preset.secret);
    toast.success(
      language === "vi"
        ? `Đã áp dụng mẫu "${preset.titleVi}"`
        : `Applied preset "${preset.titleEn}"`
    );
  };

  const handleCopyText = async (text: string, keyName: string, successMsg?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(keyName);
      setTimeout(() => setCopiedKey(null), 1500);
      toast.success(successMsg || dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRawToken(text.trim());
        toast.success(
          language === "vi" ? "Đã dán token từ clipboard" : "Pasted token from clipboard"
        );
      }
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  const handleClear = () => {
    setRawToken("");
    setSecret("");
    toast.info(dict.common.clear);
  };

  // Token tokenized parts for colored backdrop
  const tokenParts = useMemo(() => {
    const trimmed = rawToken.trim();
    if (!trimmed) return null;
    const parts = trimmed.split(".");
    return {
      header: parts[0] || "",
      payload: parts[1] || "",
      signature: parts[2] || "",
      isStandardThreeParts: parts.length === 3,
    };
  }, [rawToken]);

  return (
    <ToolLayout
      title={dict.tools["jwt-decoder"].title}
      description={dict.tools["jwt-decoder"].description}
      icon={icon}
      actions={
        <>
          {/* Sample Presets Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{t.loadSample}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {language === "vi" ? "Chọn mẫu Token thử nghiệm" : "Select Sample Token"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {JWT_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className="flex flex-col items-start gap-1 py-2 cursor-pointer"
                >
                  <div className="flex items-center gap-2 font-medium text-xs text-foreground">
                    <KeyRound className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>{language === "vi" ? preset.titleVi : preset.titleEn}</span>
                  </div>
                  <span className="text-[11px] text-muted-foreground line-clamp-1 pl-5.5">
                    {language === "vi" ? preset.descriptionVi : preset.descriptionEn}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Copy Payload JSON */}
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              handleCopyText(
                decodeResult.payloadJsonFormatted,
                "payload-btn",
                t.copiedPayloadToast
              )
            }
            disabled={!decodeResult.payload}
            className="gap-1.5"
          >
            {copiedKey === "payload-btn" ? (
              <Check className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3.5" />
            )}
            <span className="hidden sm:inline">{t.copyPayload}</span>
          </Button>

          {/* Clear */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="hidden sm:inline">{t.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            {/* Algorithm Badge */}
            <span className="font-mono font-semibold text-foreground flex items-center gap-1.5">
              <span className="text-muted-foreground">alg:</span>
              <Badge
                variant="outline"
                className="h-5 px-1.5 font-mono text-[10px] font-bold border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              >
                {decodeResult.algorithm}
              </Badge>
            </span>

            <span className="text-muted-foreground/50">•</span>

            {/* Expiration Status Badge */}
            {decodeResult.hasExpiration ? (
              decodeResult.isExpired ? (
                <Badge
                  variant="outline"
                  className="h-5 px-2 gap-1.5 border-rose-500/50 bg-rose-500/15 text-rose-700 dark:text-rose-400 font-bold shadow-2xs"
                >
                  <span className="size-1.5 rounded-full bg-rose-500 animate-pulse" />
                  <span>{language === "vi" ? "HẾT HẠN" : "EXPIRED"}</span>
                  <span suppressHydrationWarning className="font-normal font-sans opacity-80 text-[10px]">
                    ({language === "vi" ? decodeResult.timeRemainingVi : decodeResult.timeRemainingEn})
                  </span>
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="h-5 px-2 gap-1.5 border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold shadow-2xs"
                >
                  <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{language === "vi" ? "CÒN HIỆU LỰC" : "ACTIVE"}</span>
                  <span suppressHydrationWarning className="font-normal font-sans opacity-80 text-[10px]">
                    ({language === "vi" ? decodeResult.timeRemainingVi : decodeResult.timeRemainingEn})
                  </span>
                </Badge>
              )
            ) : (
              <Badge variant="outline" className="h-5 px-2 text-muted-foreground text-[10px]">
                {language === "vi" ? "Không có thời hạn (No exp)" : "No exp claim"}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <span suppressHydrationWarning className="font-mono text-[11px]">
              {rawToken.length.toLocaleString("en-US")} {dict.common.chars}
            </span>
          </div>
        </div>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
        {/* Main 2-Column Responsive Workspace */}
        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* LEFT COLUMN: Encoded JWT Input & Signature Verification */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-3">
            {/* Encoded Token Container */}
            <div className="flex flex-1 min-h-[300px] flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
              <div className="flex shrink-0 items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  <h3 className="text-xs font-semibold text-foreground">
                    {t.encodedToken}
                  </h3>
                  {tokenParts && (
                    <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono">
                      <span className="text-rose-700 dark:text-rose-400 font-bold">Header</span>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-purple-700 dark:text-purple-400 font-bold">Payload</span>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-sky-700 dark:text-sky-400 font-bold">Signature</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={handlePasteClipboard}
                    className="h-6 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
                  >
                    <span>{t.pasteToken}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => handleCopyText(rawToken, "raw-token", t.copiedTokenToast)}
                    disabled={!rawToken}
                    className="h-6 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
                  >
                    <Copy className="size-3" />
                    <span>Copy</span>
                  </Button>
                </div>
              </div>

              {/* Backdrop Live 3-Color Highlight Layer + Transparent Textarea */}
              <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-border/80 bg-background/60 focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
                {/* Layer 1: Underneath Color Backdrop */}
                <div
                  ref={backdropRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 size-full overflow-hidden p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap break-all select-none"
                >
                  {tokenParts && tokenParts.isStandardThreeParts ? (
                    <>
                      <span className="rounded-xs bg-rose-500/20 text-rose-700 dark:text-rose-300 font-semibold ring-1 ring-rose-500/30">
                        {tokenParts.header}
                      </span>
                      <span className="font-bold text-muted-foreground">.</span>
                      <span className="rounded-xs bg-purple-500/20 text-purple-700 dark:text-purple-300 font-semibold ring-1 ring-purple-500/30">
                        {tokenParts.payload}
                      </span>
                      <span className="font-bold text-muted-foreground">.</span>
                      <span className="rounded-xs bg-sky-500/20 text-sky-700 dark:text-sky-300 font-semibold ring-1 ring-sky-500/30">
                        {tokenParts.signature}
                      </span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">{rawToken}</span>
                  )}
                </div>

                {/* Layer 2: Interactive Transparent Textarea */}
                <textarea
                  ref={textareaRef}
                  value={rawToken}
                  onChange={(e) => setRawToken(e.target.value)}
                  onScroll={handleSyncScroll}
                  placeholder={t.tokenPlaceholder}
                  spellCheck={false}
                  className="absolute inset-0 size-full resize-none overflow-y-auto bg-transparent p-3 font-mono text-xs leading-relaxed text-transparent caret-foreground outline-none whitespace-pre-wrap break-all"
                />
              </div>

              {/* Decode Error Alert if Invalid */}
              {!decodeResult.isValid && decodeResult.error && (
                <div className="flex items-center gap-2 rounded-md bg-destructive/10 border border-destructive/20 px-3 py-1.5 text-xs text-destructive shrink-0">
                  <AlertCircle className="size-3.5 shrink-0" />
                  <span className="leading-snug">{decodeResult.error}</span>
                </div>
              )}
            </div>

            {/* Signature Verification Card */}
            <div className="rounded-xl border border-input bg-card/50 p-3 shadow-xs flex flex-col gap-2 shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-emerald-700 dark:text-emerald-400" />
                  <span className="text-xs font-semibold text-foreground">
                    {t.verifySignature}
                  </span>
                  <Badge variant="outline" className="h-4 px-1.5 text-[9px] font-mono font-bold border-muted-foreground/30">
                    {decodeResult.algorithm}
                  </Badge>
                </div>

                {/* Status Indicator */}
                {verificationState.status === "verified" ? (
                  <Badge
                    variant="outline"
                    className="h-5 px-2 gap-1 border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold"
                  >
                    <CheckCircle2 className="size-3" />
                    <span>{t.signatureVerified}</span>
                  </Badge>
                ) : verificationState.status === "invalid" ? (
                  <Badge
                    variant="outline"
                    className="h-5 px-2 gap-1 border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300 font-semibold"
                  >
                    <ShieldX className="size-3" />
                    <span>{t.signatureInvalid}</span>
                  </Badge>
                ) : verificationState.status === "unsupported" ? (
                  <Badge variant="outline" className="h-5 px-2 text-muted-foreground text-[10px]">
                    {decodeResult.algorithm}
                  </Badge>
                ) : null}
              </div>

              {/* Secret or Public Key Input */}
              {isRsaAlg ? (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] font-medium text-foreground flex items-center gap-1.5">
                      <KeyRound className="size-3 text-rose-700 dark:text-rose-400" />
                      <span>{language === "vi" ? "Public Key (chuẩn PEM)" : "Public Key (PEM format)"}</span>
                    </span>
                    {secret && (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => setSecret("")}
                        className="h-5 px-1.5 text-[10px] text-muted-foreground hover:text-foreground"
                      >
                        {t.clear}
                      </Button>
                    )}
                  </div>
                  <textarea
                    value={secret}
                    onChange={(e) => setSecret(e.target.value)}
                    placeholder={`-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...\n-----END PUBLIC KEY-----`}
                    rows={3}
                    spellCheck={false}
                    className="w-full rounded-lg border border-input bg-background/80 p-2 font-mono text-[11px] leading-relaxed outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20 text-foreground placeholder:text-muted-foreground/50 resize-y"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 flex items-center rounded-lg border border-input bg-background/80 px-2.5 shadow-2xs focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
                    <input
                      type={showSecret ? "text" : "password"}
                      value={secret}
                      onChange={(e) => setSecret(e.target.value)}
                      placeholder={t.secretPlaceholder}
                      className="h-8 w-full bg-transparent font-mono text-xs outline-none text-foreground placeholder:text-muted-foreground/60 pr-7"
                      spellCheck={false}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-2 p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                      title={showSecret ? (language === "vi" ? "Ẩn secret" : "Hide secret") : (language === "vi" ? "Hiện secret" : "Show secret")}
                    >
                      {showSecret ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                    </button>
                  </div>

                  {secret && (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => setSecret("")}
                      className="h-8 px-2 text-xs text-muted-foreground"
                    >
                      {t.clear}
                    </Button>
                  )}
                </div>
              )}

              {/* Bottom Options & Verification Description */}
              <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
                {!isRsaAlg ? (
                  <label className="flex items-center gap-1.5 select-none cursor-pointer hover:text-foreground">
                    <input
                      type="checkbox"
                      checked={isBase64Secret}
                      onChange={(e) => setIsBase64Secret(e.target.checked)}
                      className="size-3 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                    />
                    <span>{t.secretBase64}</span>
                  </label>
                ) : (
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {language === "vi" ? "Định dạng: SPKI / PKCS#8 PEM" : "Format: SPKI / PKCS#8 PEM"}
                  </span>
                )}

                <span className="truncate pl-2 text-right">
                  {language === "vi" ? verificationState.messageVi : verificationState.messageEn}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Decoded Panels (Payload, Header, Claims Breakdown) */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
            {/* Tabs Header */}
            <div className="flex shrink-0 items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1 rounded-lg border border-border/80 bg-muted/60 p-1 text-xs shadow-2xs">
                {/* Tab: Payload */}
                <button
                  type="button"
                  onClick={() => setActiveTab("payload")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-all cursor-pointer",
                    activeTab === "payload"
                      ? "bg-card text-foreground shadow-xs border border-border/80 text-purple-700 dark:text-purple-300"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  <Code2 className="size-3.5" />
                  <span>{t.payload}</span>
                </button>

                {/* Tab: Header */}
                <button
                  type="button"
                  onClick={() => setActiveTab("header")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-all cursor-pointer",
                    activeTab === "header"
                      ? "bg-card text-foreground shadow-xs border border-border/80 text-rose-700 dark:text-rose-300"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  <FileKey2 className="size-3.5" />
                  <span>{t.header}</span>
                </button>

                {/* Tab: Breakdown */}
                <button
                  type="button"
                  onClick={() => setActiveTab("breakdown")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-all cursor-pointer",
                    activeTab === "breakdown"
                      ? "bg-card text-foreground shadow-xs border border-border/80 text-emerald-700 dark:text-emerald-300"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  <Table className="size-3.5" />
                  <span>{t.claimsBreakdown}</span>
                  {decodeResult.claimsBreakdown.length > 0 && (
                    <Badge variant="secondary" className="h-4 px-1 text-[10px]">
                      {decodeResult.claimsBreakdown.length}
                    </Badge>
                  )}
                </button>
              </div>

              {/* View Mode Toggle (Tree vs Raw) and Copy */}
              <div className="flex items-center gap-2">
                {(activeTab === "payload" || activeTab === "header") && decodeResult.isValid && (
                  <div className="flex items-center gap-0.5 rounded-lg border border-border/80 bg-muted/60 p-0.5 text-xs shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setJsonViewMode("tree")}
                      className={cn(
                        "flex items-center gap-1 px-2.5 py-1 font-medium rounded-md transition-all cursor-pointer text-[11px]",
                        jsonViewMode === "tree"
                          ? "bg-card text-foreground shadow-2xs font-semibold border border-border/80"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                      title={language === "vi" ? "Chế độ xem Cây JSON có thể thu gọn" : "Collapsible JSON Tree view"}
                    >
                      <FolderTree className="size-3 text-purple-700 dark:text-purple-400" />
                      <span>{language === "vi" ? "Cây JSON" : "Tree"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setJsonViewMode("raw")}
                      className={cn(
                        "flex items-center gap-1 px-2.5 py-1 font-medium rounded-md transition-all cursor-pointer text-[11px]",
                        jsonViewMode === "raw"
                          ? "bg-card text-foreground shadow-2xs font-semibold border border-border/80"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                      title={language === "vi" ? "Chế độ xem Mã thô" : "Raw JSON code view"}
                    >
                      <Code2 className="size-3 text-sky-700 dark:text-sky-400" />
                      <span>{language === "vi" ? "Mã thô" : "Raw"}</span>
                    </button>
                  </div>
                )}

                {/* Copy Current Tab JSON */}
                {decodeResult.isValid && (
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      const content =
                        activeTab === "header"
                          ? decodeResult.headerJsonFormatted
                          : decodeResult.payloadJsonFormatted;
                      handleCopyText(content, "tab-copy");
                    }}
                    className="gap-1 text-xs text-muted-foreground"
                  >
                    {copiedKey === "tab-copy" ? (
                      <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                    ) : (
                      <Copy className="size-3" />
                    )}
                    <span>JSON</span>
                  </Button>
                )}
              </div>
            </div>

            {/* Pinned Tab Content Box */}
            <div className="relative min-h-[350px] lg:min-h-0 flex-1 overflow-hidden rounded-xl border border-input bg-card/40 p-4 shadow-xs">
              <div className="absolute inset-0 overflow-y-auto p-4 space-y-4">
                {/* TAB 1: PAYLOAD (CLAIMS) */}
                {activeTab === "payload" && (
                  <div className="space-y-4">
                    {/* Dynamic Expiration Alert Banner */}
                    {decodeResult.hasExpiration && (
                      <div
                        className={cn(
                          "rounded-xl border p-3 flex items-center justify-between gap-3 transition-colors shadow-2xs",
                          decodeResult.isExpired
                            ? "bg-rose-500/10 border-rose-500/30 text-rose-950 dark:text-rose-200"
                            : "bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200"
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {decodeResult.isExpired ? (
                            <AlertCircle className="size-5 shrink-0 text-rose-700 dark:text-rose-400" />
                          ) : (
                            <CheckCircle2 className="size-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-bold leading-tight">
                              {decodeResult.isExpired
                                ? language === "vi"
                                  ? "CẢNH BÁO: TOKEN ĐÃ HẾT HẠN!"
                                  : "WARNING: TOKEN HAS EXPIRED!"
                                : language === "vi"
                                  ? "TOKEN ĐANG CÒN HIỆU LỰC"
                                  : "TOKEN IS VALID & ACTIVE"}
                            </p>
                            <p suppressHydrationWarning className="text-[11px] opacity-80 truncate font-medium mt-0.5">
                              {language === "vi"
                                ? decodeResult.isExpired
                                  ? `Hết hạn lúc ${formatDateText(decodeResult.expirationDate)} (${decodeResult.timeRemainingVi})`
                                  : `Hiệu lực đến ${formatDateText(decodeResult.expirationDate)} (${decodeResult.timeRemainingVi})`
                                : decodeResult.isExpired
                                  ? `Expired at ${formatDateText(decodeResult.expirationDate)} (${decodeResult.timeRemainingEn})`
                                  : `Valid until ${formatDateText(decodeResult.expirationDate)} (${decodeResult.timeRemainingEn})`}
                            </p>
                          </div>
                        </div>

                        <Badge
                          className={cn(
                            "font-bold text-xs uppercase px-2.5 py-0.5 shrink-0 shadow-2xs text-white",
                            decodeResult.isExpired
                              ? "bg-rose-600 hover:bg-rose-700"
                              : "bg-emerald-700 hover:bg-emerald-700"
                          )}
                        >
                          {decodeResult.isExpired
                            ? language === "vi"
                              ? "HẾT HẠN"
                              : "EXPIRED"
                            : language === "vi"
                              ? "CÒN HIỆU LỰC"
                              : "ACTIVE"}
                        </Badge>
                      </div>
                    )}

                    {/* Key Claims Cards */}
                    {decodeResult.payload && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {/* Subject Card */}
                        {decodeResult.payload.sub && (
                          <div className="rounded-lg border border-border/70 bg-card/70 p-2.5 flex items-center gap-2.5">
                            <div className="size-8 rounded-md bg-purple-500/10 text-purple-700 dark:text-purple-400 flex items-center justify-center shrink-0">
                              <User className="size-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                                Subject (sub)
                              </span>
                              <p className="font-mono text-xs font-bold text-foreground truncate">
                                {String(decodeResult.payload.sub)}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Expiration Card */}
                        {decodeResult.hasExpiration && decodeResult.expirationDate && (
                          <div className="rounded-lg border border-border/70 bg-card/70 p-2.5 flex items-center gap-2.5">
                            <div
                              className={cn(
                                "size-8 rounded-md flex items-center justify-center shrink-0",
                                decodeResult.isExpired
                                  ? "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                                  : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                              )}
                            >
                              <Clock className="size-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] text-muted-foreground uppercase font-semibold flex items-center justify-between">
                                <span>Expires (exp)</span>
                                <span
                                  className={cn(
                                    "font-bold",
                                    decodeResult.isExpired ? "text-rose-700 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400"
                                  )}
                                >
                                  {decodeResult.isExpired ? t.expired : t.active}
                                </span>
                              </span>
                              <p suppressHydrationWarning className="font-mono text-xs font-bold text-foreground truncate">
                                {formatDateText(decodeResult.expirationDate)}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Issued At Card */}
                        {decodeResult.issuedAtDate && (
                          <div className="rounded-lg border border-border/70 bg-card/70 p-2.5 flex items-center gap-2.5">
                            <div className="size-8 rounded-md bg-sky-500/10 text-sky-700 dark:text-sky-400 flex items-center justify-center shrink-0">
                              <Calendar className="size-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                                Issued At (iat)
                              </span>
                              <p suppressHydrationWarning className="font-mono text-xs font-bold text-foreground truncate">
                                {formatDateText(decodeResult.issuedAtDate)}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Issuer Card */}
                        {decodeResult.payload.iss && (
                          <div className="rounded-lg border border-border/70 bg-card/70 p-2.5 flex items-center gap-2.5">
                            <div className="size-8 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                              <Layers className="size-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                                Issuer (iss)
                              </span>
                              <p className="font-mono text-xs font-bold text-foreground truncate">
                                {String(decodeResult.payload.iss)}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* JSON Viewer: Collapsible Tree vs Raw Text */}
                    {jsonViewMode === "tree" ? (
                      <div className="rounded-lg border border-border/70 bg-card/60 p-3.5 shadow-2xs overflow-x-auto">
                        {decodeResult.payload ? (
                          <JsonTree data={decodeResult.payload as JsonValue} />
                        ) : (
                          <span className="text-muted-foreground italic text-xs font-mono">
                            {language === "vi" ? "Chưa có dữ liệu payload." : "No payload data."}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="relative rounded-lg border border-border/70 bg-background/70 p-3.5 font-mono text-xs leading-relaxed text-foreground whitespace-pre overflow-x-auto shadow-2xs">
                        {decodeResult.payloadJsonFormatted || (
                          <span className="text-muted-foreground italic">
                            {language === "vi" ? "Chưa có dữ liệu payload." : "No payload data."}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: HEADER */}
                {activeTab === "header" && (
                  <div className="space-y-4">
                    {/* Header Summary Cards */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-lg border border-border/70 bg-card/70 p-2.5">
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                          {language === "vi" ? "Thuật toán (Algorithm)" : "Algorithm"}
                        </span>
                        <p className="font-mono text-sm font-bold text-rose-700 dark:text-rose-400">
                          {decodeResult.algorithm}
                        </p>
                      </div>

                      <div className="rounded-lg border border-border/70 bg-card/70 p-2.5">
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                          {language === "vi" ? "Loại Token (Type)" : "Token Type"}
                        </span>
                        <p className="font-mono text-sm font-bold text-foreground">
                          {decodeResult.tokenType}
                        </p>
                      </div>
                    </div>

                    {/* Header JSON Viewer: Collapsible Tree vs Raw Text */}
                    {jsonViewMode === "tree" ? (
                      <div className="rounded-lg border border-border/70 bg-card/60 p-3.5 shadow-2xs overflow-x-auto">
                        {decodeResult.header ? (
                          <JsonTree data={decodeResult.header as JsonValue} />
                        ) : (
                          <span className="text-muted-foreground italic text-xs font-mono">
                            {language === "vi" ? "Chưa có dữ liệu header." : "No header data."}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="relative rounded-lg border border-border/70 bg-background/70 p-3.5 font-mono text-xs leading-relaxed text-foreground whitespace-pre overflow-x-auto shadow-2xs">
                        {decodeResult.headerJsonFormatted || (
                          <span className="text-muted-foreground italic">
                            {language === "vi" ? "Chưa có dữ liệu header." : "No header data."}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: CLAIMS BREAKDOWN */}
                {activeTab === "breakdown" && (
                  <div className="space-y-3">
                    <p className="text-xs text-muted-foreground">
                      {language === "vi"
                        ? "Giải thích chi tiết các thuộc tính chuẩn RFC 7519 và thuộc tính tùy biến có trong token:"
                        : "Detailed RFC 7519 standard and custom claims contained in this token:"}
                    </p>

                    <div className="space-y-2">
                      {decodeResult.claimsBreakdown.map((claim) => (
                        <div
                          key={claim.key}
                          className="rounded-lg border border-border/70 bg-card/70 p-3 space-y-1.5 shadow-2xs hover:border-emerald-500/30 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Badge
                                variant="outline"
                                className="font-mono text-xs px-2 py-0.5 font-bold border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300 shrink-0"
                              >
                                {claim.key}
                              </Badge>
                              <span className="font-semibold text-xs text-foreground truncate">
                                {language === "vi" ? claim.labelVi : claim.labelEn}
                              </span>
                            </div>

                            {claim.formattedDate && (
                              <span suppressHydrationWarning className="text-[10px] font-mono text-muted-foreground shrink-0 bg-muted/40 px-2 py-0.5 rounded border border-border/40">
                                {claim.formattedDate}
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {language === "vi" ? claim.descriptionVi : claim.descriptionEn}
                          </p>

                          <div className="rounded bg-muted/30 px-2 py-1 font-mono text-xs text-foreground break-all border border-border/30">
                            {claim.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
