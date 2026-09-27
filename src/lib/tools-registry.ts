import {
  Binary,
  FileJson2,
  FileText,
  GitCompareArrows,
  Regex,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory = "Data" | "Encoding" | "Text";

export interface ToolDefinition {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  category: ToolCategory;
  /** Digit shown as a ⌘-prefixed shortcut hint; also wired to a global Cmd/Ctrl+<digit> navigation shortcut. */
  shortcut: string;
  isNew?: boolean;
}

export const toolsRegistry: ToolDefinition[] = [
  {
    id: "json-formatter",
    title: "JSON Formatter & Validator",
    description:
      "Parse, validate, and explore raw JSON in a collapsible, color-coded tree view.",
    href: "/json-formatter",
    icon: FileJson2,
    category: "Data",
    shortcut: "1",
    isNew: true,
  },
  {
    id: "base64-url-encoder",
    title: "Base64 / URL Encoder & Decoder",
    description:
      "Encode or decode text between raw, Base64, and URL-encoded formats.",
    href: "/base64-url-encoder",
    icon: Binary,
    category: "Encoding",
    shortcut: "2",
  },
  {
    id: "markdown-editor",
    title: "Markdown Editor",
    description:
      "Write GitHub-flavored Markdown with a live, syntax-highlighted preview.",
    href: "/markdown-editor",
    icon: FileText,
    category: "Text",
    shortcut: "3",
  },
  {
    id: "regex-tester",
    title: "Regex Tester",
    description:
      "Test regular expressions against sample text with live match highlighting.",
    href: "/regex-tester",
    icon: Regex,
    category: "Text",
    shortcut: "4",
  },
  {
    id: "text-diff-checker",
    title: "Text Diff Checker",
    description:
      "Compare two blocks of text and highlight additions, removals, and changes.",
    href: "/text-diff-checker",
    icon: GitCompareArrows,
    category: "Text",
    shortcut: "5",
  },
];

export const toolCategories: ToolCategory[] = ["Data", "Encoding", "Text"];
