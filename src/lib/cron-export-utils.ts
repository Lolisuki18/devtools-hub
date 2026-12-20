import { getNextExecutions, isValidTimezone } from "./cron-utils";

/** What a platform cannot do with the schedule as the user wrote it. */
export type ExportWarning =
  /** GitHub Actions runs a schedule in UTC only, so a schedule meant for another zone drifts from it. */
  | { kind: "github-utc"; timezone: string }
  /** GitHub Actions does not run a schedule more often than every 5 minutes. */
  | { kind: "github-too-frequent"; minutes: number }
  /** An EventBridge rule reads its cron in UTC (EventBridge Scheduler takes a zone instead). */
  | { kind: "eventbridge-utc"; timezone: string }
  /** Quartz and EventBridge allow only one of day-of-month and day-of-week, while classic cron runs on either. */
  | { kind: "both-days" }
  /** The expression uses L, W, # or ?, which mean something else in Quartz than in classic cron. */
  | { kind: "quartz-syntax" };

export interface CronExports {
  /** The 5-field expression the GitHub and Kubernetes files use, with whitespace tidied and an @macro written out. */
  schedule: string;
  githubActions: string;
  kubernetes: string;
  /** Quartz / Spring: seconds first, `?` in the unused day field. Missing when the schedule cannot be written that way. */
  quartz?: string;
  /** AWS EventBridge: `cron(min hour dom month dow year)`. Missing when the schedule cannot be written that way. */
  eventBridge?: string;
  warnings: ExportWarning[];
}

export type CronExportResult = { ok: true; value: CronExports } | { ok: false; reason: "seconds" | "unsafe" | "invalid" };

const MACROS: Record<string, string> = {
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
  "@monthly": "0 0 1 * *",
  "@weekly": "0 0 * * 0",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@hourly": "0 * * * *",
};

