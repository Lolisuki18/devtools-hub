/**
 * A small JSONPath interpreter (no `eval` / `new Function`, the CSP forbids both).
 *
 * Supported: `$`, `.name`, `['name']`, `[0]`, `[-1]`, `.*`, `[*]`, `..name`, `..*`, unions `['a','b']` / `[0,2]`,
 * slices `[1:4]` / `[::2]` and filters `[?(@.price < 10 && @.tags)]` with `== != < <= > >= =~`, `&& || !`,
 * parentheses, literals and nested `@` / `$` paths.
 */

export type PathKey = string | number;

export interface JsonPathMatch {
  /** Normalized path of the match, e.g. `$['store']['book'][0]`. */
  path: string;
  value: unknown;
}

export class JsonPathError extends Error {
  constructor(message: string, public position: number) {
    super(message);
    this.name = "JsonPathError";
  }
}

/** RFC 9535 filter functions. */
type FunctionName = "length" | "count" | "match" | "search" | "value";
const FUNCTION_ARITY: Record<FunctionName, number> = { length: 1, count: 1, match: 2, search: 2, value: 1 };
const MAX_REGEX_SOURCE = 200;

type Selector =
  | { type: "name"; name: string }
  | { type: "index"; index: number }
  | { type: "wildcard" }
  | { type: "slice"; start?: number; end?: number; step?: number }
  | { type: "filter"; expr: Expr };

interface Segment {
  descendant: boolean;
  selectors: Selector[];
}

interface PathExpr {
  root: "$" | "@";
  segments: Segment[];
}

type Expr =
  | { kind: "or" | "and"; left: Expr; right: Expr }
  | { kind: "not"; operand: Expr }
  | { kind: "cmp"; op: "==" | "!=" | "<" | "<=" | ">" | ">=" | "=~"; left: Expr; right: Expr }
  | { kind: "literal"; value: unknown }
  | { kind: "path"; path: PathExpr }
  | { kind: "func"; name: FunctionName; args: Expr[] };

export const MAX_RESULTS = 10_000;

const isNameChar = (c: string) => /[\p{L}\p{N}_$-]/u.test(c);

class Parser {
  pos = 0;
  constructor(private src: string) {}

  fail(message: string, at = this.pos): never {
    throw new JsonPathError(message, at);
  }
  peek(offset = 0) {
    return this.src[this.pos + offset] ?? "";
  }
  skipWs() {
    while (/\s/.test(this.peek())) this.pos++;
  }
  eat(text: string): boolean {
    if (this.src.startsWith(text, this.pos)) {
      this.pos += text.length;
      return true;
    }
    return false;
  }
  expect(text: string) {
    if (!this.eat(text)) this.fail(`Expected "${text}"`);
  }

  parseRoot(): PathExpr {
    this.skipWs();
    const path = this.parsePath();
    this.skipWs();
    if (this.pos < this.src.length) this.fail(`Unexpected "${this.peek()}"`);
    return path;
  }

  parsePath(): PathExpr {
    const root = this.peek();
    if (root !== "$" && root !== "@") this.fail('A path must start with "$"');
    this.pos++;
    const segments: Segment[] = [];
    for (;;) {
      if (this.peek() === "." && this.peek(1) === ".") {
        this.pos += 2;
        if (this.peek() === "[") segments.push({ descendant: true, selectors: this.parseBracket() });
        else segments.push({ descendant: true, selectors: [this.parseDotSelector()] });
      } else if (this.peek() === ".") {
        this.pos++;
        segments.push({ descendant: false, selectors: [this.parseDotSelector()] });
      } else if (this.peek() === "[") {
        segments.push({ descendant: false, selectors: this.parseBracket() });
      } else {
        break;
      }
    }
    return { root, segments };
  }

  parseDotSelector(): Selector {
    if (this.eat("*")) return { type: "wildcard" };
    const start = this.pos;
    while (this.pos < this.src.length && isNameChar(this.peek())) this.pos++;
    if (this.pos === start) this.fail("Expected a property name or *");
    return { type: "name", name: this.src.slice(start, this.pos) };
  }

  parseBracket(): Selector[] {
    this.expect("[");
    const selectors: Selector[] = [];
    for (;;) {
      this.skipWs();
      selectors.push(this.parseBracketSelector());
      this.skipWs();
      if (this.eat(",")) continue;
      this.expect("]");
      return selectors;
    }
  }

