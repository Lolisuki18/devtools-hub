/**
 * A small, dependency-free JSON Schema validator (draft-04 … 2020-12 core keywords).
 *
 * It deliberately avoids Ajv: Ajv compiles schemas with `new Function`, which our Content-Security-Policy forbids
 * (no 'unsafe-eval'). This interpreter walks the schema directly, so it works under the strict CSP.
 *
 * Errors carry a machine-readable `keyword` plus `params`, so the UI can localize the message.
 */

export interface SchemaIssue {
  /** JSONPath-like location of the offending value, e.g. `$.users[0].email`. */
  path: string;
  /** The schema keyword that failed (`type`, `required`, `minimum`, …), or `schema` for problems in the schema itself. */
  keyword: string;
  params: Record<string, string | number>;
}

export interface ValidationOutcome {
  valid: boolean;
  errors: SchemaIssue[];
  /** True when more than `maxErrors` problems exist and the list was cut. */
  truncated: boolean;
}

export type JsonSchemaCheck =
  | { ok: true; outcome: ValidationOutcome }
  | { ok: false; side: "schema" | "data"; message: string };

interface Options {
  maxErrors?: number;
}

type Schema = boolean | { [key: string]: unknown };

const MAX_DEPTH = 64;
const KEY_RE = /^[A-Za-z_$][\w$]*$/;

function childPath(parent: string, key: string | number): string {
  if (typeof key === "number") return `${parent}[${key}]`;
  return KEY_RE.test(key) ? `${parent}.${key}` : `${parent}[${JSON.stringify(key)}]`;
}

function typeOf(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "number";
  return typeof value;
}

function matchesType(value: unknown, type: string): boolean {
  const actual = typeOf(value);
  if (type === "number") return actual === "number" || actual === "integer";
  return actual === type;
}

/** Deep structural equality for `enum`, `const` and `uniqueItems`. */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
  const ao = a as Record<string, unknown>;
  const bo = b as Record<string, unknown>;
  const ak = Object.keys(ao);
  const bk = Object.keys(bo);
  return ak.length === bk.length && ak.every((k) => Object.prototype.hasOwnProperty.call(bo, k) && deepEqual(ao[k], bo[k]));
}

const FORMATS: Record<string, (v: string) => boolean> = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  uri: (v) => /^[a-zA-Z][a-zA-Z\d+.-]*:[^\s]*$/.test(v),
  "uri-reference": (v) => !/\s/.test(v),
  date: (v) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    if (!m) return false;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
  },
  time: (v) => /^([01]\d|2[0-3]):[0-5]\d:([0-5]\d|60)(\.\d+)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/i.test(v),
  "date-time": (v) => {
    const [d, t] = v.split(/t/i);
    return !!t && FORMATS.date(d) && FORMATS.time(t);
  },
  uuid: (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v),
  ipv4: (v) => /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(v),
  ipv6: (v) => v.includes(":") && /^[0-9a-f:.]+$/i.test(v) && v.split("::").length <= 2 && v.split(":").length <= 8,
  hostname: (v) => v.length <= 253 && /^([a-z\d]([a-z\d-]{0,61}[a-z\d])?)(\.[a-z\d]([a-z\d-]{0,61}[a-z\d])?)*$/i.test(v),
  regex: (v) => {
    try {
      new RegExp(v, "u");
      return true;
    } catch {
      return false;
    }
  },
  "json-pointer": (v) => v === "" || /^(\/([^~/]|~[01])*)+$/.test(v),
};

/** Format names this validator knows how to check (others are accepted, as the spec allows). */
export const SUPPORTED_FORMATS = Object.keys(FORMATS);

function resolvePointer(root: unknown, ref: string): Schema | undefined {
  if (ref === "#" || ref === "") return root as Schema;
  if (!ref.startsWith("#/")) return undefined;
  let node: unknown = root;
  for (const raw of ref.slice(2).split("/")) {
    const key = decodeURIComponent(raw).replace(/~1/g, "/").replace(/~0/g, "~");
    if (node === null || typeof node !== "object" || !(key in (node as object))) return undefined;
    node = (node as Record<string, unknown>)[key];
  }
  return node as Schema;
}

