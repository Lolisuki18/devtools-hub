"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, Sparkles, type LucideIcon } from "lucide-react";

import { STRINGS } from "./base-converter.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import {
  BaseInputError,
  BIT_WIDTHS,
  convert,
  fromTwosComplement,
  groupDigits,
  MAX_BASE,
  MIN_BASE,
  parseInteger,
  type BitWidth,
  type Conversion,
} from "@/lib/base-converter-utils";

interface BaseConverterProps {
  icon: LucideIcon;
}

const inputClass =
  "w-full rounded-lg border border-input bg-background p-2.5 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20";

type ErrorKey = "invalidDigit" | "invalidBase" | "outOfRange" | "emptyValue";

function errorKey(e: unknown): ErrorKey {
  const m = e instanceof BaseInputError ? e.message : "";
  return m === "invalidBase" || m === "outOfRange" || m === "invalidDigit" ? m : "invalidDigit";
}

export function BaseConverter({ icon }: BaseConverterProps) {
  const { dict } = useLanguage();
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [input, setInput] = useState("");
  const [fromBase, setFromBase] = useState(10);
  const [customBase, setCustomBase] = useState("36");
  const [pattern, setPattern] = useState("");
  const [width, setWidth] = useState<BitWidth>(8);

  const extra = Number(customBase);
  const extraValid = Number.isInteger(extra) && extra >= MIN_BASE && extra <= MAX_BASE;

  const result = useMemo<{ ok: Conversion } | { error: ErrorKey } | null>(() => {
    if (!input.trim()) return null;
    try {
      return { ok: convert(input, fromBase, extraValid ? extra : undefined) };
    } catch (e) {
      return { error: errorKey(e) };
    }
  }, [input, fromBase, extra, extraValid]);

  const reverse = useMemo<{ value: bigint } | { error: ErrorKey } | null>(() => {
    if (!pattern.trim()) return null;
    try {
      const { value } = parseInteger(pattern, 16);
      if (value < 0n || value >= 1n << BigInt(width)) return { error: "outOfRange" };
      return { value: fromTwosComplement(value, width) };
    } catch (e) {
      return { error: errorKey(e) };
    }
  }, [pattern, width]);

  const baseOptions = [2, 8, 10, 16].map((b) => ({ value: b, label: String(b) }));
  const widthOptions = BIT_WIDTHS.map((w) => ({ value: w, label: String(w) }));
  const labels: Record<number, string> = { 2: ui.binary, 8: ui.octal, 10: ui.decimal, 16: ui.hex };
  const ok = result && "ok" in result ? result.ok : null;

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="base-converter"
            value={input}
            apply={(s) => {
              if (typeof s === "string") setInput(s);
            }}
          />
          <Button variant="ghost" size="sm" onClick={() => setInput("0xDEADBEEF")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Sparkles className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.useSample}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => { setInput(""); setPattern(""); }} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={ok ? <span className="font-mono">{fmt(ui.bits, { bits: ok.bits })}</span> : undefined}
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="base-input" className="text-xs font-semibold text-foreground">{ui.input}</label>
            <input id="base-input" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} autoComplete="off" placeholder="255 · 0xff · 0b1010" className={inputClass} />
            <p className="text-[11px] text-muted-foreground">{ui.inputHint}</p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-foreground">{ui.fromBase}</span>
              <SegmentedControl value={fromBase} onChange={setFromBase} options={baseOptions} label={ui.fromBase} role="radiogroup" mono />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="base-custom" className="text-xs font-medium text-foreground">{ui.customBase}</label>
              <input id="base-custom" type="number" min={MIN_BASE} max={MAX_BASE} value={customBase} onChange={(e) => setCustomBase(e.target.value)} className={`${inputClass} w-24`} />
            </div>
          </div>
          {ok?.prefixBase && <p role="note" className="text-[11px] text-muted-foreground">{fmt(ui.prefixDetected, { base: ok.prefixBase })}</p>}
          {result && "error" in result && <p role="alert" className="text-xs text-red-500">{ui[result.error]}</p>}
          {!result && <p className="text-xs text-muted-foreground">{ui.empty}</p>}

        </section>

        <section className="flex flex-col gap-3" aria-live="polite">
          {ok && (
            <>
              {ok.bases.map(({ base, text }) => {
                const grouped = groupDigits(text, base === 2 ? 4 : base === 16 ? 2 : base === 10 ? 3 : 4);
                return (
                  <div key={base} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">{labels[base] ?? fmt(ui.custom, { base })}</span>
                      <Button variant="ghost" size="xs" onClick={() => copy(text)} className="gap-1 text-muted-foreground hover:text-foreground">
                        <Copy className="size-3" />
                        {ui.copy}
                      </Button>
                    </div>
                    <pre className="whitespace-pre-wrap break-all rounded-lg border border-border/80 bg-muted/20 p-2.5 font-mono text-xs">{grouped}</pre>
                  </div>
                );
              })}
              <div className="flex flex-col gap-1 border-t border-border/60 pt-3">
                {ok.twos ? (
                  <>
                    <h3 className="text-xs font-semibold text-foreground">{fmt(ui.twosTitle, { width: ok.twos.width })}</h3>
                    <p className="text-[11px] text-muted-foreground">{ui.twosNote}</p>
                    <dl className="grid grid-cols-[70px_minmax(0,1fr)] gap-x-3 gap-y-1 font-mono text-xs">
                      <dt className="text-muted-foreground">{ui.twosBinary}</dt>
                      <dd className="break-all">{groupDigits(ok.twos.binary, 4)}</dd>
                      <dt className="text-muted-foreground">{ui.twosHex}</dt>
                      <dd>{groupDigits(ok.twos.hex, 2)}</dd>
                    </dl>
                  </>
                ) : (
                  <p className="text-[11px] text-muted-foreground">{ui.twosNone}</p>
                )}
              </div>
            </>
          )}
          <div className="flex flex-col gap-1.5 border-t border-border/60 pt-3">
            <h3 className="text-xs font-semibold text-foreground">{ui.reverseTitle}</h3>
            <p className="text-[11px] text-muted-foreground">{ui.reverseHint}</p>
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex min-w-40 flex-1 flex-col gap-1.5">
                <label htmlFor="base-pattern" className="text-[11px] text-muted-foreground">{ui.pattern}</label>
                <input id="base-pattern" value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} autoComplete="off" placeholder="ff" className={inputClass} />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-muted-foreground">{ui.width}</span>
                <SegmentedControl value={width} onChange={setWidth} options={widthOptions} label={ui.width} role="radiogroup" mono />
              </div>
            </div>
            {reverse && "value" in reverse && <p role="status" className="font-mono text-xs text-emerald-700 dark:text-emerald-400">{fmt(ui.reverseResult, { value: reverse.value.toString() })}</p>}
            {reverse && "error" in reverse && <p role="alert" className="text-xs text-red-500">{ui[reverse.error]}</p>}
          </div>
        </section>
      </div>
    </ToolLayout>
  );
}
