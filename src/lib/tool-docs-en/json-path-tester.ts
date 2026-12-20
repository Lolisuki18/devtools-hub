import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "JSONPath Tester",
  category: "Data",
  overview:
    "JSONPath is a query language for JSON, like XPath for XML: an expression such as `$.store.book[?(@.price < 10)].title` returns every book title cheaper than 10. This tool evaluates the expression as you type and shows each result with its full path in the document, which is handy for writing and debugging queries for APIs, `jq` alternatives, test tools or configuration.",
  features: [
    {
      title: "The common JSONPath syntax, in full",
      description:
        "Supports `$`, `.name`, `['name']`, negative indexes `[-1]`, the wildcard `*`, unions `[0,2]` or `['a','b']`, slices `[1:4]`, `[::2]`, `[::-1]` and recursive descent `..` through every nesting level.",
    },
    {
      title: "Filters with operators and logic",
      description:
        "`[?(@.price < 10 && @.category == 'fiction')]` supports `== != < <= > >=`, regex matching `=~ /pattern/i`, `&&`, `||`, `!`, parentheses and references back to the root with `$`. A bare path such as `[?(@.isbn)]` means \"has this property\".",
    },
    {
      title: "Normalised path for each result",
      description: "Each result shows a path such as `$['store']['book'][2]['title']` so you know exactly where it sits, with a button to copy that value and another to copy everything.",
    },
    {
      title: "Clear errors, no eval",
      description: "An invalid expression reports the reason and the position of the error. The evaluator is hand-written, using no `eval` or `new Function`, so it is safe under a Content-Security-Policy, and it caps results at 10,000 to avoid freezing the browser.",
    },
  ],
  cheatsheet: {
    title: "Common JSONPath syntax",
    description: "Frequently used expressions, evaluated on the same document:",
    headers: ["Expression", "Meaning"],
    rows: [
      ["$.store.book[0]", "The first element of the book array"],
      ["$.store.book[-1]", "The last element"],
      ["$.store.book[*].author", "The author of every book"],
      ["$..price", "Every price field at any level"],
      ["$.store.book[1:3]", "The elements at index 1 and 2"],
      ["$.store.book[?(@.price < 10)]", "Books priced under 10"],
      ["$..book[?(@.isbn)]", "Books that have an isbn property"],
    ],
  },
  faqs: [
    {
      question: "Is there a single JSONPath standard?",
      answer:
        "Yes, RFC 9535 standardised JSONPath in 2024, but many older libraries still differ in details such as filters or result order. This tool follows the common Goessner approach and RFC 9535, so results may differ slightly from the library you use; test on the real library when you need to be certain.",
    },
    {
      question: "Why does my query return nothing?",
      answer:
        "Check that the property name has the right case, and that a property containing spaces or special characters is written as `['key name']`. For filters, put `$..` or `[*]` before `[?(...)]` so the filter applies to the child elements.",
    },
    {
      question: "Are functions such as `length()` or `match()` supported?",
      answer: "Yes, per RFC 9535: `length(@.x)` (string length in characters, array or object size), `count(@.*)` (count nodes), `match(@.x, 'pattern')` (whole-string match), `search(@.x, 'pattern')` (partial match) and `value(@.x)`. For example: `$.book[?length(@.title) > 20 && search(@.author, '^J')]`. Regex patterns use JavaScript syntax and are limited to 200 characters.",
    },
  ],
};
