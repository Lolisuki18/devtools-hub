"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowDownUp, Check, Copy, Globe2, Timer, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { getDeviceTimezone, getTimezoneOptions } from "@/lib/cron-utils";
import {
  formatInTimezone,
  formatRelative,
  getOffsetLabel,
  instantToWallClock,
  parseInstant,
  toRepresentations,
  wallClockToInstant,
} from "@/lib/timestamp-utils";

interface TimestampConverterProps {
  icon: LucideIcon;
}

interface RowProps {
  id: string;
  label: string;
  value: string;
  copiedKey: string | null;
  copyLabel: string;
  onCopy: (id: string, value: string) => void;
}

function Row({ id, label, value, copiedKey, copyLabel, onCopy }: RowProps) {
  const copied = copiedKey === id;
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border/40 px-3 py-2 last:border-0">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="truncate font-mono text-xs text-foreground" title={value}>{value}</p>
      </div>
      <button
        type="button"
        onClick={() => onCopy(id, value)}
        aria-label={copyLabel}
        className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
      </button>
    </div>
  );
}

export function TimestampConverter({ icon }: TimestampConverterProps) {
  const { dict, language } = useLanguage();
  const isVi = language === "vi";

  const [tz, setTz] = useState("UTC");
  const [deviceTz, setDeviceTz] = useState("UTC");
  const [now, setNow] = useState<Date | null>(null);
  const [rawInput, setRawInput] = useState("");
  const [wallClock, setWallClock] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Device timezone and the live clock only exist in the browser; resolve them after mount.
  useEffect(() => {
    const id = setTimeout(() => {
      const device = getDeviceTimezone();
      setDeviceTz(device);
      setTz(device);
      setNow(new Date());
    }, 0);
    const tick = setInterval(() => setNow(new Date()), 1000);
    return () => {
      clearTimeout(id);
      clearInterval(tick);
    };
  }, []);

  const timezoneOptions = useMemo(() => getTimezoneOptions(deviceTz), [deviceTz]);

  const parsed = useMemo(() => parseInstant(rawInput), [rawInput]);
  const fromWallClock = useMemo(() => (wallClock ? wallClockToInstant(wallClock, tz) : null), [wallClock, tz]);

  const t = {
    title: isVi ? "Chuyển đổi Unix Timestamp" : "Unix Timestamp Converter",
    description: isVi
      ? "Đổi timestamp (giây/mili giây/micro giây) sang ngày giờ và ngược lại, theo múi giờ bạn chọn."
      : "Convert Unix timestamps (seconds/ms/µs) to dates and back, in the timezone you choose.",
    nowLabel: isVi ? "Hiện tại" : "Current time",
    useNow: isVi ? "Dùng thời điểm hiện tại" : "Use current time",
    tzLabel: isVi ? "Múi giờ" : "Timezone",
    toDate: isVi ? "Timestamp → Ngày giờ" : "Timestamp → Date",
    toStamp: isVi ? "Ngày giờ → Timestamp" : "Date → Timestamp",
    inputPlaceholder: isVi ? "Dán timestamp hoặc chuỗi ngày (ISO 8601...)" : "Paste a timestamp or a date string (ISO 8601...)",
    detected: isVi ? "Nhận dạng" : "Detected",
    seconds: isVi ? "Giây (s)" : "Seconds (s)",
    milliseconds: isVi ? "Mili giây (ms)" : "Milliseconds (ms)",
    inTz: isVi ? "Theo múi giờ đã chọn" : "In selected timezone",
    relative: isVi ? "Tương đối" : "Relative",
    wallLabel: isVi ? "Chọn ngày giờ (theo múi giờ đã chọn)" : "Pick date & time (in selected timezone)",
  };

  const unitNames: Record<string, string> = {
    seconds: isVi ? "giây" : "seconds",
    milliseconds: isVi ? "mili giây" : "milliseconds",
    microseconds: isVi ? "micro giây" : "microseconds",
    nanoseconds: isVi ? "nano giây" : "nanoseconds",
    text: isVi ? "chuỗi ngày giờ" : "date string",
  };

  const errorText =
    !parsed.ok && parsed.error !== "empty"
      ? parsed.error === "outOfRange"
        ? isVi ? "Giá trị nằm ngoài phạm vi ngày giờ hợp lệ" : "Value is outside the valid date range"
        : isVi ? "Không nhận dạng được timestamp hoặc ngày giờ" : "Could not recognise this timestamp or date"
      : null;

  function copy(key: string, value: string) {
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setCopiedKey(key);
        setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1200);
        toast.success(dict.common.copiedToast);
      })
      .catch(() => toast.error(dict.common.copyErrorToast));
  }

  function fillWithNow() {
    const current = new Date();
    setRawInput(String(Math.floor(current.getTime() / 1000)));
    setWallClock(instantToWallClock(current, tz).slice(0, 19));
  }

  const reps = parsed.ok ? toRepresentations(parsed.date) : null;
  const wallReps = fromWallClock ? toRepresentations(fromWallClock) : null;

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="timestamp-converter"
            value={{ rawInput, tz }}
            apply={(s) => {
              if (typeof s?.rawInput === "string") setRawInput(s.rawInput);
              if (typeof s?.tz === "string") setTz(s.tz);
            }}
          />
          <Button variant="outline" size="sm" onClick={fillWithNow} className="gap-1.5">
            <Timer className="size-3.5" />
            <span className="hidden sm:inline">{t.useNow}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          <span className="flex items-center gap-1.5 font-mono">
            <Globe2 className="size-3" />
            {deviceTz}
          </span>
          {parsed.ok && (
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              {t.detected}: {unitNames[parsed.unit]}
            </span>
          )}
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        {/* Live clock + timezone */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card/40 px-4 py-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.nowLabel}</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-foreground sm:text-xl">
              {now ? Math.floor(now.getTime() / 1000) : "—"}
              <span className="ml-3 text-xs font-normal text-muted-foreground">
                {now ? `${now.getTime()} ms` : ""}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <Globe2 className="size-3.5" />
              {t.tzLabel}
            </span>
            <Select value={tz} onValueChange={(value) => value && setTz(value)}>
              <SelectTrigger size="sm" className="min-w-[220px] font-mono text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {timezoneOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {isVi ? o.labelVi : o.labelEn}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Timestamp → Date */}
          <section className="flex flex-col gap-3 rounded-xl border border-border bg-card/40 p-4">
            <h3 className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <ArrowDownUp className="size-4 text-emerald-600 dark:text-emerald-400" />
              {t.toDate}
            </h3>
            <input
              type="text"
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              spellCheck={false}
              placeholder={t.inputPlaceholder}
              className={cn(
                "h-11 w-full rounded-lg border bg-background px-3 font-mono text-sm outline-none transition-all",
                errorText
                  ? "border-destructive/50 focus:ring-2 focus:ring-destructive/20"
                  : "border-input focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
              )}
            />
            {errorText && (
              <p className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5" />
                {errorText}
              </p>
            )}
            {parsed.ok && reps && (
              <div className="rounded-lg border border-border/60">
                <Row
                  copiedKey={copiedKey} copyLabel={dict.common.copy} onCopy={copy} id="tz"
                  label={`${t.inTz} (${getOffsetLabel(parsed.date, tz)})`}
                  value={formatInTimezone(parsed.date, tz, language)}
                />
                <Row copiedKey={copiedKey} copyLabel={dict.common.copy} onCopy={copy} id="iso" label="ISO 8601 (UTC)" value={reps.iso} />
                <Row copiedKey={copiedKey} copyLabel={dict.common.copy} onCopy={copy} id="utc" label="RFC 2822 (UTC)" value={reps.utc} />
                <Row copiedKey={copiedKey} copyLabel={dict.common.copy} onCopy={copy} id="s" label={t.seconds} value={reps.seconds} />
                <Row copiedKey={copiedKey} copyLabel={dict.common.copy} onCopy={copy} id="ms" label={t.milliseconds} value={reps.milliseconds} />
                {now && <Row copiedKey={copiedKey} copyLabel={dict.common.copy} onCopy={copy} id="rel" label={t.relative} value={formatRelative(parsed.date, now, language)} />}
              </div>
            )}
          </section>

          {/* Date → Timestamp */}
          <section className="flex flex-col gap-3 rounded-xl border border-border bg-card/40 p-4">
            <h3 className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <ArrowDownUp className="size-4 rotate-180 text-emerald-600 dark:text-emerald-400" />
              {t.toStamp}
            </h3>
            <label className="text-[11px] text-muted-foreground">{t.wallLabel}</label>
            <input
              type="datetime-local"
              step={1}
              value={wallClock}
              onChange={(e) => setWallClock(e.target.value)}
              className="h-11 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
            {wallReps && fromWallClock && (
              <div className="rounded-lg border border-border/60">
                <Row copiedKey={copiedKey} copyLabel={dict.common.copy} onCopy={copy} id="w-s" label={t.seconds} value={wallReps.seconds} />
                <Row copiedKey={copiedKey} copyLabel={dict.common.copy} onCopy={copy} id="w-ms" label={t.milliseconds} value={wallReps.milliseconds} />
                <Row copiedKey={copiedKey} copyLabel={dict.common.copy} onCopy={copy} id="w-iso" label="ISO 8601 (UTC)" value={wallReps.iso} />
                <Row copiedKey={copiedKey} copyLabel={dict.common.copy} onCopy={copy} id="w-utc" label="RFC 2822 (UTC)" value={wallReps.utc} />
              </div>
            )}
          </section>
        </div>
      </div>
    </ToolLayout>
  );
}
