import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "JSON Schema Validator",
  category: "Data",
  overview:
    "JSON Schema describes the valid \"shape\" of a JSON document: which fields are required, of what type, within what range. This tool checks your data against a schema and lists every error with its exact path (for example `$.users[2].email`) and a plain explanation, instead of only returning \"invalid\". The validator is purpose-built, runs entirely in your browser and needs no `eval`, so it works under a strict Content-Security-Policy; your schema and data never leave your machine.",
  features: [
    {
      title: "Complete errors with paths",
      description:
        "Every violation is listed with the keyword that failed (`type`, `required`, `minimum`…) and a JSONPath-style path. Errors in the schema itself (such as a missing `$ref` or a bad regex) are reported too.",
    },
    {
      title: "Common keywords from draft-04 to 2020-12",
      description:
        "type, enum, const, properties, patternProperties, additionalProperties, required, items/prefixItems, contains, uniqueItems, min/max (length, number, items, properties), pattern, format, multipleOf, allOf/anyOf/oneOf/not, if/then/else, dependentRequired and internal `$ref` (`#/definitions/...`, `#/$defs/...`).",
    },
    {
      title: "Starter schema from data",
      description:
        "The \"Generate schema from data\" button infers types, required fields and array item shapes from a sample JSON so you can refine it. You can drop a .json file into the input and download the result report as JSON.",
    },
  ],
  cheatsheet: {
    title: "Common JSON Schema keywords",
    description: "The keywords you will meet most when describing data:",
    headers: ["Keyword", "Applies to", "Meaning"],
    rows: [
      ["type", "any value", "string, number, integer, boolean, object, array, null (or an array of types)"],
      ["required", "object", "List of properties that must be present"],
      ["properties / additionalProperties", "object", "Schema for each property; `false` forbids unknown properties"],
      ["items / minItems / uniqueItems", "array", "Item schema, minimum number of items, no duplicates"],
      ["minimum / maximum / multipleOf", "number", "Value range and multiples"],
      ["minLength / pattern / format", "string", "Length, regex, format (email, date-time, uuid…)"],
      ["enum / const", "any value", "Allow only a set of values (or exactly one)"],
      ["oneOf / anyOf / allOf / not", "any value", "Combine several sub-schemas"],
    ],
  },
  faqs: [
    {
      question: "Why not use Ajv?",
      answer:
        "Ajv compiles a schema into a function with `new Function`, which the Verdbench Content-Security-Policy (no `unsafe-eval`) forbids to protect you from malicious code. The validator here walks the schema directly, so it is safe and still covers most needs for checking configuration and API payloads.",
    },
    {
      question: "Is `format` enforced?",
      answer:
        "By the specification, `format` is only an annotation unless the validator turns assertion on. This tool checks the common formats (email, uri, date, time, date-time, uuid, ipv4, ipv6, hostname, regex, json-pointer) and ignores unknown ones rather than raising false errors.",
    },
    {
      question: "Is `$ref` to an external URL supported?",
      answer:
        "No. The tool runs fully offline, so it resolves only internal references within the same schema such as `#/definitions/address` or `#/$defs/address`. Bundle the schema before pasting it if it references other files.",
    },
    {
      question: "How is this different from the JSON → Zod tool?",
      answer:
        "JSON → Zod generates TypeScript code from sample data. This tool validates real data against a standard schema (JSON Schema), the kind used in OpenAPI, VS Code settings, GitHub Actions and more, so it suits debugging payloads and configuration files.",
    },
  ],
};
