import { describe, expect, it } from "vitest";

import { fingerprint, parseCertificate } from "../pem-decoder-utils";
import { Pkcs12Error, certificateToPem, looksLikePkcs12, parsePkcs12 } from "../pkcs12-utils";
import { P12_CERT_SHA256, P12_EMPTY_PASSWORD_B64, P12_LEGACY_B64, P12_MODERN_B64 } from "./pkcs12-fixtures";

const bytes = (b64: string) => Uint8Array.from(Buffer.from(b64, "base64"));

describe("parsePkcs12", () => {
  it("reads certificates from a PBES2 / AES-256 file and checks the MAC", async () => {
    const r = await parsePkcs12(bytes(P12_MODERN_B64), "s3cret");
    expect(r.macVerified).toBe(true);
    expect(r.certificates).toHaveLength(1);
    expect(r.certificates[0].friendlyName).toBe("my cert");
    expect(r.certificates[0].hasPrivateKey).toBe(true);
    expect(parseCertificate(r.certificates[0].der).subject).toContain("p12.test");
    expect(await fingerprint(r.certificates[0].der, "SHA-256")).toBe(P12_CERT_SHA256);
  });

  it("describes the private key without returning its bytes", async () => {
    const r = await parsePkcs12(bytes(P12_MODERN_B64), "s3cret");
    expect(r.keys).toEqual([expect.objectContaining({ algorithm: "RSA", encrypted: true })]);
    expect(JSON.stringify(r.keys)).not.toMatch(/PRIVATE|der|bytes/i);
  });

  it("reports a wrong password as such, not as a damaged file", async () => {
    await expect(parsePkcs12(bytes(P12_MODERN_B64), "nope")).rejects.toMatchObject({ code: "password" });
  });

  it("opens a file protected with an empty password", async () => {
    const r = await parsePkcs12(bytes(P12_EMPTY_PASSWORD_B64), "");
    expect(r.certificates).toHaveLength(1);
  });

  it("explains that legacy 3DES/RC2 files need converting", async () => {
    const err = await parsePkcs12(bytes(P12_LEGACY_B64), "s3cret").catch((e) => e);
    expect(err).toBeInstanceOf(Pkcs12Error);
    expect(err.code).toBe("unsupported");
    expect(err.message).toMatch(/3DES|RC2/);
    expect(err.message).toContain("openssl pkcs12");
  });

  it("rejects things that are not PKCS#12", async () => {
    expect(looksLikePkcs12(new Uint8Array([1, 2, 3]))).toBe(false);
    await expect(parsePkcs12(new Uint8Array([0x30, 0x03, 0x02, 0x01, 0x01]), "")).rejects.toMatchObject({ code: "format" });
    await expect(parsePkcs12(new TextEncoder().encode("hello"), "")).rejects.toMatchObject({ code: "format" });
  });

  it("turns a certificate into PEM that the PEM decoder reads", async () => {
    const r = await parsePkcs12(bytes(P12_MODERN_B64), "s3cret");
    expect(certificateToPem(r.certificates[0].der)).toMatch(/^-----BEGIN CERTIFICATE-----\n[A-Za-z0-9+/=\n]+\n-----END CERTIFICATE-----$/);
  });
});
