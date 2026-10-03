"use client";

import { STRINGS } from "./similarity-output-viewer.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useState } from "react";
import {
BrainCircuit,
Copy,
Check,Layers,
ChevronDown,
ChevronUp,
Activity,
Sparkles
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import {
type SimilarityResult,
getSimilarityLevel,
formatVectorPreview,
} from "@/lib/embeddings-similarity-utils";

interface SimilarityOutputViewerProps {
  result: SimilarityResult | null;
  isComputing: boolean;
}

export function SimilarityOutputViewer({
  result,
  isComputing,
}: SimilarityOutputViewerProps) {
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const { language } = useLanguage();
  const [showFullVectorA, setShowFullVectorA] = useState(false);
  const [showFullVectorB, setShowFullVectorB] = useState(false);
  const [copiedA, setCopiedA] = useState(false);
  const [copiedB, setCopiedB] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  const levelInfo = result ? getSimilarityLevel(result.similarity) : null;
  const percentage = result ? Math.max(0, Math.min(100, Math.round(result.similarity * 1000) / 10)) : 0;

  const handleCopyVector = async (vector: number[], which: "A" | "B") => {
    if (await copy(JSON.stringify(vector, null, 2), undefined, language === "vi"
          ? `Đã sao chép mảng Vector ${which} (384 số thực)`
          : `Copied Vector ${which} array (384 float dimensions)`)) {
      if (which === "A") {
        setCopiedA(true);
        setTimeout(() => setCopiedA(false), 2000);
      } else {
        setCopiedB(true);
        setTimeout(() => setCopiedB(false), 2000);
      }
    }
  };

  const handleCopyReport = async () => {
    if (!result) return;
    const report = `DevForge AI - Phân tích Cosine Similarity
Mô hình: Xenova/all-MiniLM-L6-v2 (384 chiều)
Điểm số Cosine: ${result.similarity.toFixed(4)} (${percentage}%)
Đánh giá: ${language === "vi" ? levelInfo?.descriptionVi : levelInfo?.descriptionEn}
Thời gian suy luận: ${result.executionTimeMs}ms

Vector A (5 số đầu): ${formatVectorPreview(result.vectorA, 5)}
Vector B (5 số đầu): ${formatVectorPreview(result.vectorB, 5)}
`;
    if (await copy(report, undefined, ui.copiedSimilarityReport)) {
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <BrainCircuit className="size-4 text-emerald-700 dark:text-emerald-400" />
          <span className="font-mono text-xs font-bold text-foreground">
            {ui.cosineSimilarityResult}
          </span>
          <Badge
            variant="outline"
            className="h-4.5 px-1.5 font-mono text-[10px] font-semibold border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
          >
            all-MiniLM-L6-v2
          </Badge>
          {result && (
            <span className="hidden sm:inline font-mono text-[11px] text-muted-foreground ml-1">
              ({result.dimensions} dims • {result.executionTimeMs}ms)
            </span>
          )}
        </div>

        {result && (
          <Button
            variant="ghost"
            size="xs"
            onClick={handleCopyReport}
            className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
          >
            {copiedReport ? (
              <Check className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3.5" />
            )}
            <span className="hidden sm:inline">
              {copiedReport
                ? ui.copied
                : ui.copyReport}
            </span>
          </Button>
        )}
      </div>

      {/* Body Area */}
      <div className="relative min-h-0 flex-1 overflow-y-auto p-4 space-y-4">
        {isComputing ? (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center p-6 text-center">
            <div className="size-12 rounded-full bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 flex items-center justify-center mb-3 animate-pulse">
              <Activity className="size-6 animate-spin" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              {ui.computingVectorEmbeddings}
            </h4>
            <p className="mt-1 text-xs text-muted-foreground">
              {ui.runningTransformerNeuralNetworkDirectly}
            </p>
          </div>
        ) : !result ? (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center p-6 text-center text-muted-foreground">
            <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <Sparkles className="size-6 text-emerald-500/50" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              {ui.noComparisonDataYet}
            </h4>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground leading-relaxed">
              {ui.enterTextAAndText}
            </p>
          </div>
        ) : (
          <>
            {/* Top Score Card */}
            <div className="rounded-xl border border-border/80 bg-background/80 p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                    {ui.semanticSimilarity}
                  </span>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-foreground">
                      {percentage}%
                    </span>
                    <span className="font-mono text-sm text-muted-foreground">
                      (cos θ = {result.similarity.toFixed(4)})
                    </span>
                  </div>
                </div>

                {levelInfo && (
                  <Badge
                    variant="outline"
                    className={`h-7 px-3 text-xs font-semibold shrink-0 ${levelInfo.badgeColor}`}
                  >
                    {language === "vi"
                      ? levelInfo.level === "high"
                        ? "Rất tương đồng"
                        : levelInfo.level === "moderate"
                        ? "Tương đồng khá"
                        : levelInfo.level === "low"
                        ? "Ít liên quan"
                        : "Không liên quan"
                      : levelInfo.level.toUpperCase()}
                  </Badge>
                )}
              </div>

              {/* Visual Gauge Bar */}
              <div className="space-y-1.5">
                <div className="relative h-3 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full transition-all duration-700 ease-out rounded-full ${
                      levelInfo?.barColor || "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.max(4, percentage)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
                  <span>0% (Khác biệt)</span>
                  <span>50% (Trung bình)</span>
                  <span>100% (Giống hệt)</span>
                </div>
              </div>

              {/* Explanation Note */}
              <div className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground leading-relaxed border border-border/40">
                <p>
                  <strong className="text-foreground">
                    {ui.interpretation}{" "}
                  </strong>
                  {language === "vi"
                    ? levelInfo?.descriptionVi
                    : levelInfo?.descriptionEn}
                  .{" "}
                  {percentage >= 75
                    ? ui.theseTwoTextsShareStrong
                    : ui.theTextsAreWellSeparated}
                </p>
              </div>
            </div>

            {/* Embeddings Vectors Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Layers className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>
                    {ui.text384DimensionalDenseVectors}
                  </span>
                </h4>
                <span className="text-[11px] text-muted-foreground">
                  L2 Normalized &bull; Mean Pooled
                </span>
              </div>

              {/* Vector A Preview */}
              <div className="rounded-xl border border-border/70 bg-card p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="h-5 px-1.5 text-[10px] font-mono font-bold">
                      Vector A
                    </Badge>
                    <span className="text-xs text-muted-foreground truncate max-w-[220px] sm:max-w-xs">
                      {formatVectorPreview(result.vectorA, 5)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => handleCopyVector(result.vectorA, "A")}
                      className="h-6 text-[11px] gap-1 px-2"
                    >
                      {copiedA ? <Check className="size-3 text-emerald-700 dark:text-emerald-400" /> : <Copy className="size-3" />}
                      <span>{copiedA ? "Đã chép" : "Copy"}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => setShowFullVectorA(!showFullVectorA)}
                      className="h-6 text-[11px] gap-1 px-2"
                    >
                      {showFullVectorA ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
                      <span>{showFullVectorA ? "Thu gọn" : "Xem đủ"}</span>
                    </Button>
                  </div>
                </div>

                {/* Expanded Vector A */}
                {showFullVectorA && (
                  <pre className="max-h-36 overflow-y-auto rounded-lg bg-muted/60 p-2.5 font-mono text-[10px] leading-relaxed text-muted-foreground break-all whitespace-pre-wrap select-all border border-border/50">
                    {JSON.stringify(result.vectorA, null, 2)}
                  </pre>
                )}
              </div>

              {/* Vector B Preview */}
              <div className="rounded-xl border border-border/70 bg-card p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="h-5 px-1.5 text-[10px] font-mono font-bold">
                      Vector B
                    </Badge>
                    <span className="text-xs text-muted-foreground truncate max-w-[220px] sm:max-w-xs">
                      {formatVectorPreview(result.vectorB, 5)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => handleCopyVector(result.vectorB, "B")}
                      className="h-6 text-[11px] gap-1 px-2"
                    >
                      {copiedB ? <Check className="size-3 text-emerald-700 dark:text-emerald-400" /> : <Copy className="size-3" />}
                      <span>{copiedB ? "Đã chép" : "Copy"}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => setShowFullVectorB(!showFullVectorB)}
                      className="h-6 text-[11px] gap-1 px-2"
                    >
                      {showFullVectorB ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
                      <span>{showFullVectorB ? "Thu gọn" : "Xem đủ"}</span>
                    </Button>
                  </div>
                </div>

                {/* Expanded Vector B */}
                {showFullVectorB && (
                  <pre className="max-h-36 overflow-y-auto rounded-lg bg-muted/60 p-2.5 font-mono text-[10px] leading-relaxed text-muted-foreground break-all whitespace-pre-wrap select-all border border-border/50">
                    {JSON.stringify(result.vectorB, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
