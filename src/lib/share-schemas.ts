import { z } from "zod";

import { MAX_STEPS, STEP_IDS } from "./pipeline-steps";
import { SQL_DIALECTS } from "./sql-formatter-utils";

/**
 * Runtime schemas for the state a tool puts in a share link / localStorage, keyed by the tool's `persistKey`.
 * Anything arriving from a URL hash or storage is untrusted, so ShareButton validates it against the matching
 * schema before it reaches a tool's `apply` callback. A missing schema is a test failure (see share-schemas.test.ts).
 */

const MAX_TEXT = 600_000;
const text = z.string().max(MAX_TEXT);
const short = z.string().max(300);
const bool = z.boolean();
const num = z.number().finite();

/** Plain JSON data (no functions/class instances) of bounded depth, for option bags whose shape belongs to the tool. */
function plainJson(maxDepth: number): z.ZodType<Record<string, unknown>> {
  const check = (value: unknown, depth: number): boolean => {
    if (value === null || ["string", "number", "boolean"].includes(typeof value)) return true;
    if (depth >= maxDepth) return false;
    if (Array.isArray(value)) return value.length <= 500 && value.every((v) => check(v, depth + 1));
    if (typeof value === "object") {
      const proto = Object.getPrototypeOf(value);
      if (proto !== Object.prototype && proto !== null) return false;
      return Object.values(value as object).every((v) => check(v, depth + 1));
    }
    return false;
  };
  return z.custom<Record<string, unknown>>((v) => typeof v === "object" && v !== null && !Array.isArray(v) && check(v, 0), "invalid options");
}

const options = plainJson(3);

/** Object schema where every field is optional, so older or hand-trimmed links still restore what they contain. */
function partial<T extends z.ZodRawShape>(shape: T) {
  return z.object(shape).partial();
}

