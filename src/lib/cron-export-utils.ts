import { getNextExecutions, isValidTimezone } from "./cron-utils";

/** What a platform cannot do with the schedule as the user wrote it. */
export type ExportWarning =
  /** GitHub Actions runs a schedule in UTC only, so a schedule meant for another zone drifts from it. */
  | { kind: "github-utc"; timezone: string }
  /** GitHub Actions does not run a schedule more often than every 5 minutes. */
  | { kind: "github-too-frequent"; minutes: number };

export interface CronExports {
  /** The 5-field expression both files use, with whitespace tidied and an @macro written out. */
  schedule: string;
  githubActions: string;
  kubernetes: string;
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

/**
 * A GitHub Actions `schedule` trigger and a Kubernetes CronJob for the same schedule, plus what each cannot honour.
 * `timezone` is the zone the schedule is meant in; GitHub always uses UTC, Kubernetes (1.27+) takes `timeZone`.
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

  return { ok: true, value: { schedule, githubActions, kubernetes, warnings } };
}
