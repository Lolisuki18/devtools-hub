import { describe, expect, it } from "vitest";

import { CidrError, analyzeCidr, contains, formatIp, parseCidr, parseIp, splitCidr } from "../cidr-calculator-utils";

describe("parseIp / formatIp", () => {
  it("round-trips IPv4 and rejects malformed addresses", () => {
    expect(formatIp(4, parseIp("192.168.1.10").value)).toBe("192.168.1.10");
    for (const bad of ["1.2.3", "256.1.1.1", "01.2.3.4", "1.2.3.4.5", "a.b.c.d", ""]) expect(() => parseIp(bad), bad).toThrow(CidrError);
  });

  it("compresses IPv6 the RFC 5952 way", () => {
    expect(formatIp(6, parseIp("2001:0db8:0000:0000:0000:0000:0000:0001").value)).toBe("2001:db8::1");
    expect(formatIp(6, parseIp("::").value)).toBe("::");
    expect(formatIp(6, parseIp("1:0:0:2:0:0:0:3").value)).toBe("1:0:0:2::3");
    expect(formatIp(6, parseIp("1:0:2:3:4:5:6:7").value)).toBe("1:0:2:3:4:5:6:7"); // a single zero group is not compressed
    expect(formatIp(6, parseIp("::ffff:192.0.2.1").value)).toBe("::ffff:c000:201");
  });

  it("rejects malformed IPv6", () => {
    for (const bad of ["1::2::3", "12345::", "1:2:3:4:5:6:7", "g::1", "fe80::1%eth0"]) expect(() => parseIp(bad), bad).toThrow(CidrError);
  });
});

describe("analyzeCidr (IPv4)", () => {
  it("works out a /24", () => {
    const r = analyzeCidr("192.168.1.77/24");
    expect(r).toMatchObject({ network: "192.168.1.0", broadcast: "192.168.1.255", mask: "255.255.255.0", wildcard: "0.0.0.255", firstHost: "192.168.1.1", lastHost: "192.168.1.254", usableHosts: 254n, totalAddresses: 256n, hostBitsSet: true, kind: "private" });
    expect(r.cidr).toBe("192.168.1.0/24");
  });

  it("treats /31 and /32 as RFC 3021 and host routes, and /0 as everything", () => {
    expect(analyzeCidr("10.0.0.0/31")).toMatchObject({ usableHosts: 2n, firstHost: "10.0.0.0", lastHost: "10.0.0.1" });
    expect(analyzeCidr("10.0.0.5")).toMatchObject({ prefix: 32, usableHosts: 1n, firstHost: "10.0.0.5" });
    expect(analyzeCidr("0.0.0.0/0").totalAddresses).toBe(4294967296n);
  });

  it("accepts a dotted mask and rejects a non-contiguous one", () => {
    expect(parseCidr("10.1.0.0 255.255.0.0").prefix).toBe(16);
    expect(() => parseCidr("10.1.0.0 255.0.255.0")).toThrow(CidrError);
  });

  it("labels special ranges", () => {
    expect(analyzeCidr("8.8.8.0/24").kind).toBe("public");
    expect(analyzeCidr("100.64.0.0/10").kind).toBe("shared");
    expect(analyzeCidr("127.0.0.1").kind).toBe("loopback");
    expect(analyzeCidr("169.254.1.1").kind).toBe("linkLocal");
    expect(analyzeCidr("172.31.0.0/16").kind).toBe("private");
    expect(analyzeCidr("172.32.0.0/16").kind).toBe("public");
    expect(analyzeCidr("203.0.113.0/24").kind).toBe("documentation");
    expect(analyzeCidr("10.0.0.0/7").kind).toBe("public"); // wider than the private block, so not wholly private
  });

  it("rejects bad prefixes", () => {
    expect(() => parseCidr("10.0.0.0/33")).toThrow(CidrError);
    expect(() => parseCidr("10.0.0.0/a")).toThrow(CidrError);
    expect(() => parseCidr("10.0.0.0/8/8")).toThrow(CidrError);
  });
});

describe("analyzeCidr (IPv6)", () => {
  it("works out a /64", () => {
    const r = analyzeCidr("2001:db8:abcd:12::5/64");
    expect(r.network).toBe("2001:db8:abcd:12::");
    expect(r.mask).toBe("ffff:ffff:ffff:ffff::");
    expect(r.totalAddresses).toBe(1n << 64n);
    expect(r.broadcast).toBeUndefined();
    expect(r.kind).toBe("documentation");
  });

  it("labels link-local, unique-local and loopback", () => {
    expect(analyzeCidr("fe80::1/64").kind).toBe("linkLocal");
    expect(analyzeCidr("fd12:3456::/32").kind).toBe("private");
    expect(analyzeCidr("::1").kind).toBe("loopback");
  });
});

describe("contains / splitCidr", () => {
  it("tests membership and never mixes address families", () => {
    expect(contains("10.0.0.0/8", "10.255.1.2")).toBe(true);
    expect(contains("10.0.0.0/8", "11.0.0.1")).toBe(false);
    expect(contains("2001:db8::/32", "2001:db8:ffff::1")).toBe(true);
    expect(contains("10.0.0.0/8", "::1")).toBe(false);
  });

  it("splits into equal subnets and caps the list", () => {
    expect(splitCidr("192.168.0.0/24", 26)).toEqual({ subnets: ["192.168.0.0/26", "192.168.0.64/26", "192.168.0.128/26", "192.168.0.192/26"], total: 4n });
    const big = splitCidr("10.0.0.0/8", 24);
    expect(big.subnets).toHaveLength(256);
    expect(big.total).toBe(65536n);
    expect(() => splitCidr("10.0.0.0/24", 20)).toThrow(CidrError);
    expect(splitCidr("2001:db8::/32", 34).subnets[1]).toBe("2001:db8:4000::/34");
  });
});
