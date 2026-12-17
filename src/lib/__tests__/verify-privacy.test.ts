import { describe, expect, it } from "vitest";

import { groupByOrigin, parseConnectSources } from "../../app/verify-privacy/verify-privacy-utils";

describe("parseConnectSources", () => {
  it("returns the hosts of connect-src without 'self'", () => {
    const csp = "default-src 'self'; connect-src 'self' https://huggingface.co https://*.jsdelivr.net; img-src 'self' data:";
    expect(parseConnectSources(csp)).toEqual(["https://huggingface.co", "https://*.jsdelivr.net"]);
  });

  it("is empty when connect-src only allows the site or is absent", () => {
    expect(parseConnectSources("connect-src 'self'")).toEqual([]);
    expect(parseConnectSources("default-src 'self'")).toEqual([]);
  });

  it("does not match another directive that merely starts the same", () => {
    expect(parseConnectSources("connect-srcx https://a.test")).toEqual([]);
  });
});

describe("groupByOrigin", () => {
  const page = "https://verdbench.test";

  it("groups by origin, own origin first, then by request count", () => {
    const groups = groupByOrigin(
      ["https://cdn.a/x.js", `${page}/`, `${page}/_next/a.js`, "https://cdn.a/y.js", "https://b.test/z", `${page}/_next/b.js`],
      page
    );
    expect(groups).toEqual([
      { origin: page, count: 3, sameOrigin: true },
      { origin: "https://cdn.a", count: 2, sameOrigin: false },
      { origin: "https://b.test", count: 1, sameOrigin: false },
    ]);
  });

  it("ignores data/blob URLs and values that are not URLs", () => {
    expect(groupByOrigin(["data:text/plain,hi", "blob:https://verdbench.test/1", "not a url"], page)).toEqual([]);
  });
});
