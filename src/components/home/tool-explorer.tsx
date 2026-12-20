"use client";

import Link from "next/link";
import { useMemo, useState, useEffect, useRef } from "react";
import { matchesQuery, toolSearchParts } from "@/lib/tool-search";
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  LayoutGrid,
  Database,
  Binary,
  FileText,
  Palette,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toolCategories, toolsRegistry, type ToolCategory } from "@/lib/tools-registry";
import { useLanguage } from "@/components/language-provider";
import { ToolCard } from "./tool-card";
import { STRINGS } from "./tool-explorer.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useRecents } from "@/lib/tool-preferences";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  All: LayoutGrid,
  Data: Database,
  Encoding: Binary,
  Text: FileText,
  Design: Palette,
  Security: ShieldCheck,
  AI: Sparkles,
};

export function ToolExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ToolCategory | "All">("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number | "all">(9);
  const { dict } = useLanguage();
  const ui = useToolStrings(STRINGS);
  const recents = useRecents();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut listener: Press "/" to focus search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName) &&
        !(e.target as HTMLElement)?.isContentEditable
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === searchInputRef.current) {
        if (query) {
          setQuery("");
        } else {
          searchInputRef.current?.blur();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [query]);

  // Reset to first page whenever query or category changes (adjusted during render, not in an effect)
  const [prevFilters, setPrevFilters] = useState({ query, category });
  if (prevFilters.query !== query || prevFilters.category !== category) {
    setPrevFilters({ query, category });
    setCurrentPage(1);
  }

  // Calculate tool count per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: toolsRegistry.length,
    };
    toolCategories.forEach((cat) => {
      counts[cat] = toolsRegistry.filter((t) => t.category === cat).length;
    });
    return counts;
  }, []);

  const filteredTools = useMemo(() => {
    return toolsRegistry.filter((tool) => {
      const matchesCategory = category === "All" || tool.category === category;
      const { title, description } = dict.tools[tool.id];
      return matchesCategory && matchesQuery(query, toolSearchParts(tool.id, title, description));
    });
  }, [query, category, dict]);

  const totalPages = useMemo(() => {
    if (pageSize === "all") return 1;
    return Math.max(1, Math.ceil(filteredTools.length / pageSize));
  }, [filteredTools.length, pageSize]);

  // Ensure current page is within valid range
  const validPage = Math.min(currentPage, totalPages);

  const paginatedTools = useMemo(() => {
    if (pageSize === "all") return filteredTools;
    const start = (validPage - 1) * pageSize;
    return filteredTools.slice(start, start + pageSize);
  }, [filteredTools, validPage, pageSize]);

  const startItem =
    filteredTools.length === 0
      ? 0
      : (validPage - 1) * (pageSize === "all" ? filteredTools.length : pageSize) + 1;
  const endItem =
    pageSize === "all" ? filteredTools.length : Math.min(validPage * pageSize, filteredTools.length);

  const hasActiveFilter = query.trim().length > 0 || category !== "All";

  const recentTools = recents.map((id) => toolsRegistry.find((t) => t.id === id)).filter((t): t is NonNullable<typeof t> => Boolean(t));

  const handleResetFilters = () => {
    setQuery("");
    setCategory("All");
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Redesigned Search & Category Filter Section */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card/50 p-3 sm:p-4 shadow-sm backdrop-blur-md">
        {/* Row 1: Search Input & Meta Status */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="group relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-emerald-500" />
            <Input
              ref={searchInputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.home.searchPlaceholder}
              className="h-11 rounded-xl border-border/70 bg-background/70 pl-10 pr-20 text-sm shadow-xs transition-all placeholder:text-muted-foreground/60 focus-visible:border-emerald-500/60 focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-emerald-500/20"
            />
            {/* Right inside accessories (Clear / Shortcut) */}
            <div className="absolute top-1/2 right-3 -translate-y-1/2 flex items-center gap-1.5">
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  aria-label={dict.home.clearSearch}
                >
                  <X className="size-3.5" />
                </button>
              ) : (
                <kbd
                  title={dict.home.searchShortcutHint}
                  className="pointer-events-none hidden sm:inline-flex items-center gap-0.5 rounded-md border border-border/80 bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground shadow-xs"
                >
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* Right Status & Quick Clear Action */}
          <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 px-1 sm:px-0">
            {hasActiveFilter && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/80"
              >
                <RotateCcw className="size-3 text-muted-foreground" />
                <span>{dict.home.clearSearch}</span>
              </Button>
            )}

            <div className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-background/60 px-3 py-1.5 text-xs font-mono text-muted-foreground shadow-xs">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{dict.home.showingCount(filteredTools.length, toolsRegistry.length)}</span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px w-full bg-border/60" />

        {/* Row 2: Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 scrollbar-none">
          {(["All", ...toolCategories] as const).map((cat) => {
            const isSelected = category === cat;
            const Icon = CATEGORY_ICONS[cat] || LayoutGrid;
            const count = categoryCounts[cat] ?? 0;
            const label = cat === "All" ? dict.home.allTools : dict.categories[cat];

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "group relative inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-all duration-150 cursor-pointer shrink-0 border",
                  isSelected
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 shadow-xs dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/50"
                    : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground hover:border-border/40"
                )}
              >
                <Icon
                  className={cn(
                    "size-3.5 shrink-0 transition-colors",
                    isSelected
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                <span>{label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none transition-colors",
                    isSelected
                      ? "bg-emerald-500/20 text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-200 font-bold"
                      : "bg-muted/70 text-muted-foreground group-hover:bg-muted group-hover:text-foreground"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recently used: one click back to the tools this visitor opened last (kept on this device only). */}
      {!hasActiveFilter && recentTools.length > 0 && (
        <nav aria-label={ui.recent} className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">{ui.recent}</span>
          {recentTools.map((tool) => {
            const RecentIcon = tool.icon;
            return (
              <Link
                key={tool.id}
                href={tool.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/10"
              >
                <RecentIcon className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                {dict.tools[tool.id].title}
              </Link>
            );
          })}
        </nav>
      )}

      {/* Tools Grid / Empty State */}
      {filteredTools.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/80 bg-card/20 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-muted/40 text-muted-foreground">
            <Search className="size-6" />
          </div>
          <div className="max-w-md px-4">
            <p className="text-sm font-medium text-foreground">
              {dict.home.noToolsFound(query)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {dict.common.searchTools}
            </p>
          </div>
          {hasActiveFilter && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
              className="mt-2 text-xs"
            >
              {dict.home.clearSearch}
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {paginatedTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>

          {/* Pagination & View Controls Bar */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border/50 pt-4 sm:flex-row">
            {/* Left: Showing Range */}
            <span className="text-xs text-muted-foreground">
              {dict.pagination.showing(startItem, endItem, filteredTools.length)}
            </span>

            {/* Right: Page Size & Navigation Controls */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Page size toggle */}
              <div className="flex items-center gap-1 rounded-lg border border-border/60 bg-card/40 p-0.5 text-xs text-muted-foreground">
                <span className="px-2 text-[11px] text-muted-foreground hidden sm:inline">
                  {dict.pagination.itemsPerPage}:
                </span>
                {([9, 18, "all"] as const).map((size) => {
                  const isSelected = pageSize === size;
                  return (
                    <button
                      key={String(size)}
                      onClick={() => {
                        setPageSize(size);
                        setCurrentPage(1);
                      }}
                      className={cn(
                        "cursor-pointer rounded-md px-2 py-0.5 text-xs font-medium transition-colors",
                        isSelected
                          ? "bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/25 dark:text-emerald-300 font-semibold"
                          : "hover:text-foreground"
                      )}
                    >
                      {size === "all" ? dict.pagination.all : size}
                    </button>
                  );
                })}
              </div>

              {/* Page Navigation Controls */}
              {pageSize !== "all" && totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={validPage <= 1}
                    className="size-7"
                    aria-label={dict.pagination.previous}
                  >
                    <ChevronLeft className="size-3.5" />
                  </Button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                    const isActive = p === validPage;
                    return (
                      <button
                        key={p}
                        onClick={() => setCurrentPage(p)}
                        className={cn(
                          "flex size-7 cursor-pointer items-center justify-center rounded-md text-xs font-medium transition-colors",
                          isActive
                            ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 font-semibold shadow-xs"
                            : "border border-border/60 text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                        )}
                        aria-label={`${dict.pagination.page} ${p}`}
                      >
                        {p}
                      </button>
                    );
                  })}

                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={validPage >= totalPages}
                    className="size-7"
                    aria-label={dict.pagination.next}
                  >
                    <ChevronRight className="size-3.5" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
