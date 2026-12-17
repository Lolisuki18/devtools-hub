"use client";

import { useMemo,useRef } from "react";
import { FileCode2 } from "lucide-react";

import { STRINGS } from "./ef-core-to-sql.strings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTextFileDrop } from "@/lib/use-file-drop";

interface EfCoreCodeEditorProps {
  rawCode: string;
  setRawCode: (code: string) => void;
  onPaste: () => void;
  onCopyInput: () => void;
  ui: Record<keyof typeof STRINGS.vi, string>;
}

/** The C# entity editor: line numbers kept in sync with the textarea, Tab inserts spaces, files can be dropped on it. */
export function EfCoreCodeEditor({ rawCode, setRawCode, onPaste, onCopyInput, ui }: EfCoreCodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const handleSyncScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const inputLines = useMemo(() => {
    if (!rawCode) return [1];
    return rawCode.split("\n").map((_, i) => i + 1);
  }, [rawCode]);

  // Handle Tab key inside textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const spaces = "    ";

      setRawCode(rawCode.substring(0, start) + spaces + rawCode.substring(end));

      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = start + spaces.length;
      });
    }
  };

  const fileDrop = useTextFileDrop((text) => setRawCode(text));

  return (
          <div className="flex h-full min-h-0 flex-1 flex-col rounded-xl border border-input bg-card/60 shadow-xs overflow-hidden">
            {/* Input Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-muted/40 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <FileCode2 className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span className="font-mono text-xs font-bold text-foreground">
                  Entity.cs
                </span>
                <Badge
                  variant="outline"
                  className="h-4.5 px-1.5 font-mono text-[10px] font-semibold border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                >
                  C# EF Core
                </Badge>
              </div>

              <div className="flex items-center gap-1">
                {rawCode && (
                  <span
                    className="hidden sm:inline font-mono text-[11px] text-muted-foreground mr-1"
                    suppressHydrationWarning
                  >
                    {inputLines.length} {ui.lines} •{" "}
                    {rawCode.length.toLocaleString("en-US")}{" "}
                    {ui.chars}
                  </span>
                )}

                <Button
                  variant="ghost"
                  size="xs"
                  onClick={onPaste}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  {ui.paste}
                </Button>

                <Button
                  variant="ghost"
                  size="xs"
                  onClick={onCopyInput}
                  disabled={!rawCode}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  {ui.copy}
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
              <textarea {...fileDrop}
                ref={textareaRef}
                value={rawCode}
                onChange={(e) => setRawCode(e.target.value)}
                onScroll={handleSyncScroll}
                onKeyDown={handleKeyDown}
                placeholder={
                  ui.pasteCPocoClassCode
                }
                spellCheck={false}
                className="min-w-0 flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
              />
            </div>
          </div>
  );
}
