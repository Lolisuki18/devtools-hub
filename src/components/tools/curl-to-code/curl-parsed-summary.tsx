"use client";

import { useState,useEffect,useRef } from "react";
import {
ChevronDown,
ChevronRight,
Copy,
CornerDownRight,
Eye,
EyeOff,
Globe,
KeyRound,
Layers,
ListFilter,
Plus,
ShieldAlert,
Trash2,
FileText,
Paperclip,
} from "lucide-react";
import { useCopy } from "@/lib/use-copy";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { STRINGS } from "./curl-parsed-summary.strings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type ParsedCurl } from "@/lib/curl-to-code-utils";
import { formatJson } from "@/lib/json-utils";
import { cn } from "@/lib/utils";

interface QueryParamItem {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

interface CurlParsedSummaryProps {
  parsed: ParsedCurl;
  onUpdateUrl?: (newUrl: string) => void;
}

export function CurlParsedSummary({ parsed, onUpdateUrl }: CurlParsedSummaryProps) {
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const [isOpen, setIsOpen] = useState(true);
  const [showBody, setShowBody] = useState(false);
  const [showAuthToken, setShowAuthToken] = useState(false);

  // Local query params state for live editing
  const [queryParamsList, setQueryParamsList] = useState<QueryParamItem[]>([]);
  const isInternalChangeRef = useRef(false);

  // Sync query params when parsed URL changes from outside
  useEffect(() => {
    if (isInternalChangeRef.current) {
      isInternalChangeRef.current = false;
      return;
    }
    setQueryParamsList(
      parsed.queryParams.map((p, idx) => ({
        id: `param-${idx}-${p.key}`,
        key: p.key,
        value: p.value,
        enabled: true,
      }))
    );
  }, [parsed.url, parsed.queryParams]);

  if (!parsed.isValid) {
    return null;
  }

  // Handle live updating of query params
  const applyParamsUpdate = (newList: QueryParamItem[]) => {
    setQueryParamsList(newList);
    if (!onUpdateUrl || !parsed.url) return;

    isInternalChangeRef.current = true;
    const baseUrl = parsed.url.split("?")[0];
    const activeParams = newList.filter((p) => p.enabled && p.key.trim().length > 0);

    if (activeParams.length === 0) {
      onUpdateUrl(baseUrl);
    } else {
      const searchString = activeParams
        .map((p) => `${encodeURIComponent(p.key.trim())}=${encodeURIComponent(p.value)}`)
        .join("&");
      onUpdateUrl(`${baseUrl}?${searchString}`);
    }
  };

  const handleToggleParam = (index: number) => {
    const updated = queryParamsList.map((item, idx) =>
      idx === index ? { ...item, enabled: !item.enabled } : item
    );
    applyParamsUpdate(updated);
  };

  const handleKeyChange = (index: number, newKey: string) => {
    const updated = queryParamsList.map((item, idx) =>
      idx === index ? { ...item, key: newKey } : item
    );
    applyParamsUpdate(updated);
  };

  const handleValueChange = (index: number, newValue: string) => {
    const updated = queryParamsList.map((item, idx) =>
      idx === index ? { ...item, value: newValue } : item
    );
    applyParamsUpdate(updated);
  };

  const handleDeleteParam = (index: number) => {
    const updated = queryParamsList.filter((_, idx) => idx !== index);
    applyParamsUpdate(updated);
  };

  const handleAddParam = () => {
    const newItem: QueryParamItem = {
      id: `param-${Date.now()}`,
      key: "",
      value: "",
      enabled: true,
    };
    const updated = [...queryParamsList, newItem];
    setQueryParamsList(updated);
  };

  const getMethodBadgeColor = (method: string) => {
    switch (method.toUpperCase()) {
      case "GET":
        return "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300";
      case "POST":
        return "border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300";
      case "PUT":
        return "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300";
      case "PATCH":
        return "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300";
      case "DELETE":
        return "border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300";
      default:
        return "border-muted bg-muted text-muted-foreground";
    }
  };

  const headersList = Object.entries(parsed.headers);
  // The same secret is in the auth row and in the headers, so one eye button hides or shows both.
  const headerValue = (value: string) =>
    showAuthToken || value !== parsed.auth?.raw ? value : value.replace(/^(\S+ )?.*$/, "$1••••••••••••••••");
  const activeParamsCount = queryParamsList.filter((p) => p.enabled && p.key.trim()).length;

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
          {queryParamsList.length > 0 && (
            <span className="text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded font-mono">
              {activeParamsCount} params
            </span>
          )}
          {(parsed.body || parsed.formData) && (
            <span className="text-[10px] text-emerald-800 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono">
              {parsed.formData ? "Form" : "Body"}
            </span>
          )}
        </div>
      </button>

      {/* Expanded Details */}
      {isOpen && (
        <div className="border-t border-border/50 px-3 py-2.5 flex flex-col gap-2.5 text-xs bg-muted/10">
          {/* Endpoint breakdown */}
          <div className="flex items-center gap-2 text-[11px] flex-wrap">
            <Globe className="size-3.5 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground">Origin:</span>
            <span className="font-mono text-foreground truncate">{parsed.origin || "(none)"}</span>
            <span className="text-border">•</span>
            <span className="text-muted-foreground">Path:</span>
            <span className="font-mono font-medium text-foreground truncate">{parsed.pathname || "/"}</span>
          </div>

          {/* Authorization info with Hide/Show Bearer Token toggle */}
          {parsed.auth && (
            <div className="flex items-center justify-between gap-2 rounded bg-amber-500/10 border border-amber-500/20 px-2.5 py-1.5 text-[11px] text-amber-900 dark:text-amber-300">
              <div className="flex items-center gap-2 overflow-hidden flex-1 min-w-0">
                <KeyRound className="size-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
                <span className="font-semibold uppercase tracking-wider text-[10px] shrink-0">
                  Auth ({parsed.auth.type}):
                </span>
                <span className="font-mono truncate select-all">
                  {parsed.auth.token ? (
                    showAuthToken ? (
                      parsed.auth.token
                    ) : (
                      <span className="tracking-wider">
                        {parsed.auth.token.slice(0, 8)}••••••••••••••••{parsed.auth.token.slice(-6)}
                      </span>
                    )
                  ) : showAuthToken ? (
                    parsed.auth.raw
                  ) : (
                    <span className="tracking-wider">••••••••••••••••</span>
                  )}
                </span>
              </div>

              {/* Eye Hide/Show and Copy Actions */}
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setShowAuthToken(!showAuthToken)}
                  className="h-6 w-6 p-0 text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                  title={showAuthToken ? ui.hideToken : ui.showToken}
                >
                  {showAuthToken ? (
                    <EyeOff className="size-3.5" />
                  ) : (
                    <Eye className="size-3.5" />
                  )}
                </Button>

                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => {
                    const textToCopy = parsed.auth?.token || parsed.auth?.raw || "";
                    if (textToCopy) {
                      void copy(textToCopy, undefined, ui.tokenCopied);
                    }
                  }}
                  className="h-6 w-6 p-0 text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                  title={ui.copyToken}
                >
                  <Copy className="size-3" />
                </Button>
              </div>
            </div>
          )}

          {/* Insecure flag */}
          {parsed.insecure && (
            <div className="flex items-center gap-2 rounded bg-rose-500/10 border border-rose-500/20 px-2 py-1 text-[11px] text-rose-800 dark:text-rose-300">
              <ShieldAlert className="size-3.5 shrink-0" />
              <span>{ui.insecure}</span>
            </div>
          )}

          {/* -L flag */}
          {parsed.followRedirects && (
            <div className="flex items-center gap-2 rounded bg-sky-500/10 border border-sky-500/20 px-2 py-1 text-[11px] text-sky-800 dark:text-sky-300">
              <CornerDownRight className="size-3.5 shrink-0" />
              <span>{ui.redirects}</span>
            </div>
          )}

          {/* Interactive Query Parameters Table */}
          <div className="flex flex-col gap-1.5 pt-1 border-t border-border/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <ListFilter className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Query Parameters:</span>
                <span className="font-mono text-[10px] text-muted-foreground bg-muted px-1.5 py-0.2 rounded font-normal">
                  {fmt(ui.activeParams, { count: activeParamsCount })}
                </span>
              </div>

              <Button
                variant="ghost"
                size="xs"
                onClick={handleAddParam}
                className="h-5 px-1.5 text-[10px] text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 hover:bg-emerald-500/10 gap-1 font-medium"
              >
                <Plus className="size-3" />
                <span>{ui.addParam}</span>
              </Button>
            </div>

            {queryParamsList.length === 0 ? (
              <p className="text-[11px] text-muted-foreground italic pl-1">
                {ui.noParams}
              </p>
            ) : (
              <div className="flex flex-col gap-1">
                {queryParamsList.map((param, idx) => (
                  <div
                    key={param.id || idx}
                    className={cn(
                      "flex items-center gap-1.5 rounded-md border p-1 transition-colors",
                      param.enabled
                        ? "bg-background/90 border-border/70"
                        : "bg-muted/30 border-border/30 opacity-60"
                    )}
                  >
                    {/* Checkbox toggle */}
                    <input
                      type="checkbox"
                      checked={param.enabled}
                      onChange={() => handleToggleParam(idx)}
                      className="size-3.5 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600 shrink-0"
                      title={param.enabled ? ui.disableParam : ui.enableParam}
                    />

                    {/* Param Key Input */}
                    <input
                      type="text"
                      value={param.key}
                      onChange={(e) => handleKeyChange(idx, e.target.value)}
                      placeholder="key"
                      className="h-6 w-28 sm:w-36 rounded border border-input/60 bg-transparent px-1.5 font-mono text-[11px] font-semibold text-foreground outline-none focus:border-emerald-500/60"
                    />

                    <span className="text-muted-foreground/50 font-mono text-xs">=</span>

                    {/* Param Value Input */}
                    <input
                      type="text"
                      value={param.value}
                      onChange={(e) => handleValueChange(idx, e.target.value)}
                      placeholder="value"
                      className="h-6 min-w-0 flex-1 rounded border border-input/60 bg-transparent px-1.5 font-mono text-[11px] text-foreground outline-none focus:border-emerald-500/60"
                    />

                    {/* Delete button */}
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => handleDeleteParam(idx)}
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 cursor-pointer"
                      title={ui.deleteParam}
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Headers list */}
          {headersList.length > 0 && (
            <div className="flex flex-col gap-1 pt-1 border-t border-border/40">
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
                    <span className="text-foreground truncate max-w-[200px]" title={headerValue(v)}>
                      {headerValue(v)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Multipart fields (-F) */}
          {parsed.formData && (
            <div className="flex flex-col gap-1 pt-1 border-t border-border/40">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <Paperclip className="size-3" />
                <span>Multipart Form-Data ({parsed.formData.length}):</span>
              </div>
              <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                {parsed.formData.map((f, idx) => (
                  <div key={idx} className="flex items-center gap-1 rounded bg-background px-2 py-0.5 border border-border/60 max-w-full">
                    <span className="font-medium text-emerald-700 dark:text-emerald-400">{f.key}:</span>
                    <span className="text-foreground truncate max-w-[200px]" title={f.value}>{f.value}</span>
                    {f.isFile && <span className="text-muted-foreground">({ui.file})</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Request Body preview */}
          {parsed.body && (
            <div className="flex flex-col gap-1 pt-1 border-t border-border/40">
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
                  {showBody ? ui.collapse : ui.viewBody}
                </Button>
              </div>

              {showBody && (
                <pre className="max-h-36 overflow-auto rounded bg-background p-2 font-mono text-[11px] leading-relaxed text-foreground border border-border/60 select-text">
                  {parsed.isJsonBody && parsed.body
                    ? formatJson(parsed.body)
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
