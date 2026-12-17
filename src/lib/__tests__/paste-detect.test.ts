import { describe, expect, it } from "vitest";

import { detectPaste } from "../paste-detect";

const ids = (s: string) => detectPaste(s).map((x) => x.toolId);

describe("detectPaste", () => {
  it("recognises the common developer pastes", () => {
    expect(ids("eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc-_")).toEqual(["jwt-decoder"]);
    expect(ids("curl -X POST https://a.test -d '{}'")).toEqual(["curl-to-code"]);
    expect(ids("await fetch('https://a.test')")).toEqual(["fetch-to-curl"]);
    expect(ids("-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----")).toEqual(["pem-decoder"]);
    expect(ids('{"a":[1,2]}')).toEqual(["json-formatter", "json-path-tester", "json-to-code"]);
    expect(ids("SELECT * FROM users")).toEqual(["sql-formatter"]);
    expect(ids("https://example.com/a?b=1")).toEqual(["url-parser"]);
    expect(ids("1700000000")).toEqual(["timestamp-converter"]);
    expect(ids("1700000000123")).toEqual(["timestamp-converter"]);
  });

  it("ignores plain words, broken JSON and tiny input", () => {
    expect(ids("hello world")).toEqual([]);
    expect(ids('{"a":')).toEqual([]);
    expect(ids("ab")).toEqual([]);
    expect(ids("12345")).toEqual([]);
  });

  it("needs more than a leading keyword to call something SQL", () => {
    expect(ids("select the best option")).toEqual([]);
    expect(ids("update: we shipped it")).toEqual([]);
    expect(ids("UPDATE users SET a = 1")).toEqual(["sql-formatter"]);
  });
});
