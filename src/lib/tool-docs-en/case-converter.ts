import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Case Converter",
  category: "Text",
  overview:
    "Variable names, file names and config keys follow a different convention in each language: JavaScript uses `camelCase`, Python uses `snake_case`, CSS and URLs use `kebab-case`, constants use `CONSTANT_CASE`. This tool splits the input into words and joins them in 12 styles at once, so you only have to copy the one you need.",
  features: [
    {
      title: "Smart word-boundary detection",
      description:
        "Splits on spaces, `_`, `-`, `.`, `/`, on capital letters (`fooBar`) and on acronyms (`HTTPServerError` becomes `http`, `server`, `error`). Accented and Unicode letters are kept.",
    },
    {
      title: "Many lines at once",
      description: "Each line is converted on its own and blank lines are kept, so you can paste a whole list of column or field names and convert them in one go.",
    },
    {
      title: "12 styles side by side",
      description: "Shows camelCase, PascalCase, snake_case, CONSTANT_CASE, kebab-case, Train-Case, dot.case, path/case, Sentence case, Title Case, lowercase and UPPERCASE together, each with its own copy button.",
    },
  ],
  cheatsheet: {
    title: "Common naming conventions",
    description: "Which style is used where:",
    headers: ["Style", "Example", "Typically used for"],
    rows: [
      ["camelCase", "userProfileId", "Variables and functions in JavaScript, Java, Swift"],
      ["PascalCase", "UserProfileId", "Classes, React components, C# types"],
      ["snake_case", "user_profile_id", "Python, Ruby, SQL column names"],
      ["CONSTANT_CASE", "USER_PROFILE_ID", "Constants, environment variables"],
      ["kebab-case", "user-profile-id", "CSS classes, URLs, package names"],
    ],
  },
  faqs: [
    {
      question: "Why does `HTTPServer` not become `h-t-t-p-server`?",
      answer: "A run of capital letters is treated as one acronym. The last capital only starts a new word when a lowercase letter follows it, so `HTTPServer` is split into `http` and `server`.",
    },
    {
      question: "How are strings with numbers such as `parseV2Json` handled?",
      answer: "Letters and digits that touch stay in the same word (`v2`), while a capital letter after a digit or a lowercase letter opens a new word, giving `parse`, `v2`, `json`.",
    },
    {
      question: "Is my data sent anywhere?",
      answer: "No. All splitting and joining happens in your browser.",
    },
  ],
};
