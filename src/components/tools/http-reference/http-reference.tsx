"use client";

import { useMemo, useState } from "react";
import { Copy, Globe, Search, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import {
  filterHeaders,
  filterStatuses,
  getStatusClass,
  type HttpHeader,
  type StatusClass,
} from "@/lib/http-reference-data";

interface HttpReferenceProps {
  icon: LucideIcon;
}

type Tab = "status" | "headers";

const CLASS_STYLES: Record<StatusClass, string> = {
  "1xx": "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  "2xx": "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  "3xx": "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  "4xx": "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  "5xx": "bg-rose-500/15 text-rose-700 dark:text-rose-400",
};

const CLASS_FILTERS: (StatusClass | "all")[] = ["all", "1xx", "2xx", "3xx", "4xx", "5xx"];
const KIND_FILTERS: (HttpHeader["kind"] | "all")[] = ["all", "request", "response"];

export function HttpReference({ icon }: HttpReferenceProps) {
  const { dict, language } = useLanguage();
  const isVi = language === "vi";

  const [tab, setTab] = useState<Tab>("status");
  const [query, setQuery] = useState("");
  const [statusClass, setStatusClass] = useState<StatusClass | "all">("all");
  const [kind, setKind] = useState<HttpHeader["kind"] | "all">("all");

  const statuses = useMemo(() => filterStatuses(query, statusClass), [query, statusClass]);
  const headers = useMemo(() => filterHeaders(query, kind), [query, kind]);

  const t = {
    title: isVi ? "Tra cứu HTTP Status & Header" : "HTTP Status & Header Reference",
    description: isVi
      ? "Tra cứu nhanh ý nghĩa mã trạng thái HTTP và các header thường gặp — hoạt động offline."
      : "Quickly look up HTTP status codes and common headers — works offline.",
    statusTab: isVi ? "Mã trạng thái" : "Status codes",
    headersTab: isVi ? "Header" : "Headers",
    search: isVi ? "Tìm theo mã, tên hoặc mô tả..." : "Search by code, name or description...",
    all: isVi ? "Tất cả" : "All",
    request: "Request",
    response: "Response",
    both: isVi ? "Request & Response" : "Request & Response",
    empty: isVi ? "Không có kết quả phù hợp." : "No matching results.",
    example: isVi ? "Ví dụ" : "Example",
  };

  function copy(text: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success(dict.common.copiedToast))
      .catch(() => toast.error(dict.common.copyErrorToast));
  }

  const kindLabel = (k: HttpHeader["kind"]) => (k === "request" ? t.request : k === "response" ? t.response : t.both);

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <ShareButton persistKey="http-reference"
          value={{ tab, query }}
          apply={(s) => {
            if (s?.tab === "status" || s?.tab === "headers") setTab(s.tab);
            if (typeof s?.query === "string") setQuery(s.query);
          }}
        />
      }
      statusBar={
        <span className="font-mono">
          {tab === "status" ? statuses.length : headers.length} {isVi ? "kết quả" : "results"}
        </span>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-hidden p-4">
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <div role="tablist" className="flex gap-1 rounded-lg border border-border bg-muted/30 p-0.5">
            {(["status", "headers"] as const).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={cn(
                  "rounded-md px-3 py-1 text-xs font-semibold transition-colors",
                  tab === id
                    ? "bg-background text-emerald-700 shadow-xs dark:text-emerald-400"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {id === "status" ? t.statusTab : t.headersTab}
              </button>
            ))}
          </div>

          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              spellCheck={false}
              className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {tab === "status"
              ? CLASS_FILTERS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setStatusClass(c)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors",
                      statusClass === c
                        ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {c === "all" ? t.all : c}
                  </button>
                ))
              : KIND_FILTERS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKind(k)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                      kind === k
                        ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {k === "all" ? t.all : kindLabel(k)}
                  </button>
                ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto rounded-xl border border-border bg-card/40">
          {tab === "status" ? (
            statuses.length === 0 ? (
              <p className="p-8 text-center text-xs text-muted-foreground">{t.empty}</p>
            ) : (
              <ul className="divide-y divide-border/50">
                {statuses.map((s) => (
                  <li key={s.code} className="group flex items-start gap-3 px-4 py-3">
                    <span className={cn("shrink-0 rounded-md px-2 py-1 font-mono text-sm font-bold", CLASS_STYLES[getStatusClass(s.code)])}>
                      {s.code}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground">{s.name}</p>
                      <p className="text-xs leading-relaxed text-muted-foreground">{isVi ? s.vi : s.en}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copy(`${s.code} ${s.name}`)}
                      aria-label={dict.common.copy}
                      className="shrink-0 rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
                    >
                      <Copy className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )
          ) : headers.length === 0 ? (
            <p className="p-8 text-center text-xs text-muted-foreground">{t.empty}</p>
          ) : (
            <ul className="divide-y divide-border/50">
              {headers.map((h) => (
                <li key={h.name} className="group flex items-start gap-3 px-4 py-3">
                  <Globe className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                      <span className="font-mono">{h.name}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {kindLabel(h.kind)}
                      </span>
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{isVi ? h.vi : h.en}</p>
                    <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground/80" title={h.example}>
                      {t.example}: {h.name}: {h.example}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copy(`${h.name}: ${h.example}`)}
                    aria-label={dict.common.copy}
                    className="shrink-0 rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <Copy className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
