"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCopy,
  Eraser,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { safeParseJson, type ParseResult } from "@/lib/json-utils";
import { JsonTree } from "@/components/tools/json-formatter/json-tree";
import { ToolLayout } from "@/components/layout/tool-layout";

const SAMPLE_JSON = `{
  "name": "devtools-hub",
  "version": "0.1.0",
  "active": true,
  "rating": 4.8,
  "tags": ["nextjs", "typescript", "tailwind"],
  "author": {
    "name": "Jane Doe",
    "location": null
  }
}`;

// Above this size, skip debounced auto-parsing (which would recursively
// render a huge tree and block the main thread) and require a manual parse.
const LARGE_INPUT_THRESHOLD = 2 * 1024 * 1024; // 2MB

interface JsonFormatterProps {
  title: string;
  description: string;
  icon: LucideIcon;
}

export function JsonFormatter({ title, description, icon }: JsonFormatterProps) {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [parsedInput, setParsedInput] = useState<string | null>(null);

  const isLargeInput = input.length > LARGE_INPUT_THRESHOLD;
  const isStale = parsedInput !== input;

  useEffect(() => {
    if (isLargeInput) return;

    const timeout = setTimeout(() => {
      setParseResult(safeParseJson(input));
      setParsedInput(input);
    }, 300);

    return () => clearTimeout(timeout);
  }, [input, isLargeInput]);

  const formattedOutput = useMemo(() => {
    if (!parseResult?.success) return null;
    return JSON.stringify(parseResult.data, null, 2);
  }, [parseResult]);

  function handleManualParse() {
    setParseResult(safeParseJson(input));
    setParsedInput(input);
  }

  function handleFormat() {
    const result = safeParseJson(input);
    setParseResult(result);
    setParsedInput(input);
    if (result.success) {
      const pretty = JSON.stringify(result.data, null, 2);
      setInput(pretty);
      setParsedInput(pretty);
    } else {
      toast.error("Can't format invalid JSON");
    }
  }

  function handleClear() {
    setInput("");
    setParseResult(null);
    setParsedInput(null);
  }

  async function handleCopy() {
    if (!formattedOutput) return;
    try {
      await navigator.clipboard.writeText(formattedOutput);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }

  function handleTextareaKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      handleFormat();
    }
  }

  const charCount = input.length;
  const lineCount = input ? input.split("\n").length : 0;

  return (
    <ToolLayout
      title={title}
      description={description}
      icon={icon}
      actions={
        <>
          <Button variant="outline" size="sm" onClick={handleFormat} className="gap-1.5">
            <Wand2 className="size-3.5" />
            Format
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!formattedOutput}
            className="gap-1.5"
          >
            <ClipboardCopy className="size-3.5" />
            Copy
          </Button>
          <Button variant="ghost" size="sm" onClick={handleClear} className="gap-1.5">
            <Eraser className="size-3.5" />
            Clear
          </Button>
        </>
      }
      statusBar={
        <>
          <span>{charCount.toLocaleString()} chars</span>
          <span>{lineCount} lines</span>
          <span className="ml-auto flex items-center gap-1.5">
            {!input.trim() ? (
              <span className="text-muted-foreground">Empty</span>
            ) : parseResult?.success ? (
              <>
                <CheckCircle2 className="size-3.5 text-primary" />
                <span className="text-primary">Valid JSON</span>
              </>
            ) : parseResult?.success === false ? (
              <>
                <AlertCircle className="size-3.5 text-destructive" />
                <span className="text-destructive">Invalid JSON</span>
              </>
            ) : (
              <span className="text-muted-foreground">Unparsed</span>
            )}
          </span>
        </>
      }
    >
      <div className="grid h-full grid-cols-1 gap-4 p-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-muted-foreground">Input</h2>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleTextareaKeyDown}
            spellCheck={false}
            placeholder="Paste raw JSON here..."
            className="min-h-[400px] flex-1 resize-none font-mono text-sm"
          />
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-muted-foreground">Output</h2>

          <div className="flex-1 rounded-md border bg-muted/20">
            {isLargeInput && isStale ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-muted-foreground">
                <AlertCircle className="size-6" />
                <p>
                  This input is larger than 2MB. Real-time parsing is disabled
                  to avoid blocking the browser.
                </p>
                <Button size="sm" onClick={handleManualParse}>
                  Parse now
                </Button>
              </div>
            ) : !input.trim() ? (
              <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">
                Paste some JSON on the left to see it here.
              </div>
            ) : parseResult?.success === false ? (
              <div className="flex h-full flex-col items-start gap-2 p-4">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="size-4 shrink-0" />
                  <span className="text-sm font-medium">Invalid JSON</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {parseResult.error.line !== undefined
                    ? `Line ${parseResult.error.line}, Column ${parseResult.error.column}: `
                    : ""}
                  {parseResult.error.message}
                </p>
              </div>
            ) : parseResult?.success ? (
              <ScrollArea className="h-[400px]">
                <div className="p-4">
                  <JsonTree data={parseResult.data} />
                </div>
              </ScrollArea>
            ) : null}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
