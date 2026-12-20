"use client";

import { useMemo, useState } from "react";
import { Copy, Download, Eraser, Sparkles, type LucideIcon } from "lucide-react";

import { STRINGS } from "./gitignore-generator.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { cn } from "@/lib/utils";
import { EXAMPLE_SELECTION, GROUP_ORDER, TEMPLATES, countPatterns, findTemplates, generateGitignore } from "@/lib/gitignore-generator-utils";

interface GitignoreGeneratorProps {
  icon: LucideIcon;
}

const KNOWN_IDS = new Set(TEMPLATES.map((tpl) => tpl.id));

export function GitignoreGenerator({ icon }: GitignoreGeneratorProps) {
  const { dict } = useLanguage();
  const t = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [selected, setSelected] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [query, setQuery] = useState("");

  const result = useMemo(() => generateGitignore(selected, custom), [selected, custom]);
  const visible = useMemo(() => findTemplates(query), [query]);

  const groupLabel = {
    language: t.groupLanguage,
    framework: t.groupFramework,
    ide: t.groupIde,
    os: t.groupOs,
    tool: t.groupTool,
  } as const;

  const toggle = (id: string) => setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const download = () => {
    const url = URL.createObjectURL(new Blob([result.text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = ".gitignore";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="gitignore-generator"
            value={{ selected, custom }}
            apply={(s) => {
              if (Array.isArray(s?.selected)) setSelected(s.selected.filter((id: unknown): id is string => typeof id === "string" && KNOWN_IDS.has(id)));
              if (typeof s?.custom === "string") setCustom(s.custom);
            }}
          />
          <Button variant="outline" size="sm" onClick={() => copy(result.text)} disabled={!result.text} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.copy}</span>
          </Button>
          <Button variant="outline" size="sm" onClick={download} disabled={!result.text} className="gap-1.5">
            <Download className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{t.download}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelected(EXAMPLE_SELECTION)} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Sparkles className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.useSample}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => { setSelected([]); setCustom(""); }} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <span className="font-mono">
          {fmt(t.selectedCount, { count: String(selected.length) })} · {fmt(t.patterns, { count: String(countPatterns(result.text)) })}
          {result.duplicates > 0 && ` · ${fmt(t.duplicates, { count: String(result.duplicates) })}`}
        </span>
      }
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
            {t.search}
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-normal outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </label>
          {visible.length === 0 && <p className="text-xs text-muted-foreground">{t.noMatch}</p>}
          {GROUP_ORDER.map((group) => {
            const items = visible.filter((tpl) => tpl.group === group);
            if (items.length === 0) return null;
            return (
              <fieldset key={group} className="flex flex-col gap-1.5">
                <legend className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{groupLabel[group]}</legend>
                <div className="flex flex-wrap gap-1.5">
                  {items.map((tpl) => {
                    const on = selected.includes(tpl.id);
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(tpl.id)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-xs transition-colors",
                          on ? "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300" : "border-border bg-muted/30 text-foreground hover:bg-muted"
                        )}
                      >
                        {tpl.name}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
          <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
            {t.custom}
            <textarea
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder={t.customPlaceholder}
              rows={4}
              spellCheck={false}
              className="resize-y rounded-lg border border-input bg-background p-3 font-mono text-xs font-normal outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </label>
          <p className="text-[11px] text-muted-foreground">{t.note}</p>
        </div>
        <section className="flex min-h-[260px] flex-col gap-2" aria-live="polite">
          <h3 className="text-xs font-semibold text-foreground">{t.output}</h3>
          <pre className="min-h-0 flex-1 overflow-auto whitespace-pre rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-xs">
            {result.text || <span className="text-muted-foreground">{t.emptyOutput}</span>}
          </pre>
        </section>
      </div>
    </ToolLayout>
  );
}
