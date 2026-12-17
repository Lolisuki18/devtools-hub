"use client";

import { DownloadButton } from "@/components/shared/download-button";
import { useTextFileDrop } from "@/lib/use-file-drop";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ClipboardCopy,Eraser,Eye,PenLine,type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";

const SAMPLE_MARKDOWN = `# Verdbench

A **collection** of _developer_ utilities, with support for ~~backend servers~~ zero backend.

## Features

- [x] JSON Formatter
- [x] Base64 / URL Encoder
- [ ] Regex Tester
- [ ] Text Diff Checker

## Example table

| Tool | Status |
| --- | --- |
| JSON Formatter | Done |
| Markdown Editor | Done |

> Everything runs 100% client-side, right in your browser.

\`\`\`ts
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}
\`\`\`

Contact: [leninh2004@gmail.com](mailto:leninh2004@gmail.com).
`;

// react-markdown, remark-gfm and highlight.js are the heavy part of this page: load them only when a preview shows.
const MarkdownPreview = dynamic(() => import("./markdown-preview"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 animate-pulse rounded-lg border border-input bg-muted/30" aria-hidden="true" />,
});

/** True from the `lg` breakpoint up, where editor and preview sit side by side. Starts false so SSR and hydration agree. */
function useIsDesktop(): boolean {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return desktop;
}

interface MarkdownEditorProps {
  icon: LucideIcon;
}

export function MarkdownEditor({ icon }: MarkdownEditorProps) {
  const { copy } = useCopy();
  const { dict } = useLanguage();
  const t = dict.markdownEditor;
  const [input, setInput] = useState(SAMPLE_MARKDOWN);
  // Mobile-only tab toggle: "edit" | "preview"
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");

  const wordCount = useMemo(
    () => (input.trim() ? input.trim().split(/\s+/).length : 0),
    [input],
  );
  const charCount = input.length;

  function handleClear() {
    setInput("");
  }

  async function handleCopy() {
    if (!input) return;
    await copy(input);
  }

  // On a phone showing the editor, the preview is not on screen, so its code is not even downloaded.
  const isDesktop = useIsDesktop();
  const previewPanel = isDesktop || mobileTab === "preview" ? <MarkdownPreview source={input} /> : null;

  const fileDrop = useTextFileDrop((text) => setInput(text));

  return (
    <ToolLayout
      title={dict.tools["markdown-editor"].title}
      description={dict.tools["markdown-editor"].description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="markdown-editor"
            value={input}
            apply={(s) => {
              if (typeof s === "string") setInput(s);
            }}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!input}
            className="gap-1.5"
          >
            <ClipboardCopy className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.copy}</span>
          </Button>
          <DownloadButton content={input} filename="document.md" mime="text/markdown" />
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="gap-1.5"
          >
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          <span suppressHydrationWarning>
            {charCount.toLocaleString("en-US")} {dict.common.chars}
          </span>
          <span suppressHydrationWarning>
            {wordCount.toLocaleString("en-US")} {t.words}
          </span>
        </>
      }
    >
      {/* Mobile tab switcher (hidden on lg+) */}
      <div className="flex shrink-0 items-center gap-1 border-b border-border/60 bg-muted/40 px-3 py-1.5 lg:hidden">
        <button
          onClick={() => setMobileTab("edit")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all",
            mobileTab === "edit"
              ? "bg-card text-foreground shadow-xs border border-border/80"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <PenLine className="size-3.5" />
          {t.editor}
        </button>
        <button
          onClick={() => setMobileTab("preview")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all",
            mobileTab === "preview"
              ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 shadow-xs border border-emerald-500/40"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Eye className="size-3.5" />
          {t.preview}
        </button>
      </div>

      {/* Desktop: side-by-side | Mobile: single active pane */}
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 p-3 sm:p-4 lg:grid-cols-2">
        {/* Editor column — hidden on mobile when preview tab active */}
        <div
          className={cn(
            "flex h-full min-h-0 flex-1 flex-col gap-2",
            mobileTab === "preview" ? "hidden lg:flex" : "flex",
          )}
        >
          <div className="hidden shrink-0 items-center justify-between lg:flex">
            <h2 className="text-sm font-medium text-muted-foreground">{t.editor}</h2>
          </div>
          <div className="relative min-h-[320px] flex-1 lg:min-h-0">
            <Textarea {...fileDrop}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder={t.placeholder}
              className="absolute inset-0 size-full resize-none overflow-y-auto p-4 font-mono text-sm leading-relaxed"
            />
          </div>
        </div>

        {/* Preview column — hidden on mobile when edit tab active */}
        <div
          className={cn(
            "flex h-full min-h-0 flex-1 flex-col gap-2",
            mobileTab === "edit" ? "hidden lg:flex" : "flex",
          )}
        >
          <div className="hidden shrink-0 items-center justify-between lg:flex">
            <h2 className="text-sm font-medium text-muted-foreground">{t.preview}</h2>
          </div>
          <div className="relative min-h-[320px] flex-1 lg:min-h-0">
            {previewPanel}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
