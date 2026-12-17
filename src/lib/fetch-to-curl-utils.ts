/**
 * Turns a JavaScript `fetch(url, options)` call into a cURL command.
 *
 * The call is read with a small literal parser instead of being executed: the CSP forbids `eval`, and pasting
 * code from the internet into `eval` would be unsafe anyway. Only literals are understood (strings, numbers,
 * booleans, null, objects, arrays) plus `JSON.stringify(...)`, `new Headers(...)` and `new URLSearchParams(...)`.
 * Anything computed (variables, function calls) is reported with its position instead of being guessed.
 */

export class FetchParseError extends Error {
  constructor(message: string, readonly position: number) {
    super(message);
  }
}

type Value = string | number | boolean | null | Value[] | { [key: string]: Value } | Opaque;
/** `new URLSearchParams(...)` / `new Headers(...)` keep their kind so the converter can serialize them. */
interface Opaque {
  __kind: "params" | "headers";
  value: Value;
}

const isOpaque = (v: unknown): v is Opaque => typeof v === "object" && v !== null && "__kind" in v;

class Reader {
  pos = 0;
  constructor(readonly src: string) {}

  fail(message: string, at = this.pos): never {
    throw new FetchParseError(message, at);
  }

  skip() {
    for (;;) {
      while (this.pos < this.src.length && /\s/.test(this.src[this.pos])) this.pos++;
      if (this.src.startsWith("//", this.pos)) {
        while (this.pos < this.src.length && this.src[this.pos] !== "\n") this.pos++;
      } else if (this.src.startsWith("/*", this.pos)) {
        const end = this.src.indexOf("*/", this.pos + 2);
        this.pos = end < 0 ? this.src.length : end + 2;
      } else return;
    }
  }

  peek(offset = 0) {
    return this.src[this.pos + offset] ?? "";
  }

  eat(token: string): boolean {
    this.skip();
    if (this.src.startsWith(token, this.pos)) {
      this.pos += token.length;
      return true;
    }
    return false;
  }

  expect(token: string) {
    if (!this.eat(token)) this.fail(`Expected "${token}"`);
  }

  string(): string {
    const quote = this.src[this.pos];
    const start = this.pos++;
    let out = "";
    while (this.pos < this.src.length) {
      const c = this.src[this.pos++];
      if (c === quote) return out;
      if (quote === "`" && c === "$" && this.peek() === "{") this.fail("Template literals with ${...} are computed values; replace them with the real text", this.pos - 1);
      if (c !== "\\") {
        out += c;
        continue;
      }
      const e = this.src[this.pos++];
      switch (e) {
        case "n": out += "\n"; break;
        case "r": out += "\r"; break;
        case "t": out += "\t"; break;
        case "b": out += "\b"; break;
        case "f": out += "\f"; break;
        case "v": out += "\v"; break;
        case "0": out += "\0"; break;
        case "\n": break; // line continuation
        case "x": {
          const hex = this.src.slice(this.pos, this.pos + 2);
          if (!/^[0-9a-fA-F]{2}$/.test(hex)) this.fail("Bad \\x escape", this.pos - 2);
          out += String.fromCharCode(parseInt(hex, 16));
          this.pos += 2;
          break;
        }
        case "u": {
          if (this.peek() === "{") {
            const end = this.src.indexOf("}", this.pos);
            const hex = this.src.slice(this.pos + 1, end);
            if (end < 0 || !/^[0-9a-fA-F]{1,6}$/.test(hex) || parseInt(hex, 16) > 0x10ffff) this.fail("Bad \\u{...} escape", this.pos - 2);
            out += String.fromCodePoint(parseInt(hex, 16));
            this.pos = end + 1;
          } else {
            const hex = this.src.slice(this.pos, this.pos + 4);
            if (!/^[0-9a-fA-F]{4}$/.test(hex)) this.fail("Bad \\u escape", this.pos - 2);
            out += String.fromCharCode(parseInt(hex, 16));
            this.pos += 4;
          }
          break;
        }
        default: out += e;
      }
    }
    return this.fail("Unterminated string", start);
  }

  identifier(): string {
    const m = /^[A-Za-z_$][\w$]*/.exec(this.src.slice(this.pos));
    if (!m) this.fail("Expected a name");
    this.pos += m[0].length;
    return m[0];
  }

