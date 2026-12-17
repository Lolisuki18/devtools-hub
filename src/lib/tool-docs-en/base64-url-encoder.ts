import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Base64 & URL Encoder/Decoder",
  category: "Encoding",
  overview:
    "Base64 turns binary data into a set of 64 ASCII characters that travel safely through protocols that only carry text, such as MIME email, HTTP headers and JSON. URL encoding (percent-encoding, RFC 3986) turns special characters into %XX so they do not clash with the control characters of a URI. This tool converts both ways instantly between plain text, standard Base64, URL-safe Base64 and URL percent-encoding, with full Unicode (UTF-8) support.",
  features: [
    {
      title: "URL-safe Base64 (RFC 4648 §5)",
      description:
        "Replaces the characters that clash with URLs: '+' becomes '-', '/' becomes '_', and the '=' padding can be dropped, as used in JWT and web-safe URLs.",
    },
    {
      title: "Keeps Unicode intact",
      description:
        "Uses the TextEncoder and TextDecoder Web APIs so accented text, emoji and special characters encode correctly and never raise 'URI malformed' or 'Latin1 out of range' errors.",
    },
    {
      title: "One-click direction swap",
      description:
        "Switch between encode and decode, and see the real byte size and how much the payload grows (about 33% for Base64).",
    },
  ],
  cheatsheet: {
    title: "Standard Base64, URL-safe Base64 and URL encoding compared",
    description: "Reference for the encodings used most in web and API work:",
    headers: ["Property", "Standard Base64 (RFC 4648 §4)", "URL-safe Base64 (RFC 4648 §5)", "URL percent-encoding (RFC 3986)"],
    rows: [
      [
        "Alphabet",
        "A-Z, a-z, 0-9, '+', '/'",
        "A-Z, a-z, 0-9, '-', '_'",
        "Safe characters stay as they are, others become %HEX",
      ],
      [
        "Padding",
        "Uses '=' (0, 1 or 2 characters)",
        "Usually drops '=' (as in JWT)",
        "Not applicable",
      ],
      [
        "Main use",
        "Email attachments, image Data URIs, Basic Auth header",
        "JWT tokens, query parameters, cookies, webhook signatures",
        "URL query strings (?q=...), POST form data (x-www-form-urlencoded)",
      ],
      [
        "Size overhead",
        "Exactly ~33.3% larger",
        "Exactly ~33.3% larger",
        "Depends on the number of special characters (each byte becomes 3 characters)",
      ],
    ],
  },
  faqs: [
    {
      question: "Why does Base64 make data about 33% larger?",
      answer:
        "Base64 groups every 3 bytes (3 x 8 = 24 bits) and splits them into 4 blocks of 6 bits (4 x 6 = 24 bits). Each 6-bit block maps to one ASCII character with a value from 0 to 63. So every 3 input bytes become 4 output bytes, which is exactly 4/3 (133.33%) of the original size.",
    },
    {
      question: "What does the '=' padding at the end of a Base64 string mean?",
      answer:
        "When the input length is not a multiple of 3, the encoder pads with zero bytes and uses '=' to tell the decoder how many were added (one '=' means 1 byte short, two means 2). In URL-safe Base64 and JWT the '=' is usually dropped because the number of padding bytes can be worked out from the length modulo 4.",
    },
    {
      question: "Is Base64 a secure encryption algorithm?",
      answer:
        "No. Base64 is an encoding, not encryption. Anyone can decode it immediately without a password or key. Never use Base64 to hide passwords, tokens or private data without a real cipher such as AES-GCM.",
    },
    {
      question: "Why does JavaScript's built-in btoa() often fail with accented text?",
      answer:
        "The browser's native btoa() only accepts Latin-1 characters (codes 0 to 255). Vietnamese letters or emoji take 2 to 4 bytes in UTF-8 and exceed 255, which raises 'Character Out of Range'. Verdbench avoids this by converting the string to a Uint8Array with TextEncoder first.",
    },
  ],
};
