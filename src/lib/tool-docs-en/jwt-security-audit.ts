import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "JWT Security Audit & Signature Simulator",
  category: "Security",
  overview:
    "The JSON Web Token (JWT, RFC 7519) is the most widespread industry standard for stateless authentication and authorization in web apps, microservices and API gateways. Yet many real applications make serious configuration mistakes: accepting the insecure `alg: none`, using a weak secret key that can be brute-forced offline, setting no expiry (`exp`), skipping `iss`/`aud` validation, or storing passwords and card numbers in plaintext in the payload. The Verdbench JWT Security Audit & Signature Simulator offers a thorough defensive audit: it analyses a risk matrix, warns about data leaks, gives a security score (0-100) and lets you simulate HMAC-SHA256 signature verification with the native Web Crypto API, 100% in your browser's memory.",
  features: [
    {
      title: "Colour-coded breakdown of the 3 JWT parts",
      description:
        "Splits the token clearly into header (JOSE metadata, pink-red), payload (user claims, purple) and signature (integrity, teal), with independent copy for each block.",
    },
    {
      title: "Defensive security matrix",
      description:
        "Automatically scans for classic flaws: `alg: none` (unsigned token), an empty signature, a missing expiry (`exp`), a lifetime so long it raises replay-attack risk, and missing standard identity claims (`iss`, `aud`, `sub`).",
    },
    {
      title: "Sensitive data leak scanner",
      description:
        "Raises a serious warning when it finds keywords such as `password`, `secret`, `credit_card`, `ssn` or `bank_account` in the payload, and reminds developers that Base64URL is not encryption.",
    },
    {
      title: "HMAC-SHA256 signature verification with the Web Crypto API",
      description:
        "Uses the browser's standard `window.crypto.subtle` to check a signature against a secret key, and supports re-signing the token with a new secret right in the interface.",
    },
    {
      title: "Real-time expiry calculation",
      description:
        "Compares the `exp` (expires at), `nbf` (not before) and `iat` (issued at) times with your device's clock, showing exactly how many days and hours remain or how long ago the token expired.",
    },
  ],
  cheatsheet: {
    title: "JWT security risks and defences (OWASP JWT cheat sheet)",
    headers: ["Security issue", "Potential risk", "Recommended defence"],
    rows: [
      [
        "The 'none' algorithm (unsigned token)",
        "An attacker edits the payload freely and removes the signature to gain admin rights",
        "Configure the backend to reject tokens with `alg: none` and accept only a whitelist of algorithms",
      ],
      [
        "Weak HMAC secret",
        "Cracked offline with Hashcat or John the Ripper in seconds",
        "Use a random secret from a CSPRNG of at least 256 bits (>= 32 characters)",
      ],
      [
        "Symmetric / asymmetric key confusion",
        "An attacker uses the RS256 public key as the HMAC secret to forge signatures",
        "Strictly check the algorithm (`alg`) on the backend before loading the verification key",
      ],
      [
        "Token with no expiry (`exp`)",
        "If a token leaks through logs or a man-in-the-middle, the attacker has permanent access",
        "Always set a short `exp` (15-60 minutes) on access tokens and use refresh tokens with revocation",
      ],
      [
        "Sensitive data in the payload",
        "Base64URL is not encryption; anyone with the token can read the data easily",
        "Store only minimal identity data (`sub`, `role`). If you need confidentiality, use JSON Web Encryption (JWE)",
      ],
      [
        "Skipping `iss` and `aud` checks",
        "A token issued for one service can be taken and used on another",
        "Check that `iss` (issuer) and `aud` (audience) exactly match your API's identifiers",
      ],
    ],
  },
  faqs: [
    {
      question: "Why is a JWT's Base64URL not considered an encryption layer?",
      answer:
        "Base64URL only converts binary data into ASCII characters safe for URLs and HTTP headers, with no encryption key at all. Anyone with the token string can use any Base64URL decoder to read 100% of the payload as plaintext. To keep the contents of a token secret from the user, you must use JWE (JSON Web Encryption).",
    },
    {
      question: "How does the 'none' algorithm flaw in JWT work?",
      answer:
        "In the RFC 7518 specification, the `none` algorithm allows tokens without a signature, meant for cases where integrity is guaranteed by other means. Many older or misconfigured JWT libraries trusted the `alg` field sent by the client. An attacker only has to change the payload to `{\"admin\": true}`, set `alg: \"none\"` and drop the signature to get past the identity check.",
    },
    {
      question: "What is a good lifetime (TTL) for an access token?",
      answer:
        "For modern web and mobile apps, an access token should be short-lived, 10 to 30 minutes (60 at most). Pair it with a longer-lived refresh token (7 to 30 days) stored safely in a `HttpOnly; Secure; SameSite=Strict` cookie, with a way to invalidate it when the user changes their password or signs out.",
    },
    {
      question: "How does the Web Crypto API verify an HMAC-SHA256 signature in the browser?",
      answer:
        "The browser uses `window.crypto.subtle.verify(\"HMAC\", key, signature, data)`. This is a cryptography API built into the browser (a native implementation, no extra library needed) that runs 100% inside the browser sandbox, so it is both safe and fast.",
    },
    {
      question: "Are my secret key or token sent to a Verdbench server?",
      answer:
        "No. All base64url decoding, claim checks and Web Crypto API calculations run entirely in your browser's RAM. Verdbench stores or transmits nothing over the internet.",
    },
  ],
};
