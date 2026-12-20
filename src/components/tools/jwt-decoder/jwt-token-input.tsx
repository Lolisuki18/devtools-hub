"use client";

import { useMemo, useRef } from "react";
import { AlertCircle, Copy } from "lucide-react";
import { toast } from "sonner";

import { STRINGS } from "./jwt-decoder.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { useTextFileDrop } from "@/lib/use-file-drop";
import type { JwtDecodeResult } from "@/lib/jwt-utils";

interface JwtTokenInputProps {
  rawToken: string;
  setRawToken: (token: string) => void;
  decodeResult: JwtDecodeResult;
}

/** The encoded-token editor: a transparent textarea over a backdrop that colors header, payload and signature. */
export function JwtTokenInput({ rawToken, setRawToken, decodeResult }: JwtTokenInputProps) {
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const { dict } = useLanguage();
  const t = dict.jwtDecoder;

  // Sync scroll for token backdrop
  const backdropRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSyncScroll = () => {
    if (backdropRef.current && textareaRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
      backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRawToken(text.trim());
        toast.success(ui.pastedTokenFromClipboard);
      }
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  };

  // Token tokenized parts for colored backdrop
  const tokenParts = useMemo(() => {
    const trimmed = rawToken.trim();
    if (!trimmed) return null;
    const parts = trimmed.split(".");
    return {
      header: parts[0] || "",
      payload: parts[1] || "",
      signature: parts[2] || "",
      isStandardThreeParts: parts.length === 3,
    };
  }, [rawToken]);

  const fileDrop = useTextFileDrop((text) => setRawToken(text));

  return (

    <div className="flex flex-1 min-h-[300px] flex-col gap-2 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
      <div className="flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" />
          <h3 className="text-xs font-semibold text-foreground">
            {t.encodedToken}
          </h3>
          {tokenParts && (
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono">
              <span className="text-rose-700 dark:text-rose-400 font-bold">Header</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-purple-700 dark:text-purple-400 font-bold">Payload</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-sky-700 dark:text-sky-400 font-bold">Signature</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="xs"
            onClick={handlePasteClipboard}
            className="h-6 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
          >
            <span>{t.pasteToken}</span>
          </Button>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => copy(rawToken, undefined, t.copiedTokenToast)}
            disabled={!rawToken}
            className="h-6 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
          >
            <Copy className="size-3" />
            <span>Copy</span>
          </Button>
        </div>
      </div>

      {/* Backdrop Live 3-Color Highlight Layer + Transparent Textarea */}
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-border/80 bg-background/60 focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
        {/* Layer 1: Underneath Color Backdrop */}
        <div
          ref={backdropRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full overflow-hidden p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap break-all select-none"
        >
          {tokenParts && tokenParts.isStandardThreeParts ? (
            <>
              <span className="rounded-xs bg-rose-500/20 text-rose-800 dark:text-rose-300 font-semibold ring-1 ring-rose-500/30">
                {tokenParts.header}
              </span>
              <span className="font-bold text-muted-foreground">.</span>
              <span className="rounded-xs bg-purple-500/20 text-purple-800 dark:text-purple-300 font-semibold ring-1 ring-purple-500/30">
                {tokenParts.payload}
              </span>
              <span className="font-bold text-muted-foreground">.</span>
              <span className="rounded-xs bg-sky-500/20 text-sky-800 dark:text-sky-300 font-semibold ring-1 ring-sky-500/30">
                {tokenParts.signature}
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">{rawToken}</span>
          )}
        </div>

        {/* Layer 2: Interactive Transparent Textarea */}
        <textarea {...fileDrop}
          ref={textareaRef}
          value={rawToken}
          onChange={(e) => setRawToken(e.target.value)}
          onScroll={handleSyncScroll}
          placeholder={t.tokenPlaceholder}
          spellCheck={false}
          className="absolute inset-0 size-full resize-none overflow-y-auto bg-transparent p-3 font-mono text-xs leading-relaxed text-transparent caret-foreground outline-none whitespace-pre-wrap break-all"
        />
      </div>

      {/* Decode Error Alert if Invalid */}
      {!decodeResult.isValid && decodeResult.error && (
        <div className="flex items-center gap-2 rounded-md bg-destructive/10 border border-destructive/20 px-3 py-1.5 text-xs text-destructive shrink-0">
          <AlertCircle className="size-3.5 shrink-0" />
          <span className="leading-snug">{decodeResult.error}</span>
        </div>
      )}
    </div>
  );
}
