"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Globe,
  KeyRound,
  Layers,
  ListFilter,
  FileText,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type ParsedCurl } from "@/lib/curl-to-code-utils";
import { cn } from "@/lib/utils";

interface CurlParsedSummaryProps {
  parsed: ParsedCurl;
}

export function CurlParsedSummary({ parsed }: CurlParsedSummaryProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [showBody, setShowBody] = useState(false);

  if (!parsed.isValid) {
    return null;
  }

  const getMethodBadgeColor = (method: string) => {
    switch (method.toUpperCase()) {
      case "GET":
        return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
      case "POST":
        return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300";
      case "PUT":
        return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
      case "PATCH":
        return "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300";
      case "DELETE":
        return "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300";
      default:
        return "border-muted bg-muted text-muted-foreground";
    }
  };

  const headersList = Object.entries(parsed.headers);

  return (
    <div className="rounded-lg border border-border/80 bg-background/80 overflow-hidden shadow-2xs transition-all">
      {/* Header bar / accordion toggle */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted/30 transition-colors select-none cursor-pointer"
      >
        <div className="flex items-center gap-2 overflow-hidden text-left">
          {isOpen ? (
            <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="size-3.5 text-muted-foreground shrink-0" />
          )}
          <Badge
            variant="outline"
            className={cn("font-mono text-[10px] font-bold px-1.5 py-0", getMethodBadgeColor(parsed.method))}
          >
            {parsed.method}
          </Badge>
          <span className="truncate font-mono text-[11px] text-muted-foreground" title={parsed.url}>
            {parsed.url}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {headersList.length > 0 && (
            <span className="text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded font-mono">
              {headersList.length} headers
            </span>
          )}
          {parsed.queryParams.length > 0 && (
            <span className="text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded font-mono">
              {parsed.queryParams.length} params
            </span>
          )}
          {parsed.body && (
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono">
              Body
            </span>
          )}
        </div>
      </button>

      {/* Expanded Details */}
      {isOpen && (
        <div className="border-t border-border/50 px-3 py-2.5 flex flex-col gap-2.5 text-xs bg-muted/10">
          {/* Endpoint breakdown */}
          <div className="flex items-center gap-2 text-[11px]">
            <Globe className="size-3.5 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground">Origin:</span>
            <span className="font-mono text-foreground truncate">{parsed.origin || "(none)"}</span>
            <span className="text-border">•</span>
            <span className="text-muted-foreground">Path:</span>
            <span className="font-mono font-medium text-foreground truncate">{parsed.pathname || "/"}</span>
          </div>

          {/* Authorization info */}
          {parsed.auth && (
            <div className="flex items-center gap-2 rounded bg-amber-500/10 border border-amber-500/20 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-300">
              <KeyRound className="size-3.5 shrink-0" />
              <span className="font-semibold uppercase tracking-wider text-[10px]">
                Auth ({parsed.auth.type}):
              </span>
              <span className="font-mono truncate">
                {parsed.auth.token
                  ? `${parsed.auth.token.slice(0, 14)}...`
                  : parsed.auth.raw}
              </span>
            </div>
          )}

          {/* Insecure flag */}
          {parsed.insecure && (
            <div className="flex items-center gap-2 rounded bg-rose-500/10 border border-rose-500/20 px-2 py-1 text-[11px] text-rose-700 dark:text-rose-300">
              <ShieldAlert className="size-3.5 shrink-0" />
              <span>Bỏ qua chứng chỉ SSL (-k / --insecure)</span>
            </div>
          )}

          {/* Query Parameters list */}
          {parsed.queryParams.length > 0 && (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <ListFilter className="size-3" />
                <span>Query Parameters ({parsed.queryParams.length}):</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 font-mono text-[11px]">
                {parsed.queryParams.map((param, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded bg-muted/40 px-2 py-1 border border-border/40"
                  >
                    <span className="font-semibold text-foreground truncate mr-2">{param.key}</span>
                    <span className="text-muted-foreground truncate" title={param.value}>
                      {param.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Headers list */}
          {headersList.length > 0 && (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <Layers className="size-3" />
                <span>Headers ({headersList.length}):</span>
              </div>
              <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                {headersList.map(([k, v], idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1 rounded bg-background px-2 py-0.5 border border-border/60 max-w-full"
                  >
                    <span className="font-medium text-emerald-700 dark:text-emerald-400">{k}:</span>
                    <span className="text-foreground truncate max-w-[200px]" title={v}>
                      {v}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Request Body preview */}
          {parsed.body && (
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                  <FileText className="size-3" />
                  <span>Request Body ({parsed.isJsonBody ? "JSON" : parsed.contentType || "Raw"}):</span>
                </div>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setShowBody(!showBody)}
                  className="h-5 px-1.5 text-[10px] text-muted-foreground hover:text-foreground"
                >
                  {showBody ? "Thu gọn" : "Xem nội dung"}
                </Button>
              </div>

              {showBody && (
                <pre className="max-h-36 overflow-auto rounded bg-background p-2 font-mono text-[11px] leading-relaxed text-foreground border border-border/60 select-text">
                  {parsed.isJsonBody
                    ? JSON.stringify(parsed.jsonBody, null, 2)
                    : parsed.body}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
