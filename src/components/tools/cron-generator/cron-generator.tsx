"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CalendarCog, Check, Copy, Eraser, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { useIsClient } from "@/lib/use-is-client";
import {
  FIELD_METAS,
  buildCronExpression,
  defaultSpecs,
  parseCronExpression,
  type CronFieldId,
  type FieldMeta,
  type FieldMode,
  type FieldSpec,
} from "@/lib/cron-builder-utils";
import { describeCron, formatExecutionDate, getNextExecutions } from "@/lib/cron-utils";

interface CronGeneratorProps {
  icon: LucideIcon;
}

const MODES: FieldMode[] = ["every", "step", "values", "range"];

function valueLabel(meta: FieldMeta, v: number): string {
  if (meta.id === "month") return meta.names![v - 1];
  if (meta.id === "dayOfWeek") return meta.names![v];
  return String(v);
}

const PRESET_EXPRESSIONS: { label: [string, string]; expression: string }[] = [
  { label: ["Mỗi phút", "Every minute"], expression: "* * * * *" },
  { label: ["Mỗi 15 phút", "Every 15 minutes"], expression: "*/15 * * * *" },
  { label: ["Hàng ngày lúc 02:30", "Daily at 02:30"], expression: "30 2 * * *" },
  { label: ["Giờ hành chính (T2–T6, 9–17h)", "Weekdays 9–17h"], expression: "0 9-17 * * 1-5" },
  { label: ["Đầu tháng", "First of the month"], expression: "0 0 1 * *" },
];

