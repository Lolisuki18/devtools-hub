"use client";

import { useState, useSyncExternalStore } from "react";
import { AlertCircle, Calendar, Check, CheckCircle2, Clock, Code2, Copy, FileKey2, FolderTree, Layers, Table, User } from "lucide-react";

import { STRINGS } from "./jwt-decoder.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { JsonTree } from "@/components/tools/json-formatter/json-tree";
import { useCopy } from "@/lib/use-copy";
import { cn } from "@/lib/utils";
import type { JsonValue } from "@/lib/json-utils";
import type { JwtDecodeResult } from "@/lib/jwt-utils";

interface JwtDecodedPanelProps {
  decodeResult: JwtDecodeResult;
}

/** The decoded side: payload / header / claims-breakdown tabs with a tree or raw JSON view. */
export function JwtDecodedPanel({ decodeResult }: JwtDecodedPanelProps) {
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const { dict, language } = useLanguage();
  const t = dict.jwtDecoder;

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

  const handleCopyText = async (text: string, keyName: string) => {
    if (await copy(text, undefined, dict.common.copiedToast)) {
      setCopiedKey(keyName);
      setTimeout(() => setCopiedKey(null), 1500);
    }
  };

  return (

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
                title={ui.collapsibleJsonTreeView}
              >
                <FolderTree className="size-3 text-purple-700 dark:text-purple-400" />
                <span>{ui.tree}</span>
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
                title={ui.rawJsonCodeView}
              >
                <Code2 className="size-3 text-sky-700 dark:text-sky-400" />
                <span>{ui.raw}</span>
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
                          ? ui.warningTokenHasExpired
                          : ui.tokenIsValidActive}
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
                      ? ui.expired
                      : ui.active}
                  </Badge>
                </div>
              )}

              {/* Key Claims Cards */}
              {decodeResult.payload && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Subject Card */}
                  {decodeResult.payload.sub && (
                    <div className="rounded-lg border border-border/70 bg-card/70 p-2.5 flex items-center gap-2.5">
                      <div className="size-8 rounded-md bg-purple-500/10 text-purple-800 dark:text-purple-400 flex items-center justify-center shrink-0">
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
                            ? "bg-rose-500/10 text-rose-800 dark:text-rose-400"
                            : "bg-emerald-500/10 text-emerald-800 dark:text-emerald-400"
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
                      <div className="size-8 rounded-md bg-sky-500/10 text-sky-800 dark:text-sky-400 flex items-center justify-center shrink-0">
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
                      <div className="size-8 rounded-md bg-amber-500/10 text-amber-800 dark:text-amber-400 flex items-center justify-center shrink-0">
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
                      {ui.noPayloadData}
                    </span>
                  )}
                </div>
              ) : (
                <div className="relative rounded-lg border border-border/70 bg-background/70 p-3.5 font-mono text-xs leading-relaxed text-foreground whitespace-pre overflow-x-auto shadow-2xs">
                  {decodeResult.payloadJsonFormatted || (
                    <span className="text-muted-foreground italic">
                      {ui.noPayloadData}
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
                    {ui.algorithm}
                  </span>
                  <p className="font-mono text-sm font-bold text-rose-700 dark:text-rose-400">
                    {decodeResult.algorithm}
                  </p>
                </div>

                <div className="rounded-lg border border-border/70 bg-card/70 p-2.5">
                  <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                    {ui.tokenType}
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
                      {ui.noHeaderData}
                    </span>
                  )}
                </div>
              ) : (
                <div className="relative rounded-lg border border-border/70 bg-background/70 p-3.5 font-mono text-xs leading-relaxed text-foreground whitespace-pre overflow-x-auto shadow-2xs">
                  {decodeResult.headerJsonFormatted || (
                    <span className="text-muted-foreground italic">
                      {ui.noHeaderData}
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
                {ui.detailedRfc7519StandardAnd}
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
                          className="font-mono text-xs px-2 py-0.5 font-bold border-purple-500/40 bg-purple-500/10 text-purple-800 dark:text-purple-300 shrink-0"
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
  );
}
