"use client";

import { useMemo, useState, useEffect } from "react";
import { Search, X, ChevronLeft, ChevronRight } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toolCategories, toolsRegistry, type ToolCategory } from "@/lib/tools-registry";
import { useLanguage } from "@/components/language-provider";
import { ToolCard } from "./tool-card";

export function ToolExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ToolCategory | "All">("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number | "all">(9);
  const { dict } = useLanguage();

  // Reset to first page whenever query or category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [query, category]);

  const filteredTools = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return toolsRegistry.filter((tool) => {
      const matchesCategory = category === "All" || tool.category === category;
      const { title, description } = dict.tools[tool.id];
      const matchesQuery =
        !normalizedQuery ||
        title.toLowerCase().includes(normalizedQuery) ||
        description.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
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

  const startItem = filteredTools.length === 0 ? 0 : (validPage - 1) * (pageSize === "all" ? filteredTools.length : pageSize) + 1;
  const endItem = pageSize === "all" ? filteredTools.length : Math.min(validPage * pageSize, filteredTools.length);

  const hasActiveFilter = query.trim().length > 0 || category !== "All";

  const handleResetFilters = () => {
    setQuery("");
    setCategory("All");
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Search Bar & Category Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card/40 p-2.5 backdrop-blur-md sm:flex-row sm:items-center sm:gap-4 sm:p-2 sm:px-3">
        {/* Search Input Container */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.home.searchPlaceholder}
            className="h-9 border-transparent bg-transparent pl-9 pr-8 text-sm placeholder:text-muted-foreground/70 focus-visible:border-border/60 focus-visible:bg-background/80 focus-visible:ring-1 focus-visible:ring-emerald-500/50"
          />
          {query ? (
            <button
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-muted-foreground/60 hover:text-foreground transition-colors"
              aria-label={dict.home.clearSearch}
            >
              <X className="size-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-border/60 bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
              /
            </kbd>
          )}
        </div>

        {/* Separator on desktop */}
        <div className="hidden h-5 w-px bg-border/60 sm:block" />

        {/* Category Pills & Count */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:justify-start">
          <div className="flex flex-wrap gap-1">
            {(["All", ...toolCategories] as const).map((cat) => {
              const isSelected = category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-all duration-150",
                    isSelected
                      ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 shadow-xs dark:bg-emerald-500/20 dark:text-emerald-300"
                      : "border border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  {cat === "All" ? dict.home.allTools : dict.categories[cat]}
                </button>
              );
            })}
          </div>

          <span className="hidden font-mono text-xs text-muted-foreground/80 lg:inline-block pl-2">
            {dict.home.showingCount(filteredTools.length, toolsRegistry.length)}
          </span>
        </div>
      </div>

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
                <span className="px-2 text-[11px] text-muted-foreground/70 hidden sm:inline">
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
                          ? "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/25 dark:text-emerald-300 font-semibold"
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
                            ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 font-semibold shadow-xs"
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
