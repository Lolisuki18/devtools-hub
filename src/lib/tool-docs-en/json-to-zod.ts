import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "JSON to Schema Validation (Zod & Yup)",
  category: "Data",
  overview:
    "Writing a validation schema by hand for every API response is repetitive, error-prone and slow. The Verdbench \"JSON to Validation Schema\" tool parses your JSON, infers the exact types and generates Zod or Yup schema code ready for your TypeScript project, 100% in the browser with no data uploaded to a server. It has smart inference: a string containing \"@\" automatically gets .email(), a URL starting with http/https gets .url(), an ISO 8601 string gets .datetime(), and a UUID v4 string gets .uuid(). It also offers an allOptional option to mark every field .optional() and a coerce option to use z.coerce.*.",
  features: [
    {
      title: "Instant Zod and Yup schemas",
      description:
        "Paste JSON and the Zod and Yup schemas appear at once, thanks to a 150ms debounce. Supports nested objects, arrays and all primitive JSON types.",
    },
    {
      title: "Smart string inference",
      description:
        "Detects and adds specialised validators automatically: .email() for email addresses, .url() for URLs, .datetime() for ISO 8601 strings and .uuid() for UUID v4, so no constraint is missed.",
    },
    {
      title: "Flexible configuration",
      description:
        "Name the schema as you like, turn on \"All optional\" to build a schema for partial updates (PATCH), or turn on \"Coerce types\" so the schema converts types itself (for example z.coerce.number() accepts the string \"42\").",
    },
    {
      title: "TypeScript type export",
      description:
        "The schema comes with an exported type using z.infer<> (Zod) or yup.InferType<> (Yup), giving you type safety without writing another line.",
    },
    {
      title: "100% client-side and private",
      description:
        "All parsing and code generation happens in your browser's memory. Sensitive JSON (tokens, personal data) never leaves your computer.",
    },
  ],
  cheatsheet: {
    title: "Zod vs Yup: which one to use",
    description:
      "Zod and Yup are both popular schema-validation libraries in the TypeScript ecosystem. A quick guide to choosing:",
    headers: ["Criterion", "Zod", "Yup", "Note"],
    rows: [
      [
        "TypeScript-first",
        "[check] Designed for TS",
        "[warn] Supports TS but not natively",
        "Zod infers types automatically, Yup needs InferType<>",
      ],
      [
        "Bundle size",
        "~14KB (gzip)",
        "~10KB (gzip)",
        "Yup is slightly lighter; both are small",
      ],
      [
        "React Hook Form",
        "[check] @hookform/resolvers/zod",
        "[check] @hookform/resolvers/yup",
        "Both are officially supported",
      ],
      [
        "Async validation",
        "[check] z.string().refine(async fn)",
        "[check] yup.string().test(async fn)",
        "Both support it",
      ],
      [
        "Transform / Coerce",
        "z.coerce.number()",
        "yup.number().transform(Number)",
        "Zod has the neater coerce API",
      ],
      [
        "Use when",
        "New TypeScript projects, tRPC, Next.js",
        "Older projects, Formik, already using Yup",
        "—",
      ],
    ],
  },
  faqs: [
    {
      question: "How does the tool generate a Zod schema for an array?",
      answer:
        "It takes the first element of the array to infer the item type, then generates z.array(<item type>). For example [1, 2, 3] → z.array(z.number().int()), and an empty array [] → z.array(z.unknown()). This is standard behaviour because JSON stores no type information.",
    },
    {
      question: "What does \"Coerce types\" mean in Zod?",
      answer:
        "z.coerce.number() calls Number() on the input before validating. That means \"42\" (a string) is accepted and turned into 42 (a number). It is very useful for form input or URL query strings, where every value starts as a string.",
    },
    {
      question: "Can the generated schema be used in production directly?",
      answer:
        "The generated schema is a good starting point, and all the basic types are correct. You should still consider more specific constraints such as .min(), .max() and .regex() for strings, or add .describe() to generate OpenAPI docs. Treat it as boilerplate that saves 80% of the time spent writing a schema.",
    },
    {
      question: "Why is an ISO date string inferred as z.string().datetime() rather than z.date()?",
      answer:
        "JSON has no native Date type: every date in JSON is serialised as a string (for example \"2024-01-15T10:30:00.000Z\"). z.string().datetime() validates the ISO 8601 format while keeping the value a string, matching how JSON carries data over an API. If you want z.date(), turn on \"Coerce types\" to use z.coerce.date().",
    },
    {
      question: "Can it handle deeply nested JSON?",
      answer:
        "Yes. The schema generator is recursive and walks the whole JSON tree. Each nested object is wrapped in its own z.object({}) with correct indentation, so the schema stays easy to read and edit.",
    },
  ],
};
