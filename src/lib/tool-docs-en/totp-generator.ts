import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "TOTP 2FA Code Generator",
  category: "Security",
  overview:
    "The 6-digit code that changes every 30 seconds in Google Authenticator, Authy or 1Password is TOTP (RFC 6238): an HMAC of a shared secret with the current time step. This tool produces exactly those codes from a base32 secret or an `otpauth://` link (the content of the QR code shown when you enrol in 2FA), so you can try and debug a two-factor flow without a phone. Everything runs in your browser and the secret is not stored.",
  features: [
    {
      title: "Verified against the RFC test vectors",
      description:
        "Results match the vectors published in RFC 4226 (HOTP) and RFC 6238 (TOTP) for SHA-1, SHA-256 and SHA-512, so you can trust that the generated codes match a real authenticator app.",
    },
    {
      title: "Accepts a base32 secret or an otpauth link",
      description:
        "The secret is accepted in the form apps display it (lowercase, with spaces or hyphens is fine). Paste an `otpauth://totp/…` link and the tool reads the issuer, account, algorithm, digit count and period automatically.",
    },
    {
      title: "Previous, current and next codes with a countdown",
      description:
        "Shows the codes of the previous and next periods so you can check the server's clock-skew tolerance window, with a countdown bar to the next change and the UTC time used for the calculation.",
    },
  ],
  cheatsheet: {
    title: "Default otpauth parameters",
    description: "Most services use the defaults, and authenticator apps often ignore other options:",
    headers: ["Parameter", "Default", "Note"],
    rows: [
      ["algorithm", "SHA1", "SHA256 and SHA512 are valid but many apps do not support them"],
      ["digits", "6", "Can be 7 or 8"],
      ["period", "30", "In seconds"],
      ["secret", "(required)", "base32, preferably 16 bytes (128 bits) or more"],
    ],
  },
  faqs: [
    {
      question: "Why does the server reject my code?",
      answer:
        "Usually clock skew: TOTP depends on the current time, so if your machine's or the server's clock is off by more than a period, the code will not match. Compare the displayed UTC time with the real time, and try the previous or next code. Other causes are a wrong algorithm, digit count or period compared with the server's configuration.",
    },
    {
      question: "Can I use a real account secret here?",
      answer:
        "The tool sends and stores no secret, but a real secret is the key to your account, so use test secrets only. For real accounts use a dedicated authenticator app.",
    },
    {
      question: "How is TOTP different from HOTP?",
      answer:
        "HOTP uses a counter that increases with each use, while TOTP uses time divided into fixed steps (30 seconds by default) as the counter. This tool supports only TOTP; an `otpauth://hotp` link is rejected.",
    },
  ],
};
