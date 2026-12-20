import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Text Pipeline",
  category: "Data",
  overview:
    "Many everyday jobs need a few steps in a row: decode Base64, then format the JSON, then turn it into YAML. Doing each step in a different tool means copying and pasting back and forth. This tool lets you line the steps up as a pipeline, paste the input once and see the result of every step right below it. Each step is a plain text-to-text function that runs 100% in your browser, and no code you type is ever run.",
  features: [
    {
      title: "See the result of every step",
      description:
        "Each step shows its own result under its name. When a step fails, it reports the error in your language, the steps after it are marked as skipped, and you can see exactly where the pipeline broke.",
    },
    {
      title: "25 ready-made steps",
      description:
        "Encoding (Base64, URL, HTML entities, \\uXXXX), data (format and minify JSON, JSON ↔ YAML, read the header or payload of a JWT) and text (trim, remove empty lines, remove duplicate lines, sort, reverse, upper and lower case, camelCase, snake_case, kebab-case, slug).",
    },
    {
      title: "Presets and saved pipelines",
      description:
        "Four presets get you started (read a JWT payload, Base64 to pretty JSON, URL to JSON to YAML, clean up a list). A pipeline you use often can be saved by name, up to 20, in this browser next to the data of the other tools.",
    },
    {
      title: "Reorder with buttons, labelled for screen readers",
      description:
        "Every step has up, down and remove buttons, and each button is read together with the step name. A pipeline holds at most 12 steps so the result stays easy to follow.",
    },
    {
      title: "Share, and receive from other tools",
      description:
        "The Share button puts both the input and the list of steps into one link (the data sits after the # and is not sent to any server). Text sent from the Open in… menu of another tool lands in the input box.",
    },
  ],
  cheatsheet: {
    title: "The steps and what they do",
    description: "Each step takes the text from the step before and returns new text:",
    headers: ["Step", "What it does", "Example"],
    rows: [
      ["Base64 → text", "Decodes, accepting URL-safe Base64 and a missing =", "`eyJhIjoxfQ` → `{\"a\":1}`"],
      ["URL decode", "Turns %XX sequences back into characters", "`a%20b` → `a b`"],
      ["JWT → payload", "Takes the middle part of a token, decodes it and formats the JSON (a Bearer prefix is accepted)", "`xxx.eyJz….yyy` → `{ \"sub\": … }`"],
      ["JSON → YAML", "Converts the data format", "`{\"a\":[1,2]}` → `a:` and `- 1`"],
      ["Remove duplicate lines", "Keeps the first occurrence of every line", "`b a b` (one word per line) → `b a`"],
      ["Make a slug", "Strips accents and joins words with hyphens", "`Xin chào Thế Giới` → `xin-chao-the-gioi`"],
    ],
  },
  faqs: [
    {
      question: "Is my data sent anywhere?",
      answer:
        "No. Every step is a function that runs in your browser and there are no network requests. Your input is remembered only in this browser (and in the history if you leave it on), and the Clear saved data button in the sidebar also removes saved pipelines.",
    },
    {
      question: "Why a separate pipeline tool when there is already an Open in… menu?",
      answer:
        "Open in… moves the text to another tool to do one job, while a pipeline does several jobs in a row without leaving the page and shows the intermediate results too. Use a pipeline for repeated work, and the dedicated tool when you need its deeper options.",
    },
    {
      question: "Can it run my own code or expression?",
      answer:
        "No, on purpose. Only the fixed steps in the list exist, so a share link or a saved pipeline can never run unknown code on your machine.",
    },
  ],
};
