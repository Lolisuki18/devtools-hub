import { describe, expect, it } from "vitest";

import { cleanSaved, isStepId, MAX_SAVED, PIPELINE_PRESETS, runPipeline, savePipeline, STEP_IDS, type StepId } from "../pipeline-builder-utils";

describe("runPipeline", () => {
  it("returns the input for an empty pipeline", () => {
    expect(runPipeline("hello", [])).toEqual({ results: [], output: "hello", failedAt: null });
  });

  it("feeds each step the output of the one before", () => {
    const run = runPipeline("eyJuYW1lIjoiSmFuZSJ9", ["base64-decode", "json-format", "json-to-yaml"]);
    expect(run.failedAt).toBeNull();
    expect(run.results.map((r) => r.ok && r.output)).toEqual(['{"name":"Jane"}', '{\n  "name": "Jane"\n}', "name: Jane"]);
    expect(run.output).toBe("name: Jane");
  });

  it("stops at the first failing step and keeps what ran before it", () => {
    const run = runPipeline("%7B%22a%22%3A", ["url-decode", "json-format", "trim"]);
    expect(run.failedAt).toBe(1);
    expect(run.results).toHaveLength(2);
    expect(run.results[0]).toMatchObject({ ok: true, output: '{"a":' });
    expect(run.results[1]).toMatchObject({ ok: false, error: { kind: "raw" } });
    expect(run.output).toBe('{"a":');
  });

  it("reports typed errors for Base64, URL and JWT input", () => {
    expect(runPipeline("***", ["base64-decode"]).results[0]).toMatchObject({ ok: false, error: { kind: "base64" } });
    expect(runPipeline("%E0%A4%A", ["url-decode"]).results[0]).toMatchObject({ ok: false, error: { kind: "url" } });
    expect(runPipeline("not a token", ["jwt-payload"]).results[0]).toMatchObject({ ok: false, error: { kind: "jwt" } });
    expect(runPipeline("aaa.@@@.ccc", ["jwt-payload"]).results[0]).toMatchObject({ ok: false, error: { kind: "jwt" } });
  });

  it("decodes URL-safe Base64 without padding, and a JWT with a Bearer prefix", () => {
    expect(runPipeline("eyJhIjoiPz8-In0", ["base64-decode"]).output).toBe('{"a":"??>"}');
    const token = "Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NSJ9.c2ln";
    expect(runPipeline(token, ["jwt-header"]).output).toBe('{\n  "alg": "HS256"\n}');
    expect(runPipeline(token, ["jwt-payload"]).output).toBe('{\n  "sub": "12345"\n}');
  });

  it("handles text steps", () => {
    expect(runPipeline("  b\n\na\n b \nb", ["trim-lines", "remove-empty-lines", "unique-lines", "sort-lines"]).output).toBe("a\nb");
    expect(runPipeline("Xin chào Thế Giới", ["slug"]).output).toBe("xin-chao-the-gioi");
    expect(runPipeline("hello world", ["camel-case"]).output).toBe("helloWorld");
    expect(runPipeline("hello world", ["snake-case", "uppercase"]).output).toBe("HELLO_WORLD");
    expect(runPipeline("<a href=\"x\">&</a>", ["html-escape"]).output).toBe("&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
    expect(runPipeline("&lt;b&gt; &amp; &eacute;", ["html-decode"]).output).toBe("<b> & é");
    expect(runPipeline("caf\\u00e9 \\u{1F600}", ["unicode-unescape"]).output).toBe("café 😀");
    expect(runPipeline("a b/c", ["url-encode"]).output).toBe("a%20b%2Fc");
    expect(runPipeline("héllo", ["base64-encode", "base64-decode"]).output).toBe("héllo");
  });

  it("converts between JSON and YAML both ways", () => {
    expect(runPipeline('{"a":[1,2]}', ["json-to-yaml", "yaml-to-json", "json-minify"]).output).toBe('{"a":[1,2]}');
  });

  it("never runs more than the step limit", () => {
    const many: StepId[] = Array.from({ length: 30 }, () => "trim");
    expect(runPipeline(" x ", many).results).toHaveLength(12);
  });

  it("every preset works on its own example", () => {
    for (const preset of PIPELINE_PRESETS) {
      const run = runPipeline(preset.example, preset.steps);
      expect(run.failedAt, preset.id).toBeNull();
      expect(run.output, preset.id).not.toBe(preset.example);
    }
  });

  it("knows its step ids", () => {
    expect(STEP_IDS.every(isStepId)).toBe(true);
    expect(isStepId("rm -rf")).toBe(false);
    expect(new Set(STEP_IDS).size).toBe(STEP_IDS.length);
  });
});

describe("saved pipelines", () => {
  it("saves newest first and replaces a pipeline of the same name", () => {
    let list = savePipeline([], "a", ["trim"]);
    list = savePipeline(list, "b", ["slug"]);
    list = savePipeline(list, "a", ["uppercase"]);
    expect(list).toEqual([
      { name: "a", steps: ["uppercase"] },
      { name: "b", steps: ["slug"] },
    ]);
  });

  it("ignores an empty name or an empty pipeline, and caps the list", () => {
    expect(savePipeline([], "  ", ["trim"])).toEqual([]);
    expect(savePipeline([], "x", [])).toEqual([]);
    let list: ReturnType<typeof savePipeline> = [];
    for (let i = 0; i < MAX_SAVED + 5; i++) list = savePipeline(list, `p${i}`, ["trim"]);
    expect(list).toHaveLength(MAX_SAVED);
  });

  it("cleans junk and unknown steps read back from storage", () => {
    expect(cleanSaved("x")).toEqual([]);
    expect(cleanSaved([null, { name: 1 }, { name: "ok", steps: ["trim", "evil", 5] }, { name: "none", steps: ["evil"] }])).toEqual([{ name: "ok", steps: ["trim"] }]);
  });
});
