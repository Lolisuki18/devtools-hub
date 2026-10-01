"use client";

import { useMemo, useState } from "react";
import {
  FileText,
  Copy,
  Check,
  Download,
  Activity,
  ScanText,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import type { OCRProgress, OCRResult } from "@/lib/image-ocr-utils";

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
  const { language } = useLanguage();
  const [copied, setCopied] = useState(false);

  const linesCount = useMemo(() => {
    if (!result?.text) return 0;
    return result.text.split("\n").length;
  }, [result?.text]);

  const handleCopy = async () => {
    if (!result?.text) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(
        language === "vi"
          ? "Đã sao chép văn bản vào clipboard"
          : "Copied extracted text to clipboard"
      );
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép." : "Cannot copy.");
    }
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
        language === "vi" ? `Đã tải về ${filename}` : `Downloaded ${filename}`
      );
    } catch {
      toast.error(
        language === "vi" ? "Không thể tải tệp tin." : "Cannot download file."
      );
    }
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 85) {
      return {
        label: `Độ tin cậy: ${confidence.toFixed(1)}% (Cao)`,
        class: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
      };
    }
    if (confidence >= 65) {
      return {
        label: `Độ tin cậy: ${confidence.toFixed(1)}% (Khá)`,
        class: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
      };
    }
    return {
      label: `Độ tin cậy: ${confidence.toFixed(1)}% (Cần kiểm tra)`,
      class: "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300",
    };
  };

  const confidenceBadge = result ? getConfidenceBadge(result.confidence) : null;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <FileText className="size-4 text-emerald-600 dark:text-emerald-400" />
          <span className="font-mono text-xs font-bold text-foreground">
            {language === "vi" ? "Văn bản trích xuất" : "Extracted Text"}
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
              {result.charsCount.toLocaleString("en-US")} {language === "vi" ? "ký tự" : "chars"}
            </span>
          )}

          <Button
            variant="ghost"
            size="xs"
            onClick={handleDownload}
            disabled={!result?.text || isProcessing}
            className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
            title="Tải về file .txt"
          >
            <Download className="size-3.5" />
            <span className="hidden sm:inline">
              {language === "vi" ? "Tải về .txt" : "Download"}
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
              <Check className="size-3.5 text-emerald-600" />
            ) : (
              <Copy className="size-3.5" />
            )}
            <span>
              {copied
                ? language === "vi"
                  ? "Đã sao chép!"
                  : "Copied!"
                : language === "vi"
                ? "Sao chép"
                : "Copy Text"}
            </span>
          </Button>
        </div>
      </div>

      {/* Progress Bar Display when processing */}
      {isProcessing && progress && (
        <div className="shrink-0 bg-emerald-500/10 border-b border-emerald-500/20 px-3.5 py-2.5 space-y-1.5 text-xs text-emerald-800 dark:text-emerald-200">
          <div className="flex items-center justify-between font-medium">
            <span className="flex items-center gap-2">
              <Activity className="size-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
              <span>
                {progress.status === "loading tesseract core"
                  ? "Đang tải nhân Tesseract WebAssembly..."
                  : progress.status === "initializing tesseract"
                  ? "Khởi tạo môi trường Tesseract OCR..."
                  : progress.status === "loading language traineddata"
                  ? "Đang tải dữ liệu mô hình ngôn ngữ (traineddata)..."
                  : progress.status === "recognizing text"
                  ? "Đang quét và nhận diện văn bản (OCR)..."
                  : progress.status}
              </span>
            </span>
            <span className="font-mono font-bold">
              {Math.round(progress.progress * 100)}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-emerald-500/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 dark:bg-emerald-400 rounded-full transition-all duration-300"
              style={{ width: `${Math.max(5, Math.round(progress.progress * 100))}%` }}
            />
          </div>
        </div>
      )}

      {/* Text Output Body */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-background/50 flex">
        {isProcessing && !result?.text ? (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
            <div className="size-12 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3 animate-pulse">
              <ScanText className="size-6 animate-pulse" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              {language === "vi"
                ? "Đang nhận diện ký tự từ hình ảnh..."
                : "Recognizing characters from image..."}
            </h4>
            <p className="mt-1 text-xs text-muted-foreground">
              {language === "vi"
                ? "Quá trình chạy 100% bằng WebAssembly trong trình duyệt của bạn."
                : "Processing 100% locally via browser WebAssembly."}
            </p>
          </div>
        ) : !result?.text ? (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-muted-foreground">
            <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <ScanText className="size-6 text-muted-foreground/60" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              {language === "vi" ? "Chưa có văn bản trích xuất" : "No Extracted Text Yet"}
            </h4>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground leading-relaxed">
              {language === "vi"
                ? "Kéo thả ảnh, tải lên file hoặc nhấn Ctrl+V để dán ảnh chụp màn hình trực tiếp từ clipboard."
                : "Drag & drop an image, upload a file, or press Ctrl+V to paste a screenshot directly from clipboard."}
            </p>
          </div>
        ) : (
          <textarea
            value={result.text}
            onChange={(e) => onTextChange?.(e.target.value)}
            spellCheck={false}
            className="w-full h-full resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
            placeholder={
              language === "vi"
                ? "Văn bản trích xuất sẽ hiển thị tại đây..."
                : "Extracted text will appear here..."
            }
          />
        )}
      </div>
    </div>
  );
}
