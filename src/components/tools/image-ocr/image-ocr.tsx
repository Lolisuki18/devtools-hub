"use client";

import { STRINGS } from "./image-ocr.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import React,{ useState,useRef,useEffect,useCallback } from "react";
import {
ScanText,
Sparkles,
Play,
Languages,
ChevronDown,
Eraser,
type LucideIcon,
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
import { OcrDropZone, type OcrImageMeta } from "./ocr-drop-zone";
import { OcrInfoHeader } from "./ocr-info-header";

interface ImageOcrProps {
  icon?: LucideIcon;
}

export function ImageOcr({ icon: Icon = ScanText }: ImageOcrProps) {
  const ui = useToolStrings(STRINGS);
  const { language } = useLanguage();

  const [selectedLang, setSelectedLang] = useState<string>("eng+vie");
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageMeta, setImageMeta] = useState<OcrImageMeta | null>(null);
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
          ui.pleaseSelectOrPasteA;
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
            ui.imageLoadedSuccessfully
          );
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    },
    [ui]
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
        ui.pleaseSelectOrPasteAn
      );
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setResult(null);
    setProgress({
      status: ui.initializingTesseractWasm,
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
        fmt(ui.recognizedSuccessfullyInS, { executionTimeMs: (executionTimeMs / 1000).toFixed(1) })
      );
    } catch (caught) {
      const err = caught as Error | undefined;
      console.error("[Tesseract OCR Error]", err);
      const errMsg =
        err?.message ||
        (ui.failedToRecognizeTextPlease);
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
        ui.clientSideImageOcrImage
      }
      description={
        ui.extractAndConvertTextFrom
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
              <span>{ui.samplePresets}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {ui.selectSampleTestImage}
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
            title={ui.clearImageResult}
          >
            <Eraser className="size-3.5" />
          </Button>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-col gap-3">
        {/* Info & Shortcut Header */}
        <OcrInfoHeader ui={ui} />

        {/* Split View Container */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* LEFT COLUMN: Input & Upload & Preview */}
          <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
            {/* Header controls: Language Selector */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <Languages className="size-4 text-primary" />
                <span className="font-mono text-xs font-bold text-foreground">
                  {ui.ocrLanguage}
                </span>
              </div>

              <select
                id="ocr-lang-select"
                aria-label={ui.ocrLanguage2}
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
                {ui.quickSamples}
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
              <OcrDropZone
                dropZoneRef={dropZoneRef}
                fileInputRef={fileInputRef}
                imageSrc={imageSrc}
                imageMeta={imageMeta}
                isDragging={isDragging}
                isLoading={isLoading}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onFile={handleFileProcess}
                onClear={handleClear}
                ui={ui}
              />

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
                      {ui.recognizingTextWasm}
                    </span>
                  </>
                ) : (
                  <>
                    <Play className="size-4 fill-current" />
                    <span>
                      {ui.startTextExtractionRunOcr}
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
