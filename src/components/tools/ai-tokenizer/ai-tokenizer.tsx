"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
Calculator,
Sparkles,
ChevronDown,Eraser,
Bot,Cpu,
type LucideIcon
} from "lucide-react";
import { toast } from "sonner";
import type { Tiktoken } from "js-tiktoken/lite";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
AI_MODELS,
TOKENIZER_PRESETS,
type TokenizerPreset,
type SupportedEncoding,
loadEncoder,
tokenizeText,
} from "@/lib/ai-tokenizer-utils";
import { TokenMetricsViewer } from "@/components/tools/ai-tokenizer/token-metrics-viewer";
import {
DropdownMenu,
DropdownMenuContent,
DropdownMenuItem,
DropdownMenuLabel,
DropdownMenuSeparator,
DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AITokenizerProps {
  icon?: LucideIcon;
}

export function AITokenizer({ icon: Icon = Calculator }: AITokenizerProps) {
  const { language } = useLanguage();

  const [inputText, setInputText] = useState(TOKENIZER_PRESETS[0].text);
  const [selectedModelId, setSelectedModelId] = useState<string>("gpt-4o");

  const selectedModel = useMemo(() => {
    return AI_MODELS.find((m) => m.id === selectedModelId) || AI_MODELS[0];
  }, [selectedModelId]);

  // The vocabulary for the selected model is downloaded on demand (see loadEncoder).
  const [loadedEncoder, setLoadedEncoder] = useState<{ encoding: SupportedEncoding; enc: Tiktoken } | null>(null);
  useEffect(() => {
    let cancelled = false;
    const encoding = selectedModel.encoding;
    loadEncoder(encoding).then((enc) => {
      if (!cancelled) setLoadedEncoder({ encoding, enc });
    });
    return () => {
      cancelled = true;
    };
  }, [selectedModel.encoding]);
  const encoder = loadedEncoder?.encoding === selectedModel.encoding ? loadedEncoder.enc : undefined;

  const tokenizeResult = useMemo(() => {
    return tokenizeText(inputText, selectedModel, encoder);
  }, [inputText, selectedModel, encoder]);

  // Line numbers sync for left editor
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const handleSyncScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const inputLines = useMemo(() => {
    if (!inputText) return [1];
    return inputText.split("\n").map((_, i) => i + 1);
  }, [inputText]);

  const handleApplyPreset = (preset: TokenizerPreset) => {
    setInputText(preset.text);
    toast.success(
      language === "vi"
        ? `Đã nạp mẫu "${preset.nameVi}"`
        : `Loaded preset "${preset.nameEn}"`
    );
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(text);
        toast.success(
          language === "vi"
            ? "Đã dán văn bản từ clipboard"
            : "Pasted text from clipboard"
        );
      }
    } catch {
      toast.error(
        language === "vi"
          ? "Không thể đọc từ clipboard"
          : "Cannot read clipboard"
      );
    }
  };

  const handleClear = () => {
    setInputText("");
    toast.info(language === "vi" ? "Đã xóa nội dung" : "Cleared input");
  };

  const handleCopyInput = async () => {
    if (!inputText) return;
    try {
      await navigator.clipboard.writeText(inputText);
      toast.success(
        language === "vi"
          ? "Đã sao chép văn bản vào clipboard"
          : "Copied input text to clipboard"
      );
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép." : "Cannot copy.");
    }
  };

  return (
    <ToolLayout
      title={
        language === "vi"
          ? "Đếm Token AI & Tính toán Chi phí API"
          : "AI Tokenizer & API Cost Calculator"
      }
      description={
        language === "vi"
          ? "Phân tích số lượng tokens thời gian thực theo chuẩn bộ mã hóa o200k_base (GPT-4o) và cl100k_base, hiển thị trực quan phân rã từ ngữ và ước tính chính xác chi phí API."
          : "Real-time token counting with o200k_base (GPT-4o) and cl100k_base encoders, visual word-to-token coloring, and accurate API cost estimation."
      }
      icon={Icon}
      actions={
        <>
          <ShareButton persistKey="ai-tokenizer"
            value={{ inputText, selectedModelId }}
            apply={(s) => {
              if (typeof s?.inputText === "string") setInputText(s.inputText);
              if (typeof s?.selectedModelId === "string") setSelectedModelId(s.selectedModelId);
            }}
          />
          {/* Model Selector Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5 font-medium" />}
            >
              <Bot className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{selectedModel.name}</span>
              <span className="text-[10px] text-muted-foreground font-mono">
                ({selectedModel.encoding})
              </span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {language === "vi" ? "Chọn Mô hình AI & Bộ mã hóa" : "Select Model & Encoding"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              {/* Group by Provider */}
              {(["OpenAI", "Anthropic", "Google", "DeepSeek"] as const).map((provider) => {
                const models = AI_MODELS.filter((m) => m.provider === provider);
                if (models.length === 0) return null;

                return (
                  <div key={provider} className="py-1">
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {provider}
                    </div>
                    {models.map((m) => {
                      const isSelected = m.id === selectedModelId;
                      return (
                        <DropdownMenuItem
                          key={m.id}
                          onClick={() => setSelectedModelId(m.id)}
                          className={`flex items-center justify-between py-1.5 cursor-pointer ${
                            isSelected ? "bg-emerald-500/10 font-bold" : ""
                          }`}
                        >
                          <div className="flex flex-col">
                            <span className="text-xs text-foreground">{m.name}</span>
                            <span className="text-[10px] text-muted-foreground font-mono">
                              ${m.inputCostPer1M.toFixed(2)}/1M in • {m.encoding}
                            </span>
                          </div>
                          {isSelected && (
                            <Badge variant="outline" className="h-4 px-1 text-[9px] border-emerald-500 text-emerald-700 dark:text-emerald-400">
                              Active
                            </Badge>
                          )}
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Quick Preset Buttons for 1-click test */}
          <div className="hidden xl:flex items-center gap-1.5">
            <Button
              variant="outline"
              size="xs"
              onClick={() => handleApplyPreset(TOKENIZER_PRESETS[0])}
              className="h-8 text-xs font-medium border-border/80 hover:border-emerald-500/50"
            >
              System Prompt
            </Button>
            <Button
              variant="outline"
              size="xs"
              onClick={() => handleApplyPreset(TOKENIZER_PRESETS[1])}
              className="h-8 text-xs font-medium border-border/80 hover:border-emerald-500/50"
            >
              Tiếng Việt
            </Button>
          </div>

          {/* Presets dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{language === "vi" ? "Mẫu văn bản" : "Presets"}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {language === "vi" ? "Chọn đoạn văn bản mẫu" : "Select Sample Text"}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {TOKENIZER_PRESETS.map((preset) => (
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

          {/* Clear */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={!inputText}
            className="h-8 px-2 text-muted-foreground hover:text-foreground"
            title="Xóa nội dung"
          >
            <Eraser className="size-3.5" />
          </Button>
        </>
      }
    >
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Left Column: Input Text Area */}
        <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
            <div className="flex items-center gap-2">
              <Cpu className="size-4 text-emerald-700 dark:text-emerald-400" />
              <span className="font-mono text-xs font-bold text-foreground">
                {language === "vi" ? "Văn bản đầu vào" : "Input Text / Code"}
              </span>
              <Badge
                variant="outline"
                className="h-4.5 px-1.5 font-mono text-[10px] font-semibold border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
              >
                {selectedModel.encoding}
              </Badge>
            </div>

            <div className="flex items-center gap-1.5">
              {inputText && (
                <span
                  className="hidden sm:inline font-mono text-[11px] text-muted-foreground mr-1"
                  suppressHydrationWarning
                >
                  {inputLines.length} {language === "vi" ? "dòng" : "lines"} •{" "}
                  {inputText.length.toLocaleString("en-US")}{" "}
                  {language === "vi" ? "ký tự" : "chars"}
                </span>
              )}

              <Button
                variant="ghost"
                size="xs"
                onClick={handlePaste}
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
              >
                {language === "vi" ? "Dán" : "Paste"}
              </Button>

              <Button
                variant="ghost"
                size="xs"
                onClick={handleCopyInput}
                disabled={!inputText}
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
              >
                {language === "vi" ? "Sao chép" : "Copy"}
              </Button>
            </div>
          </div>

          {/* Editor Area with Synced Line Numbers */}
          <div className="relative min-h-0 flex-1 overflow-hidden bg-background/50 flex">
            {/* Line numbers column */}
            <div
              ref={lineNumbersRef}
              aria-hidden="true"
              className="select-none shrink-0 py-3 pl-3 pr-3 text-right text-muted-foreground border-r border-border/50 font-mono bg-muted/10 text-[11px] overflow-hidden leading-relaxed"
            >
              {inputLines.map((num) => (
                <div key={num}>{num}</div>
              ))}
            </div>

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onScroll={handleSyncScroll}
              placeholder={
                language === "vi"
                  ? "Dán đoạn văn bản, câu lệnh prompt hoặc mã nguồn vào đây để đếm tokens và xem phân tách từ ngữ..."
                  : "Paste your text, system prompt, or source code here to count tokens and inspect word splits..."
              }
              spellCheck={false}
              className="min-w-0 flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
            />
          </div>
        </div>

        {/* Right Column: Metrics, Visual Tokenizer & Cost Panel */}
        <TokenMetricsViewer result={tokenizeResult} />
      </div>
    </ToolLayout>
  );
}