  value(depth = 0): Value {
    if (depth > 50) this.fail("Nested too deeply");
    this.skip();
    const c = this.peek();
    if (c === '"' || c === "'" || c === "`") return this.concatenated(this.string());
    if (c === "{") return this.object(depth);
    if (c === "[") return this.array(depth);
    const num = /^-?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(this.src.slice(this.pos));
    if (num) {
      this.pos += num[0].length;
      return Number(num[0]);
    }
    const start = this.pos;
    const word = this.identifier();
    if (word === "true") return true;
    if (word === "false") return false;
    if (word === "null") return null;
    if (word === "undefined") return null;
    if (word === "JSON") {
      this.expect(".");
      if (this.identifier() !== "stringify") this.fail("Only JSON.stringify is supported", start);
      this.expect("(");
      const inner = this.value(depth + 1);
      // optional replacer / spacing arguments are irrelevant for the request body
      while (this.eat(",")) {
        this.skip();
        if (this.peek() === ")") break;
        this.value(depth + 1);
      }
      this.expect(")");
      return JSON.stringify(plain(inner));
    }
    if (word === "new") {
      this.skip();
      const ctor = this.identifier();
      if (ctor !== "URLSearchParams" && ctor !== "Headers") this.fail(`new ${ctor}(...) is not supported`, start);
      this.expect("(");
      this.skip();
      const arg = this.peek() === ")" ? {} : this.value(depth + 1);
      this.eat(",");
      this.expect(")");
      return { __kind: ctor === "Headers" ? "headers" : "params", value: arg };
    }
    return this.fail(`"${word}" is a variable or call; replace it with the literal value`, start);
  }

  /** `'a' + 'b'` is common in generated code. */
  private concatenated(first: string): string {
    let out = first;
    for (;;) {
      const save = this.pos;
      this.skip();
      if (this.peek() === "+") {
        this.pos++;
        this.skip();
        const c = this.peek();
        if (c === '"' || c === "'" || c === "`") {
          out += this.string();
          continue;
        }
        this.fail("Only string literals can be joined with +");
      }
      this.pos = save;
      return out;
    }
  }

  object(depth: number): { [key: string]: Value } {
    this.expect("{");
    const out: { [key: string]: Value } = {};
    for (;;) {
      this.skip();
      if (this.eat("}")) return out;
      const c = this.peek();
      let key: string;
      if (c === '"' || c === "'" || c === "`") key = this.string();
      else if (/\d/.test(c)) {
        const m = /^\d+/.exec(this.src.slice(this.pos))!;
        this.pos += m[0].length;
        key = m[0];
      } else key = this.identifier();
      this.expect(":");
      out[key] = this.value(depth + 1);
      this.skip();
      if (this.eat(",")) continue;
      this.expect("}");
      return out;
    }
  }

  array(depth: number): Value[] {
    this.expect("[");
    const out: Value[] = [];
    for (;;) {
      this.skip();
      if (this.eat("]")) return out;
      out.push(this.value(depth + 1));
      this.skip();
      if (this.eat(",")) continue;
      this.expect("]");
      return out;
    }
  }
}

function plain(v: Value): unknown {
  if (isOpaque(v)) return plain(v.value);
  if (Array.isArray(v)) return v.map(plain);
  if (v !== null && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)]));
  return v;
}

export interface FetchRequest {
  url: string;
  method: string;
  headers: [string, string][];
  body?: string;
  /** Options that fetch understands but cURL has no equivalent for (they are listed, not silently dropped). */
  ignored: string[];
}

function pairs(v: Value | undefined): [string, string][] {
  if (v === undefined || v === null) return [];
  const inner = isOpaque(v) ? v.value : v;
  if (Array.isArray(inner)) {
    return inner.flatMap((entry) => (Array.isArray(entry) && entry.length === 2 ? [[String(plain(entry[0])), String(plain(entry[1]))] as [string, string]] : []));
  }
  if (typeof inner === "object" && inner !== null && !isOpaque(inner)) return Object.entries(inner).map(([k, x]) => [k, String(plain(x))]);
  if (typeof inner === "string") return inner ? inner.replace(/^\?/, "").split("&").map((p) => {
    const i = p.indexOf("=");
    const dec = (s: string) => decodeURIComponent(s.replace(/\+/g, " "));
    return (i < 0 ? [dec(p), ""] : [dec(p.slice(0, i)), dec(p.slice(i + 1))]) as [string, string];
  }) : [];
  return [];
}

