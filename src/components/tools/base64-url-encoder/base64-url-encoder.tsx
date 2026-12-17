"use client";

import { OpenInMenu } from "@/components/shared/open-in-menu";
import { DownloadButton } from "@/components/shared/download-button";
import { useTextFileDrop } from "@/lib/use-file-drop";
import { useMemo,useState } from "react";
import { ArrowLeftRight,ClipboardCopy,Eraser,type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/share-button";
import { Textarea } from "@/components/ui/textarea";
import { ToolLayout } from "@/components/layout/tool-layout";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { transform,type CodecDirection,type CodecMode } from "@/lib/base64-url-utils";
import { cn } from "@/lib/utils";

interface Base64UrlEncoderProps {
  icon: LucideIcon;
}

export function Base64UrlEncoder({ icon }: Base64UrlEncoderProps) {
  const { copy } = useCopy();
  const { dict } = useLanguage();
  const t = dict.base64UrlEncoder;

  const [mode, setMode] = useState<CodecMode>("base64");
  const [direction, setDirection] = useState<CodecDirection>("encode");
  const [input, setInput] = useState("");

  const result = useMemo(
    () => (input ? transform(mode, direction, input) : null),
    [mode, direction, input]
  );

  const errorMessage =
    result && !result.success
      ? result.error === "invalidBase64"
        ? t.invalidBase64
        : t.invalidUrl
      : null;

  function handleSwap() {
    if (result?.success) {
      setInput(result.data);
    }
    setDirection((current) => (current === "encode" ? "decode" : "encode"));
  }

  function handleClear() {
    setInput("");
  }

  async function handleCopy() {
    if (!result?.success) return;
    await copy(result.data);
  }

  const charCount = input.length;

  const fileDrop = useTextFileDrop((text) => setInput(text));

  return (
    <ToolLayout
      title={dict.tools["base64-url-encoder"].title}
      description={dict.tools["base64-url-encoder"].description}
      icon={icon}
      actions={
        <>
          <OpenInMenu text={input} targets={["html-entity-unicode", "jwt-decoder"]} />
          <ShareButton onHandoff={(text) => setInput(text)} persistKey="base64-url-encoder"
            value={{ mode, direction, input }}
            apply={(s) => {
              if (s?.mode === "base64" || s?.mode === "url") setMode(s.mode);
              if (s?.direction === "encode" || s?.direction === "decode") setDirection(s.direction);
              if (typeof s?.input === "string") setInput(s.input);
            }}
          />
          <Button variant="outline" size="sm" onClick={handleSwap} className="gap-1.5">
            <ArrowLeftRight className="size-3.5" />
            {t.swap}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!result?.success}
            className="gap-1.5"
          >
            <ClipboardCopy className="size-3.5" />
            {dict.common.copy}
          </Button>
          <DownloadButton content={result?.success ? result.data : null} filename={`${mode}-${direction}d.txt`} />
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
          <span className="ml-auto flex items-center gap-1.5">
            {!input ? (
              <span className="text-muted-foreground">{dict.common.empty}</span>
            ) : result?.success ? (
              <span className="text-primary">{t.successStatus}</span>
            ) : (
              <span className="text-destructive">{t.errorStatus}</span>
            )}
          </span>
        </>
      }
    >
      <div className="flex h-full flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-md border p-0.5">
            {(["base64", "url"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={cn(
                  "rounded-[5px] px-3 py-1 text-xs font-medium transition-colors",
                  mode === m
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {m === "base64" ? t.modeBase64 : t.modeUrl}
              </button>
            ))}
          </div>
          <div className="flex rounded-md border p-0.5">
            {(["encode", "decode"] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDirection(d)}
                className={cn(
                  "rounded-[5px] px-3 py-1 text-xs font-medium transition-colors",
                  direction === d
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {d === "encode" ? t.encode : t.decode}
              </button>
            ))}
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
            <div className="flex shrink-0 items-center justify-between">
              <h2 className="text-sm font-medium text-muted-foreground">{dict.common.input}</h2>
            </div>
            <div className="relative min-h-[350px] lg:min-h-0 flex-1">
              <Textarea {...fileDrop}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                spellCheck={false}
                placeholder={
                  direction === "encode" ? t.inputPlaceholderEncode : t.inputPlaceholderDecode
                }
                className="absolute inset-0 size-full resize-none overflow-y-auto p-4 font-mono text-sm leading-relaxed"
              />
            </div>
          </div>

          <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
            <div className="flex shrink-0 items-center justify-between">
              <h2 className="text-sm font-medium text-muted-foreground">{dict.common.output}</h2>
            </div>
            <div className="relative min-h-[350px] lg:min-h-0 flex-1">
              {errorMessage ? (
                <div className="absolute inset-0 overflow-y-auto rounded-md border border-input bg-muted/20 p-4">
                  <p className="text-sm text-destructive">{errorMessage}</p>
                </div>
              ) : (
                <Textarea
                  readOnly
                  value={result?.success ? result.data : ""}
                  placeholder={t.outputPlaceholder}
                  spellCheck={false}
                  className="absolute inset-0 size-full resize-none overflow-y-auto bg-muted/20 p-4 font-mono text-sm leading-relaxed"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
