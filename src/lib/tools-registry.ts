import {
  Binary,
  FileJson2,
  FileText,
  GitCompareArrows,
  Regex,
  type LucideIcon,
} from "lucide-react";

export interface ToolDefinition {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

export const toolsRegistry: ToolDefinition[] = [
  {
    id: "json-formatter",
    title: "JSON Formatter & Validator",
    description:
      "Parse, validate, and explore raw JSON in a collapsible, color-coded tree view.",
    href: "/json-formatter",
    icon: FileJson2,
  },
  {
    id: "base64-url-encoder",
    title: "Base64 / URL Encoder & Decoder",
    description:
      "Encode or decode text between raw, Base64, and URL-encoded formats.",
    href: "/base64-url-encoder",
    icon: Binary,
  },
  {
    id: "markdown-editor",
    title: "Markdown Editor",
    description:
      "Write GitHub-flavored Markdown with a live, syntax-highlighted preview.",
    href: "/markdown-editor",
    icon: FileText,
  },
  {
    id: "regex-tester",
    title: "Regex Tester",
    description:
      "Test regular expressions against sample text with live match highlighting.",
    href: "/regex-tester",
    icon: Regex,
  },
  {
    id: "text-diff-checker",
    title: "Text Diff Checker",
    description:
      "Compare two blocks of text and highlight additions, removals, and changes.",
    href: "/text-diff-checker",
    icon: GitCompareArrows,
  },
];
