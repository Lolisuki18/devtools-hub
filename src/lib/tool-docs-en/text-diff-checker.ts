import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Text Diff Checker",
  category: "Text",
  overview:
    "Comparing two versions of a text (a text diff) is a core job in version control (Git), code review and checking legal documents. The Verdbench Text Diff Checker is built on Eugene Myers' diff algorithm (the foundation of the 'git diff' command), so you can compare two pieces of text or source code with exact precision. It supports a two-column split view or a unified view, and 3 levels of detail (by line, by word or by character).",
  features: [
    {
      title: "Exact Myers diff algorithm",
      description:
        "Finds the shortest edit script, detecting insertions, deletions and content changes optimally.",
    },
    {
      title: "3 levels of granularity",
      description:
        "Compare by line (best for code), by word (best for prose and articles) or by character (to find typos and punctuation mistakes).",
    },
    {
      title: "Smart filters and patch export",
      description:
        "Toggle ignoring whitespace and case sensitivity, and copy a standard Unified Diff to apply with git apply.",
    },
  ],
  cheatsheet: {
    title: "Diff display modes compared, with real uses",
    description:
      "How to pick the display mode that fits each text-analysis task:",
    headers: ["Display mode", "How to recognise it", "Best use", "Technical advantage"],
    rows: [
      [
        "Split view (two columns)",
        "Original on the left, modified on the right, with matching line numbers.",
        "Code review, comparing legal contracts, checking structure.",
        "Intuitive; easy to compare corresponding lines without losing your reading flow.",
      ],
      [
        "Unified view",
        "Shown in one column, deleted lines with a red (-), added lines with a green (+).",
        "Quick checks on a mobile screen, exporting a patch file for Git.",
        "Saves screen space and is compatible with the Linux/Git patch format.",
      ],
      [
        "Compare by line",
        "Marks a change if any part of the whole line differs.",
        "Software source code (Java, C#, TS, Python), YAML and JSON configs.",
        "Matches the line-based logic of source-control tools such as Git/SVN.",
      ],
      [
        "Compare by word/character",
        "Colours exactly the words or characters changed inside the line.",
        "Editing prose, fixing typos, checking changes in a hash or token string.",
        "Shows micro-level changes precisely without rescanning a whole long sentence.",
      ],
    ],
  },
  faqs: [
    {
      question: "How does Eugene Myers' diff algorithm work?",
      answer:
        "Published in 1986 by Eugene W. Myers, the algorithm turns comparing two sequences into finding the shortest path on an edit graph. Each move right is a deletion, each move down is an insertion and each diagonal move is two matching elements. It runs in O(ND) time, which is excellent for files that are very similar.",
    },
    {
      question: "What does the 'Ignore whitespace' option do?",
      answer:
        "When a project runs an automatic formatter (such as Prettier or ESLint), hundreds of lines can change indentation (2 spaces vs 4 spaces) without changing the program logic. 'Ignore whitespace' removes whitespace and tab changes so you can focus only on real logic changes.",
    },
    {
      question: "Can the Unified Diff copied from Verdbench be applied in Git?",
      answer:
        "Yes. The Unified Diff it copies follows the standard patch format closely. Save it to a file such as `changes.patch` and run `git apply changes.patch` in a terminal to apply the changes directly to your project.",
    },
    {
      question: "Is my text stored on a server?",
      answer:
        "No. The diff is computed 100% by plain JavaScript in your browser. Nothing is sent over the network, keeping internal documents and confidential commercial source code safe.",
    },
  ],
};
