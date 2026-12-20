import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "JSON ↔ YAML ↔ TOML Converter",
  category: "Data",
  overview:
    "JSON, YAML and TOML all describe structured data but each has its own role: JSON for APIs, YAML for infrastructure configuration (Kubernetes, GitHub Actions, Docker Compose) and TOML for application configuration (Cargo, pyproject.toml). Converting between them easily goes wrong on indentation or quotes. This tool parses the input with the `yaml` and `smol-toml` libraries and writes the target format, 100% in the browser, so configuration containing sensitive values is never sent anywhere.",
  features: [
    {
      title: "Six-way conversion",
      description:
        "Pick any source and target among JSON, YAML and TOML. The \"Swap\" button exchanges the two formats and turns the current output into the new input.",
    },
    {
      title: "Clear errors, no corrupted data",
      description:
        "Syntax errors are shown with the parser's message. For TOML, the tool warns explicitly when it meets a `null` value or when the root is not an object, since TOML cannot represent either.",
    },
    {
      title: "Indentation, copy and download",
      description:
        "Choose 2 or 4 spaces of indentation, copy the result or download it with the right extension (.json, .yaml, .toml). The configuration can be shared through a link.",
    },
  ],
  cheatsheet: {
    title: "Quick comparison of the three formats",
    description: "The differences that most often cause errors when converting back and forth:",
    headers: ["Feature", "JSON", "YAML", "TOML"],
    rows: [
      ["Comments", "No", "Yes (#)", "Yes (#)"],
      ["Null value", "null", "null / ~", "Not supported"],
      ["Date-time type", "String", "Yes (timestamp)", "Yes (native)"],
      ["Root is an array", "Allowed", "Allowed", "No (must be a table)"],
      ["Significant indentation", "No", "Yes", "No"],
    ],
  },
  faqs: [
    {
      question: "Are comments in YAML/TOML kept when converting to JSON?",
      answer:
        "No. JSON has no notion of comments, so every comment is dropped on conversion, and converting back from JSON cannot restore them. Keep the original if the comments matter.",
    },
    {
      question: "Why does converting to TOML report a null error?",
      answer:
        "The TOML specification has no null type. Remove that key from the data, or replace it with an empty string or a suitable default before converting.",
    },
    {
      question: "How are dates and times in TOML/YAML converted to JSON?",
      answer:
        "JSON has no date-time type, so the tool converts them to ISO 8601 strings (for example 2024-01-02T03:04:05.000Z). Integers too large to be exact in JSON are kept as strings.",
    },
  ],
};
