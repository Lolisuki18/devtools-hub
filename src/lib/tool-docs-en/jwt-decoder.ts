import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "JWT Decoder & Inspector",
  category: "Encoding",
  overview:
    "A JSON Web Token (JWT, RFC 7519) is an open, compact, self-contained token format widely used to pass information safely between parties as a JSON object. JWTs are common in authentication and authorization for OAuth 2.0 and OpenID Connect (OIDC) systems. The Verdbench JWT Decoder splits a token into its 3 parts (header, payload, signature) instantly, analyses expiration, explains the registered claims in detail and supports signature verification with an HMAC SHA-256 secret key, entirely and safely in your browser.",
  features: [
    {
      title: "Clear view of the 3 parts",
      description:
        "Colour-coded: header (red/pink), payload (purple/blue) and the digital signature (green/teal).",
    },
    {
      title: "Real-time expiry check",
      description:
        "Converts the Unix timestamps of the exp (expiration), iat (issued at) and nbf (not before) claims to local date and time, and shows a countdown to expiry.",
    },
    {
      title: "Local signature verification with the Web Crypto API",
      description:
        "Enter a secret key to verify an HMAC-SHA256 (HS256) signature directly with the browser's cryptography API, without sending the token over the internet.",
    },
  ],
  cheatsheet: {
    title: "JWT anatomy and the standard registered claims",
    description:
      "The RFC 7519 properties you will most often see in a JWT payload:",
    headers: ["Claim key", "Full name (RFC 7519)", "Technical meaning", "Real-world example"],
    rows: [
      ["iss", "Issuer", "The party or server that issued the token", '"https://auth.verdbench.ninhhub.id.vn"'],
      ["sub", "Subject", "Unique identifier of the user (user ID)", '"usr_9a8b7c6d5e"'],
      ["aud", "Audience", "The recipient the token is intended for (an API resource)", '"https://api.verdbench.ninhhub.id.vn/v1"'],
      ["exp", "Expiration Time", "When the token stops being valid (Unix timestamp)", "1790850000 (2026-10-01)"],
      ["nbf", "Not Before", "When the token becomes valid (rejected before this point)", "1790840000"],
      ["iat", "Issued At", "When the token was created", "1790840000"],
      ["jti", "JWT ID", "A unique token identifier that guards against replay attacks", '"jwt_unique_id_12345"'],
    ],
  },
  faqs: [
    {
      question: "Does pasting a JWT into Verdbench expose my password or token?",
      answer:
        "It is safe. Typical online JWT decoders (such as jwt.io) may log your token on their analytics servers. At Verdbench, decoding is simply splitting the string on the '.' character and Base64URL-decoding it in your browser's memory. No data leaves your device.",
    },
    {
      question: "Why should you never store passwords or credit card numbers in a JWT payload?",
      answer:
        "A JWT is only encoded (Base64URL) and signed against tampering; it is NOT secretly encrypted (unless you use JWE). Anyone who intercepts the message or opens DevTools can decode the whole payload in a second. So a JWT should carry only public identifying information (user ID, role, permissions).",
    },
    {
      question: "What is the 'algorithm confusion attack' (alg: none)?",
      answer:
        "It is a serious flaw that occurs when a backend accepts the `{\"alg\": \"none\"}` header from the client and skips signature verification. An attacker can change the payload to `{\"role\": \"admin\"}` and send it without a signature. To prevent it, the backend must always check and explicitly fix the verification algorithm (for example allow only HS256 or RS256).",
    },
    {
      question: "What is the difference between an access token and a refresh token?",
      answer:
        "An access token (usually a JWT) is short-lived (5 to 15 minutes) and used for quick authentication at API gateways without a database lookup. A refresh token is long-lived (weeks or months) and kept safely in an HttpOnly cookie to ask the server for a new access token when the old one expires.",
    },
  ],
};
