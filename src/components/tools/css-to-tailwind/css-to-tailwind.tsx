"use client";

import { useMemo, useRef, useState } from "react";
import { AlertTriangle, Braces, Eraser, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/share-button";
import { useLanguage } from "@/components/language-provider";
import { convertCssToTailwind, type OutputFormat } from "@/lib/css-to-tailwind-utils";
import { TailwindOutputViewer } from "@/components/tools/css-to-tailwind/tailwind-output-viewer";

interface CssToTailwindProps {
  icon: LucideIcon;
}

const SAMPLE_CSS = `display: flex;
align-items: center;
justify-content: space-between;
padding: 16px 24px;
margin-bottom: 12px;
background-color: #ffffff;
border-radius: 8px;
border: 1px solid #e5e7eb;
font-size: 14px;
font-weight: 600;
color: #111827;`;

export function CssToTailwind({ icon }: CssToTailwindProps) {
  const { dict, language } = useLanguage();

  const [rawCss, setRawCss] = useState(SAMPLE_CSS);
  const [format, setFormat] = useState<OutputFormat>("classString");

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  function handleSyncScroll() {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }

  const inputLines = useMemo(() => {
    if (!rawCss) return [1];
    return rawCss.split("\n").map((_, i) => i + 1);
  }, [rawCss]);

  const result = useMemo(() => convertCssToTailwind(rawCss, language), [rawCss, language]);

  async function handlePasteClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRawCss(text);
        toast.success(language === "vi" ? "Đã dán CSS từ clipboard" : "Pasted CSS from clipboard");
      }
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  }

  function handleClear() {
    setRawCss("");
    toast.info(dict.common.clear);
  }

  const t = {
    title: language === "vi" ? "Chuyển đổi CSS sang Tailwind" : "CSS to Tailwind Converter",
    description:
      language === "vi"
        ? "Dán CSS thuần, nhận ngay class Tailwind CSS tương ứng — xử lý hoàn toàn trên trình duyệt."
        : "Paste raw CSS and instantly get the equivalent Tailwind utility classes — fully processed in your browser.",
    inputLabel: language === "vi" ? "CSS đầu vào" : "Raw CSS input",
    paste: language === "vi" ? "Dán từ clipboard" : "Paste from clipboard",
    placeholder:
      language === "vi"
        ? "Dán CSS vào đây (ví dụ: display: flex; padding: 16px;)..."
        : "Paste CSS here (e.g. display: flex; padding: 16px;)...",
    warningsTitle:
      language === "vi" ? "Một số thuộc tính dùng arbitrary value" : "Some properties fell back to arbitrary values",
  };

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="css-to-tailwind"
            value={{ rawCss, format }}
            apply={(s) => {
              if (typeof s?.rawCss === "string") setRawCss(s.rawCss);
              if (s?.format === "classString" || s?.format === "htmlElement" || s?.format === "jsxElement") setFormat(s.format);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="hidden sm:inline">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          <span className="font-mono">
            {result.declarationCount} {language === "vi" ? "thuộc tính" : "properties"}
          </span>
          <span className="font-mono">
            → {result.classes.length} {language === "vi" ? "class" : "classes"}
          </span>
          {result.warnings.length > 0 && (
            <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="size-3" />
              {result.warnings.length} arbitrary
            </span>
          )}
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* LEFT: CSS input */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            <div className="flex shrink-0 items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Braces className="size-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-xs font-semibold text-foreground">{t.inputLabel}</h3>
              </div>
              <Button
                variant="ghost"
                size="xs"
                onClick={handlePasteClipboard}
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
              >
                <span>{t.paste}</span>
              </Button>
            </div>

            <div className="relative min-h-[220px] flex-1 overflow-hidden rounded-lg border border-border/80 bg-background/70 focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
              <div className="flex h-full size-full">
                <div
                  ref={lineNumbersRef}
                  aria-hidden="true"
                  className="select-none shrink-0 py-3 pl-3 pr-2.5 text-right text-muted-foreground/35 border-r border-border/40 font-mono bg-muted/15 text-xs overflow-hidden"
                >
                  {inputLines.map((num) => (
                    <div key={num} className="leading-relaxed">
                      {num}
                    </div>
                  ))}
                </div>

                <textarea
                  ref={textareaRef}
                  value={rawCss}
                  onChange={(e) => setRawCss(e.target.value)}
                  onScroll={handleSyncScroll}
                  placeholder={t.placeholder}
                  spellCheck={false}
                  className="min-h-0 flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/45 outline-none overflow-auto"
                />
              </div>
            </div>

            {result.warnings.length > 0 && (
              <div className="shrink-0 max-h-[140px] overflow-auto rounded-md bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
                <p className="mb-1 flex items-center gap-1.5 font-semibold">
                  <AlertTriangle className="size-3.5 shrink-0" />
                  {t.warningsTitle}
                </p>
                <ul className="space-y-0.5 font-mono text-[11px] leading-relaxed">
                  {result.warnings.map((w, i) => (
                    <li key={i}>{w.message}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* RIGHT: Tailwind output */}
          <TailwindOutputViewer classes={result.classes} format={format} onSelectFormat={setFormat} />
        </div>
      </div>
    </ToolLayout>
  );
}
