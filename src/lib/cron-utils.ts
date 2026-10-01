import cronstrue from "cronstrue";
import "cronstrue/locales/vi";
import { CronExpressionParser } from "cron-parser";

export type CronLocale = "vi" | "en";
export type CronTimezoneMode = "local" | "utc";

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

/** Computes the next N execution instants, treating the cron fields as a UTC schedule (the standard server default). */
export function getNextExecutions(expression: string, count: number): NextExecution[] {
  const trimmed = expression.trim();
  if (!trimmed) return [];
  try {
    const interval = CronExpressionParser.parse(trimmed, { currentDate: new Date(), tz: "UTC" });
    return interval.take(count).map((cronDate) => {
      const date = cronDate.toDate();
      return { date, isoUtc: date.toISOString() };
    });
  } catch {
    return [];
  }
}

export function formatExecutionDate(date: Date, mode: CronTimezoneMode, locale: CronLocale): string {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    timeZone: mode === "utc" ? "UTC" : undefined,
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
