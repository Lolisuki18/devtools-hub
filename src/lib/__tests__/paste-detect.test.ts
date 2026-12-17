import { describe, expect, it } from "vitest";

import { detectPaste } from "../paste-detect";

const ids = (s: string) => detectPaste(s).map((x) => x.toolId);

describe("detectPaste", () => {
  it("recognises the common developer pastes", () => {
    expect(ids("eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc-_")).toEqual(["jwt-decoder", "jwt-security-audit"]);
    expect(ids("curl -X POST https://a.test -d '{}'")).toEqual(["curl-to-code"]);
    expect(ids("await fetch('https://a.test')")).toEqual(["fetch-to-curl"]);
    expect(ids("-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----")).toEqual(["pem-decoder"]);
    expect(ids('{"a":[1,2]}')).toEqual(["json-formatter", "json-path-tester", "json-to-code"]);
    expect(ids("SELECT * FROM users")).toEqual(["sql-formatter"]);
    expect(ids("https://example.com/a?b=1")).toEqual(["url-parser"]);
    expect(ids("1700000000")).toEqual(["timestamp-converter"]);
    expect(ids("1700000000123")).toEqual(["timestamp-converter"]);
  });

  it("recognises colours and ids, and keeps a 24-hex ObjectId away from colours", () => {
    expect(ids("#3b82f6")).toEqual(["color-converter"]);
    expect(ids("rgb(1, 2, 3)")).toEqual(["color-converter"]);
    expect(ids("oklch(63.7% 0.237 25.3)")).toEqual(["color-converter"]);
    expect(ids("018f3b52-7c1d-7a3e-9c4f-2b6d8e1a5f90")).toEqual(["id-toolkit"]);
    expect(ids("01ARZ3NDEKTSV4RRFFQ69G5FAV")).toEqual(["id-toolkit"]);
    expect(ids("507f1f77bcf86cd799439011")).toEqual(["id-toolkit"]);
    expect(ids("eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc")).toEqual(["jwt-decoder", "jwt-security-audit"]);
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