const IGNORED_OPTIONS = ["mode", "credentials", "cache", "redirect", "referrer", "referrerPolicy", "integrity", "keepalive", "signal", "priority", "duplex", "window"];

/** Finds the argument list of the first `fetch(` call (an optional leading `await`, assignment or `window.` is fine). */
export function parseFetchCall(source: string): FetchRequest {
  const match = /(?:^|[^\w$.])(?:window\.|globalThis\.|self\.)?fetch\s*\(/.exec(source);
  if (!match) throw new FetchParseError("No fetch( call found", 0);
  const reader = new Reader(source);
  reader.pos = match.index + match[0].length;

  reader.skip();
  const urlValue = reader.value();
  if (typeof urlValue !== "string") throw new FetchParseError("The first argument of fetch() must be a URL string", reader.pos);
  const url = urlValue;

  let options: { [key: string]: Value } = {};
  if (reader.eat(",")) {
    reader.skip();
    if (reader.peek() !== ")") {
      const v = reader.value();
      if (v === null || typeof v !== "object" || Array.isArray(v) || isOpaque(v)) throw new FetchParseError("The second argument of fetch() must be an object", reader.pos);
      options = v;
      reader.eat(",");
    }
  }
  reader.expect(")");

  const method = typeof options.method === "string" ? options.method.toUpperCase() : "GET";
  const headers = pairs(options.headers);
  let body: string | undefined;
  const rawBody = options.body;
  if (rawBody !== undefined && rawBody !== null) {
    if (typeof rawBody === "string") body = rawBody;
    else if (isOpaque(rawBody) && rawBody.__kind === "params") {
      body = pairs(rawBody).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&");
      if (!headers.some(([k]) => k.toLowerCase() === "content-type")) headers.push(["Content-Type", "application/x-www-form-urlencoded;charset=UTF-8"]);
    } else if (typeof rawBody === "number" || typeof rawBody === "boolean") body = String(rawBody);
    else if (typeof rawBody === "object") throw new FetchParseError("body must be a string, JSON.stringify(...) or new URLSearchParams(...)", reader.pos);
  }
  const ignored = IGNORED_OPTIONS.filter((k) => k in options);
  return { url, method, headers, body, ignored };
}

/** Quotes one argument for a POSIX shell (single quotes; an embedded ' becomes '\''). */
export function shellQuote(text: string): string {
  return `'${text.replace(/'/g, `'\\''`)}'`;
}

/** One cURL argument group per entry (the URL, then -X, -H and --data-raw groups). */
export function curlArguments(req: FetchRequest): string[] {
  const out = [`curl ${shellQuote(req.url)}`];
  const hasBody = req.body !== undefined && req.body !== "";
  if (req.method !== "GET" || hasBody) out.push(`-X ${req.method}`);
  for (const [name, value] of req.headers) out.push(`-H ${shellQuote(`${name}: ${value}`)}`);
  if (hasBody) out.push(`--data-raw ${shellQuote(req.body!)}`);
  return out;
}

export const toCurl = (req: FetchRequest, multiline = false) => curlArguments(req).join(multiline ? " \\\n  " : " ");

export type FetchToCurlResult =
  | { ok: true; output: string; ignored: string[] }
  | { ok: false; output: ""; error: string; position: number };

export function runFetchToCurl(input: string): FetchToCurlResult & { output: string } {
  if (!input.trim()) return { ok: true, output: "", ignored: [] };
  try {
    const req = parseFetchCall(input);
    const out = toCurl(req, true); // one option per line keeps long commands readable
    return { ok: true, output: out, ignored: req.ignored };
  } catch (e) {
    if (e instanceof FetchParseError) return { ok: false, output: "", error: e.message, position: e.position };
    throw e;
  }
}

export const EXAMPLE_FETCH = `fetch("https://api.example.com/v1/orders?expand=items", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer YOUR_TOKEN",
  },
  body: JSON.stringify({ sku: "A-100", quantity: 2, note: "it's a gift" }),
  credentials: "include",
});`;
