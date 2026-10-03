export type TimestampUnit =
  | "seconds"
  | "milliseconds"
  | "microseconds"
  | "nanoseconds";

export type ParsedInstant =
  | { ok: true; date: Date; unit: TimestampUnit | "text" }
  | { ok: false; error: "empty" | "invalid" | "outOfRange" };

const UNIT_DIVISOR: Record<TimestampUnit, number> = {
  seconds: 1000,
  milliseconds: 1,
  microseconds: 1 / 1000,
  nanoseconds: 1 / 1_000_000,
};

/** Picks the unit from the digit count (10 digits ≈ seconds, 13 ≈ ms, 16 ≈ µs, 19 ≈ ns). */
export function detectUnit(digitCount: number): TimestampUnit {
  if (digitCount <= 11) return "seconds";
  if (digitCount <= 14) return "milliseconds";
  if (digitCount <= 17) return "microseconds";
  return "nanoseconds";
}

/** Parses a numeric Unix timestamp (auto-detecting its unit) or a date string such as ISO 8601 / RFC 2822. */
export function parseInstant(raw: string): ParsedInstant {
  const text = raw.trim();
  if (!text) return { ok: false, error: "empty" };

  if (/^-?\d+(\.\d+)?$/.test(text)) {
    const digits = text.replace(/^-/, "").split(".")[0].length;
    const unit = detectUnit(digits);
    const ms = Number(text) * UNIT_DIVISOR[unit];
    const date = new Date(ms);
    if (!Number.isFinite(ms) || Number.isNaN(date.getTime()))
      return { ok: false, error: "outOfRange" };
    return { ok: true, date, unit };
  }

  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return { ok: false, error: "invalid" };
  return { ok: true, date, unit: "text" };
}

export interface InstantRepresentations {
  seconds: string;
  milliseconds: string;
  iso: string;
  utc: string;
}

export function toRepresentations(date: Date): InstantRepresentations {
  return {
    seconds: String(Math.floor(date.getTime() / 1000)),
    milliseconds: String(date.getTime()),
    iso: date.toISOString(),
    utc: date.toUTCString(),
  };
}

function localeOf(locale: "vi" | "en") {
  return locale === "vi" ? "vi-VN" : "en-US";
}

export function formatInTimezone(
  date: Date,
  tz: string,
  locale: "vi" | "en",
): string {
  return new Intl.DateTimeFormat(localeOf(locale), {
    timeZone: tz,
    weekday: "long",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

/** e.g. "GMT+7" - the UTC offset that applies to `date` in `tz`. */
export function getOffsetLabel(date: Date, tz: string): string {
  const part = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    timeZoneName: "shortOffset",
  })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName");
  return part?.value ?? "GMT";
}

/** Offset of `tz` from UTC in minutes at the given instant. */
function getOffsetMinutes(date: Date, tz: string): number {
  const label = getOffsetLabel(date, tz);
  const match = label.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!match) return 0;
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3] ?? 0));
}

/**
 * Converts a wall-clock "YYYY-MM-DDTHH:mm[:ss]" (as in <input type="datetime-local">) interpreted in `tz`
 * to the real instant. Runs the offset lookup twice so DST transitions near the guess still resolve.
 */
export function wallClockToInstant(value: string, tz: string): Date | null {
  const m = value.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/,
  );
  if (!m) return null;
  const asUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] ?? 0));
  if (Number.isNaN(asUtc)) return null;
  let guess = new Date(asUtc - getOffsetMinutes(new Date(asUtc), tz) * 60_000);
  guess = new Date(asUtc - getOffsetMinutes(guess, tz) * 60_000);
  return guess;
}

/** The instant formatted as "YYYY-MM-DDTHH:mm:ss" wall-clock in `tz` (for datetime-local inputs). */
export function instantToWallClock(date: Date, tz: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "00";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}:${get("second")}`;
}

export function formatRelative(
  date: Date,
  now: Date,
  locale: "vi" | "en",
): string {
  const diffSeconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(localeOf(locale), {
    numeric: "auto",
  });
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return rtf.format(diffSeconds, "second");
  if (abs < 3600) return rtf.format(Math.round(diffSeconds / 60), "minute");
  if (abs < 86_400) return rtf.format(Math.round(diffSeconds / 3600), "hour");
  if (abs < 2_592_000)
    return rtf.format(Math.round(diffSeconds / 86_400), "day");
  if (abs < 31_536_000)
    return rtf.format(Math.round(diffSeconds / 2_592_000), "month");
  return rtf.format(Math.round(diffSeconds / 31_536_000), "year");
}
