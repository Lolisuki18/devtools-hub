"use client";

import { useTextFileDrop } from "@/lib/use-file-drop";
import { STRINGS } from "./embeddings-similarity.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useState,useEffect,useRef } from "react";
import {
BrainCircuit,
Sparkles,
ArrowDownUp,
Eraser,
Play,
ChevronDown,
Loader2,
Cpu,
CheckCircle2,
AlertCircle,
type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
EMBEDDING_PRESETS,
type EmbeddingPreset,
type SimilarityResult,
} from "@/lib/embeddings-similarity-utils";
import { SimilarityOutputViewer } from "@/components/tools/embeddings-similarity/similarity-output-viewer";
import {
DropdownMenu,
DropdownMenuContent,
DropdownMenuItem,
DropdownMenuLabel,
DropdownMenuSeparator,
DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface EmbeddingsSimilarityProps {
  icon?: LucideIcon;
}

export function EmbeddingsSimilarity({
  icon: Icon = BrainCircuit,
}: EmbeddingsSimilarityProps) {
  const ui = useToolStrings(STRINGS);
  // The worker effect must not restart on a language change, so it reads the latest strings through a ref.
  const uiRef = useRef(ui);
  useEffect(() => {
    uiRef.current = ui;
  }, [ui]);
  const { language } = useLanguage();

  const [textA, setTextA] = useState(EMBEDDING_PRESETS[0].textA);
  const [textB, setTextB] = useState(EMBEDDING_PRESETS[0].textB);
  const [result, setResult] = useState<SimilarityResult | null>(null);

  // Model & Worker states
  const [modelStatus, setModelStatus] = useState<
    "idle" | "loading" | "ready" | "computing" | "error"
  >("idle");
  const [downloadProgress, setDownloadProgress] = useState<{
    file?: string;
    progress?: number;
    loaded?: number;
    total?: number;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const workerRef = useRef<Worker | null>(null);

  // Initialize Web Worker
  useEffect(() => {
    try {
      const worker = new Worker("/workers/embeddings.worker.js", {
        type: "module",
      });
      workerRef.current = worker;

      worker.onmessage = (event) => {
        const { status, data, similarity, vectorA, vectorB, dimensions, executionTimeMs, error } =
          event.data || {};

        if (status === "init_start") {
          setModelStatus("loading");
        } else if (status === "download_progress") {
          setModelStatus("loading");
          if (data) {
            setDownloadProgress({
              file: data.file,
              progress: typeof data.progress === "number" ? Math.round(data.progress) : 0,
              loaded: data.loaded,
              total: data.total,
            });
          }
        } else if (status === "ready") {
          setModelStatus("ready");
          setDownloadProgress(null);
        } else if (status === "computing") {
          setModelStatus("computing");
        } else if (status === "complete") {
          setModelStatus("ready");
          setResult({
            similarity,
            percentage: Math.max(0, Math.min(100, Math.round(similarity * 1000) / 10)),
            dimensions: dimensions || 384,
            vectorA: vectorA || [],
            vectorB: vectorB || [],
            executionTimeMs: executionTimeMs || 0,
            level:
              similarity >= 0.8
                ? "high"
                : similarity >= 0.6
                ? "moderate"
                : similarity >= 0.35
                ? "low"
                : "unrelated",
            descriptionVi: "",
            descriptionEn: "",
          });
        } else if (status === "error") {
          setModelStatus("error");
          setErrorMessage(error || uiRef.current.extractError);
          toast.error(error || uiRef.current.modelError);
        }
      };

      worker.onerror = (err) => {
        console.error("[Embeddings Worker Error]", err);
        setModelStatus("error");
        setErrorMessage(uiRef.current.workerInit);
      };

      return () => {
        worker.terminate();
      };
    } catch (err) {
      console.error("[Web Worker Initialization Failed]", err);
      queueMicrotask(() => {
      setModelStatus("error");
      setErrorMessage(uiRef.current.workerUnsupported);
      });
    }
  }, []);

  const handleRunComparison = () => {
    if (!textA.trim() || !textB.trim()) {
      toast.warning(
        ui.pleaseProvideBothTextA
      );
      return;
    }

    if (!workerRef.current) {
      toast.error(
        ui.webWorkerNotReadyTry
      );
      return;
    }

    setModelStatus("computing");
    setErrorMessage(null);

    workerRef.current.postMessage({
      type: "compute",
      textA: textA.trim(),
      textB: textB.trim(),
    });
  };

  const handleApplyPreset = (preset: EmbeddingPreset) => {
    setTextA(preset.textA);
    setTextB(preset.textB);
    toast.success(
      language === "vi"
        ? `Đã nạp mẫu "${preset.nameVi}"`
        : `Loaded preset "${preset.nameEn}"`
    );
  };

  const handleSwap = () => {
    const temp = textA;
    setTextA(textB);
    setTextB(temp);
    toast.info(ui.swappedTextAAndB);
  };

  const handleClear = () => {
    setTextA("");
    setTextB("");
    setResult(null);
    toast.info(ui.clearedText);
  };

  const fileDrop2 = useTextFileDrop((text) => setTextB(text));

  const fileDrop = useTextFileDrop((text) => setTextA(text));

  return (
    <ToolLayout
      title={
        ui.localTextEmbeddingsCosineSimilarity
      }
      description={
        ui.runTransformerAiAllMinilm
      }
      icon={Icon}
      actions={
        <>
          <ShareButton persistKey="embeddings-similarity"
            value={{ textA, textB }}
            apply={(s) => {
              if (typeof s?.textA === "string") setTextA(s.textA);
              if (typeof s?.textB === "string") setTextB(s.textB);
            }}
          />
          {/* Presets dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{ui.presets}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {ui.selectComparisonScenario}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {EMBEDDING_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className="flex flex-col items-start py-2 cursor-pointer gap-0.5"
                >
                  <span className="font-medium text-xs text-foreground">
                    {language === "vi" ? preset.nameVi : preset.nameEn}
                  </span>
                  <span className="text-[10px] text-muted-foreground line-clamp-1">
                    {language === "vi"
                      ? preset.descriptionVi
                      : preset.descriptionEn}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Swap Text A & B */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleSwap}
            disabled={!textA && !textB}
            className="gap-1.5"
            title={ui.swapTitle}
          >
            <ArrowDownUp className="size-3.5" />
            <span className="sr-only sm:not-sr-only">
              {ui.swap}
            </span>
          </Button>

          {/* Clear */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={!textA && !textB && !result}
            className="h-8 px-2 text-muted-foreground hover:text-foreground"
            title={ui.clearTitle}
          >
            <Eraser className="size-3.5" />
          </Button>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-col gap-3">
        {/* Model Download Progress Alert Banner (First time load) */}
        {modelStatus === "loading" && (
          <div className="shrink-0 rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-blue-800 dark:text-blue-200 shadow-xs animate-in fade-in-0">
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <div className="flex items-center gap-2 font-medium">
                <Loader2 className="size-4 animate-spin text-blue-700 dark:text-blue-400 shrink-0" />
                <span>
                  {ui.downloadingAiModelToBrowser}
                </span>
              </div>
              {downloadProgress?.progress !== undefined && (
                <span className="font-mono font-bold text-xs shrink-0">
                  {downloadProgress.progress}%
                </span>
              )}
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-blue-500/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 dark:bg-blue-400 transition-all duration-300 rounded-full"
                style={{
                  width: `${Math.max(5, downloadProgress?.progress || 10)}%`,
                }}
              />
            </div>
            {downloadProgress?.file && (
              <p className="mt-1 font-mono text-[10px] text-blue-600/80 dark:text-blue-300/80 truncate">
                {downloadProgress.file}
              </p>
            )}
          </div>
        )}

        {/* Error Alert */}
        {modelStatus === "error" && errorMessage && (
          <div className="shrink-0 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span className="flex-1 font-medium">{errorMessage}</span>
          </div>
        )}

        {/* Split View Container */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
          {/* Left Column: Text A & Text B Inputs */}
          <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <Cpu className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span className="font-mono text-xs font-bold text-foreground">
                  {ui.inputTexts}
                </span>
              </div>

              {modelStatus === "ready" && (
                <div className="flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="size-3" />
                  <span className="sr-only sm:not-sr-only">
                    {ui.modelReady}
                  </span>
                </div>
              )}
            </div>

            {/* Two Textareas Container */}
            <div className="flex min-h-0 flex-1 flex-col gap-2 p-3 overflow-y-auto">
              {/* Text A Box */}
              <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-border/70 bg-background/60 p-2.5 space-y-1.5 focus-within:border-emerald-500/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="h-4.5 px-1.5 font-mono text-[10px] font-bold border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                      {ui.textA}
                    </Badge>
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {textA.length} {ui.chars}
                  </span>
                </div>
                <textarea {...fileDrop}
                  value={textA}
                  onChange={(e) => setTextA(e.target.value)}
                  placeholder={
                    ui.enterFirstTextToExtract
                  }
                  className="min-h-[85px] flex-1 resize-none bg-transparent text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
                />
              </div>

              {/* Text B Box */}
              <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-border/70 bg-background/60 p-2.5 space-y-1.5 focus-within:border-emerald-500/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="h-4.5 px-1.5 font-mono text-[10px] font-bold border-blue-500/40 bg-blue-500/10 text-blue-800 dark:text-blue-300">
                      {ui.textB}
                    </Badge>
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {textB.length} {ui.chars}
                  </span>
                </div>
                <textarea {...fileDrop2}
                  value={textB}
                  onChange={(e) => setTextB(e.target.value)}
                  placeholder={
                    ui.enterSecondTextToCompare
                  }
                  className="min-h-[85px] flex-1 resize-none bg-transparent text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
                />
              </div>

              {/* Action Compare CTA Button */}
              <Button data-primary-action
                size="default"
                onClick={handleRunComparison}
                disabled={!textA.trim() || !textB.trim() || modelStatus === "computing"}
                className="w-full shrink-0 h-10 gap-2 font-semibold bg-emerald-700 hover:bg-emerald-700 text-white shadow-sm"
              >
                {modelStatus === "computing" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>
                      {ui.inferencing}
                    </span>
                  </>
                ) : (
                  <>
                    <Play className="size-4 fill-current" />
                    <span>
                      {ui.generateCompare}
                    </span>
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Right Column: Output Viewer */}
          <SimilarityOutputViewer
            result={result}
            isComputing={modelStatus === "computing"}
          />
        </div>
      </div>
    </ToolLayout>
  );
}
