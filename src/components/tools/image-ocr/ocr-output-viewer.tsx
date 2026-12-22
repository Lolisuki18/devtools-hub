"use client";

import { STRINGS } from "./ocr-output-viewer.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import {
FileText,
Copy,
Check,
Download,
Activity,
ScanText
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCopy } from "@/lib/use-copy";
import type { OCRProgress,OCRResult } from "@/lib/image-ocr-utils";

interface OCROutputViewerProps {
  result: OCRResult | null;
  progress: OCRProgress | null;
  isProcessing: boolean;
  onTextChange?: (newText: string) => void;
}

export function OCROutputViewer({
  result,
  progress,
  isProcessing,
  onTextChange,
}: OCROutputViewerProps) {
  const ui = useToolStrings(STRINGS);
  const { copy, copiedKey } = useCopy(2000);
  const copied = copiedKey === "main";

  const handleCopy = async () => {
    if (!result?.text) return;
    await copy(result.text, "main", ui.copiedExtractedTextToClipboard);
};

  const handleDownload = () => {
    if (!result?.text) return;
    try {
      const filename = `ocr_extracted_${Date.now()}.txt`;
      const blob = new Blob([result.text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success(
        fmt(ui.downloaded, { filename })
      );
    } catch {
      toast.error(
        ui.cannotDownloadFile
      );
    }
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 85) {
      return {
        label: fmt(ui.confidence, { pct: confidence.toFixed(1), level: ui.levelHigh }),
        class: "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
      };
    }
    if (confidence >= 65) {
      return {
        label: fmt(ui.confidence, { pct: confidence.toFixed(1), level: ui.levelFair }),
        class: "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300",
      };
    }
    return {
      label: fmt(ui.confidence, { pct: confidence.toFixed(1), level: ui.levelCheck }),
      class: "border-red-500/40 bg-red-500/10 text-red-800 dark:text-red-300",
    };
  };

  const confidenceBadge = result ? getConfidenceBadge(result.confidence) : null;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <FileText className="size-4 text-emerald-700 dark:text-emerald-400" />
          <span className="font-mono text-xs font-bold text-foreground">
            {ui.extractedText}
          </span>
          {confidenceBadge && (
            <Badge
              variant="outline"
              className={`h-5 px-1.5 font-mono text-[10px] font-semibold ${confidenceBadge.class}`}
            >
              {confidenceBadge.label}
            </Badge>
          )}
          {result && (
            <span className="hidden sm:inline font-mono text-[11px] text-muted-foreground ml-1">
              ({result.wordsCount} words • {result.executionTimeMs}ms)
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {result?.text && (
            <span className="hidden md:inline font-mono text-[11px] text-muted-foreground mr-1">
              {result.charsCount.toLocaleString("en-US")} {ui.chars}
            </span>
          )}

          <Button
            variant="ghost"
            size="xs"
            onClick={handleDownload}
            disabled={!result?.text || isProcessing}
            className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
            title={ui.downloadTxt}
          >
            <Download className="size-3.5" />
            <span className="sr-only sm:not-sr-only">
              {ui.download}
            </span>
          </Button>

          <Button
            variant="outline"
            size="xs"
            onClick={handleCopy}
            disabled={!result?.text || isProcessing}
            className="h-7 text-xs gap-1.5 font-medium border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400"
          >
            {copied ? (
              <Check className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3.5" />
            )}
            <span>
              {copied
                ? ui.copied
                : ui.copyText}
            </span>
          </Button>
        </div>
      </div>

      {/* Progress Bar Display when processing */}
      {isProcessing && progress && (
        <div className="shrink-0 bg-emerald-500/10 border-b border-emerald-500/20 px-3.5 py-2.5 space-y-1.5 text-xs text-emerald-800 dark:text-emerald-200">
          <div className="flex items-center justify-between font-medium">
            <span className="flex items-center gap-2">
              <Activity className="size-3.5 animate-spin text-emerald-700 dark:text-emerald-400" />
              <span>
                {progress.status === "loading tesseract core"
                  ? ui.stLoadingCore
                  : progress.status === "initializing tesseract"
                  ? ui.stInit
                  : progress.status === "loading language traineddata"
                  ? ui.stLoadingData
                  : progress.status === "recognizing text"
                  ? ui.stRecognizing
                  : progress.status}
              </span>
            </span>
            <span className="font-mono font-bold">
              {Math.round(progress.progress * 100)}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-emerald-500/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-700 dark:bg-emerald-400 rounded-full transition-all duration-300"
              style={{ width: `${Math.max(5, Math.round(progress.progress * 100))}%` }}
            />
          </div>
        </div>
      )}

      {!isProcessing && result && /\d/.test(result.text) && (
        <p className="shrink-0 border-b border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-300">
          {ui.checkNumbers}
        </p>
      )}

      {/* Text Output Body */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-background/50 flex">
        {isProcessing && !result?.text ? (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
            <div className="size-12 rounded-full bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 flex items-center justify-center mb-3 animate-pulse">
              <ScanText className="size-6 animate-pulse" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              {ui.recognizingCharactersFromImage}
            </h4>
            <p className="mt-1 text-xs text-muted-foreground">
              {ui.processing100LocallyViaBrowser}
            </p>
          </div>
        ) : !result?.text ? (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-muted-foreground">
            <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <ScanText className="size-6 text-muted-foreground" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              {ui.noExtractedTextYet}
            </h4>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground leading-relaxed">
              {ui.dragDropAnImageUpload}
            </p>
            <p className="mt-2 max-w-sm text-[11px] leading-relaxed text-muted-foreground">{ui.firstUseNote}</p>
          </div>
        ) : (
          <textarea
            value={result.text}
            onChange={(e) => onTextChange?.(e.target.value)}
            spellCheck={false}
            className="w-full h-full resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
            placeholder={
              ui.extractedTextWillAppearHere
            }
          />
        )}
      </div>
    </div>
  );
}
