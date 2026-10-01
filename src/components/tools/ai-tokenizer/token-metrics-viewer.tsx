"use client";

import { useState } from "react";
import {
  Coins,
  Layers,
  Copy,
  Check,
  Code2,
  TableProperties,
  Sparkles,
  ExternalLink,
  Info,
  DollarSign,
  TrendingDown,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
  type TokenizeResult,
  AI_MODELS,
  TOKEN_COLOR_PALETTES,
  formatCost,
} from "@/lib/ai-tokenizer-utils";

interface TokenMetricsViewerProps {
  result: TokenizeResult;
}

export function TokenMetricsViewer({ result }: TokenMetricsViewerProps) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<"visual" | "raw" | "comparison" | "table">("visual");
  const [copiedTokens, setCopiedTokens] = useState(false);
  const [hoveredToken, setHoveredToken] = useState<number | null>(null);

  const {
    tokenCount,
    charCount,
    wordCount,
    charsPerToken,
    model,
    inputCost,
    outputCost,
    costPer1kRequests,
    visualTokens,
    tokens,
  } = result;

  // Context window percentage
  const contextPct = model.contextWindow > 0
    ? Math.min(100, Math.round((tokenCount / model.contextWindow) * 10000) / 100)
    : 0;

  const handleCopyTokenIds = async () => {
    if (tokens.length === 0) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(tokens));
      setCopiedTokens(true);
      setTimeout(() => setCopiedTokens(false), 2000);
      toast.success(
        language === "vi"
          ? "Đã sao chép mảng Token IDs!"
          : "Copied Token IDs array!"
      );
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép." : "Cannot copy.");
    }
  };

  const handleCopySingleToken = async (id: number) => {
    try {
      await navigator.clipboard.writeText(id.toString());
      toast.success(`Đã sao chép Token ID: ${id}`);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
      {/* Top Header & View Tabs */}
      <div className="flex shrink-0 flex-wrap items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2 gap-2">
        <div className="flex items-center gap-2">
          <Coins className="size-4 text-emerald-600 dark:text-emerald-400" />
          <span className="font-mono text-xs font-bold text-foreground">
            {language === "vi" ? "Chỉ số & Chi phí Token" : "Token Metrics & Cost"}
          </span>
          <Badge
            variant="outline"
            className="h-4.5 px-1.5 font-mono text-[10px] font-semibold border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          >
            {model.name}
          </Badge>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 bg-background/80 p-0.5 rounded-lg border border-border/70 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab("visual")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "visual"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {language === "vi" ? "Trực quan hóa" : "Visual Tokens"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("raw")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "raw"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {language === "vi" ? "Mảng ID" : "Raw IDs"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("comparison")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "comparison"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {language === "vi" ? "Bảng giá đa mô hình" : "Cost Comparison"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("table")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "table"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {language === "vi" ? "Bảng chi tiết" : "Tokens Table"}
          </button>
        </div>
      </div>

      {/* Prominent Stat Grid */}
      <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3.5 border-b border-border/60 bg-background/40">
        {/* Token Count */}
        <div className="rounded-xl border border-border/70 bg-card p-3 space-y-1">
          <span className="text-[11px] font-medium text-muted-foreground block">
            {language === "vi" ? "Số lượng Tokens" : "Tokens Count"}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black font-mono tracking-tight text-emerald-600 dark:text-emerald-400">
              {tokenCount.toLocaleString("en-US")}
            </span>
            <span className="text-[10px] text-muted-foreground font-mono">tokens</span>
          </div>
        </div>

        {/* Character & Word Count */}
        <div className="rounded-xl border border-border/70 bg-card p-3 space-y-1">
          <span className="text-[11px] font-medium text-muted-foreground block">
            {language === "vi" ? "Ký tự / Từ" : "Characters / Words"}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold font-mono tracking-tight text-foreground">
              {charCount.toLocaleString("en-US")}
            </span>
            <span className="text-[10px] text-muted-foreground font-mono">
              chars ({wordCount} words)
            </span>
          </div>
        </div>

        {/* Chars per Token Ratio */}
        <div className="rounded-xl border border-border/70 bg-card p-3 space-y-1">
          <span className="text-[11px] font-medium text-muted-foreground block">
            {language === "vi" ? "Tỉ lệ nén" : "Chars / Token Ratio"}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold font-mono tracking-tight text-foreground">
              ~{charsPerToken}
            </span>
            <span className="text-[10px] text-muted-foreground font-mono">chars/token</span>
          </div>
        </div>

        {/* Estimated Input Cost */}
        <div className="rounded-xl border border-border/70 bg-card p-3 space-y-1">
          <span className="text-[11px] font-medium text-muted-foreground block">
            {language === "vi" ? "Chi phí Input ước tính" : "Estimated Input Cost"}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400">
              {formatCost(inputCost)}
            </span>
            <span className="text-[10px] text-muted-foreground font-mono">USD</span>
          </div>
        </div>
      </div>

      {/* Context Window Usage Bar */}
      {tokenCount > 0 && (
        <div className="shrink-0 px-3.5 py-2 border-b border-border/50 bg-muted/20 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-muted-foreground text-[11px]">
            <span>
              {language === "vi" ? "Sử dụng Context Window:" : "Context Window Usage:"}
            </span>
            <span className="font-mono font-bold text-foreground">
              {tokenCount.toLocaleString("en-US")} / {model.contextWindow.toLocaleString("en-US")} ({contextPct}%)
            </span>
          </div>
          <div className="w-36 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${Math.max(1, contextPct)}%` }}
            />
          </div>
        </div>
      )}

      {/* Main Tab Content View */}
      <div className="relative min-h-0 flex-1 overflow-y-auto p-4">
        {tokenCount === 0 ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center p-6 text-center text-muted-foreground">
            <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <Coins className="size-6 text-emerald-500/50" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              {language === "vi"
                ? "Dán văn bản để phân tích Token và ước tính chi phí"
                : "Paste text to analyze tokens and estimate API costs"}
            </h4>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground leading-relaxed">
              {language === "vi"
                ? "Hỗ trợ tách từ BPE trực quan, bảng giá theo thời gian thực của GPT-4o, Claude 3.5 và Gemini 1.5."
                : "Interactive BPE visual tokenizer with real-time pricing for GPT-4o, Claude 3.5, and Gemini 1.5."}
            </p>
          </div>
        ) : activeTab === "visual" ? (
          /* TAB 1: Visual Tokenizer (Alternating Pastel Backgrounds) */
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                {language === "vi"
                  ? "Mỗi khối màu đại diện cho 1 Token riêng biệt (Nhấp để chép ID):"
                  : "Each colored block represents an individual Token (Click to copy ID):"}
              </span>
              <Button
                variant="ghost"
                size="xs"
                onClick={handleCopyTokenIds}
                className="h-6 text-[11px] gap-1"
              >
                {copiedTokens ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                <span>{copiedTokens ? "Đã sao chép" : "Sao chép toàn bộ ID"}</span>
              </Button>
            </div>

            {/* Alternating Color Tokens Container */}
            <div className="rounded-xl border border-border/80 bg-background/90 p-4 font-mono text-xs leading-loose tracking-wide break-words select-text">
              {visualTokens.map((t, idx) => {
                const palette = TOKEN_COLOR_PALETTES[idx % TOKEN_COLOR_PALETTES.length];
                const isHovered = hoveredToken === idx;

                return (
                  <span
                    key={idx}
                    onClick={() => handleCopySingleToken(t.id)}
                    onMouseEnter={() => setHoveredToken(idx)}
                    onMouseLeave={() => setHoveredToken(null)}
                    title={`Token #${t.index}\nID: ${t.id}\nHex: ${t.hex}\nBytes: [${t.bytes.join(", ")}]\nNhấp để sao chép ID`}
                    className={`inline-block px-1 py-0.5 mx-0.5 rounded-md border transition-all cursor-pointer select-text ${palette.bg} ${palette.text} ${palette.border} ${
                      isHovered ? "ring-2 ring-emerald-500 scale-105 z-10" : ""
                    }`}
                  >
                    {t.text === "\n" ? (
                      <span className="text-[10px] opacity-70">↵\n</span>
                    ) : t.text === " " ? (
                      <span className="opacity-40">·</span>
                    ) : t.text ? (
                      t.text
                    ) : (
                      <span className="text-[9px] opacity-50 font-sans">
                        &lt;{t.hex}&gt;
                      </span>
                    )}
                  </span>
                );
              })}
            </div>

            {/* Hovered Token Metadata Strip */}
            {hoveredToken !== null && visualTokens[hoveredToken] && (
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs font-mono text-muted-foreground animate-in fade-in-0">
                <span className="font-bold text-foreground">
                  Token #{visualTokens[hoveredToken].index}:
                </span>
                <span>ID: <strong className="text-emerald-600 dark:text-emerald-400">{visualTokens[hoveredToken].id}</strong></span>
                <span>Bytes: [{visualTokens[hoveredToken].bytes.join(", ")}]</span>
                <span>Hex: {visualTokens[hoveredToken].hex}</span>
                <span className="text-[11px] text-muted-foreground/80 font-sans italic ml-auto">
                  (Nhấp chuột vào token để sao chép ID)
                </span>
              </div>
            )}
          </div>
        ) : activeTab === "raw" ? (
          /* TAB 2: Raw Token IDs Array */
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {language === "vi"
                  ? `Mảng ${tokens.length} số nguyên Token IDs (JSON Format):`
                  : `Array of ${tokens.length} integer Token IDs (JSON Format):`}
              </span>
              <Button
                variant="outline"
                size="xs"
                onClick={handleCopyTokenIds}
                className="h-7 text-xs gap-1.5"
              >
                {copiedTokens ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                <span>{copiedTokens ? "Đã sao chép!" : "Sao chép JSON"}</span>
              </Button>
            </div>
            <pre className="max-h-96 overflow-y-auto rounded-xl border border-border/70 bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground break-all whitespace-pre-wrap select-all">
              {JSON.stringify(tokens, null, 2)}
            </pre>
          </div>
        ) : activeTab === "comparison" ? (
          /* TAB 3: Multi-Model Cost Comparison Table */
          <div className="space-y-4">
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
              <TrendingDown className="size-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <p>
                {language === "vi"
                  ? `Bảng so sánh chi phí cho cùng đoạn văn bản này (${tokenCount.toLocaleString("en-US")} tokens) trên các mô hình AI phổ biến nhất hiện nay:`
                  : `Cost comparison for this exact prompt (${tokenCount.toLocaleString("en-US")} tokens) across major AI models:`}
              </p>
            </div>

            <div className="rounded-xl border border-border/70 overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-muted/50 border-b border-border/60 text-muted-foreground font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Mô hình AI</th>
                    <th className="py-2.5 px-3">Nhà cung cấp</th>
                    <th className="py-2.5 px-3 text-right">Giá Input / 1M</th>
                    <th className="py-2.5 px-3 text-right">Chi phí đoạn này</th>
                    <th className="py-2.5 px-3 text-right">1,000 lượt gọi</th>
                    <th className="py-2.5 px-3 text-right hidden sm:table-cell">Context</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono">
                  {AI_MODELS.map((m) => {
                    const thisInputCost = (tokenCount / 1_000_000) * m.inputCostPer1M;
                    const this1kCost = thisInputCost * 1_000;
                    const isCurrent = m.id === model.id;

                    return (
                      <tr
                        key={m.id}
                        className={`hover:bg-muted/30 transition-colors ${
                          isCurrent ? "bg-emerald-500/10 font-bold" : ""
                        }`}
                      >
                        <td className="py-2 px-3 font-sans font-medium text-foreground flex items-center gap-1.5">
                          <span>{m.name}</span>
                          {isCurrent && (
                            <Badge variant="outline" className="h-4 px-1 text-[9px] border-emerald-500 text-emerald-600">
                              Đang chọn
                            </Badge>
                          )}
                        </td>
                        <td className="py-2 px-3 font-sans text-muted-foreground">
                          {m.provider}
                        </td>
                        <td className="py-2 px-3 text-right text-muted-foreground">
                          ${m.inputCostPer1M.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 text-right font-bold text-foreground">
                          {formatCost(thisInputCost)}
                        </td>
                        <td className="py-2 px-3 text-right text-emerald-600 dark:text-emerald-400">
                          {formatCost(this1kCost)}
                        </td>
                        <td className="py-2 px-3 text-right text-muted-foreground hidden sm:table-cell">
                          {(m.contextWindow / 1000).toFixed(0)}k
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* TAB 4: Tokens Table */
          <div className="space-y-3">
            <div className="rounded-xl border border-border/70 overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-muted/50 border-b border-border/60 text-muted-foreground font-semibold">
                  <tr>
                    <th className="py-2.5 px-3 w-16">#</th>
                    <th className="py-2.5 px-3 w-28">Token ID</th>
                    <th className="py-2.5 px-3">Chuỗi văn bản (Token Text)</th>
                    <th className="py-2.5 px-3 text-right w-24">Bytes</th>
                    <th className="py-2.5 px-3 text-right w-36">Hexadecimal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono text-xs">
                  {visualTokens.slice(0, 300).map((t, idx) => (
                    <tr key={idx} className="hover:bg-muted/30 transition-colors">
                      <td className="py-1.5 px-3 text-muted-foreground">{t.index}</td>
                      <td className="py-1.5 px-3 font-bold text-emerald-600 dark:text-emerald-400">
                        {t.id}
                      </td>
                      <td className="py-1.5 px-3 font-sans text-foreground">
                        <span className="bg-muted/80 px-1 py-0.5 rounded border border-border/60 font-mono text-xs">
                          {t.text || `<empty>`}
                        </span>
                      </td>
                      <td className="py-1.5 px-3 text-right text-muted-foreground">
                        {t.bytes.length}
                      </td>
                      <td className="py-1.5 px-3 text-right text-muted-foreground text-[11px]">
                        {t.hex}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {visualTokens.length > 300 && (
              <p className="text-center text-xs text-muted-foreground italic">
                Hiển thị 300 / {visualTokens.length} tokens đầu tiên để tối ưu hiệu năng hiển thị.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
