"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, type LucideIcon } from "lucide-react";

import { STRINGS } from "./color-converter.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { runColorConverter } from "@/lib/color-converter-utils";

interface ColorConverterProps {
  icon: LucideIcon;
}

const DEFAULT_COLOR = "#3b82f6";

export function ColorConverter({ icon }: ColorConverterProps) {
  const { dict } = useLanguage();
  const t = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [input, setInput] = useState(DEFAULT_COLOR);
  const result = useMemo(() => runColorConverter(input), [input]);
  const ok = result && "hex" in result ? result : null;
  const failed = result && "error" in result;

  const formats = ok
    ? [
        { key: "HEX", value: ok.hex },
        { key: "RGB", value: ok.rgb },
        { key: "HSL", value: ok.hsl },
        { key: "OKLCH", value: ok.oklch },
      ]
    : [];

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            onHandoff={(t) => setInput(t.trim())}
            persistKey="color-converter"
            value={input}
            apply={(s) => {
              if (typeof s === "string") setInput(s);
            }}
          />
          <Button variant="outline" size="sm" onClick={() => ok && copy(ok.oklch)} disabled={!ok} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.copy}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput("")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={<span className="font-mono">{ok ? ok.hex : "-"}</span>}
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <label htmlFor="color-converter-input" className="text-xs font-semibold text-foreground">{t.input}</label>
          <div className="flex items-center gap-2">
            <input
              id="color-converter-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              spellCheck={false}
              autoComplete="off"
              className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
            <input
              type="color"
              aria-label={t.picker}
              value={ok ? ok.hex.slice(0, 7) : DEFAULT_COLOR}
              onChange={(e) => setInput(e.target.value)}
              className="h-9 w-12 shrink-0 cursor-pointer rounded-md border border-input bg-background p-0.5"
            />
          </div>
          {failed && <p role="alert" className="text-xs text-red-500">{t.invalid}</p>}
          {ok && (
            <div
              className="h-24 rounded-xl border border-border/70"
              style={{ backgroundColor: ok.swatch }}
              role="img"
              aria-label={ok.hex}
            />
          )}
          {ok?.gamutMapped && <p className="text-xs text-amber-700 dark:text-amber-400">{t.gamutNote}</p>}
          {ok && (
            <div>
              <h3 className="mb-1.5 text-xs font-semibold text-foreground">{t.formats}</h3>
              <ul className="divide-y divide-border/50 rounded-lg border border-border/80 bg-muted/20 font-mono text-xs">
                {formats.map((f) => (
                  <li key={f.key} className="flex items-center justify-between gap-2 px-3 py-1.5">
                    <span className="w-14 shrink-0 text-muted-foreground">{f.key}</span>
                    <span className="min-w-0 flex-1 break-all">{f.value}</span>
                    <Button variant="ghost" size="icon-sm" className="size-6 shrink-0" aria-label={fmt(t.copyValue, { value: f.key })} onClick={() => copy(f.value)}>
                      <Copy className="size-3" />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-2" aria-live="polite">
          <h3 className="text-xs font-semibold text-foreground">{t.nearest}</h3>
          {ok && (
            <ul className="flex flex-col gap-2">
              {ok.matches.map(({ shade, distance }) => (
                <li key={shade.name} className="flex items-center gap-3 rounded-lg border border-border/70 p-2 text-xs">
                  <span className="size-10 shrink-0 rounded-md border border-border/60" style={{ backgroundColor: shade.hex }} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono font-semibold">{shade.name}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">{shade.hex}</p>
                  </div>
                  <div className="shrink-0 text-right text-[11px] text-muted-foreground">
                    <p>{distance < 1 ? t.exact : distance < 4 ? t.similar : t.different}</p>
                    <p className="font-mono">{fmt(t.distance, { value: distance.toFixed(1) })}</p>
                  </div>
                  <Button variant="ghost" size="icon-sm" className="size-6 shrink-0" aria-label={fmt(t.copyValue, { value: shade.name })} onClick={() => copy(shade.name)}>
                    <Copy className="size-3" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[11px] text-muted-foreground">{t.note}</p>
        </section>
      </div>
    </ToolLayout>
  );
}
