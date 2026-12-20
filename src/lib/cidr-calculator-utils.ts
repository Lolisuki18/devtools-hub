/** IPv4 / IPv6 CIDR maths on BigInt. Nothing here touches the network. */

export type IpVersion = 4 | 6;

export class CidrError extends Error {}

export interface ParsedIp {
  version: IpVersion;
  value: bigint;
}

const bits = (v: IpVersion) => (v === 4 ? 32 : 128);
const allOnes = (n: number) => (1n << BigInt(n)) - 1n;

export function parseIp(input: string): ParsedIp {
  const text = input.trim();
  if (text.includes(":")) return { version: 6, value: parseIpv6(text) };
  return { version: 4, value: parseIpv4(text) };
}

function parseIpv4(text: string): bigint {
  const parts = text.split(".");
  if (parts.length !== 4) throw new CidrError(`"${text}" is not an IPv4 address`);
  let value = 0n;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p) || (p.length > 1 && p.startsWith("0")) || Number(p) > 255) throw new CidrError(`"${text}" is not an IPv4 address`);
    value = (value << 8n) | BigInt(p);
  }
  return value;
}

function parseIpv6(text: string): bigint {
  let s = text.toLowerCase();
  if (s.includes("%")) throw new CidrError("IPv6 zone identifiers (%eth0) are not supported");
  // embedded IPv4 in the last 32 bits
  const lastColon = s.lastIndexOf(":");
  if (s.slice(lastColon + 1).includes(".")) {
    const v4 = parseIpv4(s.slice(lastColon + 1));
    s = `${s.slice(0, lastColon + 1)}${((v4 >> 16n) & 0xffffn).toString(16)}:${(v4 & 0xffffn).toString(16)}`;
  }
  const halves = s.split("::");
  if (halves.length > 2) throw new CidrError(`"${text}" is not an IPv6 address`);
  const toGroups = (h: string) => (h === "" ? [] : h.split(":"));
  const head = toGroups(halves[0]);
  const tail = halves.length === 2 ? toGroups(halves[1]) : [];
  const missing = 8 - head.length - tail.length;
  if (halves.length === 1 ? head.length !== 8 : missing < 1) throw new CidrError(`"${text}" is not an IPv6 address`);
  const groups = halves.length === 2 ? [...head, ...Array(missing).fill("0"), ...tail] : head;
  let value = 0n;
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(g)) throw new CidrError(`"${text}" is not an IPv6 address`);
    value = (value << 16n) | BigInt(parseInt(g, 16));
  }
  return value;
}

export function formatIp(version: IpVersion, value: bigint): string {
  if (version === 4) return [24n, 16n, 8n, 0n].map((s) => ((value >> s) & 0xffn).toString()).join(".");
  const groups = Array.from({ length: 8 }, (_, i) => Number((value >> BigInt((7 - i) * 16)) & 0xffffn));
  // RFC 5952: compress the longest run (2 or more) of zero groups, the first one on a tie
  let bestStart = -1;
  let bestLen = 0;
  for (let i = 0; i < 8; ) {
    if (groups[i] !== 0) {
      i++;
      continue;
    }
    let j = i;
    while (j < 8 && groups[j] === 0) j++;
    if (j - i > bestLen) {
      bestStart = i;
      bestLen = j - i;
    }
    i = j;
  }
  const hex = groups.map((g) => g.toString(16));
  if (bestLen < 2) return hex.join(":");
  return `${hex.slice(0, bestStart).join(":")}::${hex.slice(bestStart + bestLen).join(":")}`;
}

export interface Cidr {
  version: IpVersion;
  /** The address as typed (may have host bits set). */
  address: bigint;
  prefix: number;
}

/** Accepts "10.0.0.0/8", "2001:db8::/32", a bare address (host route) and "192.168.1.0 255.255.255.0". */
export function parseCidr(input: string): Cidr {
  const text = input.trim();
  if (!text) throw new CidrError("Enter an address or CIDR");
  const withMask = /^(\S+)\s+(\d{1,3}(?:\.\d{1,3}){3})$/.exec(text);
  if (withMask) {
    const ip = parseIp(withMask[1]);
    if (ip.version !== 4) throw new CidrError("A dotted mask only applies to IPv4");
    const mask = parseIpv4(withMask[2]);
    const inverted = ~mask & allOnes(32);
    if ((inverted & (inverted + 1n)) !== 0n) throw new CidrError("The mask is not contiguous (it must be ones followed by zeros)");
    const prefix = 32 - inverted.toString(2).replace(/^0+/, "").length;
    return { version: 4, address: ip.value, prefix };
  }
  const [addr, len, extra] = text.split("/");
  if (extra !== undefined) throw new CidrError("Use a single / to separate the prefix length");
  const ip = parseIp(addr);
  if (len === undefined) return { version: ip.version, address: ip.value, prefix: bits(ip.version) };
  if (!/^\d{1,3}$/.test(len) || Number(len) > bits(ip.version)) throw new CidrError(`The prefix length must be 0 to ${bits(ip.version)} for IPv${ip.version}`);
  return { version: ip.version, address: ip.value, prefix: Number(len) };
}

