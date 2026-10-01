"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ToolDefinition } from "@/lib/tools-registry";
import { useLanguage } from "@/components/language-provider";

interface ToolCardProps {
  tool: ToolDefinition;
}

export function ToolCard({ tool }: ToolCardProps) {
  const { dict } = useLanguage();
  const { title, description } = dict.tools[tool.id];
  const categoryLabel = dict.categories[tool.category];
  const Icon = tool.icon;

  return (
    <Link
      href={tool.href}
      className="group relative block h-full outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 rounded-xl"
    >
      <div
        className={cn(
          "relative flex h-full flex-col justify-between overflow-hidden rounded-xl",
          "border border-border/60 bg-card/70 p-5 backdrop-blur-xs",
          "transition-all duration-200",
          "hover:-translate-y-1 hover:border-emerald-500/50 hover:bg-card hover:shadow-lg dark:hover:border-emerald-400/50 dark:hover:shadow-emerald-950/20"
        )}
      >
        {/* Subtle radial ambient glow on hover */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-10 -right-10 size-24 rounded-full bg-emerald-500/10 blur-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <div>
          {/* Card Top Header: Icon & Badges */}
          <div className="flex items-start justify-between gap-3">
            <div
              className={cn(
                "flex size-10 items-center justify-center rounded-xl",
                "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                "transition-all duration-200 group-hover:scale-105 group-hover:bg-emerald-500/20"
              )}
            >
              <Icon className="size-5" />
            </div>

            <div className="flex items-center gap-1.5">
              {tool.isNew && (
                <Badge
                  variant="default"
                  className="h-5 rounded-md border-transparent bg-emerald-500/15 px-1.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/25 dark:text-emerald-300"
                >
                  {dict.common.new}
                </Badge>
              )}
              <Badge
                variant="outline"
                className="h-5 rounded-md border-border/70 bg-muted/40 px-1.5 text-[10px] font-normal text-muted-foreground"
              >
                {categoryLabel}
              </Badge>
              <div className="text-muted-foreground/35 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                <ArrowUpRight className="size-3.5" />
              </div>
            </div>
          </div>

          {/* Card Body: Title & Description */}
          <div className="mt-4 space-y-1.5">
            <h3 className="font-heading text-base font-semibold tracking-tight text-foreground transition-colors duration-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
              {title}
            </h3>
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        </div>

        {/* Card Footer: Category tag & Shortcut hint */}
        <div className="mt-5 flex items-center justify-between border-t border-border/40 pt-3 text-[11px] text-muted-foreground">
          <span className="font-mono text-[10px] text-muted-foreground/70 uppercase tracking-wider">
            {tool.category}
          </span>
          {tool.shortcut ? (
            <span className="inline-flex items-center gap-1 rounded border border-border/70 bg-muted/30 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors group-hover:border-emerald-500/30 group-hover:text-foreground">
              ⌘{tool.shortcut}
            </span>
          ) : (
            <span className="font-mono text-[10px] text-muted-foreground/50">
              DevForge
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
