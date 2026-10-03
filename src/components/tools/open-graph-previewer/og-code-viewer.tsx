"use client";

import { useMemo, useState } from "react";
import hljs from "@/lib/highlight";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import type { OgMetadata } from "@/lib/og-preview-utils";
import { generateMetaTagsHtml, generateNextMetadataCode } from "@/lib/og-preview-utils";

interface OgCodeViewerProps {
  data: OgMetadata;
}

type CodeTab = "html" | "nextjs";

export function OgCodeViewer({ data }: OgCodeViewerProps) {
  const { language } = useLanguage();
  const [tab, setTab] = useState<CodeTab>("nextjs");
  const [copied, setCopied] = useState(false);

  const htmlCode = useMemo(() => generateMetaTagsHtml(data), [data]);
  const nextCode = useMemo(() => generateNextMetadataCode(data), [data]);
  const code = tab === "html" ? htmlCode : nextCode;
  const highlightLang = tab === "html" ? "xml" : "typescript";

  const highlightedHtml = useMemo(() => {
    try {
      return hljs.highlight(code, { language: highlightLang }).value;
    } catch {
      return code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
  }, [code, highlightLang]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(language === "vi" ? "Đã sao chép mã" : "Copied code");
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép" : "Failed to copy");
    }
  }

  const TABS: Array<{ id: CodeTab; label: string }> = [
    { id: "html", label: language === "vi" ? "Thẻ <meta> HTML" : "HTML <meta> tags" },
    { id: "nextjs", label: "Next.js Metadata" },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-lg border border-border/80 bg-muted/50 p-1 text-xs">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "rounded-md px-2.5 py-1 font-semibold transition-colors cursor-pointer",
                tab === item.id
                  ? "bg-card text-emerald-700 dark:text-emerald-400 shadow-xs border border-border/80"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <Button variant="outline" size="xs" onClick={handleCopy} className="h-7 gap-1 text-xs">
          {copied ? (
            <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
          ) : (
            <Copy className="size-3" />
          )}
          <span>{copied ? (language === "vi" ? "Đã chép" : "Copied") : language === "vi" ? "Sao chép" : "Copy"}</span>
        </Button>
      </div>

      <pre className="min-h-0 flex-1 overflow-auto rounded-lg border border-border/60 bg-background/80 p-3 font-mono text-[11px] leading-relaxed" tabIndex={0}>
        <code className={`hljs language-${highlightLang}`} dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
      </pre>
    </div>
  );
}
