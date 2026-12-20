import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: ".env ↔ JSON Converter",
  category: "Data",
  overview:
    "A `.env` file stores configuration as KEY=value, while JSON is what APIs, `appsettings.json` files and cloud secret managers usually use. This tool converts between the two following the dotenv conventions: it skips comment lines and understands the `export` prefix, single and double quotes, multi-line values (such as PEM keys) and `${VAR}` interpolation. For ASP.NET Core projects, names like `Logging__LogLevel__Default` can be rebuilt into nested objects. Everything runs in your browser and nothing is sent to a server.",
  features: [
    {
      title: "Reads .env by dotenv conventions",
      description:
        "Understands `export KEY=value`, spaces around `=`, whole-line and trailing comments (` # note`), single quotes (kept literally), double quotes (understanding `\\n`, `\\t`, `\\\"`) and values that span several lines. Lines with bad syntax, duplicated variables and unclosed quotes are reported with their line numbers.",
    },
    {
      title: "Variable interpolation",
      description:
        "When on, `${HOST}`, `$HOST` and `${HOST:-default}` are replaced by variables defined earlier in the same file. Values in single quotes are not interpolated, and `\\$` keeps a literal dollar sign. An undefined variable becomes an empty string with a warning. The tool never reads the real environment variables of your machine.",
    },
    {
      title: "Build nested objects from A__B",
      description:
        "ASP.NET Core and many other frameworks use two underscores for nesting (`ConnectionStrings__Default`) and array indexes (`Hosts__0`). Turn this option on to turn them into JSON objects and arrays; the reverse direction flattens objects back into exactly that form.",
    },
    {
      title: "Safe .env output",
      description:
        "When converting JSON to `.env`, names are upper-cased, invalid characters become `_`, and only values containing whitespace, `#`, quotes or `$` are quoted. Values containing `$` use single quotes so a reader does not interpolate them by mistake; reading the result back with this same tool always gives the original.",
    },
  ],
  cheatsheet: {
    title: "Supported dotenv syntax",
    description: "How the tool reads each kind of value in a `.env` file:",
    headers: ["Written as", "Value read", "Note"],
    rows: [
      ["KEY=value", "value", "Surrounding whitespace is trimmed; ` #` starts a trailing comment"],
      ["KEY=\"a # b\"", "a # b", "Inside double quotes, `#` and whitespace are kept"],
      ["KEY=\"x\\ny\"", "x, newline, y", "Only double quotes understand `\\n`, `\\t`, `\\\"`, `\\\\`"],
      ["KEY='x\\ny'", "x\\ny (verbatim)", "Single quotes keep every character, with no interpolation"],
      ["URL=${HOST}:80", "value of HOST + :80", "Needs \"Expand variables\" on; HOST must be defined above"],
      ["PORT=${P:-8080}", "8080 if P is not set", "The dotenv-expand default-value form"],
    ],
    codeSnippet: {
      title: "Example .env",
      code: "# Database\nDB_HOST=localhost\nDB_URL=\"postgres://${DB_HOST}:5432/app\"\nexport DEBUG=true # on during development",
    },
  },
  faqs: [
    {
      question: "Why are all values in the JSON strings?",
      answer:
        "A `.env` file has no data types: `PORT=3000` is just the string \"3000\", and the application converts it to a number when it reads it. Turn on \"Detect numbers, true/false, null\" if you want typed JSON; codes with leading zeros such as `007` are still kept as strings so no data is lost.",
    },
    {
      question: "Is the result identical to Node.js's dotenv library?",
      answer:
        "The tool follows the same conventions (comments, quotes, `export`, multi-line values, dotenv-expand style interpolation) but is not an implementation of any particular library, and libraries differ in small details. For an important file, test again with the exact library your project uses.",
    },
    {
      question: "Is it safe to paste real secrets here?",
      answer:
        "The content never leaves the browser, but the tool remembers your last input in your machine's local storage and the share button embeds the content in a link. Use the Clear saved data button in the sidebar afterwards, and do not share links made from real keys.",
    },
    {
      question: "How are nested objects and arrays written to .env?",
      answer:
        "They are flattened with two underscores: `{\"db\":{\"host\":\"x\"},\"tags\":[\"a\",\"b\"]}` becomes `DB__HOST=x`, `TAGS__0=a`, `TAGS__1=b`. Reading it back with the nesting option restores the original structure (key names will be upper-case if you turned on \"Upper-case names\").",
    },
  ],
};
