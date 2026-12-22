"use client";

import { useRef } from "react";
import { Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useTextFileDrop } from "@/lib/use-file-drop";
import type { createHighlightSegments } from "@/lib/regex-utils";

interface RegexTestEditorProps {
  testString: string;
  setTestString: (value: string) => void;
  segments: ReturnType<typeof createHighlightSegments>;
  onInsertSample: () => void;
}

/** The test-string editor: a transparent textarea over a backdrop that highlights the matches live. */
export function RegexTestEditor({ testString, setTestString, segments, onInsertSample }: RegexTestEditorProps) {
  const { dict, language } = useLanguage();
  const t = dict.regexTester;

  const backdropRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Synchronize scroll between transparent textarea and background highlight backdrop
  const handleSyncScroll = () => {
    if (backdropRef.current && textareaRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
      backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const fileDrop = useTextFileDrop((text) => setTestString(text));

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
      <div className="flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-medium text-foreground">
            {dict.common.input}
          </h2>
          <Badge variant="outline" className="text-[10px] h-5 px-1.5">
            {testString.length} chars
          </Badge>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="hidden sm:flex items-center gap-1 text-[11px] text-muted-foreground bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/20">
            <span className="relative flex size-1.5">
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500"></span>
            </span>
            <span>{language === "vi" ? "Tô sáng trực tiếp" : "Live highlighting"}</span>
          </div>

          <Button
            variant="ghost"
            size="xs"
            onClick={onInsertSample}
            className="text-xs gap-1 text-muted-foreground hover:text-foreground"
          >
            <Sparkles className="size-3" />
            <span>{t.insertSample}</span>
          </Button>
        </div>
      </div>

      {/* Pinned height box: Backdrop highlight layer + transparent textarea layer */}
      <div className="relative min-h-[350px] lg:min-h-0 flex-1 overflow-hidden rounded-lg border border-input bg-card/40 focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
        {/* Layer 1 (Underneath): Real-time Highlight Backdrop */}
        <div
          ref={backdropRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full overflow-hidden p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap break-all select-none"
        >
          {segments.map((segment, idx) => {
            if (segment.isMatch) {
              return (
                <mark
                  key={idx}
                  className="rounded-[2px] bg-emerald-500/25 text-transparent ring-1 ring-emerald-500/50 dark:bg-emerald-500/35"
                >
                  {segment.text}
                </mark>
              );
            }
            return (
              <span key={idx} className="text-transparent">
                {segment.text}
              </span>
            );
          })}
          {/* Ensure newline at end matches textarea height */}
          {testString.endsWith("\n") && (
            <span className="text-transparent">{"\n"}</span>
          )}
        </div>

        {/* Layer 2 (On Top): Transparent interactive Textarea */}
        <textarea {...fileDrop}
          ref={textareaRef}
          value={testString}
          onChange={(e) => setTestString(e.target.value)}
          onScroll={handleSyncScroll}
          placeholder={t.testStringPlaceholder}
          spellCheck={false}
          className="absolute inset-0 size-full resize-none overflow-y-auto bg-transparent p-4 font-mono text-sm leading-relaxed text-foreground caret-foreground outline-none whitespace-pre-wrap break-all"
        />
      </div>
    </div>
  );
}
