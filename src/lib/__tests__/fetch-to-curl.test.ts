import { describe, expect, it } from "vitest";

import { EXAMPLE_FETCH, FetchParseError, parseFetchCall, runFetchToCurl, shellQuote, toCurl } from "../fetch-to-curl-utils";

describe("parseFetchCall", () => {
  it("reads a bare URL as a GET", () => {
    expect(parseFetchCall("fetch('https://a.test/x')")).toMatchObject({ url: "https://a.test/x", method: "GET", headers: [], body: undefined });
  });

  it("reads method, headers (quoted or bare keys) and a JSON.stringify body", () => {
    const r = parseFetchCall(`await fetch("https://a.test", { method: 'post', headers: { "Content-Type": "application/json", Accept: "*/*", }, body: JSON.stringify({ a: 1, b: [true, null] }), })`);
    expect(r.method).toBe("POST");
    expect(r.headers).toEqual([["Content-Type", "application/json"], ["Accept", "*/*"]]);
    expect(r.body).toBe('{"a":1,"b":[true,null]}');
  });

  it("handles comments, assignments, trailing .then() and window.fetch", () => {
    const r = parseFetchCall(`const res = window.fetch("https://a.test", { /* x */ method: "DELETE" // y
    }).then((r) => r.json());`);
    expect(r).toMatchObject({ url: "https://a.test", method: "DELETE" });
  });

  it("serializes new URLSearchParams bodies and adds the form content type", () => {
    const r = parseFetchCall(`fetch("https://a.test", { method: "POST", body: new URLSearchParams({ q: "a b", n: "1&2" }) })`);
    expect(r.body).toBe("q=a%20b&n=1%262");
    expect(r.headers).toContainEqual(["Content-Type", "application/x-www-form-urlencoded;charset=UTF-8"]);
  });

  it("reads new Headers([...]) and joined strings", () => {
    const r = parseFetchCall(`fetch("https://a.test/" + "v1", { headers: new Headers([["X-A", "1"]]) })`);
    expect(r.url).toBe("https://a.test/v1");
    expect(r.headers).toEqual([["X-A", "1"]]);
  });

  it("decodes string escapes", () => {
    expect(parseFetchCall(String.raw`fetch("https://a.test", { body: "line\nAé\u{1F600}\x41" })`).body).toBe("line\nAé😀A");
  });

  it("lists options cURL has no equivalent for instead of dropping them silently", () => {
    expect(parseFetchCall(`fetch("https://a.test", { mode: "cors", credentials: "include", cache: "no-store" })`).ignored).toEqual(["mode", "credentials", "cache"]);
  });

  it("refuses computed values with a position instead of guessing", () => {
    expect(() => parseFetchCall("fetch(url)")).toThrow(FetchParseError);
    expect(() => parseFetchCall("fetch(`https://a.test/${id}`)")).toThrow(/Template literals/);
    expect(() => parseFetchCall(`fetch("https://a.test", { body: getBody() })`)).toThrow(/variable or call/);
    expect(() => parseFetchCall(`fetch("https://a.test", { body: new FormData() })`)).toThrow(/not supported/);
    expect(() => parseFetchCall("hello")).toThrow(/No fetch/);
    expect(() => parseFetchCall(`fetch("https://a.test", { method: "POST"`)).toThrow(FetchParseError);
  });

  it("does not execute code", () => {
    const g = globalThis as unknown as { pwned?: boolean };
    g.pwned = false;
    expect(() => parseFetchCall(`fetch("https://a.test", { body: (globalThis.pwned = true) })`)).toThrow(FetchParseError);
    expect(g.pwned).toBe(false);
  });
});

describe("toCurl", () => {
  it("quotes for a POSIX shell, including single quotes in the body", () => {
    expect(shellQuote("it's")).toBe(`'it'\\''s'`);
    const out = toCurl({ url: "https://a.test", method: "POST", headers: [["A", "b"]], body: "it's", ignored: [] });
    expect(out).toBe(`curl 'https://a.test' -X POST -H 'A: b' --data-raw 'it'\\''s'`);
  });

  it("omits -X for a plain GET but keeps it for other methods without a body", () => {
    expect(toCurl({ url: "https://a.test", method: "GET", headers: [], ignored: [] })).toBe("curl 'https://a.test'");
    expect(toCurl({ url: "https://a.test", method: "DELETE", headers: [], ignored: [] })).toBe("curl 'https://a.test' -X DELETE");
  });
});

describe("runFetchToCurl", () => {
  it("converts the bundled example", () => {
    const r = runFetchToCurl(EXAMPLE_FETCH);
    expect(r.ok).toBe(true);
    expect(r.output).toContain("curl 'https://api.example.com/v1/orders?expand=items' \\\n  -X POST");
    expect(r.output).toContain(`--data-raw '{"sku":"A-100","quantity":2,"note":"it'\\''s a gift"}'`);
    expect(r.ok && r.ignored).toEqual(["credentials"]);
  });

  it("returns an empty result for empty input and an error object for bad input", () => {
    expect(runFetchToCurl("  ")).toEqual({ ok: true, output: "", ignored: [] });
    const bad = runFetchToCurl("fetch(x)");
    expect(bad.ok).toBe(false);
    expect(bad.output).toBe("");
  });
});
