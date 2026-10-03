"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  ScanText,
  UploadCloud,
  FileImage,
  ClipboardPaste,
  Sparkles,
  Play,
  Languages,
  ChevronDown,
  Eraser,
  type LucideIcon,
  Trash2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  OCR_LANGUAGES,
  SAMPLE_PRESETS,
  type OCRProgress,
  type OCRResult,
} from "@/lib/image-ocr-utils";
import { OCROutputViewer } from "./ocr-output-viewer";

interface ImageOcrProps {
  icon?: LucideIcon;
}

export function ImageOcr({ icon: Icon = ScanText }: ImageOcrProps) {
  const { language } = useLanguage();

  const [selectedLang, setSelectedLang] = useState<string>("eng+vie");
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageMeta, setImageMeta] = useState<{
    name: string;
    size: string;
    width: number;
    height: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState<OCRProgress | null>(null);
  const [result, setResult] = useState<OCRResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const workerRef = useRef<{ terminate: () => Promise<unknown> } | null>(null);

  // Clean up worker on unmount
  useEffect(() => {
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate().catch(() => {});
      }
    };
  }, []);

  // Format file size
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  // Process File to preview URL & metadata
  const handleFileProcess = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        const msg =
          language === "vi"
            ? "Vui lòng chọn hoặc dán một tệp hình ảnh hợp lệ (PNG, JPG, WebP, BMP...)"
            : "Please select or paste a valid image file (PNG, JPG, WebP, BMP...)";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      setErrorMsg(null);
      setResult(null);
      setProgress(null);
      setActivePreset(null);

      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const img = new window.Image();
        img.onload = () => {
          setImageSrc(dataUrl);
          setImageMeta({
            name: file.name || "pasted-image.png",
            size: formatBytes(file.size),
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
          toast.success(
            language === "vi" ? "Đã nạp hình ảnh thành công!" : "Image loaded successfully!"
          );
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    },
    [language]
  );

  // Global paste handler for screenshots directly from clipboard
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "INPUT" ||
        target?.isContentEditable
      ) {
        return;
      }

      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            handleFileProcess(file);
            break;
          }
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [handleFileProcess]);

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  // Sample preset handler
  const handleSelectPreset = (presetId: string) => {
    setActivePreset(presetId);
    setErrorMsg(null);
    setResult(null);
    setProgress(null);

    const preset = SAMPLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    setSelectedLang(preset.language);

    const dataUrl = preset.generateDataUrl();
    const img = new window.Image();
    img.onload = () => {
      setImageSrc(dataUrl);
      setImageMeta({
        name: `sample-${preset.id}.png`,
        size: "~40 KB",
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
      toast.info(
        language === "vi"
          ? `Đã tải ảnh mẫu "${preset.nameVi}"`
          : `Loaded sample image "${preset.nameEn}"`
      );
    };
    img.src = dataUrl;
  };

  // Clear image and state
  const handleClear = () => {
    setImageSrc(null);
    setImageMeta(null);
    setResult(null);
    setProgress(null);
    setErrorMsg(null);
    setActivePreset(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Run Tesseract OCR in browser
  const runOCR = async () => {
    if (!imageSrc) {
      toast.warning(
        language === "vi"
          ? "Vui lòng chọn hoặc dán hình ảnh trước khi quét!"
          : "Please select or paste an image first!"
      );
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setResult(null);
    setProgress({
      status: language === "vi" ? "Khởi tạo Tesseract WASM..." : "Initializing Tesseract WASM...",
      progress: 0.05,
    });

    const startTime = performance.now();

    try {
      const { createWorker } = await import("tesseract.js");

      // Terminate any existing worker
      if (workerRef.current) {
        try {
          await workerRef.current.terminate();
        } catch {
          // ignore
        }
        workerRef.current = null;
      }

      // Create new worker with selected language
      const worker = await createWorker(selectedLang, undefined, {
        logger: (m: { progress?: number; status?: string }) => {
          if (m && typeof m.progress === "number") {
            setProgress({
              status: m.status || "processing",
              progress: m.progress,
            });
          }
        },
      });

      workerRef.current = worker;

      // Recognize text
      const recognition = await worker.recognize(imageSrc);
      const data = recognition.data;
      const executionTimeMs = Math.round(performance.now() - startTime);

      const extractedText = data.text || "";
      const trimmed = extractedText.trim();
      const wordsCount = trimmed ? trimmed.split(/\s+/).length : 0;
      const linesCount = trimmed ? extractedText.split("\n").length : 0;

      setResult({
        text: extractedText,
        confidence: Math.round(data.confidence || 0),
        executionTimeMs,
        wordsCount,
        linesCount,
        charsCount: extractedText.length,
      });

      toast.success(
        language === "vi"
          ? `Nhận dạng thành công trong ${(executionTimeMs / 1000).toFixed(1)}s!`
          : `Recognized successfully in ${(executionTimeMs / 1000).toFixed(1)}s!`
      );
    } catch (caught) {
      const err = caught as Error | undefined;
      console.error("[Tesseract OCR Error]", err);
      const errMsg =
        err?.message ||
        (language === "vi"
          ? "Không thể nhận dạng văn bản. Vui lòng thử lại với ảnh rõ nét hơn hoặc chọn ngôn ngữ phù hợp."
          : "Failed to recognize text. Please try with a clearer image or choose appropriate language.");
      setErrorMsg(errMsg);
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
      setProgress(null);
    }
  };

  return (
    <ToolLayout
      title={
        language === "vi"
          ? "Trích xuất chữ từ ảnh (Image OCR - Image to Text)"
          : "Client-side Image OCR (Image to Text)"
      }
      description={
        language === "vi"
          ? "Quét và chuyển đổi hình ảnh, ảnh chụp màn hình hoặc tài liệu thành văn bản 100% trên trình duyệt qua WebAssembly Tesseract.js, bảo mật tuyệt đối không gửi ảnh ra ngoài."
          : "Extract and convert text from screenshots, documents, and photos 100% in-browser using Tesseract.js WASM. Private, secure, with zero server uploads."
      }
      icon={Icon}
      actions={
        <>
          {/* Presets dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-primary" />
              <span>{language === "vi" ? "Ảnh mẫu" : "Sample Presets"}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {language === "vi" ? "Chọn ảnh mẫu kiểm thử nhanh" : "Select Sample Test Image"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {SAMPLE_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset.id)}
                  className="flex flex-col items-start py-2 cursor-pointer gap-0.5"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-medium text-xs text-foreground">
                      {language === "vi" ? preset.nameVi : preset.nameEn}
                    </span>
                    <Badge variant="outline" className="text-[10px] h-4 px-1 font-mono">
                      {preset.language}
                    </Badge>
                  </div>
                  <span className="text-[10px] text-muted-foreground line-clamp-1">
                    {language === "vi" ? preset.descriptionVi : preset.descriptionEn}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Clear button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={!imageSrc && !result}
            className="h-8 px-2 text-muted-foreground hover:text-foreground"
            title={language === "vi" ? "Xóa ảnh & kết quả" : "Clear image & result"}
          >
            <Eraser className="size-3.5" />
          </Button>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-col gap-3">
        {/* Info & Shortcut Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-card/60 px-3.5 py-2.5 shadow-xs">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] font-bold"
            >
              100% Client-Side WASM
            </Badge>
            <span className="text-xs text-muted-foreground">
              {language === "vi"
                ? "Dữ liệu ảnh không bao giờ rời khỏi thiết bị của bạn."
                : "Image data never leaves your local browser."}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono bg-muted/50 border border-border/60 px-2.5 py-1 rounded-md">
            <ClipboardPaste className="w-3.5 h-3.5 text-primary" />
            <span>
              {language === "vi" ? "Chụp màn hình rồi nhấn " : "Capture screenshot & press "}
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

        {/* Split View Container */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* LEFT COLUMN: Input & Upload & Preview */}
          <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
            {/* Header controls: Language Selector */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <Languages className="size-4 text-primary" />
                <span className="font-mono text-xs font-bold text-foreground">
                  {language === "vi" ? "Ngôn ngữ nhận dạng:" : "OCR Language:"}
                </span>
              </div>

              <select
                id="ocr-lang-select"
                aria-label={language === "vi" ? "Ngôn ngữ nhận dạng" : "OCR language"}
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                disabled={isLoading}
                className="text-xs font-medium rounded-lg border border-border bg-background px-2.5 py-1 text-foreground shadow-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
              >
                {OCR_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {language === "vi" ? lang.nameVi : lang.nameEn} ({lang.badge})
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Sample Chips */}
            <div className="shrink-0 border-b border-border/50 bg-background/40 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[11px] text-muted-foreground whitespace-nowrap mr-1">
                {language === "vi" ? "Mẫu nhanh:" : "Quick samples:"}
              </span>
              {SAMPLE_PRESETS.map((preset) => {
                const isSelected = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    disabled={isLoading}
                    className={`shrink-0 text-[11px] px-2.5 py-0.5 rounded-full border transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                    } disabled:opacity-50`}
                  >
                    {language === "vi" ? preset.nameVi : preset.nameEn}
                  </button>
                );
              })}
            </div>

            {/* Drag & Drop / Preview Box */}
            <div className="flex min-h-0 flex-1 flex-col p-3 overflow-y-auto">
              <div
                ref={dropZoneRef}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => {
                  if (!imageSrc) fileInputRef.current?.click();
                }}
                className={`relative flex min-h-[220px] flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-all ${
                  isDragging
                    ? "border-primary bg-primary/10 scale-[0.99]"
                    : imageSrc
                    ? "border-border/80 bg-background/40"
                    : "border-border/80 hover:border-primary/60 hover:bg-muted/30 cursor-pointer"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/bmp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileProcess(e.target.files[0]);
                    }
                  }}
                />

                {imageSrc ? (
                  /* Uploaded Image Preview */
                  <div className="flex h-full w-full flex-col items-center justify-between gap-3">
                    <div className="relative flex max-h-[300px] w-full flex-1 items-center justify-center overflow-hidden rounded-lg bg-black/25 p-1 border border-border/40">
                      {/* eslint-disable-next-line @next/next/no-img-element -- local blob/data URL preview */}
                      <img
                        src={imageSrc}
                        alt="OCR Preview"
                        className="max-h-full max-w-full object-contain rounded drop-shadow-md"
                      />
                    </div>

                    {/* Metadata & Actions */}
                    <div className="w-full flex items-center justify-between text-[11px] font-mono text-muted-foreground bg-muted/40 border border-border/50 px-3 py-1.5 rounded-lg">
                      <div className="truncate max-w-[200px] flex items-center gap-1.5 text-foreground font-medium">
                        <FileImage className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span className="truncate">{imageMeta?.name || "image.png"}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {imageMeta && <span>{imageMeta.width}x{imageMeta.height} px</span>}
                        <span className="text-border">|</span>
                        <span>{imageMeta?.size}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          fileInputRef.current?.click();
                        }}
                        disabled={isLoading}
                        className="gap-1.5 text-xs h-7.5"
                      >
                        <UploadCloud className="size-3.5" />
                        <span>{language === "vi" ? "Chọn ảnh khác" : "Change image"}</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClear();
                        }}
                        disabled={isLoading}
                        className="gap-1.5 text-xs h-7.5 text-destructive hover:bg-destructive/10 border-destructive/30"
                      >
                        <Trash2 className="size-3.5" />
                        <span>{language === "vi" ? "Xóa" : "Clear"}</span>
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* Empty state prompt */
                  <div className="space-y-3 py-6">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary transition-transform group-hover:scale-105">
                      <UploadCloud className="h-7 w-7" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        {language === "vi"
                          ? "Kéo thả ảnh vào đây, hoặc click để chọn tệp"
                          : "Drag & drop image here, or click to browse"}
                      </p>
                      <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                        {language === "vi"
                          ? "Hỗ trợ PNG, JPG, WebP, BMP, GIF hoặc chụp màn hình rồi dán trực tiếp (Ctrl+V)"
                          : "Supports PNG, JPG, WebP, BMP, GIF or paste directly from clipboard (Ctrl+V)"}
                      </p>
                    </div>
                    <div className="pt-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-primary text-primary-foreground shadow-xs">
                        <FileImage className="w-3.5 h-3.5" />
                        {language === "vi" ? "Chọn ảnh từ máy" : "Browse from device"}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Error message banner */}
              {errorMsg && (
                <div className="mt-2 p-2.5 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="flex-1 leading-relaxed">{errorMsg}</span>
                </div>
              )}
            </div>

            {/* Run OCR CTA Footer */}
            <div className="shrink-0 border-t border-border/70 bg-muted/40 p-3">
              <Button
                type="button"
                onClick={runOCR}
                disabled={!imageSrc || isLoading}
                className="w-full gap-2 text-sm font-semibold shadow-sm"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>
                      {language === "vi"
                        ? "Đang nhận dạng văn bản (WASM)..."
                        : "Recognizing text (WASM)..."}
                    </span>
                  </>
                ) : (
                  <>
                    <Play className="size-4 fill-current" />
                    <span>
                      {language === "vi"
                        ? "Bắt đầu quét văn bản (Run OCR)"
                        : "Start Text Extraction (Run OCR)"}
                    </span>
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* RIGHT COLUMN: Output Viewer */}
          <div className="flex h-full min-h-0 flex-1 flex-col">
            <OCROutputViewer
              isProcessing={isLoading}
              progress={progress}
              result={result}
              onTextChange={(newText) => {
                if (result) {
                  setResult({
                    ...result,
                    text: newText,
                    charsCount: newText.length,
                    wordsCount: newText.trim() ? newText.trim().split(/\s+/).length : 0,
                    linesCount: newText.trim() ? newText.split("\n").length : 0,
                  });
                }
              }}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
