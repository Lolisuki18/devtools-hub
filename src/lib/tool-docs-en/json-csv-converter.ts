import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "JSON ↔ CSV Converter",
  category: "Data",
  overview:
    "CSV is the most common spreadsheet exchange format (Excel, Google Sheets, database exports), while JSON is the format of APIs. This tool converts both ways: a JSON array of objects into a CSV table, and CSV back into a JSON array. It handles the things that usually break a hand-made conversion: cells containing commas or quotes, line breaks inside a cell, delimiters other than a comma (Vietnamese-locale Excel often exports `;`), files with a BOM, and nested data. Everything runs in your browser, so the data never leaves your machine.",
  features: [
    {
      title: "RFC 4180 quoting",
      description:
        "A cell that contains the delimiter, a double quote, a line break or leading/trailing whitespace is wrapped in double quotes and any inner `\"` is doubled. When reading CSV, the parser understands multi-line cells, CRLF and the BOM of files saved from Excel.",
    },
    {
      title: "Automatic delimiter detection",
      description:
        "When converting CSV to JSON, choose \"Auto\" and the tool counts `,` `;` Tab and `|` on the first line (ignoring anything inside quotes) and uses the most frequent one. The status bar shows which delimiter was used.",
    },
    {
      title: "Nested data in both directions",
      description:
        "From JSON to CSV, nested objects and arrays are flattened into columns such as `address.street` and `tags.0`. The reverse direction rebuilds the objects and arrays from those columns, so a document that goes through CSV and back keeps its structure.",
    },
    {
      title: "Careful type detection",
      description:
        "The type-detection option converts only unambiguous values: numbers, `true`/`false` and `null`. Codes with leading zeros (`007`) and digit strings longer than JavaScript's safe integer range are kept as strings so no data is lost.",
    },
  ],
  cheatsheet: {
    title: "Conversion rules",
    description: "How each kind of JSON value is written into a CSV cell:",
    headers: ["JSON value", "CSV cell", "Note"],
    rows: [
      ["\"text\"", "text", "Wrapped in double quotes if it contains the delimiter, a quote or a line break"],
      ["42, true", "42, true", "Written as text; the reverse direction needs \"Detect numbers, true/false, null\" turned on"],
      ["null or a missing key", "(empty cell)", "The two cannot be told apart after a trip through CSV"],
      ["{ \"a\": { \"b\": 1 } }", "column a.b = 1", "With \"Flatten\" off, the whole object sits in one cell as JSON"],
      ["[\"x\", \"y\"]", "column 0 = x, column 1 = y", "Becomes tags.0, tags.1; an empty array becomes the text []"],
    ],
    codeSnippet: {
      title: "Conversion example",
      code: "id,name,address.street\n1,An,1 Le Loi\n2,\"Binh, Tran\",2 Tran Phu",
    },
  },
  faqs: [
    {
      question: "Why does Excel show broken Vietnamese when I open the downloaded CSV?",
      answer:
        "Excel guesses the encoding of a CSV file and often guesses wrong when there is no BOM. The simple fix is Data → From Text/CSV in Excel and choosing UTF-8, or pasting the content into Google Sheets. This tool always writes UTF-8 and reads UTF-8 files with a BOM.",
    },
    {
      question: "Why are my columns misaligned when my CSV has commas in the data?",
      answer:
        "A valid CSV file must wrap a cell that contains a comma in double quotes (`\"Smith, Anna\"`). If the source does not, no tool can guess the column boundaries correctly. Export again with another delimiter such as `;` or Tab and choose that delimiter here.",
    },
    {
      question: "How are arrays of arrays and arrays of plain values handled?",
      answer:
        "A single object is treated as a table with one row. An array of plain values (numbers, strings) makes one column named `value`. Arrays nested inside objects are spread into indexed columns when \"Flatten\" is on.",
    },
    {
      question: "Can it handle large files?",
      answer:
        "Everything is processed in the browser's memory, so files of tens of megabytes can be slow. This is a tool for medium-sized data; for very large files use a command-line tool such as `jq` or `csvkit`.",
    },
  ],
};
