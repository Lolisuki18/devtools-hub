"use client";

import { useMemo, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import rehypeHighlight from "rehype-highlight";
import { ClipboardCopy, Eraser, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ToolLayout } from "@/components/layout/tool-layout";
import { useLanguage } from "@/components/language-provider";

const SAMPLE_MARKDOWN = `# DevForge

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

Learn more at [devtools-hub on GitHub](https://github.com/Lolisuki18).
`;

interface MarkdownEditorProps {
  icon: LucideIcon;
}

export function MarkdownEditor({ icon }: MarkdownEditorProps) {
  const { dict } = useLanguage();
  const t = dict.markdownEditor;
  const [input, setInput] = useState(SAMPLE_MARKDOWN);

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
    try {
      await navigator.clipboard.writeText(input);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  }

  return (
    <ToolLayout
      title={dict.tools["markdown-editor"].title}
      description={dict.tools["markdown-editor"].description}
      icon={icon}
      actions={
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!input}
            className="gap-1.5"
          >
            <ClipboardCopy className="size-3.5" />
            {dict.common.copy}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="gap-1.5"
          >
            <Eraser className="size-3.5" />
            {dict.common.clear}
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
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-2">
        {/* Editor column */}
        <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
          <div className="flex shrink-0 items-center justify-between">
            <h2 className="text-sm font-medium text-muted-foreground">
              {t.editor}
            </h2>
          </div>
          <div className="relative min-h-[350px] lg:min-h-0 flex-1">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder={t.placeholder}
              className="absolute inset-0 size-full resize-none overflow-y-auto p-4 font-mono text-sm leading-relaxed"
            />
          </div>
        </div>

        {/* Preview column */}
        <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
          <div className="flex shrink-0 items-center justify-between">
            <h2 className="text-sm font-medium text-muted-foreground">
              {t.preview}
            </h2>
          </div>
          <div className="relative min-h-[350px] lg:min-h-0 flex-1">
            <div className="absolute inset-0 overflow-y-auto rounded-lg border border-input bg-card/40 p-4">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <Markdown
                  remarkPlugins={[remarkGfm, remarkBreaks]}
                  rehypePlugins={[rehypeHighlight]}
                >
                  {input}
                </Markdown>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
