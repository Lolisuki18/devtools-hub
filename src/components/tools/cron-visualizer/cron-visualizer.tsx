"use client";

import { useMemo, useState } from "react";
import { buildCronExports } from "@/lib/cron-export-utils";
import { useCopy } from "@/lib/use-copy";
import {
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  Columns3,
  Check,
  Copy,
  Globe2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { STRINGS } from "./cron-visualizer.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/share-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { useIsClient } from "@/lib/use-is-client";
import {
  CRON_PRESETS,
  compareZoneChoices,
  defaultCompareZones,
  describeCron,
  findDstNotices,
  formatCompactDate,
  formatExecutionDate,
  getDeviceTimezone,
  getNextExecutions,
  getTimezoneOptions,
  isValidTimezone,
  utcOffsetLabel,
} from "@/lib/cron-utils";

interface CronVisualizerProps {
  icon: LucideIcon;
}

const DEFAULT_EXPRESSION = "0 22 * * 1-5";
const EXECUTION_COUNT = 8;

export function CronVisualizer({ icon }: CronVisualizerProps) {
  const { dict, language } = useLanguage();

  // Device timezone only exists in the browser; "UTC" is used for the prerender so hydration matches.
  const isClient = useIsClient();
  const deviceTimezone = useMemo(() => (isClient ? getDeviceTimezone() : "UTC"), [isClient]);
  const timezoneOptions = useMemo(() => getTimezoneOptions(deviceTimezone), [deviceTimezone]);

  const [expression, setExpression] = useState(DEFAULT_EXPRESSION);
  const [tzOverride, setSelectedTz] = useState<string | null>(null);
  const selectedTz = tzOverride ?? deviceTimezone;
  // The zone the cron fields are written in. UTC keeps the tool's original behaviour.
  const [scheduleTz, setScheduleTz] = useState("UTC");
  const [zonesOverride, setZonesOverride] = useState<string[] | null>(null);
  const compareChoices = useMemo(() => compareZoneChoices(deviceTimezone), [deviceTimezone]);
  const compareZones = zonesOverride ?? defaultCompareZones(deviceTimezone);
  const scheduleOptions = useMemo(() => getTimezoneOptions(deviceTimezone), [deviceTimezone]);

  const result = useMemo(() => describeCron(expression, language), [expression, language]);
  const { copy } = useCopy();
  const exported = useMemo(() => (isClient && result.isValid ? buildCronExports(expression, scheduleTz) : null), [isClient, expression, result.isValid, scheduleTz]);
  // Depends on "now": computed only in the browser so prerendered HTML never disagrees with hydration.
  const nextExecutions = useMemo(
    () => (isClient && result.isValid ? getNextExecutions(expression, EXECUTION_COUNT, scheduleTz) : []),
    [isClient, expression, result.isValid, scheduleTz]
  );

  // Depends on "now" as well, so like the run list it is computed only in the browser.
  const dstNotices = useMemo(
    () => (isClient && result.isValid ? findDstNotices(expression, scheduleTz) : []),
    [isClient, expression, result.isValid, scheduleTz]
  );

  function handleCopy() {
    navigator.clipboard
      .writeText(expression)
      .then(() => toast.success(dict.common.copiedToast))
      .catch(() => toast.error(dict.common.copyErrorToast));
  }

  const t = useToolStrings(STRINGS);

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="cron-visualizer"
            value={{ expression, tz: selectedTz, scheduleTz, zones: compareZones }}
            apply={(s) => {
              if (typeof s?.expression === "string") setExpression(s.expression);
              if (typeof s?.tz === "string" && timezoneOptions.some((o) => o.value === s.tz)) setSelectedTz(s.tz);
              if (typeof s?.scheduleTz === "string" && isValidTimezone(s.scheduleTz)) setScheduleTz(s.scheduleTz);
              if (Array.isArray(s?.zones)) setZonesOverride(s.zones.filter((z: unknown): z is string => typeof z === "string" && isValidTimezone(z)));
            }}
          />
          <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{t.copy}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          {result.isValid ? (
            <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
              <span className="size-2 rounded-full bg-emerald-500" />
              {t.valid}
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-medium">
              <span className="size-2 rounded-full bg-rose-500" />
              {t.invalid}
            </span>
          )}
          <span className="flex items-center gap-1.5 font-mono">
            <Globe2 className="size-3" />
            {deviceTimezone}
          </span>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        {/* 1. Input section */}
        <div className="shrink-0 flex flex-col gap-3">
          <label htmlFor="cron-expression" className="text-xs font-semibold text-foreground">{t.inputLabel}</label>
          <input
            id="cron-expression"
            type="text"
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            spellCheck={false}
            placeholder={DEFAULT_EXPRESSION}
            className={cn(
              "h-14 w-full rounded-xl border bg-card px-4 font-mono text-xl sm:text-2xl tracking-wide outline-none transition-all",
              result.isValid
                ? "border-input focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
                : "border-destructive/50 text-destructive focus:ring-2 focus:ring-destructive/20"
            )}
          />

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground mr-1">
              <Sparkles className="size-3 text-emerald-700 dark:text-emerald-400" />
              {t.presets}
            </span>
            {CRON_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setExpression(preset.expression)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                  expression === preset.expression
                    ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400"
                    : "border-border/80 text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                {language === "vi" ? preset.labelVi : preset.labelEn}
              </button>
            ))}
          </div>
        </div>

        <div className="shrink-0 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <Globe2 className="size-3.5" />
            {t.scheduleTzLabel}
          </span>
          <Select value={scheduleTz} onValueChange={(value) => value && setScheduleTz(value)}>
            <SelectTrigger size="sm" aria-label={t.scheduleTzLabel} className="min-w-[220px] font-mono text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {scheduleOptions.map((tz) => (
                <SelectItem key={tz.value} value={tz.value}>
                  {language === "vi" ? tz.labelVi : tz.labelEn}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="basis-full text-[11px] text-muted-foreground">{t.scheduleTzHint}</p>
        </div>

        {/* 2. Translation card */}
        <div
          className={cn(
            "shrink-0 rounded-xl border p-4 flex items-start gap-3",
            result.isValid
              ? "border-emerald-500/30 bg-emerald-500/5"
              : "border-destructive/30 bg-destructive/5"
          )}
        >
          {result.isValid ? (
            <Check className="size-5 shrink-0 text-emerald-700 dark:text-emerald-400 mt-0.5" />
          ) : (
            <AlertCircle className="size-5 shrink-0 text-destructive mt-0.5" />
          )}
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
              {result.isValid ? t.translationLabel : t.invalidTitle}
            </p>
            <p
              className={cn(
                "text-base sm:text-lg font-semibold leading-snug",
                result.isValid ? "text-foreground" : "text-destructive font-mono text-sm"
              )}
            >
              {result.isValid ? result.description : result.error}
            </p>
          </div>
        </div>

        {/* 3. Next executions list */}
        <div className="flex min-h-0 flex-1 flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarClock className="size-4 text-emerald-700 dark:text-emerald-400" />
              <h3 className="text-xs font-semibold text-foreground">{t.nextRunsLabel}</h3>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Globe2 className="size-3.5" />
                {t.timezoneLabel}
              </span>
              <Select value={selectedTz} onValueChange={(value) => value && setSelectedTz(value)}>
                <SelectTrigger size="sm" aria-label={t.timezoneLabel} className="min-w-[220px] font-mono text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timezoneOptions.map((tz) => (
                    <SelectItem key={tz.value} value={tz.value}>
                      {language === "vi" ? tz.labelVi : tz.labelEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div tabIndex={0} className="min-h-0 flex-1 overflow-auto rounded-lg border border-border/60">
            {!result.isValid || nextExecutions.length === 0 ? (
              <div className="flex h-full min-h-[120px] items-center justify-center p-6 text-center text-xs text-muted-foreground">
                {t.waiting}
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <tbody>
                  {nextExecutions.map((exec, i) => (
                    <tr
                      key={exec.isoUtc}
                      className={cn(
                        "border-b border-border/40 last:border-0",
                        i === 0 && "bg-emerald-500/5"
                      )}
                    >
                      <td className="w-10 px-3 py-2 font-mono text-muted-foreground">{i + 1}</td>
                      <td className="px-3 py-2 font-mono text-foreground">
                        {formatExecutionDate(exec.date, selectedTz, language)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {i === 0 && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-400">
                            {t.next}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {dstNotices.length > 0 && (
          <section role="note" aria-labelledby="cron-dst-title" className="shrink-0 rounded-xl border border-amber-500/40 bg-amber-500/5 p-3">
            <h3 id="cron-dst-title" className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="size-4" />
              {t.dstTitle}
            </h3>
            <p className="mb-2 text-[11px] text-muted-foreground">{t.dstHint}</p>
            <ul className="list-disc space-y-0.5 pl-5 text-xs text-foreground">
              {dstNotices.map((n) => (
                <li key={n.date + n.kind}>{fmt(n.kind === "gap" ? t.dstGap : t.dstOverlap, { date: n.date, from: n.from, to: n.to, runs: n.runs })}</li>
              ))}
            </ul>
          </section>
        )}

        {exported && (
          <section aria-labelledby="cron-export-title" className="shrink-0 flex flex-col gap-3 rounded-xl border border-border bg-card/40 p-3">
            <h3 id="cron-export-title" className="text-xs font-semibold text-foreground">{t.exportTitle}</h3>
            {exported.ok ? (
              <>
                <p className="text-[11px] text-muted-foreground">{t.exportHint}</p>
                {exported.value.warnings.length > 0 && (
                  <ul aria-label={t.exportTitle} className="list-disc space-y-0.5 pl-5 text-[11px] text-amber-800 dark:text-amber-300">
                    {exported.value.warnings.map((w) => (
                      <li key={w.kind}>
                        {w.kind === "github-utc"
                          ? fmt(t.exportUtcWarn, { timezone: w.timezone })
                          : w.kind === "github-too-frequent"
                            ? fmt(t.exportFrequentWarn, { minutes: w.minutes })
                            : w.kind === "eventbridge-utc"
                              ? fmt(t.exportEventBridgeUtcWarn, { timezone: w.timezone })
                              : w.kind === "both-days"
                                ? t.exportBothDays
                                : t.exportQuartzSyntax}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {(
                    [
                      [t.exportGithub, exported.value.githubActions],
                      [t.exportK8s, exported.value.kubernetes],
                      [t.exportQuartz, exported.value.quartz],
                      [t.exportEventBridge, exported.value.eventBridge],
                    ] as const
                  )
                    .filter((entry): entry is readonly [string, string] => entry[1] !== undefined)
                    .map(([label, code]) => (
                    <div key={label} className="flex min-w-0 flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-foreground">{label}</span>
                        <Button variant="outline" size="xs" onClick={() => copy(code)} aria-label={label + ": " + t.exportCopy} className="h-7 text-xs">
                          {t.exportCopy}
                        </Button>
                      </div>
                      <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-border/60 bg-muted/30 p-3 font-mono text-[11px] leading-relaxed">{code}</pre>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                {exported.reason === "seconds" ? t.exportSeconds : exported.reason === "unsafe" ? t.exportUnsafe : t.exportInvalid}
              </p>
            )}
          </section>
        )}

        {/* 4. The same runs in several time zones at once */}
        <section aria-labelledby="cron-compare-title" className="shrink-0 flex flex-col gap-3 rounded-xl border border-border bg-card/40 p-3">
          <div className="flex items-center gap-2">
            <Columns3 className="size-4 text-emerald-700 dark:text-emerald-400" />
            <h3 id="cron-compare-title" className="text-xs font-semibold text-foreground">{t.compareTitle}</h3>
          </div>
          <p className="text-[11px] text-muted-foreground">{t.compareHint}</p>
          <div role="group" aria-label={t.compareZones} className="flex flex-wrap gap-x-4 gap-y-1.5">
            {compareChoices.map((zone) => (
              <label key={zone} className="flex items-center gap-1.5 font-mono text-[11px] text-foreground">
                <input
                  type="checkbox"
                  checked={compareZones.includes(zone)}
                  onChange={(e) =>
                    setZonesOverride(
                      e.target.checked
                        ? compareChoices.filter((z) => z === zone || compareZones.includes(z))
                        : compareZones.filter((z) => z !== zone)
                    )
                  }
                  className="size-3.5 accent-emerald-600"
                />
                {zone}
              </label>
            ))}
          </div>
          <div tabIndex={0} className="scroll-x-hint overflow-auto rounded-lg border border-border/60">
            {!result.isValid || nextExecutions.length === 0 ? (
              <div className="flex min-h-[80px] items-center justify-center p-6 text-center text-xs text-muted-foreground">{t.waiting}</div>
            ) : compareZones.length === 0 ? (
              <div className="flex min-h-[80px] items-center justify-center p-6 text-center text-xs text-muted-foreground">{t.noZones}</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border/60 bg-muted/50 font-semibold text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">{t.runNumber}</th>
                    {compareZones.map((zone) => (
                      <th key={zone} className="px-3 py-2 font-mono">
                        {zone}
                        <span className="ml-1 font-normal opacity-70">{utcOffsetLabel(nextExecutions[0].date, zone)}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {nextExecutions.map((exec, i) => (
                    <tr key={exec.isoUtc} className={cn("border-b border-border/40 last:border-0", i === 0 && "bg-emerald-500/5")}>
                      <td className="px-3 py-2 text-muted-foreground">{i + 1}</td>
                      {compareZones.map((zone) => (
                        <td key={zone} className="px-3 py-2 text-foreground whitespace-nowrap">
                          {formatCompactDate(exec.date, zone, language)}
                          <span className="ml-1 text-[10px] text-muted-foreground">{utcOffsetLabel(exec.date, zone)}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </ToolLayout>
  );
}