class Validator {
  errors: SchemaIssue[] = [];
  truncated = false;
  private readonly max: number;

  constructor(
    private readonly root: Schema,
    opts: Options
  ) {
    this.max = opts.maxErrors ?? 200;
  }

  private add(path: string, keyword: string, params: SchemaIssue["params"] = {}) {
    if (this.errors.length >= this.max) {
      this.truncated = true;
      return;
    }
    this.errors.push({ path, keyword, params });
  }

  /** Runs `fn` against a scratch error list and returns what it produced (used by combinators). */
  private collect(fn: () => void): SchemaIssue[] {
    const saved = this.errors;
    const savedTruncated = this.truncated;
    this.errors = [];
    try {
      fn();
      return this.errors;
    } finally {
      this.errors = saved;
      this.truncated = savedTruncated;
    }
  }

  private passes(schema: Schema, value: unknown, path: string, depth: number): boolean {
    return this.collect(() => this.check(schema, value, path, depth)).length === 0;
  }

  check(schema: Schema, value: unknown, path: string, depth = 0): void {
    if (depth > MAX_DEPTH) {
      this.add(path, "schema", { problem: "depth" });
      return;
    }
    if (schema === true) return;
    if (schema === false) {
      this.add(path, "false");
      return;
    }
    if (typeof schema !== "object" || schema === null || Array.isArray(schema)) {
      this.add(path, "schema", { problem: "notObject" });
      return;
    }
    const s = schema as Record<string, unknown>;

    if (typeof s.$ref === "string") {
      const target = resolvePointer(this.root, s.$ref);
      if (target === undefined) this.add(path, "schema", { problem: "ref", ref: s.$ref });
      else this.check(target, value, path, depth + 1);
      // Draft-07 and older ignore siblings of $ref; later drafts evaluate them. Evaluating them is the safer reading.
    }

    this.checkAny(s, value, path);
    const kind = typeOf(value);
    if (typeof value === "string") this.checkString(s, value, path);
    if (kind === "number" || kind === "integer") this.checkNumber(s, value as number, path);
    if (Array.isArray(value)) this.checkArray(s, value, path, depth);
    if (kind === "object") this.checkObject(s, value as Record<string, unknown>, path, depth);
    this.checkCombinators(s, value, path, depth);
  }

  private checkAny(s: Record<string, unknown>, value: unknown, path: string) {
    if (s.type !== undefined) {
      const types = (Array.isArray(s.type) ? s.type : [s.type]) as string[];
      if (!types.some((t) => matchesType(value, t))) this.add(path, "type", { expected: types.join(" | "), actual: typeOf(value) });
    }
    if (Array.isArray(s.enum) && !s.enum.some((v) => deepEqual(v, value))) this.add(path, "enum", { allowed: s.enum.map((v) => JSON.stringify(v)).join(", ") });
    if ("const" in s && !deepEqual(s.const, value)) this.add(path, "const", { expected: JSON.stringify(s.const) });
  }

  private checkString(s: Record<string, unknown>, value: string, path: string) {
    const length = [...value].length;
    if (typeof s.minLength === "number" && length < s.minLength) this.add(path, "minLength", { limit: s.minLength, actual: length });
    if (typeof s.maxLength === "number" && length > s.maxLength) this.add(path, "maxLength", { limit: s.maxLength, actual: length });
    if (typeof s.pattern === "string") {
      try {
        if (!new RegExp(s.pattern, "u").test(value)) this.add(path, "pattern", { pattern: s.pattern });
      } catch {
        this.add(path, "schema", { problem: "pattern", pattern: s.pattern });
      }
    }
    if (typeof s.format === "string" && FORMATS[s.format] && !FORMATS[s.format](value)) this.add(path, "format", { format: s.format });
  }

