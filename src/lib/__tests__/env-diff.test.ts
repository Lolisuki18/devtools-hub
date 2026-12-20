import { describe, expect, it } from "vitest";

import { diffEnv, displayValue, keysReport, MASK } from "../env-diff-utils";

const run = (a: string, b: string, expand = false) => diffEnv(a, b, { expand });
const by = (r: ReturnType<typeof run>) => Object.fromEntries(r.rows.map((x) => [x.key, x]));

describe("diffEnv", () => {
  it("classifies variables as same, changed, added and removed", () => {
    const r = run("A=1\nB=2\nC=3\n", "A=1\nB=9\nD=4\n");
    const rows = by(r);
    expect(rows.A.status).toBe("same");
    expect(rows.B).toMatchObject({ status: "changed", left: "2", right: "9" });
    expect(rows.C).toMatchObject({ status: "removed", left: "3" });
    expect(rows.D).toMatchObject({ status: "added", right: "4" });
    expect(r.counts).toEqual({ same: 1, changed: 1, added: 1, removed: 1 });
  });

  it("sorts by key and ignores order, comments, blank lines, export and quotes", () => {
    const r = run('# comment\nexport Z="x"\nA=1\n\n', "A=1\nZ=x\n");
    expect(r.rows.map((x) => x.key)).toEqual(["A", "Z"]);
    expect(r.counts).toEqual({ same: 2, changed: 0, added: 0, removed: 0 });
  });

  it("flags a variable that is empty on one side only", () => {
    const r = run("TOKEN=\nNAME=a\nOTHER=\n", "TOKEN=abc\nNAME=a\nOTHER=\n");
    expect(r.blankMismatch).toEqual(["TOKEN"]);
    expect(by(r).TOKEN.status).toBe("changed");
  });

  it("does not count a missing variable as a blank mismatch", () => {
    expect(run("A=\n", "B=1\n").blankMismatch).toEqual([]);
  });

  it("can compare after expanding references", () => {
    const a = "HOST=db\nURL=postgres://$HOST/app\n";
    const b = "HOST=db\nURL=postgres://db/app\n";
    expect(run(a, b, false).counts.changed).toBe(1);
    expect(run(a, b, true).counts.changed).toBe(0);
  });

  it("reports parse warnings for each side separately", () => {
    const r = run("A=1\nnot a line\n", "A=1\nB=2\nB=3\n");
    expect(r.leftWarnings.map((w) => w.kind)).toEqual(["invalid"]);
    expect(r.rightWarnings.map((w) => w.kind)).toEqual(["duplicate"]);
  });

  it("copes with empty input and with keys that look like object properties", () => {
    expect(run("", "").rows).toEqual([]);
    const r = run("__proto__=1\nconstructor=2\n", "constructor=2\n");
    expect(r.rows.find((x) => x.key === "__proto__")?.status).toBe("removed");
    expect(r.rows.find((x) => x.key === "constructor")?.status).toBe("same");
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

describe("displayValue", () => {
  it("masks by default, shows on request, and marks empty and absent values", () => {
    expect(displayValue("s3cret", false, "(absent)")).toBe(MASK);
    expect(displayValue("s3cret", true, "(absent)")).toBe("s3cret");
    expect(displayValue("", false, "(absent)")).toBe('""');
    expect(displayValue(undefined, true, "(absent)")).toBe("(absent)");
  });

  it("gives a mask that does not depend on the length", () => {
    expect(displayValue("a", false, "-")).toBe(displayValue("a much longer secret", false, "-"));
  });
});

describe("keysReport", () => {
  it("lists names per status and never a value", () => {
    const r = run("A=topsecret\nB=1\nGONE=x\n", "A=other\nB=1\nNEW=y\n");
    const text = keysReport(r.rows, { added: "Added", removed: "Removed", changed: "Changed" });
    expect(text).toBe("Removed (1):\n  GONE\n\nAdded (1):\n  NEW\n\nChanged (1):\n  A");
    expect(text).not.toContain("topsecret");
  });

  it("is empty when nothing differs", () => {
    expect(keysReport(run("A=1", "A=1").rows, { added: "a", removed: "r", changed: "c" })).toBe("");
  });
});

import { compareEnvMatrix, matrixKeysReport } from "../env-diff-utils";

describe("compareEnvMatrix", () => {
  const files = [
    { name: "dev", text: "A=1\nB=dev\nC=1\n" },
    { name: "staging", text: "A=1\nB=stg\n" },
    { name: "prod", text: "A=1\nB=prod\nD=9\n" },
  ];

  it("marks a variable as same, different or missing across all files", () => {
    const r = compareEnvMatrix(files, { expand: false });
    const row = (k: string) => r.rows.find((x) => x.key === k)!;
    expect(row("A")).toMatchObject({ status: "same", missingIn: [] });
    expect(row("B")).toMatchObject({ status: "different", values: ["dev", "stg", "prod"] });
    expect(row("C")).toMatchObject({ status: "missing", missingIn: ["staging", "prod"], values: ["1", undefined, undefined] });
    expect(row("D")).toMatchObject({ status: "missing", missingIn: ["dev", "staging"] });
    expect(r.counts).toEqual({ same: 1, different: 1, missing: 2 });
  });

  it("treats a variable that is missing and also differs as missing", () => {
    const r = compareEnvMatrix([{ name: "a", text: "X=1" }, { name: "b", text: "X=2" }, { name: "c", text: "" }], { expand: false });
    expect(r.rows[0]).toMatchObject({ status: "missing", missingIn: ["c"] });
  });

  it("works with two files and with an empty file", () => {
    expect(compareEnvMatrix([{ name: "a", text: "" }, { name: "b", text: "" }], { expand: false }).rows).toEqual([]);
    expect(compareEnvMatrix([{ name: "a", text: "K=v" }, { name: "b", text: "K=v" }], { expand: false }).counts.same).toBe(1);
  });

  it("keeps parse warnings per file", () => {
    const r = compareEnvMatrix([{ name: "a", text: "bad line" }, { name: "b", text: "K=1" }], { expand: false });
    expect(r.warnings.map((w) => w.length)).toEqual([1, 0]);
  });

  it("writes a report with names only", () => {
    const r = compareEnvMatrix([{ name: "dev", text: "KEY=topsecret\nSAME=1" }, { name: "prod", text: "SAME=1\nOTHER=x" }], { expand: false });
    const text = matrixKeysReport(r.rows, { missing: "Missing", different: "Different" });
    expect(text).toBe("Missing (2):\n  KEY  (prod)\n  OTHER  (dev)");
    expect(text).not.toContain("topsecret");
  });
});

import { toEnvExample } from "../env-diff-utils";

describe("toEnvExample", () => {
  it("removes every value and keeps names, comments, blank lines and order", () => {
    const src = "# database\nDB_URL=postgres://u:pw@h/db\n\nexport API_KEY=\"sk_live_123\"\nDEBUG=true\n";
    const r = toEnvExample(src);
    expect(r.output).toBe("# database\nDB_URL=\n\nexport API_KEY=\nDEBUG=\n");
    expect(r.count).toBe(3);
  });

  it("removes a value that spans several lines, and does not leak any part of it", () => {
    const r = toEnvExample('PRIVATE_KEY="-----BEGIN KEY-----\nabc123secret\n-----END KEY-----"\nNEXT=1');
    expect(r.output).toBe("PRIVATE_KEY=\nNEXT=");
    expect(r.output).not.toContain("abc123secret");
  });

  it("keeps a trailing comment but never the value", () => {
    expect(toEnvExample("A=value # the a setting\nB='x' # note\nC=# only a comment").output).toBe("A= # the a setting\nB= # note\nC= # only a comment");
  });

  it("handles quotes with escaped quotes and single-quoted backslashes", () => {
    expect(toEnvExample('A="he said \\"hi\\" there"\nB=\'C:\\path\'').output).toBe("A=\nB=");
  });

  it("leaves lines that are not assignments, and commented-out assignments, untouched", () => {
    expect(toEnvExample("# KEY=secret\nnot a line\nOK=1").output).toBe("# KEY=secret\nnot a line\nOK=");
  });

  it("copes with CRLF input, a BOM and empty input", () => {
    expect(toEnvExample("\uFEFFA=1\r\nB=2\r\n").output).toBe("A=\nB=\n");
    expect(toEnvExample("")).toEqual({ output: "", count: 0 });
  });
});

import { findSecretsInExample } from "../env-diff-utils";

describe("findSecretsInExample", () => {
  it("finds secrets that stayed in comments and reports where, never what", () => {
    const example = [
      "# prod key: sk_live_abcdefgh12345678",
      "STRIPE=",
      "# DB_PASSWORD=hunter2",
      "# see postgres://app:pw@host/db for the old one",
      "# AWS AKIAABCDEFGHIJKLMNOP",
      "# token eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2ln",
      "-----BEGIN RSA PRIVATE KEY-----",
      "# GITHUB ghp_abcdefghijklmnopqrstuvwxyz0123456789",
    ].join("\n");
    const found = findSecretsInExample(example);
    expect(found).toEqual([
      { line: 1, kind: "token" },
      { line: 3, kind: "commented-secret" },
      { line: 4, kind: "url-password" },
      { line: 5, kind: "aws-key" },
      { line: 6, kind: "jwt" },
      { line: 7, kind: "private-key" },
      { line: 8, kind: "token" },
    ]);
    expect(JSON.stringify(found)).not.toContain("hunter2");
  });

  it("leaves a clean template and ordinary comments alone", () => {
    expect(findSecretsInExample("# Database\nDATABASE_URL=\n# the port to listen on\nPORT=\n# API_KEY=\n")).toEqual([]);
    expect(findSecretsInExample("")).toEqual([]);
  });
});
