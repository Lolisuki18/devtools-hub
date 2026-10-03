"use client";

import { Check, Copy } from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";

interface CopyRowProps {
  label: string;
  value: string;
  onCopy: (value: string) => void;
  /** Show a check mark instead of the copy icon (pair with `useCopy().copiedKey`). */
  copied?: boolean;
  /** Truncate long values on one line instead of wrapping. */
  truncate?: boolean;
  className?: string;
}

/** A labelled, monospace value with a copy button - the standard "result line" of a tool. */
export function CopyRow({
  label,
  value,
  onCopy,
  copied = false,
  truncate = false,
  className,
}: CopyRowProps) {
  const { dict } = useLanguage();
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-b border-border/40 px-3 py-2 last:border-0",
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p
          className={cn(
            "font-mono text-xs text-foreground",
            truncate ? "truncate" : "break-all",
          )}
          title={truncate ? value : undefined}
        >
          {value}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onCopy(value)}
        aria-label={dict.common.copy}
        className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-700 dark:text-emerald-400" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </button>
    </div>
  );
}
