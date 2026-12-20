import { describe, expect, it } from "vitest";

import { certificateStatus, daysBetween, decodeBlocks, fingerprint, parseCertificate, parsePem } from "../pem-decoder-utils";
import { CSR_PEM, EC_CERT_PEM, EC_PUBLIC_KEY_PEM, RSA_CERT_PEM, RSA_PKCS1_PUBLIC_KEY_PEM, RSA_PUBLIC_KEY_PEM } from "./pem-fixtures";

describe("pem-decoder-utils", () => {
  it("extracts PEM blocks and tolerates surrounding text and CRLF", () => {
    const blocks = parsePem(`junk\r\n${RSA_CERT_PEM.replace(/\n/g, "\r\n")}\r\n${EC_CERT_PEM}`);
    expect(blocks.map((b) => b.label)).toEqual(["CERTIFICATE", "CERTIFICATE"]);
    expect(blocks[0].der.length).toBeGreaterThan(500);
  });

  it("accepts a bare base64 body and rejects garbage", () => {
    const body = RSA_CERT_PEM.split("\n").filter((l) => l && !l.startsWith("-----")).join("");
    expect(parsePem(body)).toHaveLength(1);
    expect(() => parsePem("hello world")).toThrow(/No PEM block/);
    expect(() => parsePem("")).toThrow(/No PEM block/);
  });

  it("decodes an RSA CA certificate", () => {
    const cert = parseCertificate(parsePem(RSA_CERT_PEM)[0].der);
    expect(cert.version).toBe(3);
    expect(cert.serialNumber).toBe("3C6477A453B49EDF1D199B8FA982133217481393");
    expect(cert.signatureAlgorithm).toBe("sha256WithRSAEncryption");
    expect(cert.subject).toBe("C=VN, O=Verdbench Test, CN=example.test");
    expect(cert.issuer).toBe(cert.subject);
    expect(cert.selfSigned).toBe(true);
    expect(cert.notBefore).toBe("2026-12-17T07:11:05.000Z");
    expect(cert.notAfter).toBe("2036-12-14T07:11:05.000Z");
    expect(cert.publicKey).toEqual({ algorithm: "RSA", detail: "2048 bit, exponent 65537" });
    expect(cert.subjectAltNames).toEqual([
      { type: "DNS", value: "example.test" },
      { type: "DNS", value: "*.example.test" },
      { type: "IP", value: "127.0.0.1" },
      { type: "Email", value: "dev@example.test" },
      { type: "URI", value: "https://example.test/" },
    ]);
    expect(cert.basicConstraints).toEqual({ ca: true, pathLength: 2, critical: true });
    expect(cert.keyUsage).toEqual(["digitalSignature", "keyCertSign", "cRLSign"]);
    expect(cert.extendedKeyUsage).toEqual(["serverAuth", "clientAuth"]);
    expect(cert.subjectKeyIdentifier).toBe("42:6E:C1:6D:26:05:51:A4:AF:D5:AC:51:DB:5E:F3:E6:62:2B:05:E4");
  });

  it("decodes an EC certificate", () => {
    const cert = parseCertificate(parsePem(EC_CERT_PEM)[0].der);
    expect(cert.subject).toBe("CN=ec.test");
    expect(cert.signatureAlgorithm).toBe("ecdsa-with-SHA256");
    expect(cert.publicKey).toEqual({ algorithm: "EC", detail: "P-256 (prime256v1)" });
  });

  it("computes the same SHA-256 fingerprint as openssl", async () => {
    expect(await fingerprint(parsePem(RSA_CERT_PEM)[0].der, "SHA-256")).toBe(
      "D7:5F:E8:0E:BF:12:B4:81:8B:A7:EC:C1:06:6F:40:55:C3:51:91:80:D1:3A:09:F1:4B:EF:5A:49:1A:6C:7E:FC"
    );
    expect(await fingerprint(parsePem(EC_CERT_PEM)[0].der, "SHA-256")).toBe(
      "81:37:2E:89:88:09:63:10:D0:CC:9A:E2:D7:69:27:17:03:0B:02:14:C1:02:CB:D2:4F:7D:12:CE:6A:57:FA:B8"
    );
  });

  it("reports validity relative to a given time", () => {
    const cert = { notBefore: "2026-01-01T00:00:00.000Z", notAfter: "2026-02-01T00:00:00.000Z" };
    expect(certificateStatus(cert, new Date("2025-12-31T00:00:00Z"))).toBe("notYetValid");
    expect(certificateStatus(cert, new Date("2026-01-15T00:00:00Z"))).toBe("valid");
    expect(certificateStatus(cert, new Date("2026-03-01T00:00:00Z"))).toBe("expired");
    expect(daysBetween(new Date("2026-01-01T00:00:00Z"), new Date("2026-01-31T12:00:00Z"))).toBe(30);
  });

  it("flags private keys without decoding them, and reports a broken certificate instead of throwing", () => {
    const blocks = decodeBlocks("-----BEGIN PRIVATE KEY-----\nAAAA\n-----END PRIVATE KEY-----\n-----BEGIN CERTIFICATE-----\nAAAA\n-----END CERTIFICATE-----");
    expect(blocks[0]).toMatchObject({ label: "PRIVATE KEY", isPrivate: true });
    expect(blocks[0].certificate).toBeUndefined();
    expect(blocks[1].error).toBeTruthy();
  });

  it("rejects truncated DER", () => {
    const der = parsePem(RSA_CERT_PEM)[0].der;
    expect(() => parseCertificate(der.subarray(0, 100))).toThrow();
  });
});

