import { describe, expect, it } from "vitest";
import { envToJson, formatEnvValue, jsonToEnv, parseEnv, type EnvToJsonOptions } from "../env-json-converter-utils";

const opts: EnvToJsonOptions = { expand: true, typed: false, nest: false, indent: 2 };
const values = (src: string, expand = true) => parseEnv(src, { expand }).values;

describe("parseEnv", () => {
  it("reads KEY=value pairs, export prefixes and spaces around =", () => {
    expect(values("A=1\nexport B = two\n  C=3  ")).toEqual({ A: "1", B: "two", C: "3" });
  });

  it("skips blank lines and comment lines, and cuts inline comments", () => {
    expect(values("# top\n\nA=1 # note\nB=a#b\nC=# only comment")).toEqual({ A: "1", B: "a#b", C: "" });
  });

  it("keeps everything inside quotes, including # and spaces", () => {
    expect(values('A="x # y"\nB=\'p q\'\nC=`t`')).toEqual({ A: "x # y", B: "p q", C: "t" });
  });

  it("understands escapes in double quotes only", () => {
    expect(values('A="line1\\nline2 \\"q\\""\nB=\'a\\nb\'')).toEqual({ A: 'line1\nline2 "q"', B: "a\\nb" });
  });

  it("reads a value that spans several lines", () => {
    expect(values('KEY="-----BEGIN-----\nabc\n-----END-----"\nNEXT=1')).toEqual({ KEY: "-----BEGIN-----\nabc\n-----END-----", NEXT: "1" });
  });

  it("accepts CRLF and a BOM", () => {
    expect(values("\uFEFFA=1\r\nB=2\r\n")).toEqual({ A: "1", B: "2" });
  });

  it("warns about invalid, duplicate and unterminated entries", () => {
    const r = parseEnv('1BAD=x\nnot a line\nA=1\nA=2\nB="open', { expand: false });
    expect(r.values).toEqual({ A: "2", B: "open" });
    expect(r.warnings).toEqual([
      { line: 1, kind: "invalid" },
      { line: 2, kind: "invalid" },
      { line: 4, kind: "duplicate", name: "A" },
      { line: 5, kind: "unterminated", name: "B" },
    ]);
  });

  it("expands earlier variables, defaults and escapes, but not inside single quotes", () => {
    const r = parseEnv('HOST=db\nURL=postgres://${HOST}:5432/$HOST\nD=${MISSING:-fallback}\nE=\\$HOST\nS=\'$HOST\'\nU=$NOPE', { expand: true });
    expect(r.values).toEqual({ HOST: "db", URL: "postgres://db:5432/db", D: "fallback", E: "$HOST", S: "$HOST", U: "" });
    expect(r.warnings).toEqual([{ line: 6, kind: "undefined-variable", name: "NOPE" }]);
  });

  it("leaves references alone when expansion is off", () => {
    expect(values("A=1\nB=${A}", false)).toEqual({ A: "1", B: "${A}" });
  });

  it("does not let a variable named __proto__ touch the prototype", () => {
    expect(Object.keys(values("__proto__=x"))).toEqual(["__proto__"]);
    expect(({} as Record<string, unknown>).x).toBeUndefined();
  });
});

describe("envToJson", () => {
  it("writes a flat JSON object of strings", () => {
    expect(JSON.parse(envToJson("PORT=3000\nDEBUG=true", opts).output)).toEqual({ PORT: "3000", DEBUG: "true" });
  });

  it("detects numbers and booleans when typed", () => {
    expect(JSON.parse(envToJson("PORT=3000\nDEBUG=true\nID=007", { ...opts, typed: true }).output)).toEqual({ PORT: 3000, DEBUG: true, ID: "007" });
  });

  it("rebuilds nested objects and arrays from double-underscore names", () => {
    const out = envToJson("Logging__LogLevel__Default=Warning\nHosts__0=a\nHosts__1=b", { ...opts, nest: true }).output;
    expect(JSON.parse(out)).toEqual({ Logging: { LogLevel: { Default: "Warning" } }, Hosts: ["a", "b"] });
  });

  it("returns empty output for an empty file and reports the count", () => {
    expect(envToJson("# nothing", opts)).toMatchObject({ output: "", count: 0 });
    expect(envToJson("A=1\nB=2", opts).count).toBe(2);
  });
});

describe("formatEnvValue", () => {
  it("leaves plain values alone and quotes risky ones", () => {
    expect(formatEnvValue("plain-1.2/3")).toBe("plain-1.2/3");
    expect(formatEnvValue("")).toBe("");
    expect(formatEnvValue("two words")).toBe("'two words'");
    expect(formatEnvValue("a#b")).toBe("'a#b'");
    expect(formatEnvValue("$HOME\\x")).toBe("'$HOME\\x'");
    expect(formatEnvValue("it's")).toBe(`"it's"`);
    expect(formatEnvValue("a\nb")).toBe('"a\\nb"');
    expect(formatEnvValue('say "hi" $x')).toBe("'say \"hi\" $x'");
  });
});

describe("jsonToEnv", () => {
  it("writes upper-case names and flattens nested objects with double underscores", () => {
    const r = jsonToEnv('{"db":{"host":"localhost","port":5432},"debug":true,"tags":["a","b"]}', { upper: true, exportPrefix: false });
    expect(r).toMatchObject({ ok: true, count: 5 });
    expect(r.ok && r.output).toBe("DB__HOST=localhost\nDB__PORT=5432\nDEBUG=true\nTAGS__0=a\nTAGS__1=b");
  });

  it("can keep the original case and add export", () => {
    const r = jsonToEnv('{"apiKey":"k"}', { upper: false, exportPrefix: true });
    expect(r.ok && r.output).toBe("export apiKey=k");
  });

  it("repairs names that cannot be variables and counts them", () => {
    const r = jsonToEnv('{"my-key":"1","9lives":"2"}', { upper: true, exportPrefix: false });
    expect(r.ok && r.output).toBe("MY_KEY=1\n_9LIVES=2");
    expect(r.ok && r.renamed).toBe(2);
  });

  it("writes null as an empty value and rejects non-objects and bad JSON", () => {
    expect(jsonToEnv('{"a":null}', { upper: true, exportPrefix: false })).toMatchObject({ ok: true, output: "A=" });
    expect(jsonToEnv("[1]", { upper: true, exportPrefix: false }).ok).toBe(false);
    expect(jsonToEnv("{oops", { upper: true, exportPrefix: false }).ok).toBe(false);
  });

  it("round-trips through envToJson", () => {
    const original = { A: "x y", B: "$HOME", C: 'q"uote', D: "multi\nline", E: "it's" };
    const env = jsonToEnv(JSON.stringify(original), { upper: false, exportPrefix: false });
    if (!env.ok) throw new Error(env.error);
    expect(JSON.parse(envToJson(env.output, { ...opts, expand: true }).output)).toEqual(original);
  });
});
