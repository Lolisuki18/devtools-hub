import cronstrue from "cronstrue";
import "cronstrue/locales/vi";
import { CronExpressionParser } from "cron-parser";

export type CronLocale = "vi" | "en";

export interface TimezoneOption {
  value: string;
  labelVi: string;
  labelEn: string;
}

const COMMON_TIMEZONES: Omit<TimezoneOption, "labelVi" | "labelEn">[] = [
  { value: "UTC" },
  { value: "America/New_York" },
  { value: "Europe/London" },
  { value: "Asia/Tokyo" },
];

const TIMEZONE_LABELS: Record<string, { vi: string; en: string }> = {
  UTC: { vi: "UTC (Giờ Server chuẩn)", en: "UTC (Standard server time)" },
  "America/New_York": { vi: "America/New_York (EST/EDT)", en: "America/New_York (EST/EDT)" },
  "Europe/London": { vi: "Europe/London (GMT/BST)", en: "Europe/London (GMT/BST)" },
  "Asia/Tokyo": { vi: "Asia/Tokyo (JST)", en: "Asia/Tokyo (JST)" },
};

/** Builds the timezone dropdown options: the device's own zone first, then common reference zones (deduped). */
export function getTimezoneOptions(deviceTimezone: string): TimezoneOption[] {
  const options: TimezoneOption[] = [
    {
      value: deviceTimezone,
      labelVi: `Giờ thiết bị (${deviceTimezone})`,
      labelEn: `Local device (${deviceTimezone})`,
    },
  ];

  for (const { value } of COMMON_TIMEZONES) {
    if (value === deviceTimezone) continue;
    const label = TIMEZONE_LABELS[value];
    options.push({ value, labelVi: label.vi, labelEn: label.en });
  }

  return options;
}

export interface CronPreset {
  id: string;
  expression: string;
  labelVi: string;
  labelEn: string;
}

export const CRON_PRESETS: CronPreset[] = [
  { id: "every-minute", expression: "* * * * *", labelVi: "Mỗi phút", labelEn: "Every minute" },
  { id: "every-hour", expression: "0 * * * *", labelVi: "Mỗi giờ", labelEn: "Every hour" },
  { id: "midnight-daily", expression: "0 0 * * *", labelVi: "Nửa đêm mỗi ngày", labelEn: "Midnight daily" },
  { id: "monday-morning", expression: "0 8 * * 1", labelVi: "Sáng thứ Hai", labelEn: "Monday morning" },
];

export interface CronDescribeResult {
  isValid: boolean;
  description?: string;
  error?: string;
}

