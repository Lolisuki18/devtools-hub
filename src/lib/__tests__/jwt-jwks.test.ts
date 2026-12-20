import { beforeAll, describe, expect, it } from "vitest";

import { selectJwk, verifyJwtSignature } from "../jwt-utils";

const b64url = (data: ArrayBuffer | string) =>
  Buffer.from(typeof data === "string" ? data : new Uint8Array(data)).toString("base64url");

async function signToken(alg: "RS256" | "ES256", kid: string) {
  const subtle = globalThis.crypto.subtle;
  const params = alg === "RS256"
    ? { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }
    : { name: "ECDSA", namedCurve: "P-256" };
  const pair = (await subtle.generateKey(params, true, ["sign", "verify"])) as CryptoKeyPair;
  const jwk = { ...(await subtle.exportKey("jwk", pair.publicKey)), kid, alg, use: "sig" };
  const signingInput = `${b64url(JSON.stringify({ alg, typ: "JWT", kid }))}.${b64url(JSON.stringify({ sub: "1" }))}`;
  const signature = await subtle.sign(
    alg === "RS256" ? { name: "RSASSA-PKCS1-v1_5" } : { name: "ECDSA", hash: "SHA-256" },
    pair.privateKey,
    new TextEncoder().encode(signingInput)
  );
  return { token: `${signingInput}.${b64url(signature)}`, jwk };
}

beforeAll(() => {
  // jwt-utils reaches WebCrypto through window.crypto (it runs in the browser)
  (globalThis as unknown as { window: unknown }).window = globalThis;
});

describe("selectJwk", () => {
  const set = JSON.stringify({ keys: [{ kty: "RSA", kid: "a", n: "x", e: "AQAB" }, { kty: "EC", kid: "b" }] });

  it("selects by kid and refuses to guess among several keys", () => {
    expect(selectJwk(set, "b")?.jwk.kid).toBe("b");
    expect(selectJwk(set, "zzz")).toBeNull();
    expect(selectJwk(set, undefined)).toBeNull();
  });

  it("accepts a single bare JWK or a one-key set without kid", () => {
    expect(selectJwk(JSON.stringify({ kty: "RSA", n: "x", e: "AQAB" }), undefined)?.keyCount).toBe(1);
    expect(selectJwk(JSON.stringify({ keys: [{ kty: "EC" }] }), undefined)?.jwk.kty).toBe("EC");
  });

  it("returns null for junk", () => {
    expect(selectJwk("{", "a")).toBeNull();
    expect(selectJwk("[]", "a")).toBeNull();
    expect(selectJwk('{"keys":[]}', "a")).toBeNull();
  });
});

describe("verifyJwtSignature with a JWKS", () => {
  it("verifies RS256 and ES256 tokens against the matching key of a set", async () => {
    const rsa = await signToken("RS256", "rsa-1");
    const ec = await signToken("ES256", "ec-1");
    const jwks = JSON.stringify({ keys: [rsa.jwk, ec.jwk] });
    expect((await verifyJwtSignature(rsa.token, jwks)).status).toBe("verified");
    expect((await verifyJwtSignature(ec.token, jwks)).status).toBe("verified");
  });

  it("rejects a tampered payload", async () => {
    const rsa = await signToken("RS256", "rsa-1");
    const [h, , s] = rsa.token.split(".");
    const forged = `${h}.${b64url(JSON.stringify({ sub: "admin" }))}.${s}`;
    expect((await verifyJwtSignature(forged, JSON.stringify({ keys: [rsa.jwk] }))).status).toBe("invalid");
  });

  it("explains a missing kid and a key type that does not fit the algorithm", async () => {
    const rsa = await signToken("RS256", "rsa-1");
    const ec = await signToken("ES256", "ec-1");
    const noMatch = await verifyJwtSignature(rsa.token, JSON.stringify({ keys: [ec.jwk] }));
    expect(noMatch.status).toBe("invalid");
    expect(noMatch.messageEn).toContain("rsa-1");
    const mismatch = await verifyJwtSignature(rsa.token, JSON.stringify({ keys: [{ ...ec.jwk, kid: "rsa-1" }] }));
    expect(mismatch.status).toBe("invalid");
    expect(mismatch.messageEn).toContain("EC JWK cannot verify RS256");
  });
});
