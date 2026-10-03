"use client";

import type { ReactNode } from "react";
import { BookOpen, type LucideIcon } from "lucide-react";

import { useLanguage } from "@/components/language-provider";

interface ToolLayoutProps {
  title: string;
  description: string;
  icon: LucideIcon;
  actions?: ReactNode;
  statusBar?: ReactNode;
  children: ReactNode;
}

export function ToolLayout({
  title,
  description,
  icon: Icon,
  actions,
  statusBar,
  children,
}: ToolLayoutProps) {
  const { dict } = useLanguage();
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Tool header - wraps on very small screens */}
      <div className="flex shrink-0 flex-wrap gap-2 border-b px-3 py-2.5 sm:flex-nowrap sm:items-center sm:justify-between sm:px-4 sm:py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div
            className="flex size-8 shrink-0 items-center justify-center rounded-md text-primary-foreground sm:size-9"
            style={{ backgroundImage: "var(--gradient-brand)" }}
          >
            <Icon className="size-4 sm:size-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xs font-semibold sm:text-sm">
              {title}
            </h1>
            <p className="truncate text-[11px] text-muted-foreground sm:text-xs">
              {description}
            </p>
          </div>
        </div>
        {actions && (
          <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto sm:flex-nowrap sm:gap-2">
            {actions}
          </div>
        )}
      </div>

      {/* Main content area */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {children}
      </div>

      {/* Status bar - scrollable horizontally on mobile so it never breaks viewport */}
      {statusBar && (
        <div className="flex shrink-0 items-center gap-4 overflow-x-auto whitespace-nowrap border-t bg-muted/30 px-3 py-1.5 font-mono text-xs text-muted-foreground sm:px-4">
          <div className="flex items-center gap-4">{statusBar}</div>
          <a
            href="#documentation"
            className="ml-auto flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <BookOpen className="size-3 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>
              <span className="hidden sm:inline">
                {dict.common.docsPrefix}{" "}
              </span>
              FAQ
            </span>
          </a>
        </div>
      )}
    </div>
  );
}
