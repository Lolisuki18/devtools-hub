"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Download,
  Eraser,
  FileUp,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { STRINGS } from "./image-compressor.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { cn } from "@/lib/utils";
import {
  compressImage,
  formatBytes,
  OUTPUT_FORMATS,
  outputFileName,
  savingsPercent,
  type CompressOptions,
  type CompressResult,
  type OutputMime,
} from "@/lib/image-compress-utils";

interface ImageCompressorProps {
  icon: LucideIcon;
}

const MAX_FILE_BYTES = 40 * 1024 * 1024;

interface Job {
  file: File;
  originalUrl: string;
}

export function ImageCompressor({ icon }: ImageCompressorProps) {
  const [job, setJob] = useState<Job | null>(null);
  const [options, setOptions] = useState<CompressOptions>({
    mime: "image/webp",
    quality: 80,
    maxDimension: 0,
  });
  const [result, setResult] = useState<CompressResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Re-encode (debounced) whenever the file or options change.
  useEffect(() => {
    if (!job) return;
    let cancelled = false;
    const id = setTimeout(async () => {
      setBusy(true);
      try {
        const next = await compressImage(job.file, options);
        if (cancelled) return;
        setError(null);
        setResult(next);
        setResultUrl((previous) => {
          if (previous) URL.revokeObjectURL(previous);
          return URL.createObjectURL(next.blob);
        });
      } catch (e) {
        if (!cancelled) {
          setResult(null);
          setError(e instanceof Error ? e.message : String(e));
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [job, options]);

  useEffect(
    () => () => {
      if (job) URL.revokeObjectURL(job.originalUrl);
    },
    [job],
  );

  useEffect(
    () => () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    },
    [resultUrl],
  );

  const strings = useToolStrings(STRINGS);
  const t = {
    ...strings,
    fallback: (requested: string) =>
      fmt(strings.thisBrowserCannotEncodeThe, { requested }),
  };

  function loadFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t.notImage);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error(t.tooBig);
      return;
    }
    setResult(null);
    setError(null);
    setJob({ file, originalUrl: URL.createObjectURL(file) });
  }

  function handleClear() {
    setJob(null);
    setResult(null);
    setResultUrl(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleDownload() {
    if (!job || !result || !resultUrl) return;
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = outputFileName(job.file.name, result.blob.type as OutputMime);
    a.click();
  }

  const selectedFormat = OUTPUT_FORMATS.find((f) => f.mime === options.mime);
  const delta =
    job && result ? savingsPercent(job.file.size, result.blob.size) : null;

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <Button
            size="sm"
            onClick={handleDownload}
            disabled={!result || busy}
            className="gap-1.5"
          >
            <Download className="size-3.5" />
            <span className="hidden sm:inline">{t.download}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={!job}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="hidden sm:inline">{t.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          {job && (
            <span className="font-mono">{formatBytes(job.file.size)}</span>
          )}
          {result && (
            <span className="font-mono">
              → {formatBytes(result.blob.size)} ({result.width}×{result.height})
            </span>
          )}
          {delta !== null && (
            <span
              className={cn(
                "font-medium",
                delta <= 0
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-amber-700 dark:text-amber-400",
              )}
            >
              {Math.abs(delta)}% {delta <= 0 ? t.smaller : t.larger}
            </span>
          )}
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        {/* Controls */}
        <div className="flex shrink-0 flex-wrap items-end gap-x-6 gap-y-3 rounded-lg border border-border bg-card/40 px-3 py-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {t.format}
            </span>
            <SegmentedControl
              value={options.mime}
              onChange={(mime) => setOptions((o) => ({ ...o, mime }))}
              label={t.format}
              options={OUTPUT_FORMATS.map((f) => ({
                value: f.mime,
                label: f.label,
              }))}
            />
          </div>

          <div className="flex min-w-[200px] flex-1 flex-col gap-1.5">
            <span className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              {t.quality}
              <span className="font-mono text-foreground">
                {selectedFormat?.lossy ? options.quality : "-"}
              </span>
            </span>
            <Slider
              label="Quality"
              min={1}
              max={100}
              step={1}
              value={[options.quality]}
              disabled={!selectedFormat?.lossy}
              onValueChange={(value) => {
                const next = Array.isArray(value) ? value[0] : value;
                setOptions((o) => ({ ...o, quality: next }));
              }}
            />
            {!selectedFormat?.lossy && (
              <span className="text-[10px] text-muted-foreground">
                {t.qualityNa}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-medium text-muted-foreground"
              htmlFor="max-dim"
            >
              {t.maxSize}
            </label>
            <input
              id="max-dim"
              type="number"
              min={0}
              max={16384}
              value={options.maxDimension}
              onChange={(e) =>
                setOptions((o) => ({
                  ...o,
                  maxDimension: Math.max(
                    0,
                    Math.min(16384, Number(e.target.value) || 0),
                  ),
                }))
              }
              className="h-8 w-32 rounded-md border border-input bg-transparent px-2 font-mono text-xs outline-none focus:border-ring focus:ring-1 focus:ring-ring/30"
            />
          </div>
        </div>

        {error && (
          <p className="flex shrink-0 items-center gap-1.5 text-xs text-destructive">
            <AlertCircle className="size-3.5" />
            {error}
          </p>
        )}
        {result?.fellBackFrom && (
          <p className="flex shrink-0 items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400">
            <AlertCircle className="size-3.5" />
            {t.fallback(
              OUTPUT_FORMATS.find((f) => f.mime === result.fellBackFrom)
                ?.label ?? "",
            )}
          </p>
        )}

        {/* Drop zone / previews */}
        {!job ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              loadFile(e.dataTransfer.files?.[0]);
            }}
            className={cn(
              "flex min-h-[260px] flex-1 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-sm text-muted-foreground transition-colors",
              isDragging
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400"
                : "border-border hover:border-emerald-500/50 hover:text-foreground",
            )}
          >
            <FileUp className="size-8" />
            {t.drop}
          </button>
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
            <figure className="flex min-h-[220px] flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
              <figcaption className="flex items-center justify-between text-xs font-semibold">
                {t.original}
                <span className="font-mono font-normal text-muted-foreground">
                  {formatBytes(job.file.size)}
                </span>
              </figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL preview */}
              <img
                src={job.originalUrl}
                alt={t.original}
                className="min-h-0 flex-1 rounded-lg bg-[repeating-conic-gradient(#8881_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] object-contain"
              />
            </figure>
            <figure className="relative flex min-h-[220px] flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
              <figcaption className="flex items-center justify-between text-xs font-semibold">
                {t.compressed}
                <span className="font-mono font-normal text-muted-foreground">
                  {result ? formatBytes(result.blob.size) : "-"}
                </span>
              </figcaption>
              {resultUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- local blob URL preview
                <img
                  src={resultUrl}
                  alt={t.compressed}
                  className="min-h-0 flex-1 rounded-lg bg-[repeating-conic-gradient(#8881_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] object-contain"
                />
              )}
              {busy && (
                <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-background/50">
                  <Loader2 className="size-6 animate-spin text-emerald-700 dark:text-emerald-400" />
                </div>
              )}
            </figure>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => loadFile(e.target.files?.[0])}
        />
      </div>
    </ToolLayout>
  );
}
