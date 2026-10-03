"use client";

import { useState,useCallback,useEffect } from "react";
import {
Check,
Copy,
Download,Hash,
RefreshCw
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
type UuidVersion,
type UuidFormatOptions,
generateBatchIdentifiers,
} from "@/lib/uuid-hash-utils";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";

const QUICK_COUNTS = [1, 5, 10, 25, 50, 100];

export function UuidGeneratorTab() {
  const { language } = useLanguage();

  const [version, setVersion] = useState<UuidVersion>("v4");
  const [count, setCount] = useState<number>(5);
  const [options, setOptions] = useState<UuidFormatOptions>({
    uppercase: false,
    noHyphens: false,
    braces: false,
  });

  const [identifiers, setIdentifiers] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  // Generate batch
  const handleGenerate = useCallback(() => {
    const list = generateBatchIdentifiers(count, version, options);
    setIdentifiers(list);
  }, [count, version, options]);

  // Initial generation
  // Deferred a tick: identifiers are random, so they must be generated client-side after hydration.
  useEffect(() => {
    const id = setTimeout(handleGenerate, 0);
    return () => clearTimeout(id);
  }, [handleGenerate]);

  // Copy single item
  const handleCopySingle = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      toast.success(
        language === "vi" ? "Đã sao chép định danh" : "Copied identifier"
      );
      setTimeout(() => setCopiedIndex(null), 1500);
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép" : "Failed to copy");
    }
  };

  // Copy all items
  const handleCopyAll = async () => {
    if (identifiers.length === 0) return;
    try {
      await navigator.clipboard.writeText(identifiers.join("\n"));
      setCopiedAll(true);
      toast.success(
        language === "vi"
          ? `Đã sao chép ${identifiers.length} định danh vào clipboard`
          : `Copied ${identifiers.length} identifiers to clipboard`
      );
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép" : "Failed to copy");
    }
  };

  // Download list as .txt
  const handleDownload = () => {
    if (identifiers.length === 0) return;
    try {
      const content = identifiers.join("\n");
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${version}-list-${identifiers.length}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(
        language === "vi" ? "Đã tải file danh sách về máy" : "Downloaded identifiers list"
      );
    } catch {
      toast.error(language === "vi" ? "Không thể tải file" : "Failed to download");
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
      {/* Controls & Configuration Card */}
      <div className="flex flex-col gap-3 rounded-xl border border-input bg-card/60 p-3 shadow-xs shrink-0">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          {/* Version Selector Tabs */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-foreground mr-1">
              {language === "vi" ? "Phiên bản:" : "Format:"}
            </span>
            <div className="inline-flex rounded-lg border border-border/80 bg-muted/50 p-1 text-xs shadow-2xs">
              <button
                type="button"
                onClick={() => setVersion("v4")}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-all cursor-pointer text-xs",
                  version === "v4"
                    ? "bg-card text-foreground shadow-xs border border-border/80 text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                <span>UUID v4</span>
                <Badge variant="outline" className="text-[10px] py-0 px-1 font-mono font-normal">
                  Random
                </Badge>
              </button>

              <button
                type="button"
                onClick={() => setVersion("v7")}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-all cursor-pointer text-xs",
                  version === "v7"
                    ? "bg-card text-foreground shadow-xs border border-border/80 text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                <span>UUID v7</span>
                <Badge variant="outline" className="text-[10px] py-0 px-1 font-mono font-normal">
                  Time-Ordered
                </Badge>
              </button>

              <button
                type="button"
                onClick={() => setVersion("ulid")}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-all cursor-pointer text-xs",
                  version === "ulid"
                    ? "bg-card text-foreground shadow-xs border border-border/80 text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                <span>ULID</span>
                <Badge variant="outline" className="text-[10px] py-0 px-1 font-mono font-normal">
                  Base32
                </Badge>
              </button>
            </div>
          </div>

          {/* Quick Generate Action */}
          <div className="flex items-center gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={handleGenerate}
              className="gap-1.5 bg-emerald-700 hover:bg-emerald-700 text-white shadow-xs font-semibold"
            >
              <RefreshCw className="size-3.5" />
              <span>{language === "vi" ? "Tạo mới" : "Generate"}</span>
            </Button>
          </div>
        </div>

        {/* Quantity & Formatting Options */}
        <div className="flex items-center justify-between gap-4 pt-2 border-t border-border/40 flex-wrap text-xs">
          {/* Quantity Controls */}
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground whitespace-nowrap">
              {language === "vi" ? "Số lượng (1–500):" : "Quantity (1–500):"}
            </span>
            <input
              type="number"
              aria-label={language === "vi" ? "Số lượng" : "Quantity"}
              min={1}
              max={500}
              value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(500, parseInt(e.target.value) || 1)))}
              className="h-7 w-16 rounded border border-input bg-background/80 px-2 font-mono text-xs font-bold text-foreground outline-none focus:border-emerald-500/60"
            />
            {/* Quick Count pills */}
            <div className="flex items-center gap-1">
              {QUICK_COUNTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setCount(q)}
                  className={cn(
                    "h-6 px-1.5 rounded text-[11px] font-mono transition-colors cursor-pointer",
                    count === q
                      ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-500/30"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Formatting Checkboxes */}
          <div className="flex items-center gap-4 flex-wrap select-none text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer hover:text-foreground text-muted-foreground">
              <input
                type="checkbox"
                checked={options.uppercase}
                onChange={(e) => setOptions({ ...options, uppercase: e.target.checked })}
                className="size-3.5 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
              />
              <span>{language === "vi" ? "Chữ hoa (UPPERCASE)" : "Uppercase"}</span>
            </label>

            {version !== "ulid" && (
              <label className="flex items-center gap-1.5 cursor-pointer hover:text-foreground text-muted-foreground">
                <input
                  type="checkbox"
                  checked={options.noHyphens}
                  onChange={(e) => setOptions({ ...options, noHyphens: e.target.checked })}
                  className="size-3.5 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                />
                <span>{language === "vi" ? "Bỏ dấu gạch ngang (-)" : "No Hyphens"}</span>
              </label>
            )}

            <label className="flex items-center gap-1.5 cursor-pointer hover:text-foreground text-muted-foreground">
              <input
                type="checkbox"
                checked={options.braces}
                onChange={(e) => setOptions({ ...options, braces: e.target.checked })}
                className="size-3.5 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
              />
              <span>{language === "vi" ? "Dấu ngoặc nhọn {…}" : "Braces {…}"}</span>
            </label>
          </div>
        </div>
      </div>

      {/* Output Results Container */}
      <div className="flex h-full min-h-0 flex-1 flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs overflow-hidden">
        {/* Output Header */}
        <div className="flex items-center justify-between gap-2 px-1 shrink-0">
          <div className="flex items-center gap-2">
            <Hash className="size-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-xs font-semibold text-foreground">
              {language === "vi" ? "Danh sách định danh được tạo" : "Generated Identifiers"}
            </h3>
            <Badge variant="outline" className="font-mono text-[10px] bg-muted/60">
              {identifiers.length} {language === "vi" ? "mã" : "items"}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="xs"
              onClick={handleCopyAll}
              className="h-7 gap-1 text-xs"
            >
              {copiedAll ? (
                <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
              ) : (
                <Copy className="size-3" />
              )}
              <span>{copiedAll ? (language === "vi" ? "Đã chép" : "Copied") : (language === "vi" ? "Sao chép tất cả" : "Copy All")}</span>
            </Button>

            <Button
              variant="ghost"
              size="xs"
              onClick={handleDownload}
              className="h-7 gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <Download className="size-3" />
              <span className="hidden sm:inline">{language === "vi" ? "Tải .txt" : "Download .txt"}</span>
            </Button>
          </div>
        </div>

        {/* Identifiers List */}
        <div className="relative min-h-0 flex-1 overflow-auto rounded-lg border border-border/80 bg-background/80">
          <div className="divide-y divide-border/30">
            {identifiers.map((item, idx) => (
              <div
                key={idx}
                className="group flex items-center justify-between px-3 py-1.5 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center gap-3 overflow-hidden min-w-0">
                  <span className="w-8 shrink-0 text-right font-mono text-[11px] text-muted-foreground/40 select-none">
                    {idx + 1}
                  </span>
                  <span className="font-mono text-xs font-medium text-foreground truncate select-all">
                    {item}
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => handleCopySingle(item, idx)}
                  className="h-6 w-6 p-0 text-muted-foreground group-hover:text-foreground opacity-60 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                  title={language === "vi" ? "Sao chép mã này" : "Copy this identifier"}
                >
                  {copiedIndex === idx ? (
                    <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
