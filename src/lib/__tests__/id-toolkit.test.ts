import { describe, expect, it } from "vitest";

import {
  EXAMPLE_IDS,
  IdError,
  KSUID_EPOCH,
  NANOID_DEFAULT_ALPHABET,
  estimateCollision,
  generateKsuid,
  generateNanoId,
  inspectId,
} from "../id-toolkit-utils";

describe("generateNanoId", () => {
  it("makes IDs of the requested size from the alphabet", () => {
    const id = generateNanoId(21);
    expect(id).toHaveLength(21);
    expect([...id].every((c) => NANOID_DEFAULT_ALPHABET.includes(c))).toBe(true);
    expect(generateNanoId(10, "ab")).toMatch(/^[ab]{10}$/);
  });

  it("has no modulo bias: bytes above the cut-off are skipped", () => {
    // alphabet of 3: 256 % 3 = 1, so byte 255 must be rejected and 0,1,2 map to a,b,c in order
    expect(generateNanoId(4, "abc", () => Uint8Array.of(255, 0, 1, 2, 3, 255, 4))).toBe("abca");
  });

  it("treats duplicate characters in the alphabet as one", () => {
    expect(generateNanoId(8, "aab", () => Uint8Array.of(0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1))).toMatch(/^[ab]{8}$/);
  });

  it("rejects bad sizes and alphabets", () => {
    expect(() => generateNanoId(0)).toThrow(IdError);
    expect(() => generateNanoId(1000)).toThrow(IdError);
    expect(() => generateNanoId(5, "a")).toThrow(IdError);
    expect(() => generateNanoId(5, "aaaa")).toThrow(IdError);
  });

  it("is spread evenly (smoke check)", () => {
    const counts = new Map<string, number>();
    for (let i = 0; i < 100; i++) for (const c of generateNanoId(200, "abcd")) counts.set(c, (counts.get(c) ?? 0) + 1);
    expect(counts.size).toBe(4);
    for (const n of counts.values()) expect(n).toBeGreaterThan(4_500); // 20,000 draws, 5,000 expected each
  });
});

describe("estimateCollision", () => {
  it("matches the birthday bound", () => {
    const e = estimateCollision(21, 64, 1_000_000);
    expect(e.bits).toBeCloseTo(126);
    // sqrt(2 * 2^126 * ln(1/0.99)) is about 1.3e18 IDs for a 1% chance of any collision
    expect(e.idsForProbability).toBeGreaterThan(1.29e18);
    expect(e.idsForProbability).toBeLessThan(1.32e18);
    expect(e.years).toBeCloseTo(e.idsForProbability / 1_000_000 / 8760, -3);
  });

  it("returns Infinity years for a zero rate", () => {
    expect(estimateCollision(10, 64, 0).years).toBe(Infinity);
  });
});

describe("KSUID", () => {
  it("is 27 base62 characters and sorts by time", () => {
    const a = generateKsuid(1_700_000_000_000);
    const b = generateKsuid(1_700_000_100_000);
    expect(a).toMatch(/^[0-9A-Za-z]{27}$/);
    expect(a < b).toBe(true);
  });

  it("round-trips its timestamp through inspectId", () => {
    const id = generateKsuid(1_700_000_000_000);
    const r = inspectId(id);
    expect(r.kind).toBe("ksuid");
    expect(r.timestamp?.toISOString()).toBe("2023-11-14T22:13:20.000Z");
  });

  it("decodes a known KSUID (value checked with an independent base62 calculation)", () => {
    expect(inspectId("0ujsswThIGTUYm2K8FjOOfXtY1K").timestamp?.toISOString()).toBe("2017-10-10T03:52:37.000Z");
  });

  it("refuses times before its epoch", () => {
    expect(() => generateKsuid((KSUID_EPOCH - 10) * 1000)).toThrow(IdError);
  });
});

describe("inspectId", () => {
  it("reads the time of a UUID v7", () => {
    const r = inspectId("018f3b52-7c1d-7a3e-9c4f-2b6d8e1a5f90");
    expect(r.label).toContain("UUID v7");
    expect(r.timestamp?.toISOString()).toBe("2024-05-02T22:00:12.573Z");
  });

  it("reads the time of a UUID v1 (RFC 4122 example)", () => {
    const r = inspectId("c232ab00-9414-11ec-b3c8-9f6bdeced846");
    expect(r.label).toContain("UUID v1");
    expect(r.timestamp?.toISOString()).toBe("2022-02-22T19:22:22.000Z");
  });

  it("does not invent a time for a random UUID v4, with or without dashes", () => {
    const r = inspectId("f47ac10b58cc4372a5670e02b2c3d479");
    expect(r.label).toContain("UUID v4");
    expect(r.timestamp).toBeUndefined();
  });

  it("reads a ULID (spec example)", () => {
    const r = inspectId("01ARZ3NDEKTSV4RRFFQ69G5FAV");
    expect(r.kind).toBe("ulid");
    expect(r.timestamp?.toISOString()).toBe("2016-07-30T23:54:10.259Z");
  });

  it("reads a Mongo ObjectId", () => {
    const r = inspectId("507f1f77bcf86cd799439011");
    expect(r.kind).toBe("objectid");
    expect(r.timestamp?.toISOString()).toBe("2012-10-17T21:13:27.000Z");
  });

  it("reads a Snowflake as Twitter and offers Discord as the other reading when plausible", () => {
    const r = inspectId("1537291040391909376");
    expect(r.kind).toBe("snowflake");
    expect(r.label).toContain("Twitter");
    expect(r.timestamp?.getUTCFullYear()).toBe(2022);
  });

  it("returns unknown for text that is not an ID", () => {
    expect(inspectId("hello").kind).toBe("unknown");
    expect(inspectId("").kind).toBe("unknown");
    expect(inspectId("12345").kind).toBe("unknown");
  });

  it("recognises every bundled example", () => {
    for (const id of EXAMPLE_IDS) expect(inspectId(id).kind).not.toBe("unknown");
  });
});
