import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "fetch to cURL",
  category: "Data",
  overview:
    "Paste a fetch() call from your code or from DevTools (Copy as fetch) and get the equivalent cURL command to run in a terminal, attach to a bug report or send to a colleague. The tool reads literal values with its own parser and never runs the code you paste, so it is safe to paste unfamiliar code. Everything runs in your browser. The reverse direction (cURL to code) is in the cURL to Code tool.",
  features: [
    {
      title: "Reads common fetch forms",
      description: "Single-quoted, double-quoted or backtick strings, unquoted keys, trailing commas, comments, `await`, `window.fetch`, string joining with `+` and a trailing `.then()` are all accepted.",
    },
    {
      title: "JSON body, form and Headers",
      description: "`JSON.stringify({...})` becomes a compact JSON string, `new URLSearchParams({...})` becomes `a=1&b=2` with a Content-Type header, and `new Headers([...])` becomes -H arguments.",
    },
    {
      title: "Shell-safe quoting",
      description: "Every argument is wrapped in single quotes and inner single quotes are escaped POSIX-style (`'\\''`), so it pastes straight into bash or zsh intact. On PowerShell use `curl.exe` and check the quotes again.",
    },
    {
      title: "Clear errors instead of guesses",
      description: "Variables, function calls and template literals with `${...}` have unknown values, so the tool points out where to substitute a real value. Options with no cURL equivalent (mode, credentials, cache...) are listed instead of silently dropped.",
    },
  ],
  cheatsheet: {
    title: "fetch() to cURL",
    description: "How each part of fetch is converted.",
    headers: ["fetch", "cURL", "Note"],
    rows: [
      ["method: \"POST\"", "-X POST", "A GET without a body does not print -X"],
      ["headers: { A: \"b\" }", "-H 'A: b'", "One argument per header"],
      ["body: \"...\"", "--data-raw '...'", "Kept as is, with no special handling of @ or other characters"],
      ["JSON.stringify(obj)", "--data-raw '{\"a\":1}'", "Compact one-line JSON"],
      ["new URLSearchParams({...})", "--data-raw 'a=1&b=2'", "Adds the form Content-Type if missing"],
      ["credentials / mode / cache", "(ignored)", "No cURL equivalent; listed in the output"],
    ],
  },
  faqs: [
    {
      question: "Why does the tool not run fetch to get variable values?",
      answer: "Running code pasted from elsewhere is risky, and the page's security policy forbids eval anyway. The parser reads literal values only. For variables or functions, replace them with real values and paste again.",
    },
    {
      question: "What if I paste a command from DevTools (Copy as fetch)?",
      answer: "It works right away. Options such as referrer, mode and credentials are listed as ignored, while the URL, method, headers and body are converted to cURL.",
    },
    {
      question: "Are cookies kept?",
      answer: "If you set a Cookie header manually, yes, because it is an ordinary header. The browser attaches cookies itself when credentials is include, but that value is not in the fetch call, so you need to add `-b 'name=value'` by hand.",
    },
  ],
};
