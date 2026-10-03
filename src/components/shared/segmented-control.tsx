"use client";

import { cn } from "@/lib/utils";

interface SegmentedControlProps<T extends string | number> {
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
  /** Accessible name of the group. */
  label: string;
  /** "tabs" for switching views, "radio" for choosing a value. */
  role?: "tablist" | "radiogroup";
  className?: string;
  mono?: boolean;
}

/** Pill-style single-choice switch used for formats, modes and view tabs across the tools. */
export function SegmentedControl<T extends string | number>({
  value,
  onChange,
  options,
  label,
  role = "tablist",
  className,
  mono = false,
}: SegmentedControlProps<T>) {
  const itemRole = role === "tablist" ? "tab" : "radio";
  return (
    <div
      role={role}
      aria-label={label}
      className={cn("flex w-fit flex-wrap gap-1 rounded-lg border border-border bg-muted/30 p-0.5", className)}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            role={itemRole}
            {...(role === "tablist" ? { "aria-selected": selected } : { "aria-checked": selected })}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-md px-3 py-1 text-xs font-semibold transition-colors",
              mono && "font-mono",
              selected
                ? "bg-background text-emerald-700 shadow-xs dark:text-emerald-400"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
