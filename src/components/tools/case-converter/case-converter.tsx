"use client";

import { OpenInMenu } from "@/components/shared/open-in-menu";
import { useMemo, useState } from "react";
import { Copy, Eraser, Sparkles, type LucideIcon } from "lucide-react";

import { STRINGS } from "./case-converter.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { CASE_STYLES, convertCase, type CaseStyle } from "@/lib/case-converter-utils";

interface CaseConverterProps {
  icon: LucideIcon;
}

export function CaseConverter({ icon }: CaseConverterProps) {
  const { dict } = useLanguage();
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [input, setInput] = useState("");
  const results = useMemo(() => CASE_STYLES.map((style) => ({ style, value: convertCase(input, style) })), [input]);
  const label = (style: CaseStyle) => (style === "title" ? ui.titleCase : ui[style]);

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <>
          <OpenInMenu text={input} targets={["slug-maker","text-stats"]} />
          <ShareButton onHandoff={(text) => setInput(text)}
            persistKey="case-converter"
            value={input}
            apply={(s) => {
              if (typeof s === "string") setInput(s);
            }}
          />
          <Button variant="ghost" size="sm" onClick={() => setInput("hello world from Verdbench-tools_v2")} className="gap-1.5 text-muted-foreground hover:text-foreground">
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
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section className="flex min-h-[200px] flex-col gap-2">
          <label htmlFor="case-converter-input" className="text-xs font-semibold text-foreground">{ui.input}</label>
          <textarea
            id="case-converter-input"
            placeholder={ui.placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="min-h-0 flex-1 resize-none rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
          />
          <p className="text-xs text-muted-foreground">{ui.inputHint}</p>
        </section>
        <section className="flex min-h-[200px] flex-col gap-2">
          <h3 className="text-xs font-semibold text-foreground">{ui.allStyles}</h3>
          <ul className="flex flex-col gap-2">
            {results.map(({ style, value }) => (
              <li key={style} className="flex items-start gap-2 rounded-lg border border-border/80 bg-muted/20 p-2">
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-muted-foreground">{label(style)}</div>
                  <pre className="min-h-4 whitespace-pre-wrap break-all font-mono text-xs">{value}</pre>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={!value}
                  aria-label={fmt(ui.copyStyle, { name: label(style) })}
                  onClick={() => copy(value)}
                >
                  <Copy className="size-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ToolLayout>
  );
}
