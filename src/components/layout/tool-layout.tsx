"use client";

import { useEffect, useRef, type ReactNode } from "react";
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
  const rootRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  // Shared shortcuts: Ctrl/⌘+Enter runs the tool's main action (a button marked data-primary-action),
  // Ctrl/⌘+Shift+Enter copies the result (the toolbar's Copy button). Tools that handle the keys themselves win.
  useEffect(() => {
    const labels = new Set(["Copy", "Sao chép", dict.common.copy]);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey) || e.defaultPrevented || e.altKey) return;
      const root = rootRef.current;
      if (!root) return;
      let target: HTMLButtonElement | undefined;
      if (e.shiftKey) {
        target = Array.from(actionsRef.current?.querySelectorAll("button") ?? []).find((b) => labels.has((b.textContent ?? "").trim()));
      } else {
        target = root.querySelector<HTMLButtonElement>("button[data-primary-action]") ?? undefined;
      }
      if (!target || target.disabled) return;
      e.preventDefault();
      target.click();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dict.common.copy]);

  return (
    <div ref={rootRef} className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Tool header — wraps on very small screens */}
      <div className="flex shrink-0 flex-wrap gap-2 border-b px-3 py-2.5 sm:flex-nowrap sm:items-center sm:justify-between sm:px-4 sm:py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div
            className="flex size-8 shrink-0 items-center justify-center rounded-md text-primary-foreground sm:size-9"
            style={{ backgroundImage: "var(--gradient-brand)" }}
          >
            <Icon className="size-4 sm:size-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xs font-semibold sm:text-sm">{title}</h1>
            <p className="truncate text-[11px] text-muted-foreground sm:text-xs">
              {description}
            </p>
          </div>
        </div>
        {actions && (
          <div ref={actionsRef} className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto sm:flex-nowrap sm:gap-2">
            {actions}
          </div>
        )}
      </div>

      {/* Main content area */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>

      {/* Status bar — scrollable horizontally on mobile so it never breaks viewport */}
      {statusBar && (
        <div className="flex shrink-0 items-center gap-4 overflow-x-auto whitespace-nowrap border-t bg-muted/30 px-3 py-1.5 font-mono text-xs text-muted-foreground sm:px-4">
          <div className="flex items-center gap-4">{statusBar}</div>
          <a
            href="#documentation"
            className="ml-auto flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <BookOpen className="size-3 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span><span className="sr-only sm:not-sr-only">{dict.common.docsPrefix} </span>FAQ</span>
          </a>
        </div>
      )}
    </div>
  );
}
