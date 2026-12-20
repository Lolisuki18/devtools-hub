"use client";

import { useMemo, useState } from "react";

import { STRINGS } from "./cost-estimator.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { Badge } from "@/components/ui/badge";
import { AI_MODELS, estimateUsageCost, formatCost, PRICES_CHECKED_AT } from "@/lib/ai-tokenizer-utils";

const inputClass =
  "w-full rounded-lg border border-input bg-background px-2.5 py-1.5 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20";

/** Monthly cost of a usage pattern across every model; input tokens start from the current text's token count. */
export function CostEstimator({ tokenCount, currentModelId }: { tokenCount: number; currentModelId: string }) {
  const ui = useToolStrings(STRINGS);
  // `null` means "follow the token count of the text"; once the user types a number it is theirs.
  const [inputOverride, setInputOverride] = useState<number | null>(null);
  const [outputTokens, setOutputTokens] = useState(500);
  const [requestsPerDay, setRequestsPerDay] = useState(1000);
  const [cachedPercent, setCachedPercent] = useState(0);
  const [cacheWritePercent, setCacheWritePercent] = useState(0);

  const inputTokens = inputOverride ?? tokenCount;
  const rows = useMemo(
    () =>
      AI_MODELS.map((model) => ({
        model,
        ...estimateUsageCost(model, { inputTokens, outputTokens, requestsPerDay, cachedShare: cachedPercent / 100, cacheWriteShare: cacheWritePercent / 100 }),
      })).sort((a, b) => a.perMonth - b.perMonth),
    [inputTokens, outputTokens, requestsPerDay, cachedPercent, cacheWritePercent]
  );

  const num = (v: string) => Math.max(0, Number(v) || 0);

  return (
    <section className="space-y-3 rounded-xl border border-border/70 p-3" aria-labelledby="cost-estimator-title">
      <div>
        <h4 id="cost-estimator-title" className="text-sm font-semibold text-foreground">{ui.title}</h4>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{ui.intro}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <label className="flex flex-col gap-1 text-[11px] text-muted-foreground">
          {ui.inputTokens}
          <input type="number" min={0} value={inputTokens} onChange={(e) => setInputOverride(num(e.target.value))} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-muted-foreground">
          {ui.outputTokens}
          <input type="number" min={0} value={outputTokens} onChange={(e) => setOutputTokens(num(e.target.value))} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-muted-foreground">
          {ui.requestsPerDay}
          <input type="number" min={0} value={requestsPerDay} onChange={(e) => setRequestsPerDay(num(e.target.value))} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-muted-foreground">
          {ui.cachedShare}
          <input type="number" min={0} max={100} value={cachedPercent} onChange={(e) => setCachedPercent(Math.min(100, num(e.target.value)))} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-muted-foreground">
          {ui.cacheWriteShare}
          <input type="number" min={0} max={100} value={cacheWritePercent} onChange={(e) => setCacheWritePercent(Math.min(100, num(e.target.value)))} className={inputClass} />
        </label>
      </div>
      <div tabIndex={0} className="scroll-x-hint rounded-xl border border-border/70">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="border-b border-border/60 bg-muted/50 font-semibold text-muted-foreground">
            <tr>
              <th className="px-3 py-2">{ui.model}</th>
              <th className="px-3 py-2 text-right">{ui.perRequest}</th>
              <th className="hidden px-3 py-2 text-right sm:table-cell">{ui.perDay}</th>
              <th className="px-3 py-2 text-right">{ui.perMonth}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 font-mono">
            {rows.map((row, i) => (
              <tr key={row.model.id} className={row.model.id === currentModelId ? "bg-emerald-500/10" : ""}>
                <td className="flex items-center gap-1.5 px-3 py-2 font-sans font-medium text-foreground">
                  {row.model.name}
                  {i === 0 && (
                    <Badge variant="outline" className="h-4 border-emerald-500 px-1 text-[9px] text-emerald-700 dark:text-emerald-400">
                      {ui.cheapest}
                    </Badge>
                  )}
                </td>
                <td className="px-3 py-2 text-right text-muted-foreground">{formatCost(row.perRequest)}</td>
                <td className="hidden px-3 py-2 text-right text-muted-foreground sm:table-cell">{formatCost(row.perDay)}</td>
                <td className="px-3 py-2 text-right font-bold text-foreground">{formatCost(row.perMonth)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-muted-foreground">{ui.note}</p>
      <p className="text-[11px] text-muted-foreground">{fmt(ui.pricesChecked, { date: PRICES_CHECKED_AT })}</p>
    </section>
  );
}
