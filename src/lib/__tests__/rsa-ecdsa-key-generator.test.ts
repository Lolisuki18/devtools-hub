import { describe, expect, it } from "vitest";

import { decodeBlocks } from "../pem-decoder-utils";
import { KEY_ALGORITHMS, KeyGenerationError, generateKeyPair, sshFingerprint, sshPublicKeyBlob, toPem } from "../rsa-ecdsa-key-generator-utils";

/** Reads the SSH wire format back: a list of length-prefixed fields. */
function readFields(blob: Uint8Array): Uint8Array[] {
  const fields: Uint8Array[] = [];
  let pos = 0;
  while (pos < blob.length) {
    const len = new DataView(blob.buffer, blob.byteOffset + pos, 4).getUint32(0);
    fields.push(blob.subarray(pos + 4, pos + 4 + len));
    pos += 4 + len;
  }
  return fields;
}
const text = (b: Uint8Array) => new TextDecoder().decode(b);
const unbase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

describe("toPem", () => {
  it("wraps base64 at 64 columns", () => {
    const pem = toPem("PUBLIC KEY", new Uint8Array(100).fill(1));
    const lines = pem.trimEnd().split("\n");
    expect(lines[0]).toBe("-----BEGIN PUBLIC KEY-----");
    expect(lines[1]).toHaveLength(64);
    expect(lines.at(-1)).toBe("-----END PUBLIC KEY-----");
  });
});

describe("generateKeyPair", () => {
  it("makes an ECDSA P-256 pair our own PEM decoder reads back", async () => {
    const k = await generateKeyPair("P-256", "me@laptop");
    const [block] = decodeBlocks(k.publicPem);
    expect(block.publicKey).toMatchObject({ algorithm: "EC", detail: "P-256 (prime256v1)" });
    expect(decodeBlocks(k.privatePem)[0]).toMatchObject({ label: "PRIVATE KEY", isPrivate: true });
    expect(k.publicJwk).toMatchObject({ kty: "EC", crv: "P-256" });
    expect(k.privateJwk.d).toBeTruthy();
    expect(k.publicJwk.d).toBeUndefined();
  });

  it("writes a well-formed OpenSSH line for ECDSA", async () => {
    const k = await generateKeyPair("P-384", "build key\nsecond line");
    const [type, b64, ...comment] = k.sshPublicKey.split(" ");
    expect(type).toBe("ecdsa-sha2-nistp384");
    expect(comment.join(" ")).toBe("build key second line");
    const [name, curve, point] = readFields(unbase64(b64));
    expect([text(name), text(curve)]).toEqual(["ecdsa-sha2-nistp384", "nistp384"]);
    expect(point).toHaveLength(1 + 48 + 48);
    expect(point[0]).toBe(4);
    expect(k.sshFingerprint).toMatch(/^SHA256:[A-Za-z0-9+/]{43}$/);
    expect(k.sshFingerprint).toBe(await sshFingerprint(unbase64(b64)));
  });

  it("makes RSA keys with the requested size and a positive mpint modulus", async () => {
    const k = await generateKeyPair("RSA-2048");
    expect(decodeBlocks(k.publicPem)[0].publicKey).toMatchObject({ algorithm: "RSA", detail: "2048 bit, exponent 65537" });
    const [, b64] = k.sshPublicKey.split(" ");
    const [name, e, n] = readFields(unbase64(b64));
    expect(text(name)).toBe("ssh-rsa");
    expect(Array.from(e)).toEqual([1, 0, 1]);
    expect(n[0]).toBe(0); // the modulus has its top bit set, so SSH prepends 0x00
    expect(n).toHaveLength(257);
  }, 30_000);

  it("round-trips: an exported PEM imports and verifies a signature from the original key", async () => {
    const k = await generateKeyPair("P-256");
    const der = (pem: string) => unbase64(pem.replace(/-----[^-]+-----|\s/g, ""));
    const priv = await crypto.subtle.importKey("pkcs8", der(k.privatePem) as BufferSource, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    const pub = await crypto.subtle.importKey("spki", der(k.publicPem) as BufferSource, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    const data = new TextEncoder().encode("hello");
    const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, priv, data);
    expect(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pub, sig, data)).toBe(true);
  });

  it("makes Ed25519 keys where the runtime supports them", async () => {
    try {
      const k = await generateKeyPair("Ed25519");
      const [name, key] = readFields(unbase64(k.sshPublicKey.split(" ")[1]));
      expect(text(name)).toBe("ssh-ed25519");
      expect(key).toHaveLength(32);
      expect(k.sshPublicKey.startsWith("ssh-ed25519 ")).toBe(true);
    } catch (e) {
      expect(e).toBeInstanceOf(KeyGenerationError); // older runtimes: a clear error, not a crash
    }
  });

  it("two keys are never the same", async () => {
    const [a, b] = await Promise.all([generateKeyPair("P-256"), generateKeyPair("P-256")]);
    expect(a.publicPem).not.toBe(b.publicPem);
    expect(a.sshFingerprint).not.toBe(b.sshFingerprint);
  });

  it("lists the supported algorithms and rejects others", async () => {
    expect(KEY_ALGORITHMS).toContain("RSA-4096");
    await expect(generateKeyPair("RSA-1" as never)).rejects.toThrow(KeyGenerationError);
  });
});

describe("sshPublicKeyBlob", () => {
  it("rejects key types without an OpenSSH form", () => {
    expect(() => sshPublicKeyBlob({ kty: "oct", k: "AAAA" })).toThrow(KeyGenerationError);
  });
});
