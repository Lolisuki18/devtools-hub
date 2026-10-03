"use client";

import { useMemo, useState } from "react";
import hljs from "@/lib/highlight";
import { Check, Copy, Paintbrush } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { formatOutput, type OutputFormat } from "@/lib/css-to-tailwind-utils";

interface TailwindOutputViewerProps {
  classes: string[];
  format: OutputFormat;
  onSelectFormat: (format: OutputFormat) => void;
}

export function TailwindOutputViewer({
  classes,
  format,
  onSelectFormat,
}: TailwindOutputViewerProps) {
  const { language } = useLanguage();
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => formatOutput(classes, format), [classes, format]);
  const highlightLang = format === "classString" ? "plaintext" : "xml";

  const highlightedHtml = useMemo(() => {
    if (!code) return "";
    try {
      return hljs.highlight(code, { language: highlightLang }).value;
    } catch {
      return code
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }
  }, [code, highlightLang]);

  const FORMATS: Array<{ id: OutputFormat; label: string }> = [
    {
      id: "classString",
      label: language === "vi" ? "Chuỗi class" : "Class string",
    },
    { id: "htmlElement", label: "HTML" },
    { id: "jsxElement", label: "JSX" },
  ];

  async function handleCopy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(
        language === "vi"
          ? "Đã sao chép class Tailwind"
          : "Copied Tailwind classes",
      );
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép" : "Failed to copy");
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-2 rounded-xl border border-input bg-card/60 p-3 shadow-xs">
      <div className="flex shrink-0 items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1 rounded-lg border border-border/80 bg-muted/50 p-1 text-xs shadow-2xs">
          {FORMATS.map((item) => {
            const isActive = format === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectFormat(item.id)}
                className={cn(
                  "rounded-md px-2.5 py-1 font-semibold transition-colors cursor-pointer text-xs",
                  isActive
                    ? "bg-card text-emerald-700 dark:text-emerald-400 shadow-xs border border-border/80"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <Button
          variant="outline"
          size="xs"
          onClick={handleCopy}
          disabled={!code}
          className="h-7 gap-1 text-xs"
        >
          {copied ? (
            <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
          ) : (
            <Copy className="size-3" />
          )}
          <span>
            {copied
              ? language === "vi"
                ? "Đã chép"
                : "Copied"
              : language === "vi"
                ? "Sao chép"
                : "Copy"}
          </span>
        </Button>
      </div>

      <div className="relative min-h-[220px] lg:min-h-0 flex-1 overflow-hidden rounded-lg border border-border/80 bg-background/80">
        {!code ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center text-muted-foreground gap-2">
            <Paintbrush className="size-8 text-muted-foreground/30" />
            <p className="text-xs">
              {language === "vi"
                ? "Nhập CSS vào khung bên trái để sinh class Tailwind tương ứng."
                : "Enter CSS on the left to generate the matching Tailwind classes."}
            </p>
          </div>
        ) : (
          <pre className="h-full overflow-auto whitespace-pre-wrap break-words p-3 font-mono text-xs leading-relaxed">
            <code
              className={`hljs language-${highlightLang}`}
              dangerouslySetInnerHTML={{ __html: highlightedHtml }}
            />
          </pre>
        )}
      </div>

      {code && (
        <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1">
          <span className="font-mono">
            {classes.length} {language === "vi" ? "class" : "classes"}
          </span>
        </div>
      )}
    </div>
  );
}
