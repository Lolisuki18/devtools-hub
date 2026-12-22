"use client";

import { OpenInMenu } from "@/components/shared/open-in-menu";
import { DownloadButton } from "@/components/shared/download-button";
import { useTextFileDrop } from "@/lib/use-file-drop";
import { useEffect,useMemo,useState,type KeyboardEvent } from "react";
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
import { ShareButton } from "@/components/share-button";
import { Textarea } from "@/components/ui/textarea";
import { safeParseJson,stringifyLossless,type ParseResult } from "@/lib/json-utils";
import { JsonTree } from "@/components/tools/json-formatter/json-tree";
import { ToolLayout } from "@/components/layout/tool-layout";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { useCopy } from "@/lib/use-copy";
import { cn } from "@/lib/utils";
import { SegmentedControl } from "@/components/shared/segmented-control";

const SAMPLE_JSON = `{
  "name": "verdbench",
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
  icon: LucideIcon;
}

export function JsonFormatter({ icon }: JsonFormatterProps) {
  const { copy } = useCopy();
  const { dict, language } = useLanguage();
  const t = dict.jsonFormatter;
  const [input, setInput] = useState(SAMPLE_JSON);
  const [pane, setPane] = useState<"input" | "output">("input");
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
    return stringifyLossless(parseResult.data);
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
      const pretty = stringifyLossless(result.data);
      setInput(pretty);
      setParsedInput(pretty);
    } else {
      toast.error(t.formatErrorToast);
    }
  }

  function handleClear() {
    setInput("");
    setParseResult(null);
    setParsedInput(null);
  }

  async function handleCopy() {
    if (!formattedOutput) return;
    await copy(formattedOutput);
  }

  function handleTextareaKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      handleFormat();
    }
  }

  const charCount = input.length;
  const lineCount = input ? input.split("\n").length : 0;

  const fileDrop = useTextFileDrop((text) => setInput(text));

  return (
    <ToolLayout
      title={dict.tools["json-formatter"].title}
      description={dict.tools["json-formatter"].description}
      icon={icon}
      actions={
        <>
          <OpenInMenu text={input} targets={["json-path-tester","json-to-code","json-to-zod","json-schema-validator","json-csv-converter","env-json-converter"]} />
          <ShareButton onHandoff={(text) => setInput(text)} persistKey="json-formatter"
            value={input}
            apply={(s) => {
              if (typeof s === "string") setInput(s);
            }}
          />
          <Button data-primary-action variant="outline" size="sm" onClick={handleFormat} className="gap-1.5">
            <Wand2 className="size-3.5" />
            {t.format}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!formattedOutput}
            className="gap-1.5"
          >
            <ClipboardCopy className="size-3.5" />
            {dict.common.copy}
          </Button>
          <DownloadButton content={formattedOutput} filename="formatted.json" mime="application/json" />
          <Button variant="ghost" size="sm" onClick={handleClear} className="gap-1.5">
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
          <span>
            {lineCount} {t.lines}
          </span>
          <span className="ml-auto flex items-center gap-1.5">
            {!input.trim() ? (
              <span className="text-muted-foreground">{dict.common.empty}</span>
            ) : parseResult?.success ? (
              <>
                <CheckCircle2 className="size-3.5 text-primary" />
                <span className="text-primary">{t.validStatus}</span>
              </>
            ) : parseResult?.success === false ? (
              <>
                <AlertCircle className="size-3.5 text-destructive" />
                <span className="text-destructive">{t.invalidStatus}</span>
              </>
            ) : (
              <span className="text-muted-foreground">{t.unparsedStatus}</span>
            )}
          </span>
        </>
      }
    >
      {/* On a phone the two panes are tabs (one at a time, each full height); from lg up they sit side by side. */}
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-3 p-4 lg:grid-cols-2 lg:grid-rows-1 lg:gap-4">
        <SegmentedControl
          label={`${dict.common.input} / ${dict.common.output}`}
          value={pane}
          onChange={setPane}
          className="w-full lg:hidden [&>button]:flex-1"
          options={[
            { value: "input", label: dict.common.input },
            { value: "output", label: dict.common.output },
          ]}
        />
        <div className={cn("h-full min-h-0 flex-1 flex-col gap-2", pane === "input" ? "flex" : "hidden lg:flex")}>
          <div className="hidden shrink-0 items-center justify-between lg:flex">
            <h2 className="text-sm font-medium text-muted-foreground">{dict.common.input}</h2>
          </div>
          <div className="relative min-h-[240px] lg:min-h-0 flex-1">
            <Textarea {...fileDrop}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              spellCheck={false}
              placeholder={t.pasteHere}
              className="absolute inset-0 size-full resize-none overflow-y-auto p-4 font-mono text-sm leading-relaxed"
            />
          </div>
        </div>

        <div className={cn("h-full min-h-0 flex-1 flex-col gap-2", pane === "output" ? "flex" : "hidden lg:flex")}>
          <div className="hidden shrink-0 items-center justify-between lg:flex">
            <h2 className="text-sm font-medium text-muted-foreground">{dict.common.output}</h2>
          </div>

          <div className="relative min-h-[240px] lg:min-h-0 flex-1">
            <div className="absolute inset-0 overflow-hidden rounded-md border border-input bg-muted/20">
              {isLargeInput && isStale ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-muted-foreground">
                  <AlertCircle className="size-6" />
                  <p>{t.largeInputWarning}</p>
                  <Button size="sm" onClick={handleManualParse}>
                    {t.parseNow}
                  </Button>
                </div>
              ) : !input.trim() ? (
                <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">
                  {t.pasteToSeeOutput}
                </div>
              ) : parseResult?.success === false ? (
                <div className="flex h-full flex-col items-start gap-2 overflow-y-auto p-4">
                  <div className="flex items-center gap-2 text-destructive">
                    <AlertCircle className="size-4 shrink-0" />
                    <span className="text-sm font-medium">{t.invalidJson}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {parseResult.error.line !== undefined
                      ? `${t.line} ${parseResult.error.line}, ${t.column} ${parseResult.error.column}: `
                      : ""}
                    {localizeError(parseResult.error.message, language)}
                  </p>
                </div>
              ) : parseResult?.success ? (
                <div className="h-full overflow-y-auto p-4">
                  <JsonTree data={parseResult.data} />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