export interface CidrInfo {
  version: IpVersion;
  cidr: string;
  prefix: number;
  network: string;
  /** IPv4 only. */
  broadcast?: string;
  mask: string;
  wildcard?: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: bigint;
  usableHosts: bigint;
  hostBitsSet: boolean;
  kind: string;
  binaryNetwork?: string;
}

const RANGES: { v: IpVersion; cidr: string; kind: string }[] = [
  { v: 4, cidr: "10.0.0.0/8", kind: "private" },
  { v: 4, cidr: "172.16.0.0/12", kind: "private" },
  { v: 4, cidr: "192.168.0.0/16", kind: "private" },
  { v: 4, cidr: "100.64.0.0/10", kind: "shared" },
  { v: 4, cidr: "127.0.0.0/8", kind: "loopback" },
  { v: 4, cidr: "169.254.0.0/16", kind: "linkLocal" },
  { v: 4, cidr: "192.0.2.0/24", kind: "documentation" },
  { v: 4, cidr: "198.51.100.0/24", kind: "documentation" },
  { v: 4, cidr: "203.0.113.0/24", kind: "documentation" },
  { v: 4, cidr: "224.0.0.0/4", kind: "multicast" },
  { v: 4, cidr: "240.0.0.0/4", kind: "reserved" },
  { v: 4, cidr: "0.0.0.0/8", kind: "thisNetwork" },
  { v: 6, cidr: "::1/128", kind: "loopback" },
  { v: 6, cidr: "fc00::/7", kind: "private" },
  { v: 6, cidr: "fe80::/10", kind: "linkLocal" },
  { v: 6, cidr: "ff00::/8", kind: "multicast" },
  { v: 6, cidr: "2001:db8::/32", kind: "documentation" },
  { v: 6, cidr: "::ffff:0:0/96", kind: "ipv4Mapped" },
];

function networkOf(c: Cidr): bigint {
  const hostBits = BigInt(bits(c.version) - c.prefix);
  return (c.address >> hostBits) << hostBits;
}

export function classify(c: Cidr): string {
  const net = networkOf(c);
  for (const r of RANGES) {
    if (r.v !== c.version) continue;
    const range = parseCidr(r.cidr);
    if (c.prefix >= range.prefix && networkOf({ ...c, address: net, prefix: range.prefix }) === networkOf(range)) return r.kind;
  }
  return "public";
}

export function analyzeCidr(input: string): CidrInfo {
  const c = parseCidr(input);
  const total = bits(c.version);
  const hostBits = total - c.prefix;
  const size = 1n << BigInt(hostBits);
  const network = networkOf(c);
  const last = network + size - 1n;
  const maskValue = allOnes(total) ^ allOnes(hostBits);
  let first = network;
  let lastHost = last;
  let usable = size;
  if (c.version === 4) {
    // /31 (point to point, RFC 3021) and /32 use every address; otherwise network and broadcast are not hosts
    if (c.prefix <= 30) {
      first = network + 1n;
      lastHost = last - 1n;
      usable = size - 2n;
    }
  } else if (c.prefix <= 126) {
    // IPv6 has no broadcast; the subnet-router anycast (all zeros host) is conventionally skipped
    first = network + 1n;
    usable = size - 1n;
  }
  return {
    version: c.version,
    cidr: `${formatIp(c.version, network)}/${c.prefix}`,
    prefix: c.prefix,
    network: formatIp(c.version, network),
    broadcast: c.version === 4 ? formatIp(4, last) : undefined,
    mask: formatIp(c.version, maskValue),
    wildcard: c.version === 4 ? formatIp(4, ~maskValue & allOnes(32)) : undefined,
    firstHost: formatIp(c.version, first),
    lastHost: formatIp(c.version, lastHost),
    totalAddresses: size,
    usableHosts: usable,
    hostBitsSet: c.address !== network,
    kind: classify(c),
    binaryNetwork: c.version === 4 ? network.toString(2).padStart(32, "0").replace(/(.{8})(?=.)/g, "$1.") : undefined,
  };
}

export function contains(cidrInput: string, ipInput: string): boolean {
  const c = parseCidr(cidrInput);
  const ip = parseIp(ipInput);
  if (ip.version !== c.version) return false;
  const hostBits = BigInt(bits(c.version) - c.prefix);
  return ip.value >> hostBits === c.address >> hostBits;
}

export const MAX_SUBNETS = 256;

/** Splits into equal subnets of the longer prefix; returns at most MAX_SUBNETS and says how many exist. */
export function splitCidr(input: string, newPrefix: number): { subnets: string[]; total: bigint } {
  const c = parseCidr(input);
  const max = bits(c.version);
  if (!Number.isInteger(newPrefix) || newPrefix < c.prefix || newPrefix > max) throw new CidrError(`The new prefix must be between /${c.prefix} and /${max}`);
  const count = 1n << BigInt(newPrefix - c.prefix);
  const step = 1n << BigInt(max - newPrefix);
  const base = networkOf(c);
  const subnets: string[] = [];
  for (let i = 0n; i < count && subnets.length < MAX_SUBNETS; i++) subnets.push(`${formatIp(c.version, base + i * step)}/${newPrefix}`);
  return { subnets, total: count };
}
