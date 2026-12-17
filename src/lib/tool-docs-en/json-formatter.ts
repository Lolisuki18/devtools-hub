import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "JSON Formatter & Validator",
  category: "Data",
  overview:
    "JSON (JavaScript Object Notation, RFC 8259 and ECMA-404) is the lightweight text data-interchange format most used in RESTful APIs, microservices and NoSQL databases (such as MongoDB and PostgreSQL JSONB). The Verdbench JSON Formatter offers strict syntax validation, automatic 2/4-space indentation, minification and an interactive tree view. All parsing runs 100% in your browser's memory through the native JavaScript engine, so sensitive payloads are never sent over the internet.",
  features: [
    {
      title: "RFC 8259 validation",
      description:
        "Pinpoints the line and column of classic syntax errors such as a missing bracket, single quotes instead of double quotes, or a trailing comma.",
    },
    {
      title: "Interactive data tree",
      description:
        "A tree view lets you collapse and expand each node, with colours by data type (string, number, boolean, null, array, object).",
    },
    {
      title: "Fully private and instant",
      description:
        "Processing happens on the client instantly, with no payload size limit because nothing depends on upload bandwidth to a server.",
    },
  ],
  cheatsheet: {
    title: "Common JSON syntax errors and how to fix them",
    description:
      "JSON has stricter syntax than an ordinary JavaScript object. These are the frequent mistakes that make JSON.parse() throw:",
    headers: ["Common error", "Invalid syntax", "Valid RFC 8259 syntax", "Cause & rule"],
    rows: [
      [
        "Trailing comma",
        '{"id": 1, "name": "Dev",}',
        '{"id": 1, "name": "Dev"}',
        "JSON forbids a comma after the last element of an array or object.",
      ],
      [
        "Single quotes instead of double quotes",
        "{'role': 'admin'}",
        '{"role": "admin"}',
        "Keys and string values must be wrapped in double quotes (\").",
      ],
      [
        "Unquoted keys",
        '{active: true, count: 10}',
        '{"active": true, "count": 10}',
        "Unlike a JS object literal, JSON requires every property name to be a double-quoted string.",
      ],
      [
        "Invalid numbers (NaN/Infinity)",
        '{"timeout": Infinity, "val": NaN}',
        '{"timeout": null, "val": 0}',
        "JSON does not support special values such as NaN, Infinity or -Infinity. Use null or a number.",
      ],
      [
        "Comments",
        '{\n  // This is a note\n  "ok": true\n}',
        '{\n  "ok": true\n}',
        "Plain JSON has no comments. If you need them, switch to JSON5 or YAML.",
      ],
    ],
  },
  faqs: [
    {
      question: "Why does JSON not allow a trailing comma?",
      answer:
        "Under the IETF's RFC 8259, JSON's grammar was designed to be as small and easy to parse as possible in every language from C and Java to Python. Allowing a trailing comma would force the parser to keep lookahead state, which raises its complexity and could make different systems disagree.",
    },
    {
      question: "What is the difference between JSON, JSON5 and YAML?",
      answer:
        "JSON is the strictest standard (double quotes only, no comments, no trailing commas). JSON5 is a relaxed extension for programmers (it allows comments, single quotes, trailing commas and extended number forms). YAML is a human-oriented configuration language that uses indentation instead of braces. JSON remains the global API interchange standard thanks to the fastest parsing and 100% compatibility.",
    },
    {
      question: "Does JSON support 64-bit integers (BigInt)?",
      answer:
        "Although the JSON standard places no limit on number size, most JavaScript engines parse JSON numbers into IEEE 754 64-bit floating point. Integers larger than 2^53 - 1 (such as Twitter/Discord Snowflake IDs or bank balances) lose precision. The safest fix is to send large numbers as strings in the JSON payload.",
    },
    {
      question: "Is the JSON I enter into Verdbench sent to a server?",
      answer:
        "No. Verdbench is built as a 100% client-side application. Parsing, formatting, minifying and the tree view all run directly in your browser's V8/JavaScriptCore engine. No logs, telemetry or backend server store your data.",
    },
  ],
};
