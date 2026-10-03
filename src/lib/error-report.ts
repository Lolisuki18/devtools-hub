/**
 * Client-side error diagnostics.
 *
 * DevForge has no backend, so nothing is ever sent anywhere by default. Two things exist:
 *  1. A small local log (last few errors, kept in this browser only) users can copy into a bug report.
 *  2. An OPT-IN anonymous report: only available when the deployment sets NEXT_PUBLIC_ERROR_REPORT_URL, only sent
 *     after the visitor ticks the consent box, and limited to the fields built by buildErrorReport() below -
 *     never the content of any tool input.
 */

const LOG_KEY = "devtools-hub-error-log";
const CONSENT_KEY = "devtools-hub-error-report-consent";
const MAX_LOG_ENTRIES = 20;
const MAX_MESSAGE = 300;
const MAX_STACK = 2000;

export interface ErrorReport {
  name: string;
  message: string;
  stack: string;
  /** Path only: no query string and no #hash (share links carry tool state in the hash). */
  route: string;
  appVersion: string;
  language: string;
  timestamp: string;
}

export interface ErrorContext {
  url: string;
  language: string;
  appVersion?: string;
  now?: Date;
}

const truncate = (value: string, max: number) =>
  value.length > max ? `${value.slice(0, max)}…` : value;

/** "https://host/json-formatter?x=1#s=abc" -> "/json-formatter" */
export function sanitizeRoute(url: string): string {
  try {
    return new URL(url, "https://devforge.invalid").pathname;
  } catch {
    return "/";
  }
}

/** Removes anything that looks like a URL query/hash from free text (messages and stacks can embed page URLs). */
export function scrubUrls(text: string): string {
  return text.replace(/(https?:\/\/[^\s)'"]+?)[?#][^\s)'"]*/g, "$1");
}

export function buildErrorReport(
  error: { name?: string; message?: string; stack?: string },
  context: ErrorContext,
): ErrorReport {
  return {
    name: truncate(error.name || "Error", 80),
    message: truncate(scrubUrls(error.message || ""), MAX_MESSAGE),
    stack: truncate(scrubUrls(error.stack || ""), MAX_STACK),
    route: sanitizeRoute(context.url),
    appVersion:
      context.appVersion ?? process.env.NEXT_PUBLIC_APP_VERSION ?? "unknown",
    language: context.language,
    timestamp: (context.now ?? new Date()).toISOString(),
  };
}

/** The reporting endpoint, if this deployment configured one. Absent => the whole feature stays hidden. */
export function getReportEndpoint(): string | null {
  const url = process.env.NEXT_PUBLIC_ERROR_REPORT_URL?.trim();
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function safeStorage<T>(fn: (s: Storage) => T, fallback: T): T {
  try {
    return fn(localStorage);
  } catch {
    return fallback;
  }
}

export function hasReportConsent(): boolean {
  return safeStorage((s) => s.getItem(CONSENT_KEY) === "granted", false);
}

export function setReportConsent(granted: boolean) {
  safeStorage(
    (s) =>
      granted ? s.setItem(CONSENT_KEY, "granted") : s.removeItem(CONSENT_KEY),
    undefined,
  );
}

export function getLocalErrors(): ErrorReport[] {
  return safeStorage((s) => {
    const parsed = JSON.parse(s.getItem(LOG_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as ErrorReport[]) : [];
  }, []);
}

export function recordLocalError(report: ErrorReport) {
  safeStorage((s) => {
    const next = [report, ...getLocalErrors()].slice(0, MAX_LOG_ENTRIES);
    s.setItem(LOG_KEY, JSON.stringify(next));
  }, undefined);
}

export function clearLocalErrors() {
  safeStorage((s) => s.removeItem(LOG_KEY), undefined);
}

/** Sends the report if (and only if) an endpoint is configured and the visitor consented. */
export function sendErrorReport(report: ErrorReport): boolean {
  const endpoint = getReportEndpoint();
  if (!endpoint || !hasReportConsent() || typeof navigator === "undefined")
    return false;
  try {
    const body = JSON.stringify(report);
    if (navigator.sendBeacon)
      return navigator.sendBeacon(
        endpoint,
        new Blob([body], { type: "text/plain" }),
      );
    void fetch(endpoint, {
      method: "POST",
      body,
      keepalive: true,
      mode: "no-cors",
      credentials: "omit",
    });
    return true;
  } catch {
    return false;
  }
}

/** Records locally and, with consent, reports. Returns the report so callers can show it. */
export function captureError(
  error: { name?: string; message?: string; stack?: string },
  language: string,
): ErrorReport {
  const report = buildErrorReport(error, {
    url: typeof location === "undefined" ? "/" : location.href,
    language,
  });
  recordLocalError(report);
  sendErrorReport(report);
  return report;
}
