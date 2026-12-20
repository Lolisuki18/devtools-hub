"use client";

import { OpenInMenu } from "@/components/shared/open-in-menu";
import { useMemo, useState } from "react";
import { Copy, Eraser, Sparkles, type LucideIcon } from "lucide-react";

import { STRINGS } from "./slug-maker.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { makeUnique, parseStopWords, slugifyLines, type SlugSeparator } from "@/lib/slug-maker-utils";

interface SlugMakerProps {
  icon: LucideIcon;
}

const inputClass =
  "w-full rounded-lg border border-input bg-background p-2.5 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20";

export function SlugMaker({ icon }: SlugMakerProps) {
  const { dict } = useLanguage();
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [input, setInput] = useState("");
  const [separator, setSeparator] = useState<SlugSeparator>("-");
  const [lowercase, setLowercase] = useState(true);
  const [maxLength, setMaxLength] = useState(0);
  const [stopWords, setStopWords] = useState("");
  const [unique, setUnique] = useState(false);

  const slugs = useMemo(() => {
    const list = slugifyLines(input, { separator, lowercase, maxLength: Math.max(0, Math.floor(maxLength) || 0), stopWords: parseStopWords(stopWords) });
    return unique ? makeUnique(list, separator) : list;
  }, [input, separator, lowercase, maxLength, stopWords, unique]);

  const separatorOptions: { value: SlugSeparator; label: string }[] = [
    { value: "-", label: "-" },
    { value: "_", label: "_" },
    { value: ".", label: "." },
  ];

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <>
          <OpenInMenu text={input} targets={["case-converter","text-stats"]} />
          <ShareButton onHandoff={(text) => setInput(text)}
            persistKey="slug-maker"
            value={{ input, separator, lowercase, maxLength, stopWords, unique }}
            apply={(s) => {
              if (typeof s?.input === "string") setInput(s.input);
              if (s?.separator === "-" || s?.separator === "_" || s?.separator === ".") setSeparator(s.separator);
              if (typeof s?.lowercase === "boolean") setLowercase(s.lowercase);
              if (typeof s?.maxLength === "number") setMaxLength(s.maxLength);
              if (typeof s?.stopWords === "string") setStopWords(s.stopWords);
              if (typeof s?.unique === "boolean") setUnique(s.unique);
            }}
          />
          <Button variant="ghost" size="sm" onClick={() => setInput("Đường Nguyễn Huệ & Quận 1\nCrème brûlée à la façon")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Sparkles className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.useSample}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput("")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex min-h-[200px] flex-col gap-3">
          <div className="flex min-h-[140px] flex-1 flex-col gap-1.5">
            <label htmlFor="slug-input" className="text-xs font-semibold text-foreground">{ui.input}</label>
            <textarea id="slug-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={ui.example} spellCheck={false} className={`${inputClass} min-h-0 flex-1 resize-none`} />
            <p className="text-[11px] text-muted-foreground">{ui.inputHint}</p>
          </div>
        </section>

        <section className="flex flex-col gap-2" aria-live="polite">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-foreground">{ui.result}</h3>
            <Button variant="ghost" size="xs" disabled={slugs.length === 0} onClick={() => copy(slugs.join("\n"))} className="gap-1 text-muted-foreground hover:text-foreground">
              <Copy className="size-3" />
              {ui.copyAll}
            </Button>
          </div>
          {slugs.length === 0 && <p className="text-xs text-muted-foreground">{ui.empty}</p>}
          <ul className="flex flex-col gap-2">
            {slugs.map((slug, i) => (
              <li key={i} className="flex items-center gap-2 rounded-lg border border-border/80 bg-muted/20 p-2">
                <code data-testid="slug-result" className="min-w-0 flex-1 break-all font-mono text-xs">{slug || <span className="text-muted-foreground">{ui.emptySlug}</span>}</code>
                <Button variant="ghost" size="icon-sm" disabled={!slug} aria-label={fmt(ui.copyOne, { slug })} onClick={() => copy(slug)}>
                  <Copy className="size-3.5" />
                </Button>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-col gap-3 border-t border-border/60 pt-3">
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-foreground">{ui.separator}</span>
                <SegmentedControl value={separator} onChange={setSeparator} options={separatorOptions} label={ui.separator} role="radiogroup" mono />
              </div>
              <label className="flex items-center gap-2 text-xs text-foreground">
                <input type="checkbox" checked={lowercase} onChange={(e) => setLowercase(e.target.checked)} className="size-3.5 accent-emerald-600" />
                {ui.lowercase}
              </label>
              <label className="flex items-center gap-2 text-xs text-foreground">
                <input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} className="size-3.5 accent-emerald-600" />
                {ui.unique}
              </label>
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="slug-max" className="text-xs font-medium text-foreground">{ui.maxLength}</label>
                <input id="slug-max" type="number" min={0} max={200} value={maxLength} onChange={(e) => setMaxLength(Number(e.target.value))} className={`${inputClass} w-28`} />
              </div>
              <div className="flex min-w-40 flex-1 flex-col gap-1.5">
                <label htmlFor="slug-stop" className="text-xs font-medium text-foreground">{ui.stopWords}</label>
                <input id="slug-stop" value={stopWords} onChange={(e) => setStopWords(e.target.value)} placeholder="the, a, of, và" spellCheck={false} className={inputClass} />
              </div>
            </div>
          </div>
        </section>
      </div>
    </ToolLayout>
  );
}