/** Both platforms take the classic 5-field form, so a macro is written out and a 6-field (seconds) one is refused. */
function normalise(expression: string): { schedule: string } | { reason: "seconds" | "unsafe" | "invalid" } {
  const tidy = expression.trim().split(/\s+/).join(" ");
  if (!tidy) return { reason: "invalid" };
  // The expression goes into a quoted YAML string, so anything that could end the string is refused up front.
  if (/["'\\\n\r`$]/.test(tidy)) return { reason: "unsafe" };
  const macro = MACROS[tidy.toLowerCase()];
  if (macro) return { schedule: macro };
  const fields = tidy.split(" ").length;
  if (fields === 6 || fields === 7) return { reason: "seconds" };
  if (fields !== 5) return { reason: "invalid" };
  return { schedule: tidy };
}

/** The shortest gap, in minutes, between the next runs of a schedule; null when it cannot be worked out. */
export function shortestGapMinutes(expression: string, timezone: string, from: Date = new Date()): number | null {
  const runs = getNextExecutions(expression, 40, timezone, from);
  if (runs.length < 2) return null;
  let min = Infinity;
  for (let i = 1; i < runs.length; i++) min = Math.min(min, (runs[i].date.getTime() - runs[i - 1].date.getTime()) / 60_000);
  return Math.round(min);
}

const DAY_NAMES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

/** The weekdays (0 = Sunday) a classic cron day-of-week field selects, or null when it uses syntax we do not translate. */
export function expandWeekdays(field: string): Set<number> | null {
  const day = (text: string): number | null => {
    const named = DAY_NAMES.indexOf(text.toUpperCase());
    if (named >= 0) return named;
    if (!/^\d$/.test(text)) return null;
    const n = Number(text);
    return n <= 7 ? n % 7 : null;
  };
  const days = new Set<number>();
  for (const token of field.split(",")) {
    const m = token.match(/^(\*|[A-Za-z0-9]+)(?:-([A-Za-z0-9]+))?(?:\/(\d+))?$/);
    if (!m) return null;
    const step = m[3] ? Number(m[3]) : 1;
    if (step < 1) return null;
    let from: number | null;
    let to: number | null;
    if (m[1] === "*") {
      from = 0;
      to = 6;
    } else {
      from = day(m[1]);
      // "a/n" runs from a to the end of the week; a plain "a" is that single day.
      to = m[2] ? day(m[2]) : m[3] ? 6 : from;
    }
    if (from === null || to === null || to < from) return null;
    for (let d = from; d <= to; d += step) days.add(d);
  }
  return days;
}

/** {1,2,3,5} -> "MON-WED,FRI": names mean the same in every cron dialect, unlike the numbers. */
function weekdayNames(days: Set<number>): string {
  const sorted = [...days].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    parts.push(j - i >= 2 ? `${DAY_NAMES[sorted[i]]}-${DAY_NAMES[sorted[j]]}` : sorted.slice(i, j + 1).map((d) => DAY_NAMES[d]).join(","));
    i = j + 1;
  }
  return parts.join(",");
}

/** `*` + `/n` start at the first value of the field in Quartz and EventBridge, so the start is written out. */
function explicitStep(field: string, start: number): string {
  return field.replace(/(^|,)\*\/(\d+)/g, (_, lead: string, n: string) => `${lead}${start}/${n}`);
}

/** The day fields of a classic schedule written the way Quartz and EventBridge need them, or why they cannot be. */
function translateDays(dom: string, dow: string): { dom: string; dow: string } | "both-days" | "syntax" {
  if (/[LW?]/i.test(dom) || /[L#?]/i.test(dow)) return "syntax";
  const days = expandWeekdays(dow);
  if (!days) return "syntax";
  const anyDay = dow === "*" || days.size === 7;
  const anyDate = dom === "*";
  if (anyDay) return { dom: anyDate ? "*" : explicitStep(dom, 1), dow: "?" };
  if (anyDate) return { dom: "?", dow: weekdayNames(days) };
  return "both-days";
}

/**
 * A GitHub Actions `schedule` trigger, a Kubernetes CronJob, a Quartz expression and an AWS EventBridge rule for
 * the same schedule, plus what each cannot honour. `timezone` is the zone the schedule is meant in; GitHub and
 * EventBridge rules always use UTC, Kubernetes (1.27+) takes `timeZone`, Quartz uses the zone of the server.
 */
export function buildCronExports(expression: string, timezone: string, from: Date = new Date()): CronExportResult {
  const parsed = normalise(expression);
  if ("reason" in parsed) return { ok: false, reason: parsed.reason };
  const { schedule } = parsed;
  if (getNextExecutions(schedule, 1, "UTC", from).length === 0) return { ok: false, reason: "invalid" };

  const zone = isValidTimezone(timezone) && /^[A-Za-z0-9_+\-/]+$/.test(timezone) ? timezone : "UTC";
  const warnings: ExportWarning[] = [];
  if (zone !== "UTC") warnings.push({ kind: "github-utc", timezone: zone });
  const gap = shortestGapMinutes(schedule, zone, from);
  if (gap !== null && gap < 5) warnings.push({ kind: "github-too-frequent", minutes: gap });

  const githubActions = ["on:", "  schedule:", `    - cron: "${schedule}"`].join("\n");
  const kubernetes = [
    "apiVersion: batch/v1",
    "kind: CronJob",
    "metadata:",
    "  name: my-cronjob",
    "spec:",
    `  schedule: "${schedule}"`,
    ...(zone !== "UTC" ? [`  timeZone: "${zone}"`] : []),
    "  concurrencyPolicy: Forbid",
    "  jobTemplate:",
    "    spec:",
    "      template:",
    "        spec:",
    "          restartPolicy: OnFailure",
    "          containers:",
    "            - name: job",
    "              image: busybox:1.36",
    '              command: ["sh", "-c", "echo hello"]',
  ].join("\n");

  let quartz: string | undefined;
  let eventBridge: string | undefined;
  const [minute, hour, dom, month, dow] = schedule.split(" ");
  const days = translateDays(dom, dow);
  if (days === "both-days") warnings.push({ kind: "both-days" });
  else if (days === "syntax") warnings.push({ kind: "quartz-syntax" });
  else {
    const common = [explicitStep(minute, 0), explicitStep(hour, 0)];
    const rest = [days.dom, explicitStep(month, 1), days.dow];
    quartz = ["0", ...common, ...rest].join(" ");
    eventBridge = `cron(${[...common, ...rest, "*"].join(" ")})`;
    if (zone !== "UTC") warnings.push({ kind: "eventbridge-utc", timezone: zone });
  }

  return { ok: true, value: { schedule, githubActions, kubernetes, quartz, eventBridge, warnings } };
}
