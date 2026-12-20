import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Regex Tester & Debugger",
  category: "Text",
  overview:
    "A regular expression (regex) is an extremely powerful tool for pattern matching, extracting data and validating string formats in nearly every modern programming language. The Verdbench Regex Tester lets developers try ECMAScript/JavaScript patterns in real time, visualise where matches fall, extract each capture group and test text replacement with reference variables ($1, $2), with a built-in library of real-world patterns.",
  features: [
    {
      title: "Real-time match highlighting",
      description:
        "Highlights each match directly in the sample text, with the exact start index, end index and length of the matched string.",
    },
    {
      title: "Capture group extraction",
      description:
        "Shows every named group and numbered group in detail, with a quick copy for each group's result.",
    },
    {
      title: "Full flag support",
      description:
        "Toggle the flags visually: g (global), i (case-insensitive), m (multiline), s (dotAll, so the dot also matches newlines), u (Unicode).",
    },
  ],
  cheatsheet: {
    title: "Special characters and tokens in regular expressions",
    description:
      "A quick reference to regex syntax from basic to advanced for developers:",
    headers: ["Token group", "Example syntax", "What it does", "Example match"],
    rows: [
      [
        "Character classes",
        "\\d, \\w, \\s, [a-z], [^0-9]",
        "\\d = digit (0-9), \\w = letter + digit + _, \\s = whitespace. [^...] = negation.",
        "\\d+ matches '2026', \\w+ matches 'dev_forge'",
      ],
      [
        "Quantifiers",
        "*, +, ?, {n}, {n,m}, *?",
        "* = 0 or more, + = 1 or more, ? = 0 or 1, *? = lazy mode.",
        "a{2,4} matches 'aa', 'aaa', 'aaaa'",
      ],
      [
        "Anchors",
        "^, $, \\b, \\B",
        "^ = start of line, $ = end of line, \\b = word boundary.",
        "^https: matches if the string starts with 'https:'",
      ],
      [
        "Lookaround",
        "(?=...), (?!...), (?<=...), (?<!...)",
        "Match a condition ahead or behind without consuming characters into the result.",
        "\\d+(?=USD) matches the number just before USD",
      ],
      [
        "Groups",
        "(abc), (?<name>abc), (?:abc)",
        "(...) = capture group, (?<name>...) = named group, (?:...) = non-capturing group.",
        "(?<year>\\d{4}) creates a group named 'year'",
      ],
    ],
  },
  faqs: [
    {
      question: "How do greedy and lazy matching differ?",
      answer:
        "By default, quantifiers (*, +, {n,m}) are greedy: they try to match the longest possible string. Adding a question mark '?' after them (for example *? or +?) makes them lazy: they stop at the first, shortest match. For example, on '<div>test</div>' the pattern /<.*>/ matches the whole string, but /<.*?>/ matches only '<div>'.",
    },
    {
      question: "How do lookahead and lookbehind assertions work?",
      answer:
        "Lookarounds are zero-width assertions. A positive lookahead (?=...) checks that the given substring follows. A negative lookahead (?!...) checks that it does NOT follow. Likewise a positive lookbehind (?<=...) and negative lookbehind (?<!...) check what comes before. They do not 'consume' characters into the match, which is very useful for extracting numeric values or checking strong passwords.",
    },
    {
      question: "What is ReDoS (regular expression denial of service)?",
      answer:
        "ReDoS happens when a regex with exponential complexity (usually from nesting unbounded repeating quantifiers such as (a+)+) meets a nearly matching input that forces the engine's backtracking to try millions of branches, tying up the server CPU. Verdbench runs the regex in a Web Worker in your own browser, so it is safe and does not freeze the main interface.",
    },
    {
      question: "What do the 'm' (multiline) and 's' (dotAll) flags do?",
      answer:
        "The 'm' flag makes the anchors ^ and $ match at the start and end of each line (the \\n line break) instead of only at the start and end of the whole string. The 's' (dotAll) flag lets the dot (.) match every character including the \\n newline, which the default dot cannot.",
    },
  ],
};
