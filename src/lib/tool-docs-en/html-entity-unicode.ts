import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "HTML Entity / Unicode Escape",
  category: "Encoding",
  overview:
    "Convert text back and forth between real characters and escape forms: HTML entities (named, decimal, hex), JavaScript/JSON Unicode escapes, ES6, Python, `%uXXXX` and CSS. It helps when you put accented text or emoji into HTML, JSON or CSS whose source only allows ASCII, when you read escaped logs, or when you need to know what an odd character really is. The character inspector shows the code point, UTF-16 and UTF-8 of each character. Everything runs in your browser without the DOM, so no HTML is ever executed.",
  features: [
    {
      title: "Nine formats in one tool",
      description: "HTML escaping only special characters, HTML named (`&eacute;`), decimal (`&#233;`), hex (`&#xE9;`), JS/JSON (`\\u00E9`), ES6 (`\\u{1F600}`), Python (`\\U0001F600`), `%u00E9` and CSS (`\\E9 `).",
    },
    {
      title: "Emoji and surrogate pairs",
      description: "Characters outside the basic plane such as 😀 are split into two units `\\uD83D\\uDE00` in the JS and `%u` forms, and joined back when decoding. The ES6 and Python forms use a single code point.",
    },
    {
      title: "Encode only what is needed",
      description: "By default printable ASCII is left as it is so the output stays readable. Untick the option to encode ASCII too. Tabs and newlines are always kept.",
    },
    {
      title: "Safe decoding",
      description: "Unknown entities, invalid code points (such as `&#xD800;`) and malformed escapes are left untouched rather than guessed. `&#0;` becomes the replacement character U+FFFD, per the HTML standard.",
    },
    {
      title: "Inspect each character",
      description: "A table lists the code point, UTF-16 and UTF-8 of up to the first 48 characters, which helps spot odd spaces or look-alike characters.",
    },
  ],
  cheatsheet: {
    title: "One character, many spellings",
    description: "Examples with é (U+00E9) and 😀 (U+1F600).",
    headers: ["Format", "é", "😀"],
    rows: [
      ["HTML named", "&eacute;", "(no name) &#x1F600;"],
      ["HTML decimal", "&#233;", "&#128512;"],
      ["HTML hex", "&#xE9;", "&#x1F600;"],
      ["JS / JSON", "\\u00E9", "\\uD83D\\uDE00"],
      ["ES6", "\\u{E9}", "\\u{1F600}"],
      ["Python", "\\u00E9", "\\U0001F600"],
      ["%uXXXX", "%u00E9", "%uD83D%uDE00"],
      ["CSS", "\\E9 ", "\\1F600 "],
    ],
  },
  faqs: [
    {
      question: "Why does the CSS form end with a space?",
      answer: "A CSS escape ends at the first non-hex character, and one space right after it is ignored. Adding the space is always correct, even when the next character is a digit or a letter a-f.",
    },
    {
      question: "Is `%uXXXX` a URL standard?",
      answer: "No. It is the legacy JavaScript `escape()` style, also seen in some WAFs and logs. The URL standard uses percent-encoded UTF-8 such as `%C3%A9`; use the URL Encoder tool for that.",
    },
    {
      question: "Should I use named or numeric HTML entities?",
      answer: "With modern UTF-8 you usually need no entities for accented letters, only to escape `& < > \" '`. Numeric forms work for every character; named forms are easier to read but exist only for a small set.",
    },
  ],
};