  private checkNumber(s: Record<string, unknown>, value: number, path: string) {
    const exMin = s.exclusiveMinimum;
    const exMax = s.exclusiveMaximum;
    if (typeof s.minimum === "number") {
      // draft-04 used a boolean `exclusiveMinimum` modifier next to `minimum`
      if (exMin === true ? value <= s.minimum : value < s.minimum) this.add(path, exMin === true ? "exclusiveMinimum" : "minimum", { limit: s.minimum });
    }
    if (typeof s.maximum === "number") {
      if (exMax === true ? value >= s.maximum : value > s.maximum) this.add(path, exMax === true ? "exclusiveMaximum" : "maximum", { limit: s.maximum });
    }
    if (typeof exMin === "number" && value <= exMin) this.add(path, "exclusiveMinimum", { limit: exMin });
    if (typeof exMax === "number" && value >= exMax) this.add(path, "exclusiveMaximum", { limit: exMax });
    if (typeof s.multipleOf === "number" && s.multipleOf > 0) {
      const q = value / s.multipleOf;
      if (Math.abs(q - Math.round(q)) > 1e-9) this.add(path, "multipleOf", { factor: s.multipleOf });
    }
  }

  private checkArray(s: Record<string, unknown>, value: unknown[], path: string, depth: number) {
    if (typeof s.minItems === "number" && value.length < s.minItems) this.add(path, "minItems", { limit: s.minItems, actual: value.length });
    if (typeof s.maxItems === "number" && value.length > s.maxItems) this.add(path, "maxItems", { limit: s.maxItems, actual: value.length });
    if (s.uniqueItems === true) {
      for (let i = 1; i < value.length; i++) {
        const dup = value.slice(0, i).findIndex((v) => deepEqual(v, value[i]));
        if (dup >= 0) {
          this.add(childPath(path, i), "uniqueItems", { duplicate: dup });
          break;
        }
      }
    }
    const tuple = Array.isArray(s.prefixItems) ? s.prefixItems : Array.isArray(s.items) ? s.items : null;
    if (tuple) {
      tuple.forEach((sub, i) => {
        if (i < value.length) this.check(sub as Schema, value[i], childPath(path, i), depth + 1);
      });
      const rest = Array.isArray(s.prefixItems) ? s.items : s.additionalItems;
      if (rest !== undefined && !Array.isArray(rest)) {
        for (let i = tuple.length; i < value.length; i++) {
          if (rest === false) this.add(childPath(path, i), "additionalItems", { limit: tuple.length });
          else this.check(rest as Schema, value[i], childPath(path, i), depth + 1);
        }
      }
    } else if (s.items !== undefined) {
      value.forEach((item, i) => this.check(s.items as Schema, item, childPath(path, i), depth + 1));
    }
    if (s.contains !== undefined) {
      const matches = value.filter((item, i) => this.passes(s.contains as Schema, item, childPath(path, i), depth + 1)).length;
      const min = typeof s.minContains === "number" ? s.minContains : 1;
      if (matches < min) this.add(path, "contains", { limit: min, actual: matches });
      if (typeof s.maxContains === "number" && matches > s.maxContains) this.add(path, "maxContains", { limit: s.maxContains, actual: matches });
    }
  }