  parseBracketSelector(): Selector {
    const c = this.peek();
    if (c === "*") {
      this.pos++;
      return { type: "wildcard" };
    }
    if (c === "'" || c === '"') return { type: "name", name: this.parseString() };
    if (c === "?") {
      this.pos++;
      this.skipWs();
      const expr = this.parseOr();
      return { type: "filter", expr };
    }
    // index or slice
    const start = this.parseOptionalInt();
    this.skipWs();
    if (this.peek() !== ":") {
      if (start === undefined) this.fail("Expected an index, slice, name, * or filter");
      return { type: "index", index: start };
    }
    this.pos++;
    this.skipWs();
    const end = this.parseOptionalInt();
    this.skipWs();
    let step: number | undefined;
    if (this.eat(":")) {
      this.skipWs();
      step = this.parseOptionalInt();
    }
    return { type: "slice", start, end, step };
  }

  parseOptionalInt(): number | undefined {
    const m = /^-?\d+/.exec(this.src.slice(this.pos));
    if (!m) return undefined;
    this.pos += m[0].length;
    return Number(m[0]);
  }

  parseString(): string {
    const quote = this.peek();
    const start = this.pos;
    this.pos++;
    let out = "";
    while (this.pos < this.src.length) {
      const c = this.peek();
      if (c === "\\") {
        const next = this.peek(1);
        const map: Record<string, string> = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f" };
        out += map[next] ?? next;
        this.pos += 2;
      } else if (c === quote) {
        this.pos++;
        return out;
      } else {
        out += c;
        this.pos++;
      }
    }
    return this.fail("Unterminated string", start);
  }

  // ---- filter expressions: or > and > not > comparison > primary ----
  parseOr(): Expr {
    let left = this.parseAnd();
    for (;;) {
      this.skipWs();
      if (!this.eat("||")) return left;
      left = { kind: "or", left, right: this.parseAnd() };
    }
  }

  parseAnd(): Expr {
    let left = this.parseNot();
    for (;;) {
      this.skipWs();
      if (!this.eat("&&")) return left;
      left = { kind: "and", left, right: this.parseNot() };
    }
  }

  parseNot(): Expr {
    this.skipWs();
    if (this.peek() === "!" && this.peek(1) !== "=") {
      this.pos++;
      return { kind: "not", operand: this.parseNot() };
    }
    return this.parseComparison();
  }

  parseComparison(): Expr {
    const left = this.parsePrimary();
    this.skipWs();
    for (const op of ["==", "!=", "<=", ">=", "=~", "<", ">"] as const) {
      if (this.eat(op)) {
        this.skipWs();
        return { kind: "cmp", op, left, right: this.parsePrimary() };
      }
    }
    return left;
  }

