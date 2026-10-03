"use client";

import { useMemo, useState } from "react";
import { AlertCircle, ArrowLeftRight, Copy, Download, Eraser, FileCode2, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { convertData, DATA_FORMATS, type DataFormat } from "@/lib/data-format-utils";

interface DataFormatConverterProps {
  icon: LucideIcon;
}

const SAMPLE_JSON = `{
  "name": "devforge",
  "version": "1.2.0",
  "private": true,
  "server": {
    "host": "localhost",
    "port": 3000
  },
  "tags": ["nextjs", "typescript", "tailwind"]
}`;

const FORMAT_LABEL: Record<DataFormat, string> = { json: "JSON", yaml: "YAML", toml: "TOML" };
const FILE_EXT: Record<DataFormat, string> = { json: "json", yaml: "yaml", toml: "toml" };
const MIME: Record<DataFormat, string> = {
  json: "application/json",
  yaml: "application/yaml",
  toml: "application/toml",
};

function sampleFor(format: DataFormat): string {
  if (format === "json") return SAMPLE_JSON;
  const converted = convertData(SAMPLE_JSON, "json", format);
  return converted.ok ? converted.output : "";
}

interface FormatTabsProps {
  value: DataFormat;
  onChange: (format: DataFormat) => void;
  label: string;
}

function FormatTabs({ value, onChange, label }: FormatTabsProps) {
  return (
    <div role="tablist" aria-label={label} className="flex items-center gap-1 rounded-lg border border-border bg-muted/30 p-0.5">
      {DATA_FORMATS.map((format) => (
        <button
          key={format}
          type="button"
          role="tab"
          aria-selected={value === format}
          onClick={() => onChange(format)}
          className={cn(
            "rounded-md px-3 py-1 text-xs font-semibold transition-colors",
            value === format
              ? "bg-background text-emerald-700 shadow-xs dark:text-emerald-400"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {FORMAT_LABEL[format]}
        </button>
      ))}
    </div>
  );
}

export function DataFormatConverter({ icon }: DataFormatConverterProps) {
  const { dict, language } = useLanguage();
  const isVi = language === "vi";

  const [from, setFrom] = useState<DataFormat>("json");
  const [to, setTo] = useState<DataFormat>("yaml");
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<2 | 4>(2);

  const result = useMemo(() => convertData(input, from, to, indent), [input, from, to, indent]);
  const output = result.ok ? result.output : "";

  const t = {
    title: isVi ? "Chuyển đổi JSON ↔ YAML ↔ TOML" : "JSON ↔ YAML ↔ TOML Converter",
    description: isVi
      ? "Chuyển đổi qua lại giữa JSON, YAML và TOML ngay trên trình duyệt — không gửi dữ liệu đi đâu."
      : "Convert between JSON, YAML and TOML right in your browser — nothing is uploaded.",
    from: isVi ? "Định dạng nguồn" : "Source format",
    to: isVi ? "Định dạng đích" : "Target format",
    input: isVi ? "Đầu vào" : "Input",
    output: isVi ? "Kết quả" : "Output",
    swap: isVi ? "Đổi chiều" : "Swap",
    sample: isVi ? "Dữ liệu mẫu" : "Sample",
    indent: isVi ? "Thụt lề" : "Indent",
    copy: isVi ? "Sao chép" : "Copy",
    download: isVi ? "Tải xuống" : "Download",
    parseError: isVi ? "Lỗi phân tích cú pháp" : "Parse error",
    sameFormat: isVi ? "Định dạng nguồn và đích giống nhau — nội dung chỉ được định dạng lại." : "Source and target are the same — content is just re-formatted.",
  };

  function handleSwap() {
    if (result.ok && output) setInput(output);
    setFrom(to);
    setTo(from);
  }

  function handleCopy() {
    if (!output) return;
    navigator.clipboard
      .writeText(output)
      .then(() => toast.success(dict.common.copiedToast))
      .catch(() => toast.error(dict.common.copyErrorToast));
  }

  function handleDownload() {
    if (!output) return;
    const url = URL.createObjectURL(new Blob([output], { type: MIME[to] }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `converted.${FILE_EXT[to]}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="data-format-converter"
            value={{ from, to, input, indent }}
            apply={(s) => {
              if (s?.from === "json" || s?.from === "yaml" || s?.from === "toml") setFrom(s.from);
              if (s?.to === "json" || s?.to === "yaml" || s?.to === "toml") setTo(s.to);
              if (typeof s?.input === "string") setInput(s.input);
              if (s?.indent === 2 || s?.indent === 4) setIndent(s.indent);
            }}
          />
          <Button variant="outline" size="sm" onClick={handleSwap} className="gap-1.5">
            <ArrowLeftRight className="size-3.5" />
            <span className="hidden sm:inline">{t.swap}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setInput("")}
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
            {FORMAT_LABEL[from]} → {FORMAT_LABEL[to]}
          </span>
          {input.trim() &&
            (result.ok ? (
              <span className="font-medium text-emerald-600 dark:text-emerald-400">{isVi ? "Hợp lệ" : "Valid"}</span>
            ) : (
              <span className="font-medium text-destructive">{t.parseError}</span>
            ))}
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-hidden p-4">
        <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-border bg-card/40 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">{t.from}</span>
            <FormatTabs value={from} onChange={setFrom} label={t.from} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">{t.to}</span>
            <FormatTabs value={to} onChange={setTo} label={t.to} />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">{t.indent}</span>
            {([2, 4] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setIndent(n)}
                className={cn(
                  "rounded-md border px-2 py-0.5 font-mono text-xs transition-colors",
                  indent === n
                    ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {from === to && <p className="shrink-0 text-[11px] text-muted-foreground">{t.sameFormat}</p>}

        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="flex min-h-[220px] flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            <div className="flex shrink-0 items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <FileCode2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                {t.input} · {FORMAT_LABEL[from]}
              </h3>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setInput(sampleFor(from))}
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
              >
                {t.sample}
              </Button>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder={FORMAT_LABEL[from]}
              className="min-h-0 flex-1 resize-none rounded-lg border border-border/80 bg-background/70 p-3 font-mono text-xs leading-relaxed outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </section>

          <section className="flex min-h-[220px] flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
            <div className="flex shrink-0 items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <FileCode2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                {t.output} · {FORMAT_LABEL[to]}
              </h3>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="xs" onClick={handleCopy} disabled={!output} className="h-7 gap-1 text-xs">
                  <Copy className="size-3" />
                  {t.copy}
                </Button>
                <Button variant="ghost" size="xs" onClick={handleDownload} disabled={!output} className="h-7 gap-1 text-xs">
                  <Download className="size-3" />
                  {t.download}
                </Button>
              </div>
            </div>
            {result.ok ? (
              <textarea
                readOnly
                value={output}
                spellCheck={false}
                className="min-h-0 flex-1 resize-none rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-xs leading-relaxed outline-none"
              />
            ) : (
              <div className="flex min-h-0 flex-1 items-start gap-2 overflow-auto rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-destructive">{t.parseError}</p>
                  <pre className="mt-1 whitespace-pre-wrap break-words font-mono text-xs text-destructive">{result.error}</pre>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </ToolLayout>
  );
}
