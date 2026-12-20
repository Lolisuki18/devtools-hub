import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "JWT Diff",
  category: "Security",
  overview:
    "When a login is suddenly rejected after a configuration change, or two environments issue different tokens, comparing two `eyJ…` strings by eye is almost impossible. This tool decodes two JWTs and sets their header and payload side by side, marking each claim as same, changed, added or removed. For `exp`, `iat` and `nbf` it also shows how far apart the two tokens are (for example +1h 30m), so it is easy to see whether token B lives longer than token A or was issued earlier. Everything runs in your browser and there is no save or share button, because a JWT is sensitive.",
  features: [
    {
      title: "Claim-by-claim comparison, nested ones included",
      description:
        "Nested claims and arrays are flattened into paths (`address.city`, `aud.0`) so the exact element that changed is shown instead of the whole array being reported as different. The header is compared separately, so a different `alg` or `kid` stands out at once.",
    },
    {
      title: "Time differences for exp, iat and nbf",
      description:
        "For the three time claims the table shows the signed difference (`moved +1h 30m`). Each value also shows its date in UTC and how far it is from now (in 2h, or 3d ago). Useful for checking that a token's lifetime was shortened, that a server clock is off, or that two environments use different lifetimes.",
    },
    {
      title: "Says which side cannot be read",
      description:
        "If a token is malformed, the message says whether it is JWT A or JWT B and why, instead of a generic error. There is a button to swap A and B, a filter that shows only the differences, and a mode that compares only the header or only the payload (the counts in the status bar follow the part you chose).",
    },
    {
      title: "No signature verification, no stored tokens",
      description:
        "The tool only decodes and reports whether the two signatures are identical; a different signature is normal when the content or key changes. Tokens are not written to local storage and there is no share link. The `Open in…` button next to each box passes the token to the JWT Decoder or the JWT Security Audit through the tab's sessionStorage, where it stays for at most 30 seconds and is removed as soon as the other tool reads it.",
    },
  ],
  cheatsheet: {
    title: "How to read the result",
    description: "What each status in the comparison table means and what to check next:",
    headers: ["Status", "Meaning", "What to check"],
    rows: [
      ["Same", "The claim is in both tokens with the same value", "Usually nothing; hide it with the filter"],
      ["Changed", "The claim is in both but the value differs", "For `alg`, `iss`, `aud` check it is what you intended; for times, look at the difference"],
      ["Added", "Only token B has this claim", "A new permission claim (`role`, `scope`) can be a privilege change"],
      ["Removed", "Only token A has this claim", "A missing `aud`, `iss` or `exp` often makes a server reject the token"],
      ["Different signature", "The two signatures are not byte-identical", "Normal when the content changed; if the content is the same, the signing key changed"],
    ],
  },
  faqs: [
    {
      question: "What does it mean when two tokens have the same content but different signatures?",
      answer:
        "Usually they were signed with different keys, or the signing algorithm has a random element (ES256, for example, makes a different signature each time). The tool only compares the signature strings; it does not check that either is valid.",
    },
    {
      question: "Does the tool check whether a token is still valid?",
      answer:
        "No. It only compares the two tokens with each other. To know whether a token has expired, open it in the JWT Decoder, which shows the expiry status and the time remaining.",
    },
    {
      question: "Why is there no share button like the other tools?",
      answer:
        "A JWT is often a real access key. A share link and local storage would keep the token longer than needed, so the tool keeps them only in the page's memory and they are gone when you reload.",
    },
    {
      question: "Can it compare JWE (encrypted) tokens?",
      answer:
        "No. A JWE has five parts and an encrypted payload that cannot be decoded without the key. The tool reads only JWS-style JWTs with three parts.",
    },
  ],
};