  private checkObject(s: Record<string, unknown>, value: Record<string, unknown>, path: string, depth: number) {
    const keys = Object.keys(value);
    if (typeof s.minProperties === "number" && keys.length < s.minProperties) this.add(path, "minProperties", { limit: s.minProperties, actual: keys.length });
    if (typeof s.maxProperties === "number" && keys.length > s.maxProperties) this.add(path, "maxProperties", { limit: s.maxProperties, actual: keys.length });
    if (Array.isArray(s.required)) {
      for (const key of s.required as string[]) if (!(key in value)) this.add(path, "required", { property: key });
    }
    const props = (s.properties && typeof s.properties === "object" ? s.properties : {}) as Record<string, Schema>;
    const patterns = (s.patternProperties && typeof s.patternProperties === "object" ? s.patternProperties : {}) as Record<string, Schema>;
    for (const key of keys) {
      let matched = false;
      if (Object.prototype.hasOwnProperty.call(props, key)) {
        matched = true;
        this.check(props[key], value[key], childPath(path, key), depth + 1);
      }
      for (const [pattern, sub] of Object.entries(patterns)) {
        let re: RegExp | null = null;
        try {
          re = new RegExp(pattern, "u");
        } catch {
          this.add(path, "schema", { problem: "pattern", pattern });
        }
        if (re?.test(key)) {
          matched = true;
          this.check(sub, value[key], childPath(path, key), depth + 1);
        }
      }
      if (!matched && s.additionalProperties !== undefined) {
        if (s.additionalProperties === false) this.add(childPath(path, key), "additionalProperties", { property: key });
        else this.check(s.additionalProperties as Schema, value[key], childPath(path, key), depth + 1);
      }
      if (s.propertyNames !== undefined && !this.passes(s.propertyNames as Schema, key, path, depth + 1)) this.add(path, "propertyNames", { property: key });
    }
    const deps = (s.dependentRequired ?? s.dependencies) as Record<string, unknown> | undefined;
    if (deps && typeof deps === "object") {
      for (const [key, need] of Object.entries(deps)) {
        if (!(key in value)) continue;
        if (Array.isArray(need)) {
          for (const n of need as string[]) if (!(n in value)) this.add(path, "dependentRequired", { property: n, because: key });
        } else if (s.dependencies && need !== undefined) {
          this.check(need as Schema, value, path, depth + 1); // schema-valued draft-07 dependency
        }
      }
    }
    if (s.dependentSchemas && typeof s.dependentSchemas === "object") {
      for (const [key, sub] of Object.entries(s.dependentSchemas as Record<string, Schema>)) if (key in value) this.check(sub, value, path, depth + 1);
    }
  }

  private checkCombinators(s: Record<string, unknown>, value: unknown, path: string, depth: number) {
    if (Array.isArray(s.allOf)) for (const sub of s.allOf) this.check(sub as Schema, value, path, depth + 1);
    if (Array.isArray(s.anyOf) && !s.anyOf.some((sub) => this.passes(sub as Schema, value, path, depth + 1))) this.add(path, "anyOf", { count: s.anyOf.length });
    if (Array.isArray(s.oneOf)) {
      const matching = s.oneOf.filter((sub) => this.passes(sub as Schema, value, path, depth + 1)).length;
      if (matching === 0) this.add(path, "oneOfNone", { count: s.oneOf.length });
      else if (matching > 1) this.add(path, "oneOfMany", { matching });
    }
    if (s.not !== undefined && this.passes(s.not as Schema, value, path, depth + 1)) this.add(path, "not");
    if (s.if !== undefined) {
      if (this.passes(s.if as Schema, value, path, depth + 1)) {
        if (s.then !== undefined) this.check(s.then as Schema, value, path, depth + 1);
      } else if (s.else !== undefined) this.check(s.else as Schema, value, path, depth + 1);
    }
  }
}

/** Validates already-parsed `data` against an already-parsed `schema`. */
export function validateAgainstSchema(schema: unknown, data: unknown, opts: Options = {}): ValidationOutcome {
  const v = new Validator(schema as Schema, opts);
  v.check(schema as Schema, data, "$");
  return { valid: v.errors.length === 0, errors: v.errors, truncated: v.truncated };
}

function parseJson(text: string): { ok: true; value: unknown } | { ok: false; message: string } {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Parses both texts and validates; reports which side failed to parse. */
export function validateJsonText(schemaText: string, dataText: string, opts: Options = {}): JsonSchemaCheck {
  const schema = parseJson(schemaText);
  if (!schema.ok) return { ok: false, side: "schema", message: schema.message };
  const data = parseJson(dataText);
  if (!data.ok) return { ok: false, side: "data", message: data.message };
  return { ok: true, outcome: validateAgainstSchema(schema.value, data.value, opts) };
}

/** Builds a draft-07 schema that describes `value` (types, required keys, array item shape) as a starting point. */
export function inferSchema(value: unknown): Record<string, unknown> {
  if (value === null) return { type: "null" };
  if (Array.isArray(value)) {
    const items = value.map(inferSchema);
    const first = items[0];
    const uniform = first !== undefined && items.every((i) => deepEqual(i, first));
    return uniform ? { type: "array", items: first } : { type: "array" };
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    return {
      type: "object",
      properties: Object.fromEntries(entries.map(([k, v]) => [k, inferSchema(v)])),
      required: entries.map(([k]) => k),
    };
  }
  return { type: typeOf(value) };
}
