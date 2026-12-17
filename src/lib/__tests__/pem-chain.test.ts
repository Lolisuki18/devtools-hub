import { describe, expect, it } from "vitest";

import { analyzeChain, type CertificateInfo } from "../pem-decoder-utils";

const NOW = new Date("2026-06-01T00:00:00Z");

function cert(subject: string, issuer: string, over: Partial<CertificateInfo> = {}): CertificateInfo {
  return {
    kind: "certificate",
    version: 3,
    serialNumber: subject,
    signatureAlgorithm: "sha256WithRSA",
    issuer,
    subject,
    subjectAttributes: [],
    notBefore: "2026-01-01T00:00:00Z",
    notAfter: "2027-01-01T00:00:00Z",
    publicKey: { algorithm: "RSA", detail: "2048" },
    subjectAltNames: [],
    keyUsage: [],
    extendedKeyUsage: [],
    extensions: [],
    selfSigned: subject === issuer,
    der: new Uint8Array([1]),
    ...over,
  };
}
const ca = (subject: string, issuer: string, over: Partial<CertificateInfo> = {}) =>
  cert(subject, issuer, { basicConstraints: { ca: true, critical: true }, keyUsage: ["keyCertSign"], ...over });

const codes = (r: ReturnType<typeof analyzeChain>) => r.issues.map((i) => i.code);

describe("analyzeChain", () => {
  it("accepts a clean leaf, intermediate, root chain", () => {
    const r = analyzeChain([cert("leaf", "int"), ca("int", "root"), ca("root", "root")], NOW);
    expect(r.inOrder).toBe(true);
    expect(r.issues).toEqual([]);
  });

  it("sorts a shuffled chain and reports it", () => {
    const r = analyzeChain([ca("root", "root"), cert("leaf", "int"), ca("int", "root")], NOW);
    expect(r.order).toEqual([1, 2, 0]);
    expect(codes(r)).toContain("outOfOrder");
  });

  it("flags expired, not yet valid and soon-to-expire certificates", () => {
    const expired = analyzeChain([cert("a", "a", { notAfter: "2026-05-01T00:00:00Z" })], NOW);
    expect(codes(expired)).toEqual(["expired"]);
    const future = analyzeChain([cert("a", "a", { notBefore: "2026-07-01T00:00:00Z" })], NOW);
    expect(codes(future)).toEqual(["notYetValid"]);
    const soon = analyzeChain([cert("a", "a", { notAfter: "2026-06-10T00:00:00Z" })], NOW);
    expect(codes(soon)).toEqual(["expiresSoon"]);
    expect(soon.issues[0].detail).toBe("9");
  });

  it("flags an issuer that is not a CA, lacks keyCertSign or breaks the path length", () => {
    expect(codes(analyzeChain([cert("leaf", "int"), cert("int", "int")], NOW))).toContain("notCa");
    expect(codes(analyzeChain([cert("leaf", "int"), ca("int", "int", { keyUsage: ["digitalSignature"] })], NOW))).toContain("missingKeyCertSign");
    const deep = analyzeChain(
      [cert("leaf", "i1"), ca("i1", "i2"), ca("i2", "root", { basicConstraints: { ca: true, pathLength: 0, critical: true } }), ca("root", "root")],
      NOW
    );
    expect(codes(deep)).toContain("pathLength");
  });

  it("flags mismatched key identifiers and a chain that stops short of a root", () => {
    const r = analyzeChain([cert("leaf", "int", { authorityKeyIdentifier: "AA" }), ca("int", "root", { subjectKeyIdentifier: "BB" })], NOW);
    expect(codes(r)).toContain("keyIdMismatch");
    expect(codes(r)).toContain("rootNotSelfSigned");
  });

  it("flags duplicates and handles a single certificate", () => {
    const c = cert("leaf", "int");
    expect(codes(analyzeChain([c, c, ca("int", "int")], NOW))).toContain("duplicate");
    expect(analyzeChain([cert("a", "a")], NOW).issues).toEqual([]);
  });
});