export const SHARE_SCHEMAS: Record<string, z.ZodType<unknown>> = {
  "ai-tokenizer": partial({ inputText: text, selectedModelId: short }),
  "base64-url-encoder": partial({ mode: z.enum(["base64", "url"]), direction: z.enum(["encode", "decode"]), input: text }),
  "chmod-calculator": partial({ octal: z.string().regex(/^[0-7]{3,4}$/), path: short, recursive: bool }),
  "contrast-checker": partial({ foreground: short, background: short }),
  "cron-generator": z.string().max(200),
  "cron-visualizer": partial({ expression: z.string().max(200), tz: short, scheduleTz: short, zones: z.array(short).max(12) }),
  "csp-builder": plainJson(4),
  "css-to-tailwind": partial({ rawCss: text, format: z.enum(["classString", "htmlElement", "jsxElement"]) }),
  "curl-to-code": partial({
    rawCurl: text,
    targetLang: z.enum(["javascript-fetch", "javascript-axios", "csharp-httpclient", "dart-dio", "python-requests"]),
  }),
  "data-format-converter": partial({
    from: z.enum(["json", "yaml", "toml"]),
    to: z.enum(["json", "yaml", "toml"]),
    input: text,
    indent: z.union([z.literal(2), z.literal(4)]),
  }),
  "db-pk-calculator": partial({
    rowCount: num.min(0).max(1e15),
    engine: z.enum(["postgres", "mysql_innodb"]),
    avgRowPayloadBytes: num.min(0).max(1e9),
    secondaryIndexCount: num.min(0).max(1000),
    avgSecondaryKeyBytes: num.min(0).max(1e6),
    storageMode: z.enum(["native_binary", "text_string"]),
    userFillFactor: num.min(1).max(100),
  }),
  "docker-to-compose": partial({ rawCommand: text, options }),
  "ef-core-to-sql": partial({ rawCode: text, options }),
  "embeddings-similarity": partial({ textA: text, textB: text }),
  "framer-spring": partial({ stiffness: num, damping: num, mass: num, velocity: num }),
  "http-reference": partial({ tab: z.enum(["status", "headers"]), query: short }),
  "json-diff": partial({ left: text, right: text, arrayMode: z.enum(["index", "set"]) }),
  "json-formatter": text,
  "json-to-code": partial({ rawJson: text, options }),
  "json-to-zod": partial({ rawJson: text, options, activeTab: z.enum(["zod", "yup"]) }),
  "markdown-editor": text,
  "open-graph-previewer": partial({ title: text, description: text, imageUrl: text, baseUrl: text }),
  "regex-tester": partial({ pattern: text, flags: z.string().regex(/^[dgimsuvy]*$/), testString: text, replacement: text }),
  "shadcn-theme": partial({ primaryHex: z.string().regex(/^#[0-9a-fA-F]{6}$/), radius: num.min(0).max(4), variant: z.enum(["default", "zinc"]) }),
  "sql-explain-visualizer": text,
  "svg-to-tsx": partial({ rawSvg: text, options }),
  "text-diff-checker": partial({
    originalText: text,
    modifiedText: text,
    viewMode: z.enum(["split", "unified"]),
    granularity: z.enum(["lines", "words", "chars"]),
    ignoreWhitespace: bool,
    caseSensitive: bool,
  }),
  "timestamp-converter": partial({ rawInput: short, tz: short }),
  "unit-converter": partial({
    tab: z.enum(["number", "bytes", "color"]),
    numberInput: short,
    numberBase: z.union([z.literal(2), z.literal(8), z.literal(10), z.literal(16)]),
    byteAmount: short,
    byteUnit: short,
    colorInput: short,
  }),
  "url-parser": partial({ url: z.string().max(20_000), codecInput: z.string().max(20_000) }),
  // Only the pasted Base64 (decode direction) is shared; images picked from disk never are.
  "image-base64": partial({ mode: z.enum(["encode", "decode"]), text }),
  "sql-formatter": partial({
    input: text,
    mode: z.enum(["beautify", "minify"]),
    options: partial({
      dialect: z.enum(SQL_DIALECTS.map((d) => d.id) as [string, ...string[]]),
      keywordCase: z.enum(["upper", "lower", "preserve"]),
      indent: z.union([z.literal(2), z.literal(4), z.literal("tab")]),
      linesBetweenQueries: z.number().int().min(0).max(5),
      expressionWidth: z.number().int().min(10).max(200),
    }),
  }),
  // Only settings are shared or remembered — generated secrets are never put in a link or in storage.
  "password-generator": partial({
    mode: z.enum(["password", "passphrase"]),
    pw: partial({
      length: z.number().int().min(4).max(128),
      lower: bool,
      upper: bool,
      digits: bool,
      symbols: bool,
      excludeAmbiguous: bool,
    }),
    pp: partial({
      words: z.number().int().min(3).max(12),
      separator: z.enum(["-", " ", ".", ""]),
      capitalize: bool,
      includeNumber: bool,
    }),
    count: z.union([z.literal(1), z.literal(5), z.literal(10)]),
  }),
  "json-schema-validator": partial({ schema: text, data: text }),
  "case-converter": text,
  "json-path-tester": partial({ json: text, expression: text }),
  "pem-decoder": text,
  "qr-code-generator": partial({
    kind: z.enum(["text", "url", "wifi", "email", "phone"]),
    fields: partial({
      text: z.string().max(8000),
      url: z.string().max(4000),
      wifiSsid: short,
      wifiPassword: short,
      wifiSecurity: z.enum(["WPA", "WEP", "nopass"]),
      wifiHidden: bool,
      emailTo: short,
      emailSubject: z.string().max(1000),
      emailBody: z.string().max(4000),
      phone: short,
    }),
    options: partial({
      errorLevel: z.enum(["L", "M", "Q", "H"]),
      margin: z.number().int().min(0).max(10),
      size: z.number().int().min(128).max(2048),
      dark: z.string().regex(/^#[0-9a-f]{6}$/i),
      light: z.string().regex(/^#[0-9a-f]{6}$/i),
    }),
  }),
  "hmac-generator": partial({
    message: text,
    keyEncoding: z.enum(["text", "hex", "base64"]),
    algorithm: z.enum(["SHA-1", "SHA-256", "SHA-384", "SHA-512"]),
    output: z.enum(["hex", "base64", "base64url"]),
    expected: short,
  }),
  "base-converter": text,
  "slug-maker": partial({
    input: text,
    separator: z.enum(["-", "_", "."]),
    lowercase: z.boolean(),
    maxLength: z.number().int().min(0).max(200),
    stopWords: short,
    unique: z.boolean(),
  }),
  "text-stats": text,
  "gitignore-generator": partial({
    selected: z.array(short).max(200),
    custom: text,
  }),
  "fetch-to-curl": text,
  "html-entity-unicode": partial({
    input: text,
    direction: z.enum(["encode", "decode"]),
    format: z.enum(["html-minimal", "html-named", "html-dec", "html-hex", "js", "es6", "python", "percent-u", "css"]),
    onlyNonAscii: bool,
  }),
  "id-toolkit": partial({
    mode: z.enum(["inspect", "generate"]),
    text: text,
    kind: z.enum(["nanoid", "ksuid"]),
    size: z.number().int().min(1).max(256),
    count: z.number().int().min(1).max(100),
    alphabetKey: z.enum(["default", "hex", "numbers", "safe", "custom"]),
    perHour: z.number().finite().min(0),
  }),
  "color-converter": text,
  "cidr-calculator": text,
  "json-csv-converter": partial({
    mode: z.enum(["json-to-csv", "csv-to-json"]),
    input: text,
    delimiter: z.enum(["auto", ",", ";", "\t", "|"]),
    header: bool,
    flatten: bool,
    typed: bool,
    unflatten: bool,
    indent: z.union([z.literal(2), z.literal(4)]),
  }),
  "env-json-converter": partial({
    mode: z.enum(["env-to-json", "json-to-env"]),
    input: text,
    expand: bool,
    typed: bool,
    nest: bool,
    upper: bool,
    exportPrefix: bool,
    indent: z.union([z.literal(2), z.literal(4)]),
  }),
  "pipeline-builder": z.object({ input: text, steps: z.array(z.enum(STEP_IDS)).max(MAX_STEPS) }),
  // @new-tool-schema
};

/** Returns the validated value, or undefined when it does not match the tool's schema. */
export function validateShareState<T>(persistKey: string | undefined, value: unknown): T | undefined {
  if (value === undefined) return undefined;
  const schema = persistKey ? SHARE_SCHEMAS[persistKey] : undefined;
  if (!schema) return persistKey ? undefined : (value as T);
  const parsed = schema.safeParse(value);
  return parsed.success ? (parsed.data as T) : undefined;
}