/** Humanizes a cron expression; cron fields are treated as UTC wall-clock, matching the typical server crontab. */
export function describeCron(expression: string, locale: CronLocale): CronDescribeResult {
  const trimmed = expression.trim();
  if (!trimmed) {
    return { isValid: false, error: locale === "vi" ? "Vui lòng nhập biểu thức Cron" : "Please enter a cron expression" };
  }
  try {
    // cron-parser is the source of truth for syntax validity (cronstrue is more lenient).
    CronExpressionParser.parse(trimmed, { tz: "UTC" });
  } catch (err) {
    return {
      isValid: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
  try {
    const description = cronstrue.toString(trimmed, {
      locale,
      throwExceptionOnParseError: true,
      verbose: true,
      use24HourTimeFormat: true,
    });
    return { isValid: true, description };
  } catch (err) {
    return {
      isValid: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export interface NextExecution {
  date: Date;
  isoUtc: string;
}

/**
 * Computes the next N execution instants. The cron fields are read as wall-clock time in `scheduleTz`
 * (UTC by default, the usual assumption for a server crontab). The *display* timezone only changes how
 * each instant is written (see formatExecutionDate), so switching it shows different wall-clock values
 * instead of silently recomputing an equivalent schedule in lockstep and looking like a no-op.
 * A schedule in a zone with daylight saving therefore moves against UTC across the clock change.
 */
export function getNextExecutions(expression: string, count: number, scheduleTz = "UTC", from: Date = new Date()): NextExecution[] {
  const trimmed = expression.trim();
  if (!trimmed) return [];
  try {
    const interval = CronExpressionParser.parse(trimmed, { currentDate: from, tz: scheduleTz });
    return interval.take(count).map((cronDate) => {
      const date = cronDate.toDate();
      return { date, isoUtc: date.toISOString() };
    });
  } catch {
    return [];
  }
}

export function formatExecutionDate(date: Date, tz: string, locale: CronLocale): string {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    timeZone: tz,
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

export function getDeviceTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

/** Zones offered in the comparison table, in the order they are listed. */
export const COMPARE_TIMEZONES = [
  "UTC",
  "Asia/Ho_Chi_Minh",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Kolkata",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Los_Angeles",
  "Australia/Sydney",
] as const;

/** Zones ticked at first: the device's own, then UTC, New York and Tokyo (deduped). */
export function defaultCompareZones(deviceTimezone: string): string[] {
  return [...new Set([deviceTimezone, "UTC", "America/New_York", "Asia/Tokyo"])];
}

/** The zone list for the comparison picker: the device zone first when it is not already a known one. */
export function compareZoneChoices(deviceTimezone: string): string[] {
  return [...new Set([deviceTimezone, ...COMPARE_TIMEZONES])];
}

export function isValidTimezone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** Offset of `tz` from UTC at `date`, written like "GMT+7" or "GMT-4" (daylight saving included). */
export function utcOffsetLabel(date: Date, tz: string): string {
  const part = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName");
  const value = part?.value ?? tz;
  // Engines disagree on how a zero offset is written ("GMT" or "GMT+0"), so give it one name.
  return /^GMT(?:[+-]0(?::00)?)?$/.test(value) ? "UTC" : value;
}

/** Date and time of an instant in `tz`, without the weekday, for narrow table cells. */
export function formatCompactDate(date: Date, tz: string, locale: CronLocale): string {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/** Offset of `tz` from UTC at the instant `ms`, in minutes (daylight saving included). */
function offsetMinutesAt(formatter: Intl.DateTimeFormat, ms: number): number {
  const parts = Object.fromEntries(formatter.formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  const wall = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
  return Math.round((wall - Math.floor(ms / 1000) * 1000) / 60_000);
}

export interface DstNotice {
  /** "gap": the clock jumps forward and these wall-clock times do not exist. "overlap": the clock goes back and they happen twice. */
  kind: "gap" | "overlap";
  /** Day of the change in the schedule's zone, as YYYY-MM-DD. */
  date: string;
  /** Wall-clock window affected, as HH:mm (end not included). */
  from: string;
  to: string;
  /** How many runs of the expression fall inside the window. */
  runs: number;
  /** The instant the clocks change. */
  at: Date;
}

/**
 * Finds the clock changes of `tz` in the next `days` days where the expression has a run inside the
 * affected wall-clock window. Those are the runs a scheduler may skip, shift or run twice.
 * The window is compared against the expression read as plain wall-clock time, so this does not depend
 * on how a particular scheduler resolves the change.
 */
export function findDstNotices(expression: string, tz: string, from: Date = new Date(), days = 366): DstNotice[] {
  const trimmed = expression.trim();
  if (!trimmed || !isValidTimezone(tz)) return [];
  try {
    CronExpressionParser.parse(trimmed, { tz: "UTC" });
  } catch {
    return [];
  }
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  });
  const STEP = 6 * 3_600_000;
  const end = from.getTime() + days * 86_400_000;
  const notices: DstNotice[] = [];

  let t = from.getTime();
  let offset = offsetMinutesAt(formatter, t);
  while (t < end) {
    const next = t + STEP;
    const nextOffset = offsetMinutesAt(formatter, next);
    if (nextOffset !== offset) {
      // Narrow the change down to the minute.
      let lo = t;
      let hi = next;
      while (hi - lo > 60_000) {
        const mid = lo + Math.floor((hi - lo) / 120_000) * 60_000;
        if (offsetMinutesAt(formatter, mid) === offset) lo = mid;
        else hi = mid;
      }
      const delta = nextOffset - offset;
      // Wall-clock window as a "wall time read as UTC" range.
      const wallStart = delta > 0 ? hi + offset * 60_000 : hi + nextOffset * 60_000;
      const wallEnd = wallStart + Math.abs(delta) * 60_000;
      const runs = countRuns(trimmed, wallStart, wallEnd);
      if (runs > 0) {
        const startIso = new Date(wallStart).toISOString();
        notices.push({
          kind: delta > 0 ? "gap" : "overlap",
          date: startIso.slice(0, 10),
          from: startIso.slice(11, 16),
          to: new Date(wallEnd).toISOString().slice(11, 16),
          runs,
          at: new Date(hi),
        });
      }
    }
    t = next;
    offset = nextOffset;
  }
  return notices;
}

/** Runs of the expression, read as wall-clock time, in [start, end) (both given as wall time read as UTC). */
function countRuns(expression: string, start: number, end: number): number {
  const interval = CronExpressionParser.parse(expression, { currentDate: new Date(start - 1000), tz: "UTC" });
  let runs = 0;
  while (runs < 1000) {
    let next: number;
    try {
      next = interval.next().toDate().getTime();
    } catch {
      break;
    }
    if (next >= end) break;
    if (next >= start) runs++;
  }
  return runs;
}
