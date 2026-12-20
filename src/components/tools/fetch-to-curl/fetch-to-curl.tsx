"use client";

import { OpenInMenu } from "@/components/shared/open-in-menu";
import { useMemo, useState } from "react";
import { Copy, Eraser, Sparkles, type LucideIcon } from "lucide-react";

import { STRINGS } from "./fetch-to-curl.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { useCopy } from "@/lib/use-copy";
import { EXAMPLE_FETCH, runFetchToCurl } from "@/lib/fetch-to-curl-utils";

interface FetchToCurlProps {
  icon: LucideIcon;
}

export function FetchToCurl({ icon }: FetchToCurlProps) {
  const { dict, language } = useLanguage();
  const t = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [input, setInput] = useState("");
  const result = useMemo(() => runFetchToCurl(input), [input]);

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <OpenInMenu text={result.output} targets={["curl-to-code"]} />
          <ShareButton onHandoff={(text) => setInput(text)}
            persistKey="fetch-to-curl"
            value={input}
            apply={(s) => {
              if (typeof s === "string") setInput(s);
            }}
          />
          <Button variant="outline" size="sm" onClick={() => copy(result.output)} disabled={!result.output} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.copy}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput(EXAMPLE_FETCH)} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Sparkles className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.useSample}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput("")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={<span className="font-mono">{input.length}</span>}
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex min-h-[200px] flex-col gap-2">
          <label htmlFor="fetch-to-curl-input" className="text-xs font-semibold text-foreground">{t.input}</label>
          <textarea
            id="fetch-to-curl-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.inputPlaceholder}
            spellCheck={false}
            className="min-h-0 flex-1 resize-none rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
          />
          <p className="text-[11px] text-muted-foreground">{t.note}</p>
        </section>
        <section className="flex min-h-[200px] flex-col gap-2" aria-live="polite">
          <h3 className="text-xs font-semibold text-foreground">{t.output}</h3>
          {!result.ok && (
            <p role="alert" className="text-xs text-red-500">
              {fmt(t.error, { message: localizeError(result.error, language), position: String(result.position) })}
            </p>
          )}
          {result.ok && result.ignored.length > 0 && (
            <p className="text-xs text-amber-700 dark:text-amber-400">{fmt(t.ignored, { list: result.ignored.join(", ") })}</p>
          )}
          <pre className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-xs">
            {result.output || <span className="text-muted-foreground">{t.emptyOutput}</span>}
          </pre>
        </section>
      </div>
    </ToolLayout>
  );
}
