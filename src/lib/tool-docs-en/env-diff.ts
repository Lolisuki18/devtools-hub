import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: ".env Diff",
  category: "Data",
  overview:
    "When an app works on your machine but fails in another environment, the cause is often an environment variable that is missing or different between `.env.example`, `.env.staging` and `.env.production`. This tool reads two `.env` files by dotenv conventions and compares them variable by variable: which variables exist on only one side, which changed value, and which have a value on one side but are blank on the other. Because `.env` files usually hold secrets, values are masked by default, the table shows only variable names and statuses, and you can copy a list of names to paste into a ticket without exposing any value. Everything runs in your browser, nothing is stored and there is no share link.",
  features: [
    {
      title: "Compares by variable name, not by line order",
      description:
        "Line order, comments, blank lines, the `export` prefix and quote marks do not make two files differ. Each variable falls into one of four statuses: same, changed, added (only in B) or removed (only in A), and you can filter by status.",
    },
    {
      title: "Several environments in one table",
      description:
        "The Several environments mode takes 2 to 5 files (for example dev, staging and production), one column per environment. Each variable is sorted into same, different or missing, and a missing row says which environment lacks it. It is the quickest way to see which variable was added in only one place. Every input takes a dropped file or one chosen with the Open file button; the file is read in your browser and never uploaded.",
    },
    {
      title: "Make .env.example from .env",
      description:
        "The Make .env.example mode removes every value but keeps the names, `export`, comments, blank lines and order. A value that spans several lines, such as a private key, is removed whole, and no part of a value reaches the output. You can copy or download it. Comments are kept as they are, so the tool scans the result and warns (line numbers and kinds only) about private keys, tokens, JWTs, URLs with a password or commented-out secrets that still have a value; read it before you commit.",
    },
    {
      title: "Values are masked by default",
      description:
        "The value columns show the same dots whatever the length, so the length of a secret is not revealed either. Only when you click Show values does the content appear, with a reminder line that values are on screen.",
    },
    {
      title: "Catches secrets nobody filled in",
      description:
        "A variable that has a value on one side but is blank on the other is gathered into its own warning, because that is usually an API key or password forgotten when copying from `.env.example`.",
    },
    {
      title: "Variable expansion and syntax warnings",
      description:
        "Turn on expansion and `${HOST}` is replaced by its real value before comparing, so two files written differently but giving the same result count as the same. A malformed line, an unclosed quoted string, a variable declared twice or a reference to an undefined variable is reported with its line number in each file.",
    },
    {
      title: "Copy the variable names, without values",
      description:
        "The copy button builds a short list of the names that are only in A, only in B and different in value, which is safe to paste into a chat or a ticket.",
    },
  ],
  cheatsheet: {
    title: "How to read the result",
    description: "What each status means and what to do next:",
    headers: ["Status", "Meaning", "What to check"],
    rows: [
      ["Same", "The variable is in both files with the same value", "Usually nothing; hide it with the filter"],
      ["Changed", "The variable is in both but the value differs", "For URLs, ports and feature flags, check the difference is intended"],
      ["Added", "Only file B has this variable", "A new variable in the target environment; the template may be missing it"],
      ["Removed", "Only file A has this variable", "A variable missing from the target environment is a common cause of errors that happen only there"],
      ["Empty on one side", "A value in one file, blank in the other", "Often a key or password that was never filled in"],
    ],
  },
  faqs: [
    {
      question: "Are my values sent anywhere?",
      answer:
        "No. Reading and comparing run entirely in your browser, the content is not written to local storage and the tool has no share link. Even so, prefer test values, and rotate a key if you suspect it has been exposed anywhere.",
    },
    {
      question: "Why does the tool say two files that look different are the same?",
      answer:
        "It compares by variable, not by line, so order, comments, blank lines and quote marks make no difference. If you turn on expansion, values that use `${VAR}` are also replaced before comparing.",
    },
    {
      question: "How is a variable declared twice in one file handled?",
      answer:
        "The last declaration wins, like most dotenv libraries, and the tool adds a warning with the line number so you know.",
    },
    {
      question: "Can it compare JSON or YAML files?",
      answer:
        "No, it reads only the `KEY=value` format. To compare JSON use the JSON Diff tool, or convert the .env file to JSON with the .env ↔ JSON tool first.",
    },
  ],
};