describe("certificate requests and public keys", () => {
  it("reads a CSR: subject, key, signature algorithm and requested SANs", () => {
    const [block] = decodeBlocks(CSR_PEM);
    expect(block.label).toBe("CERTIFICATE REQUEST");
    expect(block.csr).toMatchObject({
      subject: "CN=csr.example.test, O=Verdbench Test",
      signatureAlgorithm: "ecdsa-with-SHA256",
      publicKey: { algorithm: "EC", detail: "P-256 (prime256v1)" },
      requestedExtensions: ["subjectAltName"],
    });
    expect(block.csr?.subjectAltNames).toEqual([
      { type: "DNS", value: "csr.example.test" },
      { type: "DNS", value: "www.csr.example.test" },
      { type: "IP", value: "10.0.0.1" },
    ]);
  });

  it("uses the same SPKI fingerprint as openssl for a PUBLIC KEY block", async () => {
    const [block] = decodeBlocks(EC_PUBLIC_KEY_PEM);
    expect(block.publicKey).toMatchObject({ algorithm: "EC", detail: "P-256 (prime256v1)" });
    expect(await fingerprint(block.publicKey!.der, "SHA-256")).toBe("6D:41:11:C6:27:60:0F:91:81:61:E1:09:42:49:A5:A0:EC:E7:3B:93:31:43:81:FE:8C:23:61:0F:DE:76:FB:DF");
  });

  it("reads RSA keys and gives the PKCS#1 form the same fingerprint as the SPKI form", async () => {
    const [spki] = decodeBlocks(RSA_PUBLIC_KEY_PEM);
    const [pkcs1] = decodeBlocks(RSA_PKCS1_PUBLIC_KEY_PEM);
    expect(spki.publicKey).toMatchObject({ algorithm: "RSA", detail: "2048 bit, exponent 65537" });
    expect(pkcs1.publicKey).toMatchObject({ algorithm: "RSA", detail: "2048 bit, exponent 65537" });
    const a = await fingerprint(spki.publicKey!.der, "SHA-256");
    expect(await fingerprint(pkcs1.publicKey!.der, "SHA-256")).toBe(a);
    expect(a).toBe("61:0F:9E:75:12:BD:1E:94:97:0E:70:B5:6E:5D:EF:EF:85:3C:C6:08:72:FF:B4:34:ED:0D:3F:65:41:C8:D8:5B");
  });

  it("reports broken requests and keys instead of throwing", () => {
    const bad = "-----BEGIN CERTIFICATE REQUEST-----\nAAAA\n-----END CERTIFICATE REQUEST-----";
    expect(decodeBlocks(bad)[0].error).toBeTruthy();
    const badKey = "-----BEGIN PUBLIC KEY-----\nAAAA\n-----END PUBLIC KEY-----";
    expect(decodeBlocks(badKey)[0].error).toBeTruthy();
  });
});
