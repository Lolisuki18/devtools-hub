export interface QueryParam {
  key: string;
  value: string;
}

export interface UrlParts {
  protocol: string;
  username: string;
  password: string;
  hostname: string;
  port: string;
  pathname: string;
  hash: string;
  origin: string;
}

export type ParsedUrl =
  | { ok: true; parts: UrlParts; params: QueryParam[] }
  | { ok: false; error: "empty" | "invalid" };

/** Parses a URL; bare hosts such as "example.com/a?b=1" are retried with https:// so pasting is forgiving. */
export function parseUrl(raw: string): ParsedUrl {
  const text = raw.trim();
  if (!text) return { ok: false, error: "empty" };
  let url: URL | null = null;
  try {
    url = new URL(text);
  } catch {
    try {
      if (!/^[a-z][a-z0-9+.-]*:/i.test(text)) url = new URL(`https://${text}`);
    } catch {
      url = null;
    }
  }
  if (!url) return { ok: false, error: "invalid" };
  return {
    ok: true,
    parts: {
      protocol: url.protocol,
      username: decodeSafe(url.username),
      password: decodeSafe(url.password),
      hostname: url.hostname,
      port: url.port,
      pathname: url.pathname,
      hash: url.hash,
      origin: url.origin,
    },
    params: Array.from(url.searchParams.entries()).map(([key, value]) => ({ key, value })),
  };
}

function decodeSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Rebuilds the URL string replacing its query string with `params` (rows that are completely empty are dropped). */
export function withQueryParams(raw: string, params: QueryParam[]): string {
  const parsed = parseUrl(raw);
  if (!parsed.ok) return raw;
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw.trim());
  const url = new URL(hasScheme ? raw.trim() : `https://${raw.trim()}`);
  url.search = "";
  for (const { key, value } of params) {
    if (key || value) url.searchParams.append(key, value);
  }
  const result = url.toString();
  return hasScheme ? result : result.replace(/^https:\/\//, "");
}

export function encodeComponent(value: string): string {
  return encodeURIComponent(value);
}

export function decodeComponent(value: string): { ok: true; value: string } | { ok: false } {
  try {
    return { ok: true, value: decodeURIComponent(value.replace(/\+/g, " ")) };
  } catch {
    return { ok: false };
  }
}
