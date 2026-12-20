"use client";

import { OpenInMenu } from "@/components/shared/open-in-menu";
import { useMemo, useState } from "react";
import { Copy, Eraser, Sparkles, type LucideIcon } from "lucide-react";

import { STRINGS } from "./html-entity-unicode.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { type Direction, type EscapeFormat, EXAMPLE_TEXT, ESCAPE_FORMATS, convert, inspectCharacters } from "@/lib/html-entity-unicode-utils";

interface HtmlEntityUnicodeProps {
  icon: LucideIcon;
}

const INSPECT_LIMIT = 48;

export function HtmlEntityUnicode({ icon }: HtmlEntityUnicodeProps) {
  const { dict } = useLanguage();
  const t = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [input, setInput] = useState("");
  const [direction, setDirection] = useState<Direction>("encode");
  const [format, setFormat] = useState<EscapeFormat>("html-named");
  const [onlyNonAscii, setOnlyNonAscii] = useState(true);

  const output = useMemo(() => convert(input, direction, format, { onlyNonAscii }), [input, direction, format, onlyNonAscii]);
  const inspected = useMemo(() => inspectCharacters(direction === "encode" ? input : output, INSPECT_LIMIT), [input, output, direction]);

  const formatLabels: Record<EscapeFormat, string> = {
    "html-minimal": t.formatHtmlMinimal,
    "html-named": t.formatHtmlNamed,
    "html-dec": t.formatHtmlDec,
    "html-hex": t.formatHtmlHex,
    js: t.formatJs,
    es6: t.formatEs6,
    python: t.formatPython,
    "percent-u": t.formatPercentU,
    css: t.formatCss,
  };

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <OpenInMenu text={input} targets={["base64-url-encoder", "case-converter"]} />
          <ShareButton
            onHandoff={(text) => setInput(text)}
            persistKey="html-entity-unicode"
            value={{ input, direction, format, onlyNonAscii }}
            apply={(s) => {
              if (typeof s?.input === "string") setInput(s.input);
              if (s?.direction === "encode" || s?.direction === "decode") setDirection(s.direction);
              if (typeof s?.format === "string" && (ESCAPE_FORMATS as readonly string[]).includes(s.format)) setFormat(s.format as EscapeFormat);
              if (typeof s?.onlyNonAscii === "boolean") setOnlyNonAscii(s.onlyNonAscii);
            }}
          />
          <Button variant="outline" size="sm" onClick={() => copy(output)} disabled={!output} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.copy}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => { setInput(EXAMPLE_TEXT); setDirection("encode"); }} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Sparkles className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.useSample}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput("")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={<span className="font-mono">{input.length} → {output.length}</span>}
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-muted-foreground">{t.direction}</span>
            <SegmentedControl
              value={direction}
              onChange={setDirection}
              options={[{ value: "encode", label: t.encode }, { value: "decode", label: t.decode }]}
              label={t.direction}
              role="radiogroup"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-muted-foreground">{t.format}</span>
            <SegmentedControl
              value={format}
              onChange={setFormat}
              options={ESCAPE_FORMATS.map((f) => ({ value: f, label: formatLabels[f] }))}
              label={t.format}
              role="radiogroup"
            />
          </div>
          {direction === "encode" && (
            <label className="flex items-center gap-2 pb-1 text-xs text-foreground">
              <input type="checkbox" checked={onlyNonAscii} onChange={(e) => setOnlyNonAscii(e.target.checked)} className="size-3.5 accent-emerald-600" />
              {t.onlyNonAscii}
            </label>
          )}
        </div>

        <div className="grid min-h-[220px] flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="flex min-h-[160px] flex-col gap-2">
            <label htmlFor="entity-input" className="text-xs font-semibold text-foreground">{t.input}</label>
            <textarea
              id="entity-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.inputPlaceholder}
              spellCheck={false}
              className="min-h-0 flex-1 resize-none rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </section>
          <section className="flex min-h-[160px] flex-col gap-2" aria-live="polite">
            <h3 className="text-xs font-semibold text-foreground">{t.output}</h3>
            <pre className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-xs">{output}</pre>
          </section>
        </div>
        <p className="text-[11px] text-muted-foreground">{t.note}</p>

        {inspected.rows.length > 0 && (
          <section aria-label={t.inspector}>
            <h3 className="mb-1.5 text-xs font-semibold text-foreground">{t.inspector}</h3>
            <div className="overflow-x-auto rounded-lg border border-border/80">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-border/60 bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="px-3 py-1.5 font-semibold">{t.colChar}</th>
                    <th className="px-3 py-1.5 font-semibold">{t.colCodePoint}</th>
                    <th className="px-3 py-1.5 font-semibold">{t.colUtf16}</th>
                    <th className="px-3 py-1.5 font-semibold">{t.colUtf8}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono">
                  {inspected.rows.map((row, i) => (
                    <tr key={`${row.codePoint}-${i}`}>
                      <td className="px-3 py-1.5 font-sans">{row.char.trim() ? row.char : "·"}</td>
                      <td className="px-3 py-1.5">{row.codePoint}</td>
                      <td className="px-3 py-1.5">{row.utf16}</td>
                      <td className="px-3 py-1.5">{row.utf8}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {inspected.truncated && <p className="mt-1 text-[11px] text-muted-foreground">{fmt(t.truncated, { count: String(INSPECT_LIMIT) })}</p>}
          </section>
        )}
      </div>
    </ToolLayout>
  );
}
