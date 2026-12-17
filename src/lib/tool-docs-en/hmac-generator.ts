import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "HMAC Generator",
  category: "Security",
  overview:
    "HMAC is a signature built on a shared secret key. Webhooks (GitHub, Stripe, Shopify…), signed API requests and HS256 JWTs use it to prove a message was not altered and came from the right sender. This tool computes HMAC with Web Crypto in your browser, and has a field for checking a received signature so you can debug when a webhook signature does not match. Your key and message never leave your machine.",
  features: [
    {
      title: "SHA-1, SHA-256, SHA-384, SHA-512",
      description:
        "Results are verified against the standard RFC 2202 and RFC 4231 vectors. Output as hex, base64 or base64url, whichever the service you compare against uses.",
    },
    {
      title: "Key as text, hex or base64",
      description:
        "Many services hand out keys as encoded binary. Choose the right format and the key is decoded to bytes before signing. The key is never stored or put in a share link, and the field is masked.",
    },
    {
      title: "Check a received signature",
      description:
        "Paste a header value such as `sha256=ab12…`; the tool strips the prefix, compares in constant time and reports match or mismatch, with hints for the usual causes.",
    },
  ],
  cheatsheet: {
    title: "HMAC in popular services",
    description: "Algorithm and where the signature lives for some common services (check the service's own docs):",
    headers: ["Service", "Algorithm", "Header", "Format"],
    rows: [
      ["GitHub webhook", "SHA-256", "X-Hub-Signature-256", "hex, prefix sha256="],
      ["Stripe webhook", "SHA-256", "Stripe-Signature (v1=)", "hex, signed over `timestamp.payload`"],
      ["Shopify webhook", "SHA-256", "X-Shopify-Hmac-Sha256", "base64"],
      ["JWT HS256", "SHA-256", "Signature part of the token", "base64url"],
    ],
  },
  faqs: [
    {
      question: "Why does my computed signature not match the webhook's?",
      answer:
        "The most common cause is a message that differs by a byte: reformatted JSON, a trailing newline added or removed, or using a body already parsed by the framework instead of the raw body. After that come a wrong key format (a hex key treated as text), the wrong algorithm, or a wrong output format (hex vs base64).",
    },
    {
      question: "How is HMAC different from an ordinary hash?",
      answer:
        "Anyone can recompute a hash such as SHA-256, so it does not prove who sent the message. HMAC mixes in a secret key, so only someone who knows the key can produce a valid signature. Also avoid rolling your own `hash(key + message)`, which is vulnerable to length-extension attacks.",
    },
    {
      question: "Is it safe to paste a real key here?",
      answer:
        "The tool runs entirely in your browser and sends nothing, but good practice is to use test keys only, and to rotate a key if you suspect it has been exposed anywhere.",
    },
  ],
};
