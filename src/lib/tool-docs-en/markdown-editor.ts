import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Live Markdown Editor (GitHub Flavored Markdown)",
  category: "Text",
  overview:
    "Markdown is an ultra-light markup language created by John Gruber so developers can write technical documentation quickly in readable plain text that still converts to clean HTML. The Verdbench Markdown Editor fully supports the GitHub Flavored Markdown (GFM) specification, including tables, task lists, syntax-highlighted code fences and advanced block quotes. It shows a smooth two-pane editor with live preview and real-time word and character counts.",
  features: [
    {
      title: "100% GitHub-compatible (GFM)",
      description:
        "Full support for GitHub's extensions: strikethrough (~~strike~~), column tables, task checkboxes (- [x]) and automatic URL linking.",
    },
    {
      title: "Syntax highlighting for 50+ languages",
      description:
        "Integrates highlight.js to detect the language of code blocks (```typescript, ```csharp, ```python...), so the README.md preview looks as real as on a GitHub repository.",
    },
    {
      title: "Split editor",
      description:
        "Smooth synchronised scrolling between the Markdown input and the HTML preview, quick formatting shortcuts, and a layout tuned for wide screens.",
    },
  ],
  cheatsheet: {
    title: "Common GitHub Flavored Markdown (GFM) syntax",
    description:
      "A handy reference for writing README.md files, API docs and project notes professionally:",
    headers: ["Element", "Markdown syntax", "Rendered result", "Usage note"],
    rows: [
      [
        "Headings",
        "# H1\n## H2\n### H3",
        "Level 1, 2, 3 headings",
        "Always put one space after the # characters.",
      ],
      [
        "Code block",
        "```typescript\nconst x: number = 42;\n```",
        "A code block with syntax highlighting",
        "Write the language name (ts, js, cs, py, sh) right after the 3 backticks.",
      ],
      [
        "Tables",
        "| Column 1 | Column 2 |\n| :--- | ---: |\n| Left | Right |",
        "A table with left / right alignment",
        "Use colons (:) in the separator row to align (:--- left, ---: right, :---: centre).",
      ],
      [
        "Task list",
        "- [x] Done\n- [ ] Not done",
        "Interactive checkboxes",
        "A lowercase or uppercase x inside the brackets marks it as done.",
      ],
      [
        "Alerts",
        "> [!NOTE]\n> Important information to note",
        "A highlighted blue/yellow callout box",
        "The newer GitHub Alerts syntax: [!NOTE], [!TIP], [!IMPORTANT], [!WARNING], [!CAUTION].",
      ],
    ],
  },
  faqs: [
    {
      question: "How do CommonMark and GitHub Flavored Markdown (GFM) differ?",
      answer:
        "CommonMark is a strict standardisation of the original Markdown syntax so that every compiler produces identical HTML. GFM is GitHub's extension of CommonMark, adding features developers need such as tables, task lists, strikethrough and automatic link detection.",
    },
    {
      question: "How do I add a line break in Markdown without starting a new paragraph?",
      answer:
        "In standard Markdown, to get a soft break (a <br> tag) instead of a new paragraph (a <p> tag) you have two options: (1) end the line with 2 spaces and press Enter; or (2) enable 'remark-breaks' (built into Verdbench), which lets a single Enter create a line break.",
    },
    {
      question: "Is my Markdown saved automatically if I close the browser by accident?",
      answer:
        "Yes. Verdbench saves a draft instantly to your browser's local storage. If you reload the page or close the tab by accident, everything you were writing is restored intact.",
    },
    {
      question: "Can I export the content to a .md or HTML file?",
      answer:
        "You can copy the Markdown text or the generated HTML in one click with the Copy button on the toolbar above.",
    },
  ],
};
