export interface OriginGroup {
  origin: string;
  count: number;
  sameOrigin: boolean;
}

/** The hosts of the `connect-src` directive of a Content-Security-Policy header value, without the keyword `'self'`. */
export function parseConnectSources(csp: string): string[] {
  const directive = csp
    .split(";")
    .map((d) => d.trim())
    .find((d) => d === "connect-src" || d.startsWith("connect-src "));
  if (!directive) return [];
  return directive
    .split(/\s+/)
    .slice(1)
    .filter((token) => token && token !== "'self'");
}

/** Counts URLs per origin, the page's own origin first, then by number of requests. Non-http(s) URLs (data:, blob:) are ignored. */
export function groupByOrigin(urls: readonly string[], pageOrigin: string): OriginGroup[] {
  const counts = new Map<string, number>();
  for (const raw of urls) {
    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      continue;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") continue;
    counts.set(url.origin, (counts.get(url.origin) ?? 0) + 1);
  }
  return [...counts]
    .map(([origin, count]) => ({ origin, count, sameOrigin: origin === pageOrigin }))
    .sort((a, b) => Number(b.sameOrigin) - Number(a.sameOrigin) || b.count - a.count || a.origin.localeCompare(b.origin));
}
