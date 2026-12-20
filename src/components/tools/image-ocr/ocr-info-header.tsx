"use client";

import { ClipboardPaste } from "lucide-react";

import { STRINGS } from "./image-ocr.strings";
import { Badge } from "@/components/ui/badge";

/** Banner above the editor: privacy note and the paste shortcut hint. */
export function OcrInfoHeader({ ui }: { ui: Record<keyof typeof STRINGS.vi, string> }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-card/60 px-3.5 py-2.5 shadow-xs">
      <div className="flex items-center gap-2">
        <Badge
          variant="outline"
          className="border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 font-mono text-[10px] font-bold"
        >
          100% Client-Side WASM
        </Badge>
        <span className="text-xs text-muted-foreground">
          {ui.imageDataNeverLeavesYour}
        </span>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono bg-muted/50 border border-border/60 px-2.5 py-1 rounded-md">
        <ClipboardPaste className="w-3.5 h-3.5 text-primary" />
        <span>
          {ui.captureScreenshotPress}
          <kbd className="px-1 py-0.5 text-[10px] rounded bg-background border shadow-xs font-sans">
            Ctrl
          </kbd>{" "}
          +{" "}
          <kbd className="px-1 py-0.5 text-[10px] rounded bg-background border shadow-xs font-sans">
            V
          </kbd>
        </span>
      </div>
    </div>
  );
}
