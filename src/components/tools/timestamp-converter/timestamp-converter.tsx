"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDownUp,
  Globe2,
  Timer,
  type LucideIcon,
} from "lucide-react";

import { STRINGS } from "./timestamp-converter.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { CopyRow } from "@/components/shared/copy-row";
import { useCopy } from "@/lib/use-copy";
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

export function TimestampConverter({ icon }: TimestampConverterProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";

  const [tz, setTz] = useState("UTC");
  const [deviceTz, setDeviceTz] = useState("UTC");
  const [now, setNow] = useState<Date | null>(null);
  const [rawInput, setRawInput] = useState("");
  const [wallClock, setWallClock] = useState("");
  const { copy, copiedKey } = useCopy();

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

  const timezoneOptions = useMemo(
    () => getTimezoneOptions(deviceTz),
    [deviceTz],
  );

  const parsed = useMemo(() => parseInstant(rawInput), [rawInput]);
  const fromWallClock = useMemo(
    () => (wallClock ? wallClockToInstant(wallClock, tz) : null),
    [wallClock, tz],
  );

  const t = useToolStrings(STRINGS);

  const unitNames: Record<string, string> = {
    seconds: t.seconds2,
    milliseconds: t.milliseconds2,
    microseconds: t.microseconds,
    nanoseconds: t.nanoseconds,
    text: t.dateString,
  };

  const errorText =
    !parsed.ok && parsed.error !== "empty"
      ? parsed.error === "outOfRange"
        ? t.valueIsOutsideTheValid
        : t.couldNotRecogniseThisTimestamp
      : null;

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
          <ShareButton
            persistKey="timestamp-converter"
            value={{ rawInput, tz }}
            apply={(s) => {
              if (typeof s?.rawInput === "string") setRawInput(s.rawInput);
              if (typeof s?.tz === "string") setTz(s.tz);
            }}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={fillWithNow}
            className="gap-1.5"
          >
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
            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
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
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {t.nowLabel}
            </p>
            <p className="font-mono text-lg font-semibold tabular-nums text-foreground sm:text-xl">
              {now ? Math.floor(now.getTime() / 1000) : "-"}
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
              <SelectTrigger
                size="sm"
                aria-label={t.tzLabel}
                className="min-w-[220px] font-mono text-xs"
              >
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
              <ArrowDownUp className="size-4 text-emerald-700 dark:text-emerald-400" />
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
                  : "border-input focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20",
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
                <CopyRow
                  copied={copiedKey === "tz"}
                  onCopy={(v) => copy(v, "tz")}
                  truncate
                  label={`${t.inTz} (${getOffsetLabel(parsed.date, tz)})`}
                  value={formatInTimezone(parsed.date, tz, language)}
                />
                <CopyRow
                  copied={copiedKey === "iso"}
                  onCopy={(v) => copy(v, "iso")}
                  truncate
                  label="ISO 8601 (UTC)"
                  value={reps.iso}
                />
                <CopyRow
                  copied={copiedKey === "utc"}
                  onCopy={(v) => copy(v, "utc")}
                  truncate
                  label="RFC 2822 (UTC)"
                  value={reps.utc}
                />
                <CopyRow
                  copied={copiedKey === "s"}
                  onCopy={(v) => copy(v, "s")}
                  truncate
                  label={t.seconds}
                  value={reps.seconds}
                />
                <CopyRow
                  copied={copiedKey === "ms"}
                  onCopy={(v) => copy(v, "ms")}
                  truncate
                  label={t.milliseconds}
                  value={reps.milliseconds}
                />
                {now && (
                  <CopyRow
                    copied={copiedKey === "rel"}
                    onCopy={(v) => copy(v, "rel")}
                    truncate
                    label={t.relative}
                    value={formatRelative(parsed.date, now, language)}
                  />
                )}
              </div>
            )}
          </section>

          {/* Date → Timestamp */}
          <section className="flex flex-col gap-3 rounded-xl border border-border bg-card/40 p-4">
            <h3 className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <ArrowDownUp className="size-4 rotate-180 text-emerald-700 dark:text-emerald-400" />
              {t.toStamp}
            </h3>
            <label
              htmlFor="ts-wall-clock"
              className="text-[11px] text-muted-foreground"
            >
              {t.wallLabel}
            </label>
            <input
              id="ts-wall-clock"
              type="datetime-local"
              step={1}
              value={wallClock}
              onChange={(e) => setWallClock(e.target.value)}
              className="h-11 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
            {wallReps && fromWallClock && (
              <div className="rounded-lg border border-border/60">
                <CopyRow
                  copied={copiedKey === "w-s"}
                  onCopy={(v) => copy(v, "w-s")}
                  truncate
                  label={t.seconds}
                  value={wallReps.seconds}
                />
                <CopyRow
                  copied={copiedKey === "w-ms"}
                  onCopy={(v) => copy(v, "w-ms")}
                  truncate
                  label={t.milliseconds}
                  value={wallReps.milliseconds}
                />
                <CopyRow
                  copied={copiedKey === "w-iso"}
                  onCopy={(v) => copy(v, "w-iso")}
                  truncate
                  label="ISO 8601 (UTC)"
                  value={wallReps.iso}
                />
                <CopyRow
                  copied={copiedKey === "w-utc"}
                  onCopy={(v) => copy(v, "w-utc")}
                  truncate
                  label="RFC 2822 (UTC)"
                  value={wallReps.utc}
                />
              </div>
            )}
          </section>
        </div>
      </div>
    </ToolLayout>
  );
}
