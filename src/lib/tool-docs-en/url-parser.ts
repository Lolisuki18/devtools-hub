import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "URL Parser & Builder",
  category: "Text",
  overview:
    "A long URL with dozens of query parameters, percent-encoded Vietnamese characters and a trailing `#` is hard to read by eye. This tool uses the browser's own `URL` and `URLSearchParams` standards to split a URL into protocol, host name, port, path, hash and an editable parameter table: edit one cell and the URL is rebuilt automatically. It also includes an `encodeURIComponent` encoder/decoder for quick work on single strings. Everything runs locally, so URLs containing tokens or API keys never leave your machine.",
  features: [
    {
      title: "Splits a URL into components",
      description:
        "Shows origin, protocol, username/password, hostname, port, path and hash, each with its own copy button. Even an address missing `https://` (for example `example.com/a?b=1`) is recognised when pasted.",
    },
    {
      title: "Query string editing table",
      description:
        "Add, edit or delete each parameter in the table; the tool encodes correctly and rebuilds the URL. Repeated keys (such as `tags=a&tags=b`) keep their order.",
    },
    {
      title: "String encoding / decoding",
      description:
        "Encode with `encodeURIComponent` and decode `%XX` strings (including `+` to space); it reports a broken `%` string clearly instead of throwing an error.",
    },
  ],
  cheatsheet: {
    title: "Characters that need encoding in a URL",
    description: "Reserved characters have syntactic meaning in a URL, so they must be encoded when they appear inside a parameter value:",
    headers: ["Character", "Encoded", "Role in a URL"],
    rows: [
      ["space", "%20 (or + in a query)", "Not allowed to appear directly"],
      ["&", "%26", "Separates parameters"],
      ["=", "%3D", "Separates key and value"],
      ["?", "%3F", "Starts the query string"],
      ["#", "%23", "Starts the fragment (hash)"],
      ["/", "%2F", "Separates path segments"],
    ],
  },
  faqs: [
    {
      question: "How do encodeURI and encodeURIComponent differ?",
      answer:
        "`encodeURI` encodes a whole URL, so it leaves structural characters such as `:`, `/`, `?`, `&`, `=`, `#` alone. `encodeURIComponent` encodes a single component (a parameter value), so it encodes those characters too. This tool uses `encodeURIComponent` because the most common purpose is putting a value into a URL.",
    },
    {
      question: "Why is a space sometimes %20 and sometimes +?",
      answer:
        "In the form-style query (`application/x-www-form-urlencoded`) a space is written as `+`; in other parts of the URL, and per RFC 3986, it is `%20`. When decoding, the tool turns `+` into a space; when the parameter table rebuilds the URL, `URLSearchParams` uses `+` for the query.",
    },
    {
      question: "Is a password in a URL (user:pass@host) safe?",
      answer:
        "It should be avoided. Credentials in a URL can end up in browser history, server logs and the Referer header. The tool only displays them so you can inspect; use the Authorization header or cookies for real authentication.",
    },
  ],
};