export function CronGenerator({ icon }: CronGeneratorProps) {
  const { dict, language } = useLanguage();
  const isVi = language === "vi";

  const [specs, setSpecs] = useState<Record<CronFieldId, FieldSpec>>(defaultSpecs);
  const [pasted, setPasted] = useState("");

  const expression = useMemo(() => buildCronExpression(specs), [specs]);
  const description = useMemo(() => describeCron(expression, language), [expression, language]);
  // Next runs depend on "now", so they are only computed in the browser (the prerendered HTML would be stale).
  const isClient = useIsClient();
  const nextRuns = useMemo(
    () => (isClient && description.isValid ? getNextExecutions(expression, 5) : []),
    [isClient, expression, description.isValid]
  );

  const fieldLabels: Record<CronFieldId, string> = {
    minute: isVi ? "Phút" : "Minute",
    hour: isVi ? "Giờ" : "Hour",
    dayOfMonth: isVi ? "Ngày trong tháng" : "Day of month",
    month: isVi ? "Tháng" : "Month",
    dayOfWeek: isVi ? "Thứ trong tuần" : "Day of week",
  };
  const modeLabels: Record<FieldMode, string> = {
    every: isVi ? "Mọi giá trị" : "Every",
    step: isVi ? "Mỗi N" : "Every N",
    values: isVi ? "Giá trị cụ thể" : "Specific",
    range: isVi ? "Khoảng" : "Range",
  };

  const t = {
    title: isVi ? "Tạo biểu thức Cron" : "Cron Expression Generator",
    description: isVi
      ? "Chọn lịch chạy bằng giao diện trực quan — nhận biểu thức Cron, diễn giải và các lần chạy kế tiếp."
      : "Pick a schedule visually — get the cron expression, a plain-language summary and the next runs.",
    presets: isVi ? "Mẫu nhanh" : "Quick presets",
    result: isVi ? "Biểu thức Cron" : "Cron expression",
    fromExpr: isVi ? "Hoặc dán biểu thức để chỉnh sửa" : "Or paste an expression to edit",
    applyExpr: isVi ? "Áp dụng" : "Apply",
    badExpr: isVi ? "Cần đúng 5 trường (phút giờ ngày tháng thứ)" : "Needs exactly 5 fields (min hour dom month dow)",
    unsupported: isVi ? "Chỉ nhận mẫu *, */N, a-b, a,b,c" : "Only *, */N, a-b and a,b,c patterns are supported",
    next: isVi ? "5 lần chạy tiếp theo (UTC)" : "Next 5 runs (UTC)",
    copy: isVi ? "Sao chép" : "Copy",
    step: isVi ? "Mỗi" : "Every",
    from: isVi ? "Từ" : "From",
    to: isVi ? "đến" : "to",
  };

  function copy(text: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success(dict.common.copiedToast))
      .catch(() => toast.error(dict.common.copyErrorToast));
  }

  function update(id: CronFieldId, patch: Partial<FieldSpec>) {
    setSpecs((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  }

  function applyExpression(text: string) {
    const parsed = parseCronExpression(text);
    if (!parsed) {
      toast.error(t.badExpr);
      return;
    }
    // Re-serialising must reproduce the input, otherwise the expression uses syntax the pickers can't represent.
    if (buildCronExpression(parsed) !== text.trim().split(/\s+/).join(" ")) {
      toast.error(t.unsupported);
      return;
    }
    setSpecs(parsed);
  }

  const numberInput = (value: number, onChange: (n: number) => void, min: number, max: number, label: string) => (
    <input
      type="number"
      aria-label={label}
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-8 w-20 rounded-md border border-input bg-background px-2 font-mono text-xs outline-none focus:border-emerald-500/60"
    />
  );

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="cron-generator"
            value={expression}
            apply={(s) => {
              if (typeof s === "string") {
                const parsed = parseCronExpression(s);
                if (parsed) setSpecs(parsed);
              }
            }}
          />
          <Button variant="outline" size="sm" onClick={() => copy(expression)} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="hidden sm:inline">{t.copy}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSpecs(defaultSpecs())}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="hidden sm:inline">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          <span className="font-mono">{expression}</span>
          {description.isValid ? (
            <span className="font-medium text-emerald-600 dark:text-emerald-400">{isVi ? "Hợp lệ" : "Valid"}</span>
          ) : (
            <span className="font-medium text-destructive">{isVi ? "Không hợp lệ" : "Invalid"}</span>
          )}
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        {/* Result */}
        <section className="shrink-0 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.result}</p>
          <div className="flex items-center justify-between gap-3">
            <code className="font-mono text-2xl font-bold tracking-wide text-foreground sm:text-3xl">{expression}</code>
            <button
              type="button"
              onClick={() => copy(expression)}
              aria-label={t.copy}
              className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Copy className="size-4" />
            </button>
          </div>
          <p className="mt-1 flex items-start gap-2 text-sm font-medium text-foreground">
            {description.isValid ? (
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            )}
            {description.isValid ? description.description : description.error}
          </p>
        </section>

        {/* Presets */}
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <span className="mr-1 flex items-center gap-1 text-[11px] text-muted-foreground">
            <CalendarCog className="size-3 text-emerald-600 dark:text-emerald-400" />
            {t.presets}
          </span>
          {PRESET_EXPRESSIONS.map((p) => (
            <button
              key={p.expression}
              type="button"
              onClick={() => applyExpression(p.expression)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                expression === p.expression
                  ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-border/80 text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              {isVi ? p.label[0] : p.label[1]}
            </button>
          ))}
        </div>

        {/* Field pickers */}
        <div className="grid shrink-0 grid-cols-1 gap-3 lg:grid-cols-2">
          {FIELD_METAS.map((meta) => {
            const spec = specs[meta.id];
            const range = Array.from({ length: meta.max - meta.min + 1 }, (_, i) => meta.min + i);
            return (
              <fieldset key={meta.id} className="flex flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
                <legend className="px-1 text-xs font-semibold text-foreground">
                  {fieldLabels[meta.id]} <span className="font-mono font-normal text-muted-foreground">({meta.min}–{meta.max})</span>
                </legend>
                <div role="radiogroup" aria-label={fieldLabels[meta.id]} className="flex flex-wrap gap-1.5">
                  {MODES.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={spec.mode === mode}
                      onClick={() => update(meta.id, { mode })}
                      className={cn(
                        "rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors",
                        spec.mode === mode
                          ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "border-border text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {modeLabels[mode]}
                    </button>
                  ))}
                </div>
                {spec.mode === "step" && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {t.step}
                    {numberInput(spec.step, (n) => update(meta.id, { step: n }), 1, meta.max - meta.min + 1, fieldLabels[meta.id])}
                  </div>
                )}
                {spec.mode === "range" && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {t.from}
                    {numberInput(spec.from, (n) => update(meta.id, { from: n }), meta.min, meta.max, `${fieldLabels[meta.id]} from`)}
                    {t.to}
                    {numberInput(spec.to, (n) => update(meta.id, { to: n }), meta.min, meta.max, `${fieldLabels[meta.id]} to`)}
                  </div>
                )}
                {spec.mode === "values" && (
                  <div className="flex flex-wrap gap-1">
                    {range.map((v) => {
                      const on = spec.values.includes(v);
                      return (
                        <button
                          key={v}
                          type="button"
                          aria-pressed={on}
                          onClick={() =>
                            update(meta.id, { values: on ? spec.values.filter((x) => x !== v) : [...spec.values, v] })
                          }
                          className={cn(
                            "min-w-8 rounded-md border px-1.5 py-1 font-mono text-[11px] transition-colors",
                            on
                              ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                              : "border-border text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {valueLabel(meta, v)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </fieldset>
            );
          })}
        </div>

        {/* Paste to edit */}
        <section className="flex shrink-0 flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
          <label htmlFor="cron-paste" className="text-xs font-semibold text-foreground">
            {t.fromExpr}
          </label>
          <div className="flex gap-2">
            <input
              id="cron-paste"
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
              spellCheck={false}
              placeholder="*/5 9-17 * * 1-5"
              className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-3 font-mono text-sm outline-none focus:border-emerald-500/60"
            />
            <Button size="sm" variant="outline" onClick={() => applyExpression(pasted)} disabled={!pasted.trim()}>
              {t.applyExpr}
            </Button>
          </div>
        </section>

        {/* Next runs */}
        {nextRuns.length > 0 && (
          <section className="shrink-0 rounded-xl border border-border bg-card/40 p-3">
            <h3 className="mb-2 text-xs font-semibold text-foreground">{t.next}</h3>
            <ol className="divide-y divide-border/40 rounded-lg border border-border/60">
              {nextRuns.map((run, i) => (
                <li key={run.isoUtc} className="flex items-center gap-3 px-3 py-1.5 font-mono text-xs">
                  <span className="w-5 text-muted-foreground/60">{i + 1}</span>
                  {formatExecutionDate(run.date, "UTC", language)}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </ToolLayout>
  );
}
