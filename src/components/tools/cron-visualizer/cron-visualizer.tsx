"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  Check,
  Copy,
  Globe2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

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
  describeCron,
  formatExecutionDate,
  getDeviceTimezone,
  getNextExecutions,
  getTimezoneOptions,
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

  const result = useMemo(() => describeCron(expression, language), [expression, language]);
  // Depends on "now": computed only in the browser so prerendered HTML never disagrees with hydration.
  const nextExecutions = useMemo(
    () => (isClient && result.isValid ? getNextExecutions(expression, EXECUTION_COUNT) : []),
    [isClient, expression, result.isValid]
  );

  function handleCopy() {
    navigator.clipboard
      .writeText(expression)
      .then(() => toast.success(dict.common.copiedToast))
      .catch(() => toast.error(dict.common.copyErrorToast));
  }

  const t = {
    title: language === "vi" ? "Trình mô phỏng lịch Cron" : "Cron Expression Visualizer",
    description:
      language === "vi"
        ? "Dịch biểu thức Cron sang ngôn ngữ tự nhiên và tính thời điểm chạy kế tiếp — không nhầm lẫn múi giờ."
        : "Translate cron expressions to plain language and compute upcoming run times — without timezone confusion.",
    inputLabel: language === "vi" ? "Biểu thức Cron" : "Cron expression",
    presets: language === "vi" ? "Mẫu nhanh" : "Quick presets",
    translationLabel: language === "vi" ? "Diễn giải" : "Translation",
    invalidTitle: language === "vi" ? "Biểu thức Cron không hợp lệ" : "Invalid cron expression",
    nextRunsLabel: language === "vi" ? "Các lần chạy tiếp theo" : "Next executions",
    timezoneLabel: language === "vi" ? "Múi giờ hiển thị" : "Display timezone",
    waiting: language === "vi" ? "Nhập biểu thức hợp lệ để xem lịch chạy" : "Enter a valid expression to see the schedule",
    next: language === "vi" ? "Kế tiếp" : "Next",
  };

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="cron-visualizer"
            value={{ expression, tz: selectedTz }}
            apply={(s) => {
              if (typeof s?.expression === "string") setExpression(s.expression);
              if (typeof s?.tz === "string" && timezoneOptions.some((o) => o.value === s.tz)) setSelectedTz(s.tz);
            }}
          />
          <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="hidden sm:inline">{language === "vi" ? "Sao chép" : "Copy"}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          {result.isValid ? (
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="size-2 rounded-full bg-emerald-500" />
              {language === "vi" ? "Hợp lệ" : "Valid"}
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-medium">
              <span className="size-2 rounded-full bg-rose-500" />
              {language === "vi" ? "Không hợp lệ" : "Invalid"}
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
          <label className="text-xs font-semibold text-foreground">{t.inputLabel}</label>
          <input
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
              <Sparkles className="size-3 text-emerald-600 dark:text-emerald-400" />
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
                    ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    : "border-border/80 text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                {language === "vi" ? preset.labelVi : preset.labelEn}
              </button>
            ))}
          </div>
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
            <Check className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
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
              <CalendarClock className="size-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-xs font-semibold text-foreground">{t.nextRunsLabel}</h3>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Globe2 className="size-3.5" />
                {t.timezoneLabel}
              </span>
              <Select value={selectedTz} onValueChange={(value) => value && setSelectedTz(value)}>
                <SelectTrigger size="sm" className="min-w-[220px] font-mono text-xs">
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

          <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-border/60">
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
                      <td className="w-10 px-3 py-2 font-mono text-muted-foreground/60">{i + 1}</td>
                      <td className="px-3 py-2 font-mono text-foreground">
                        {formatExecutionDate(exec.date, selectedTz, language)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {i === 0 && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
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
      </div>
    </ToolLayout>
  );
}
