import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Structural JSON Diff",
  category: "Data",
  overview:
    "Comparing two JSON documents with a line-based diff tool is noisy: change the key order or reformat the whitespace and every line is flagged. This tool parses both documents and compares them structurally: each key, each value, each array element, and lists the exact JSONPath-style path (`$.scripts.test`, `$.tags[2]`) of every change (added, removed, modified). It is ideal for comparing API responses between two versions, config files or test snapshots.",
  features: [
    {
      title: "Ignores key order and formatting",
      description:
        "`{\"a\":1,\"b\":2}` and `{ \"b\": 2, \"a\": 1 }` are treated as identical. Only real changes to the data are reported.",
    },
    {
      title: "Exact path for every change",
      description:
        "Each result row has an Added / Removed / Modified badge, the full path and the before → after values in distinct colours. Keys with special characters are written as `$[\"a-b\"]`.",
    },
    {
      title: "Two array comparison modes",
      description:
        "\"By position\" compares elements with the same index; \"Ignore order\" treats arrays as sets so `[1,2,3]` and `[3,2,1]` are equal. If one side is not valid JSON, the tool says which side and shows the error.",
    },
  ],
  cheatsheet: {
    title: "Reading change paths",
    description: "Paths use JSONPath-like syntax, starting from the root `$`:",
    headers: ["Path", "Meaning", "Example"],
    rows: [
      ["$.name", "Key `name` at the root", "{\"name\":\"a\"}"],
      ["$.user.email", "A nested key", "{\"user\":{\"email\":\"…\"}}"],
      ["$.tags[2]", "The 3rd element (index 2) of an array", "{\"tags\":[\"a\",\"b\",\"c\"]}"],
      ["$[\"a-b\"]", "A key containing non-identifier characters", "{\"a-b\":1}"],
    ],
  },
  faqs: [
    {
      question: "When should I use the \"Ignore order\" array mode?",
      answer:
        "When order carries no meaning, for example lists of tags, permissions or API results with no guaranteed order. For data where order matters (sequential steps, coordinates), keep \"By position\". In ignore-order mode elements are matched by content, so the index in the path is only a hint.",
    },
    {
      question: "How is this different from the Text Diff tool?",
      answer:
        "Text Diff compares by line, word or character, so it is sensitive to formatting and key order; this tool understands the JSON structure and reports only differences in the data. Use Text Diff when the raw text matters, and JSON Diff when the meaning of the data matters.",
    },
    {
      question: "Are 1 and 1.0 treated as different?",
      answer:
        "No. JSON does not distinguish integers from floats; both parse to the same number and are treated as equal. The string \"1\" and the number 1 are different types, so that is reported as a change.",
    },
  ],
};
