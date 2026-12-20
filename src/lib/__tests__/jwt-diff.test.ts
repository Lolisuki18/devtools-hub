import { describe, expect, it } from "vitest";

import { tokenValidity, countRows, describeTimeClaim, diffJwts, formatDelta, formatDuration } from "../jwt-diff-utils";

const b64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
function token(header: object, payload: object, signature = "sig") {
  return `${b64(header)}.${b64(payload)}.${signature}`;
}
const HS = { alg: "HS256", typ: "JWT" };

function rows(a: string, b: string) {
  const r = diffJwts(a, b);
  if (!r.ok) throw new Error(r.error);
  return r;
}

describe("diffJwts", () => {
  it("reports identical tokens as the same in content and signature", () => {
    const t = token(HS, { sub: "1", exp: 100 });
    const r = rows(t, t);
    expect(r).toMatchObject({ sameContent: true, sameSignature: true, counts: { same: 4, changed: 0, added: 0, removed: 0 } });
  });

  it("finds changed, added and removed claims", () => {
    const r = rows(token(HS, { sub: "1", role: "user", old: true }), token(HS, { sub: "1", role: "admin", extra: 1 }));
    const by = Object.fromEntries(r.rows.filter((x) => x.section === "payload").map((x) => [x.path, x]));
    expect(by.sub.status).toBe("same");
    expect(by.role).toMatchObject({ status: "changed", left: "user", right: "admin" });
    expect(by.old).toMatchObject({ status: "removed", left: true });
    expect(by.extra).toMatchObject({ status: "added", right: 1 });
    expect(r.sameContent).toBe(false);
  });

  it("compares the headers too, and tells header rows from payload rows", () => {
    const r = rows(token({ alg: "HS256", typ: "JWT" }, { a: 1 }), token({ alg: "RS256", typ: "JWT", kid: "k1" }, { a: 1 }));
    const header = r.rows.filter((x) => x.section === "header");
    expect(header.find((x) => x.path === "alg")).toMatchObject({ status: "changed", left: "HS256", right: "RS256" });
    expect(header.find((x) => x.path === "kid")).toMatchObject({ status: "added" });
  });

  it("measures how far exp, iat and nbf moved", () => {
    const r = rows(token(HS, { exp: 1000, iat: 400, nbf: 400 }), token(HS, { exp: 1000 + 5400, iat: 400, nbf: 300 }));
    const delta = (p: string) => r.rows.find((x) => x.section === "payload" && x.path === p)?.deltaSeconds;
    expect(delta("exp")).toBe(5400);
    expect(delta("iat")).toBe(0);
    expect(delta("nbf")).toBe(-100);
  });

  it("marks the time claims, even when only one token has them", () => {
    const r = rows(token(HS, { exp: 100, sub: "1" }), token(HS, { sub: "1" }));
    expect(r.rows.find((x) => x.path === "exp")).toMatchObject({ status: "removed", time: true });
    expect(r.rows.find((x) => x.path === "sub")?.time).toBeUndefined();
  });

  it("flattens nested claims and arrays", () => {
    const r = rows(token(HS, { aud: ["a", "b"], ctx: { org: "x" } }), token(HS, { aud: ["a", "c"], ctx: { org: "x" } }));
    expect(r.rows.find((x) => x.path === "aud.1")).toMatchObject({ status: "changed", left: "b", right: "c" });
    expect(r.rows.find((x) => x.path === "ctx.org")?.status).toBe("same");
  });

  it("notices when only the signature differs", () => {
    const r = rows(token(HS, { a: 1 }, "one"), token(HS, { a: 1 }, "two"));
    expect(r).toMatchObject({ sameContent: true, sameSignature: false });
  });

  it("names the side that cannot be read", () => {
    const good = token(HS, { a: 1 });
    expect(diffJwts("nope", good)).toMatchObject({ ok: false, side: "left" });
    expect(diffJwts(good, "a.b")).toMatchObject({ ok: false, side: "right" });
    expect(diffJwts("", good)).toMatchObject({ ok: false, side: "left" });
    expect(diffJwts("nope", good, "vi")).toMatchObject({ ok: false, error: expect.stringContaining("không đúng định dạng") });
  });
});

describe("countRows", () => {
  it("counts one part on its own when given only that part's rows", () => {
    const r = rows(token({ alg: "HS256", typ: "JWT" }, { a: 1, b: 2 }), token({ alg: "RS256", typ: "JWT" }, { a: 1, b: 3, c: 4 }));
    expect(countRows(r.rows.filter((x) => x.section === "header"))).toEqual({ same: 1, changed: 1, added: 0, removed: 0 });
    expect(countRows(r.rows.filter((x) => x.section === "payload"))).toEqual({ same: 1, changed: 1, added: 1, removed: 0 });
    expect(countRows(r.rows)).toEqual(r.counts);
  });
});

describe("formatDelta", () => {
  it("writes a short signed duration", () => {
    expect(formatDelta(0)).toBe("0s");
    expect(formatDelta(5400)).toBe("+1h 30m");
    expect(formatDelta(-90)).toBe("-1m 30s");
    expect(formatDelta(90_061)).toBe("+1d 1h");
    expect(formatDelta(45)).toBe("+45s");
  });
});

describe("describeTimeClaim", () => {
  const now = Date.UTC(2023, 10, 14, 22, 13, 20); // 2023-11-14 22:13:20 UTC

  it("writes the date in UTC and how far it is from now", () => {
    expect(describeTimeClaim(1_700_000_000, now)).toEqual({ utc: "2023-11-14 22:13:20 UTC", fromNowSeconds: 0 });
    expect(describeTimeClaim(1_700_003_600, now)?.fromNowSeconds).toBe(3600);
    expect(describeTimeClaim(1_699_999_000, now)?.fromNowSeconds).toBe(-1000);
  });

  it("rejects anything that is not a usable number", () => {
    for (const v of ["1700000000", null, undefined, NaN, Infinity, 1e20]) expect(describeTimeClaim(v, now)).toBeNull();
  });
});

describe("formatDuration", () => {
  it("is the unsigned form of formatDelta", () => {
    expect(formatDuration(5400)).toBe("1h 30m");
    expect(formatDuration(-90)).toBe("1m 30s");
    expect(formatDuration(0)).toBe("0s");
  });
});

describe("tokenValidity", () => {
  const now = 1_700_000_000_000;
  it("is expired from the exact second of exp", () => {
    expect(tokenValidity({ exp: 1_700_000_000 }, now)).toEqual({ state: "expired", secondsAgo: 0 });
    expect(tokenValidity({ exp: 1_699_990_000 }, now)).toEqual({ state: "expired", secondsAgo: 10_000 });
  });
  it("is valid before exp and reports the time left", () => {
    expect(tokenValidity({ exp: 1_700_003_600 }, now)).toEqual({ state: "valid", secondsLeft: 3600 });
  });
  it("is not yet valid before nbf, and expiry wins over nbf", () => {
    expect(tokenValidity({ nbf: 1_700_000_100, exp: 1_700_009_999 }, now)).toEqual({ state: "not-yet", secondsUntil: 100 });
    expect(tokenValidity({ nbf: 1_700_000_100, exp: 1_699_999_000 }, now).state).toBe("expired");
  });
  it("never expires without exp", () => {
    expect(tokenValidity({}, now)).toEqual({ state: "no-expiry" });
    expect(tokenValidity({ nbf: 1_600_000_000 }, now)).toEqual({ state: "no-expiry" });
  });
});
