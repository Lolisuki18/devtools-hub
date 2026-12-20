"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, Sparkles, type LucideIcon } from "lucide-react";

import { STRINGS } from "./cidr-calculator.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { useCopy } from "@/lib/use-copy";
import { MAX_SUBNETS, analyzeCidr, contains, parseCidr, splitCidr } from "@/lib/cidr-calculator-utils";

interface CidrCalculatorProps {
  icon: LucideIcon;
}

const SAMPLE = "10.20.0.0/16";

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 py-1.5 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20";

export function CidrCalculator({ icon }: CidrCalculatorProps) {
  const { dict, language } = useLanguage();
  const t = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [input, setInput] = useState("");
  const [probe, setProbe] = useState("");
  const [newPrefix, setNewPrefix] = useState<number | null>(null);

  const outcome = useMemo(() => {
    if (!input.trim()) return null;
    try {
      return { info: analyzeCidr(input), parsed: parseCidr(input) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [input]);
  const info = outcome && "info" in outcome ? outcome.info : null;
  const parsed = outcome && "parsed" in outcome ? outcome.parsed : null;
  const maxPrefix = parsed ? (parsed.version === 4 ? 32 : 128) : 32;
  const effectivePrefix = parsed ? Math.min(Math.max(newPrefix ?? Math.min(parsed.prefix + 2, maxPrefix), parsed.prefix), maxPrefix) : 0;

  const split = useMemo(() => {
    if (!info || !parsed) return null;
    try {
      return splitCidr(input, effectivePrefix);
    } catch {
      return null;
    }
  }, [info, parsed, input, effectivePrefix]);

  const probeResult = useMemo(() => {
    if (!info || !probe.trim()) return null;
    try {
      return contains(input, probe);
    } catch {
      return null;
    }
  }, [info, input, probe]);

  const rows: { label: string; value: string }[] = info
    ? [
        { label: t.network, value: `${info.network}/${info.prefix}` },
        ...(info.broadcast ? [{ label: t.broadcast, value: info.broadcast }] : []),
        { label: t.mask, value: info.mask },
        ...(info.wildcard ? [{ label: t.wildcard, value: info.wildcard }] : []),
        { label: t.firstHost, value: info.firstHost },
        { label: t.lastHost, value: info.lastHost },
        { label: t.total, value: info.totalAddresses.toLocaleString("en-US") },
        { label: t.usable, value: info.usableHosts.toLocaleString("en-US") },
        { label: t.type, value: String(t[`kind_${info.kind}` as keyof typeof t] ?? info.kind) },
        ...(info.binaryNetwork ? [{ label: t.binary, value: info.binaryNetwork }] : []),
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
            persistKey="cidr-calculator"
            value={input}
            apply={(s) => {
              if (typeof s === "string") setInput(s);
            }}
          />
          <Button variant="ghost" size="sm" onClick={() => setInput(SAMPLE)} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Sparkles className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.useSample}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => { setInput(""); setProbe(""); setNewPrefix(null); }} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={<span className="font-mono">{info ? `${info.network}/${info.prefix}` : "-"}</span>}
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <label htmlFor="cidr-input" className="text-xs font-semibold text-foreground">{t.input}</label>
          <input id="cidr-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t.placeholder} spellCheck={false} autoComplete="off" className={inputClass} />
          {outcome && "error" in outcome && <p role="alert" className="text-xs text-red-500">{fmt(t.error, { message: localizeError(outcome.error ?? "", language) })}</p>}
          {info?.hostBitsSet && <p className="text-xs text-amber-700 dark:text-amber-400">{fmt(t.hostBitsSet, { network: `${info.network}/${info.prefix}` })}</p>}

          {info && (
            <div className="flex flex-col gap-2 rounded-lg border border-border/70 p-3">
              <h3 className="text-xs font-semibold text-foreground">{t.containsTitle}</h3>
              <input aria-label={t.containsTitle} value={probe} onChange={(e) => setProbe(e.target.value)} placeholder={t.containsPlaceholder} spellCheck={false} autoComplete="off" className={inputClass} />
              {probeResult !== null && (
                <p role="status" className={probeResult ? "text-xs text-emerald-700 dark:text-emerald-400" : "text-xs text-red-500"}>
                  {fmt(probeResult ? t.inside : t.outside, { ip: probe.trim(), cidr: `${info.network}/${info.prefix}` })}
                </p>
              )}
            </div>
          )}
        </section>

        <section className="flex min-w-0 flex-col gap-3" aria-live="polite">
          {info && (
            <dl className="divide-y divide-border/50 rounded-lg border border-border/80 bg-muted/20 text-xs">
              {rows.map((r) => (
                <div key={r.label} className="flex items-center justify-between gap-3 px-3 py-1.5">
                  <dt className="shrink-0 text-muted-foreground">{r.label}</dt>
                  <dd className="flex min-w-0 items-center justify-end gap-1">
                    <span className="min-w-0 break-all text-right font-mono">{r.value}</span>
                    <Button variant="ghost" size="icon-sm" className="size-6 shrink-0" aria-label={`${dict.common.copy} ${r.label}`} onClick={() => copy(r.value)}>
                      <Copy className="size-3" />
                    </Button>
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {info && parsed && parsed.prefix < maxPrefix && split && (
            <div className="flex flex-col gap-2 rounded-lg border border-border/70 p-3">
              <h3 className="text-xs font-semibold text-foreground">{t.splitTitle}</h3>
              <label className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
                {t.newPrefix}
                <input type="number" min={parsed.prefix} max={maxPrefix} value={effectivePrefix} onChange={(e) => setNewPrefix(Number(e.target.value))} className={`${inputClass} w-24`} />
              </label>
              <div className="flex items-center justify-between">
                <p className="text-[11px] text-muted-foreground">{fmt(t.splitCount, { count: split.total.toLocaleString("en-US"), shown: String(MAX_SUBNETS) })}</p>
                <Button variant="ghost" size="sm" className="h-7 gap-1.5 px-2 text-xs" onClick={() => copy(split.subnets.join("\n"))}>
                  <Copy className="size-3.5" />
                  {t.copyAll}
                </Button>
              </div>
              <ul className="max-h-64 overflow-auto rounded-md border border-border/60 bg-muted/20 p-2 font-mono text-[11px]">
                {split.subnets.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          )}
        </section>
      </div>
    </ToolLayout>
  );
}
