"use client";

import { useMemo, useRef, useState } from "react";
import { Eraser, FileUp, Image as ImageIcon, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { convertSvgToComponent, DEFAULT_CONVERT_OPTIONS, type ConvertOptions } from "@/lib/svg-to-tsx-utils";
import { TsxOutputViewer } from "@/components/tools/svg-to-tsx/tsx-output-viewer";

interface SvgToTsxProps {
  icon: LucideIcon;
}

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 2l9 4.5v9L12 22l-9-4.5v-9L12 2z" />
  <path d="M12 8v8" />
  <path d="M8 10l4-2 4 2" />
</svg>`;

export function SvgToTsx({ icon }: SvgToTsxProps) {
  const { dict, language } = useLanguage();

  const [rawSvg, setRawSvg] = useState(SAMPLE_SVG);
  const [options, setOptions] = useState<ConvertOptions>(DEFAULT_CONVERT_OPTIONS);
  const [isDragging, setIsDragging] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  function handleSyncScroll() {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }

  const inputLines = useMemo(() => (rawSvg ? rawSvg.split("\n").map((_, i) => i + 1) : [1]), [rawSvg]);

  const result = useMemo(() => convertSvgToComponent(rawSvg, options, language), [rawSvg, options, language]);

  function updateOption<K extends keyof ConvertOptions>(key: K, value: ConvertOptions[K]) {
    setOptions((prev) => ({ ...prev, [key]: value }));
  }

  function loadSvgFile(file: File) {
    if (!file.name.toLowerCase().endsWith(".svg") && file.type !== "image/svg+xml") {
      toast.error(language === "vi" ? "Chỉ hỗ trợ tệp .svg" : "Only .svg files are supported");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setRawSvg(String(reader.result ?? ""));
      toast.success(language === "vi" ? `Đã tải ${file.name}` : `Loaded ${file.name}`);
    };
    reader.onerror = () => toast.error(language === "vi" ? "Không thể đọc tệp" : "Failed to read file");
    reader.readAsText(file);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadSvgFile(file);
  }

  async function handlePasteClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRawSvg(text);
        toast.success(language === "vi" ? "Đã dán SVG từ clipboard" : "Pasted SVG from clipboard");
      }
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  }

  function handleClear() {
    setRawSvg("");
    toast.info(dict.common.clear);
  }

  const t = {
    title: language === "vi" ? "Chuyển đổi SVG sang React Component" : "SVG to React Component",
    description:
      language === "vi"
        ? "Dán mã SVG, nhận ngay component React/TSX có kiểu dữ liệu đầy đủ — xử lý hoàn toàn trên trình duyệt."
        : "Paste SVG markup and get a fully typed React/TSX component — fully processed in your browser.",
    inputLabel: language === "vi" ? "Mã SVG đầu vào" : "Raw SVG input",
    paste: language === "vi" ? "Dán" : "Paste",
    dropHint: language === "vi" ? "Hoặc kéo-thả tệp .svg vào đây" : "or drag & drop a .svg file here",
    typescript: language === "vi" ? "TypeScript (Thêm interface props)" : "TypeScript (add props interface)",
    reactNative: language === "vi" ? "React Native (react-native-svg)" : "React Native (react-native-svg)",
    stripXmlns: language === "vi" ? "Xóa XML namespace (xmlns)" : "Strip XML namespace (xmlns)",
    componentName: language === "vi" ? "Tên Component" : "Component name",
  };

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="svg-to-tsx"
            value={{ rawSvg, options }}
            apply={(s) => {
              if (typeof s?.rawSvg === "string") setRawSvg(s.rawSvg);
              if (s?.options && typeof s.options === "object") setOptions((o) => ({ ...o, ...s.options }));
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
          <span className="font-mono">{inputLines.length} {language === "vi" ? "dòng" : "lines"}</span>
          {result.error ? (
            <span className="text-destructive font-medium">{language === "vi" ? "Lỗi cú pháp" : "Syntax error"}</span>
          ) : result.code ? (
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              {language === "vi" ? "Đã chuyển đổi" : "Converted"}
            </span>
          ) : null}
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
        {/* Toolbar */}
        <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-border bg-card/40 px-3 py-2">
          <label className="flex items-center gap-1.5 text-xs font-medium text-foreground cursor-pointer">
            <Checkbox
              checked={options.typescript}
              onCheckedChange={(checked) => updateOption("typescript", checked === true)}
            />
            {t.typescript}
          </label>
          <label className="flex items-center gap-1.5 text-xs font-medium text-foreground cursor-pointer">
            <Checkbox
              checked={options.reactNative}
              onCheckedChange={(checked) => updateOption("reactNative", checked === true)}
            />
            {t.reactNative}
          </label>
          <label className="flex items-center gap-1.5 text-xs font-medium text-foreground cursor-pointer">
            <Checkbox
              checked={options.stripXmlns}
              onCheckedChange={(checked) => updateOption("stripXmlns", checked === true)}
            />
            {t.stripXmlns}
          </label>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">{t.componentName}</span>
            <input
              type="text"
              value={options.componentName}
              onChange={(e) => updateOption("componentName", e.target.value)}
              spellCheck={false}
              className="h-7 w-32 rounded-md border border-input bg-transparent px-2 font-mono text-xs outline-none focus:border-ring focus:ring-1 focus:ring-ring/30"
            />
          </div>
        </div>

        {/* 2-column split */}
        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* LEFT: SVG input */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            <div className="flex shrink-0 items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <ImageIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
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

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={cn(
                "relative min-h-[220px] flex-1 overflow-hidden rounded-lg border bg-background/70 transition-all",
                isDragging
                  ? "border-emerald-500 ring-2 ring-emerald-500/30"
                  : "border-border/80 focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20"
              )}
            >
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
                  value={rawSvg}
                  onChange={(e) => setRawSvg(e.target.value)}
                  onScroll={handleSyncScroll}
                  spellCheck={false}
                  placeholder="<svg>...</svg>"
                  className="min-h-0 flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/45 outline-none overflow-auto"
                />
              </div>

              {isDragging && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-emerald-500/10">
                  <div className="flex items-center gap-2 rounded-lg bg-background px-4 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shadow-lg">
                    <FileUp className="size-4" />
                    {t.dropHint}
                  </div>
                </div>
              )}
            </div>

            <p className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground">
              <FileUp className="size-3" />
              {t.dropHint}
            </p>
          </div>

          {/* RIGHT: TSX output */}
          <TsxOutputViewer code={result.code} error={result.error} componentName={options.componentName} />
        </div>
      </div>
    </ToolLayout>
  );
}