  parsePrimary(): Expr {
    this.skipWs();
    const c = this.peek();
    if (c === "(") {
      this.pos++;
      const inner = this.parseOr();
      this.skipWs();
      this.expect(")");
      return inner;
    }
    const fn = /^([a-z][a-z0-9_]*)\(/.exec(this.src.slice(this.pos));
    if (fn) return this.parseFunction(fn[1]);
    if (c === "@" || c === "$") return { kind: "path", path: this.parsePath() };
    if (c === "'" || c === '"') return { kind: "literal", value: this.parseString() };
    if (c === "/") return { kind: "literal", value: this.parseRegex() };
    const num = /^-?\d+(\.\d+)?([eE][+-]?\d+)?/.exec(this.src.slice(this.pos));
    if (num) {
      this.pos += num[0].length;
      return { kind: "literal", value: Number(num[0]) };
    }
    for (const [word, value] of [["true", true], ["false", false], ["null", null]] as const) {
      if (this.src.startsWith(word, this.pos) && !isNameChar(this.src[this.pos + word.length] ?? "")) {
        this.pos += word.length;
        return { kind: "literal", value };
      }
    }
    return this.fail("Expected a value, a path starting with @ or $, or (");
  }

  parseFunction(name: string): Expr {
    const start = this.pos;
    if (!(name in FUNCTION_ARITY)) return this.fail(`Unknown function ${name}(); use length, count, match, search or value`, start);
    this.pos += name.length + 1;
    const args: Expr[] = [];
    this.skipWs();
    if (this.peek() !== ")") {
      for (;;) {
        args.push(this.parseOr());
        this.skipWs();
        if (!this.eat(",")) break;
      }
    }
    this.skipWs();
    this.expect(")");
    const arity = FUNCTION_ARITY[name as FunctionName];
    if (args.length !== arity) return this.fail(`${name}() takes ${arity} argument${arity === 1 ? "" : "s"}, got ${args.length}`, start);
    return { kind: "func", name: name as FunctionName, args };
  }

  parseRegex(): RegExp {
    const start = this.pos;
    this.pos++;
    let body = "";
    while (this.pos < this.src.length && this.peek() !== "/") {
      if (this.peek() === "\\") {
        body += this.peek() + this.peek(1);
        this.pos += 2;
      } else {
        body += this.peek();
        this.pos++;
      }
    }
    if (this.peek() !== "/") this.fail("Unterminated regular expression", start);
    this.pos++;
    const flags = /^[dgimsuvy]*/.exec(this.src.slice(this.pos))![0];
    this.pos += flags.length;
    try {
      return new RegExp(body, flags);
    } catch {
      return this.fail("Invalid regular expression", start);
    }
  }
}

export function parseJsonPath(expression: string): PathExpr {
  if (!expression.trim()) throw new JsonPathError("Enter a JSONPath expression", 0);
  return new Parser(expression).parseRoot();
}

// ---- evaluation ------------------------------------------------------------------------------------------------

interface Node {
  value: unknown;
  path: PathKey[];
}

const isContainer = (v: unknown): v is Record<string, unknown> | unknown[] => typeof v === "object" && v !== null;

function children(node: Node): Node[] {
  const { value, path } = node;
  if (Array.isArray(value)) return value.map((v, i) => ({ value: v, path: [...path, i] }));
  if (isContainer(value)) return Object.keys(value).map((k) => ({ value: (value as Record<string, unknown>)[k], path: [...path, k] }));
  return [];
}

function descendantsAndSelf(node: Node, out: Node[], budget: { left: number }) {
  if (budget.left-- <= 0) return;
  out.push(node);
  for (const child of children(node)) descendantsAndSelf(child, out, budget);
}

function applySelector(selector: Selector, node: Node, ctx: Context): Node[] {
  const { value, path } = node;
  switch (selector.type) {
    case "name":
      return isContainer(value) && !Array.isArray(value) && Object.prototype.hasOwnProperty.call(value, selector.name)
        ? [{ value: (value as Record<string, unknown>)[selector.name], path: [...path, selector.name] }]
        : [];
    case "index": {
      if (!Array.isArray(value)) return [];
      const i = selector.index < 0 ? value.length + selector.index : selector.index;
      return i >= 0 && i < value.length ? [{ value: value[i], path: [...path, i] }] : [];
    }
    case "wildcard":
      return children(node);
    case "slice": {
      if (!Array.isArray(value)) return [];
      const step = selector.step ?? 1;
      if (step === 0) return [];
      const len = value.length;
      const norm = (n: number) => (n < 0 ? Math.max(len + n, step > 0 ? 0 : -1) : Math.min(n, step > 0 ? len : len - 1));
      const start = selector.start === undefined ? (step > 0 ? 0 : len - 1) : norm(selector.start);
      const end = selector.end === undefined ? (step > 0 ? len : -1) : norm(selector.end);
      const out: Node[] = [];
      if (step > 0) for (let i = start; i < end; i += step) out.push({ value: value[i], path: [...path, i] });
      else for (let i = start; i > end; i += step) out.push({ value: value[i], path: [...path, i] });
      return out;
    }
    case "filter":
      return children(node).filter((child) => truthyOf(evalExpr(selector.expr, child, ctx)));
  }
}

interface Context {
  root: Node;
}

function evalPath(path: PathExpr, current: Node, ctx: Context): Node[] {
  return runSegments(path.segments, [path.root === "$" ? ctx.root : current], ctx);
}

function runSegments(segments: Segment[], start: Node[], ctx: Context): Node[] {
  let nodes = start;
  for (const segment of segments) {
    const next: Node[] = [];
    for (const node of nodes) {
      const scope: Node[] = [];
      if (segment.descendant) descendantsAndSelf(node, scope, { left: MAX_RESULTS * 10 });
      else scope.push(node);
      for (const target of scope) {
        for (const selector of segment.selectors) {
          next.push(...applySelector(selector, target, ctx));
          if (next.length > MAX_RESULTS) return next;
        }
      }
    }
    nodes = next;
  }
  return nodes;
}

const MISSING = Symbol("missing");

function truthy(v: unknown): boolean {
  if (v === MISSING) return false;
  if (Array.isArray(v)) return v.length > 0; // a path used as a test: true when it matched something
  return v !== false && v !== null && v !== undefined;
}

function evalExpr(expr: Expr, current: Node, ctx: Context): unknown {
  switch (expr.kind) {
    case "literal":
      return expr.value;
    case "path": {
      const found = evalPath(expr.path, current, ctx);
      return found; // array of nodes; comparisons unwrap it
    }
    case "not":
      return !truthyOf(evalExpr(expr.operand, current, ctx));
    case "and":
      return truthyOf(evalExpr(expr.left, current, ctx)) && truthyOf(evalExpr(expr.right, current, ctx));
    case "or":
      return truthyOf(evalExpr(expr.left, current, ctx)) || truthyOf(evalExpr(expr.right, current, ctx));
    case "func":
      return callFunction(expr.name, expr.args.map((a) => evalExpr(a, current, ctx)));
    case "cmp":
      return compare(expr.op, scalar(evalExpr(expr.left, current, ctx)), scalar(evalExpr(expr.right, current, ctx)));
  }
}

function callFunction(name: FunctionName, args: unknown[]): unknown {
  const [first, second] = args;
  switch (name) {
    case "count":
      return isNodeList(first) ? first.length : MISSING;
    case "value":
      return scalar(first);
    case "length": {
      const v = scalar(first);
      if (typeof v === "string") return Array.from(v).length; // Unicode scalar values, not UTF-16 units
      if (Array.isArray(v)) return v.length;
      if (v !== null && typeof v === "object") return Object.keys(v).length;
      return MISSING;
    }
    case "match":
    case "search": {
      const text = scalar(first);
      const pattern = scalar(second);
      if (typeof text !== "string" || typeof pattern !== "string" || pattern.length > MAX_REGEX_SOURCE) return false;
      try {
        // match() must cover the whole string; search() finds the pattern anywhere (RFC 9535 sections 2.4.6 and 2.4.7).
        return new RegExp(name === "match" ? `^(?:${pattern})$` : pattern, "u").test(text);
      } catch {
        return false;
      }
    }
  }
}

function isNodeList(v: unknown): v is Node[] {
  return Array.isArray(v) && v.every((n) => typeof n === "object" && n !== null && "path" in n && "value" in n);
}

/** A path result used as a test is true when it matched; any other value uses plain truthiness. */
function truthyOf(v: unknown): boolean {
  if (isNodeList(v)) return v.length > 0;
  return truthy(v);
}

/** A path used as a comparison operand yields its single match (or MISSING when there is none / several). */
function scalar(v: unknown): unknown {
  if (isNodeList(v)) return v.length === 1 ? v[0].value : MISSING;
  return v;
}

function compare(op: "==" | "!=" | "<" | "<=" | ">" | ">=" | "=~", a: unknown, b: unknown): boolean {
  if (op === "=~") return typeof a === "string" && b instanceof RegExp ? new RegExp(b.source, b.flags.replace(/[gy]/g, "")).test(a) : false;
  if (a === MISSING || b === MISSING) return op === "==" ? a === b : op === "!=" ? a !== b : false;
  const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
  switch (op) {
    case "==":
      return same(a, b);
    case "!=":
      return !same(a, b);
  }
  const bothNum = typeof a === "number" && typeof b === "number";
  const bothStr = typeof a === "string" && typeof b === "string";
  if (!bothNum && !bothStr) return false;
  const x = a as number | string;
  const y = b as number | string;
  return op === "<" ? x < y : op === "<=" ? x <= y : op === ">" ? x > y : x >= y;
}

const IDENTIFIER = /^[\p{L}_$][\p{L}\p{N}_$]*$/u;

/** Normalized path string: `$.a` style where possible is avoided in favour of the unambiguous bracket form. */
export function formatPath(path: readonly PathKey[]): string {
  return (
    "$" +
    path
      .map((k) => (typeof k === "number" ? `[${k}]` : IDENTIFIER.test(k) ? `['${k}']` : `['${k.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}']`))
      .join("")
  );
}

export interface QueryResult {
  matches: JsonPathMatch[];
  truncated: boolean;
}

export function queryJsonPath(data: unknown, expression: string): QueryResult {
  const parsed = parseJsonPath(expression);
  const root: Node = { value: data, path: [] };
  const nodes = runSegments(parsed.segments, [root], { root });
  const truncated = nodes.length > MAX_RESULTS;
  return {
    matches: nodes.slice(0, MAX_RESULTS).map((n) => ({ path: formatPath(n.path), value: n.value })),
    truncated,
  };
}
