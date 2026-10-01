import {
  Binary,
  Code2,
  FileJson2,
  FileText,
  GitCompareArrows,
  KeyRound,
  Regex,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory = "Data" | "Encoding" | "Text";
export type ToolId =
  | "json-formatter"
  | "base64-url-encoder"
  | "markdown-editor"
  | "regex-tester"
  | "text-diff-checker"
  | "jwt-decoder"
  | "json-to-code"
  | "curl-to-code";

export interface ToolDefinition {
  id: ToolId;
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
    href: "/json-formatter",
    icon: FileJson2,
    category: "Data",
    shortcut: "1",
    isNew: true,
  },
  {
    id: "base64-url-encoder",
    href: "/base64-url-encoder",
    icon: Binary,
    category: "Encoding",
    shortcut: "2",
  },
  {
    id: "markdown-editor",
    href: "/markdown-editor",
    icon: FileText,
    category: "Text",
    shortcut: "3",
  },
  {
    id: "regex-tester",
    href: "/regex-tester",
    icon: Regex,
    category: "Text",
    shortcut: "4",
  },
  {
    id: "text-diff-checker",
    href: "/text-diff-checker",
    icon: GitCompareArrows,
    category: "Text",
    shortcut: "5",
  },
  {
    id: "jwt-decoder",
    href: "/jwt-decoder",
    icon: KeyRound,
    category: "Encoding",
    shortcut: "6",
    isNew: true,
  },
  {
    id: "json-to-code",
    href: "/json-to-code",
    icon: Code2,
    category: "Data",
    shortcut: "7",
    isNew: true,
  },
  {
    id: "curl-to-code",
    href: "/curl-to-code",
    icon: Terminal,
    category: "Data",
    shortcut: "8",
    isNew: true,
  },
];

export const toolCategories: ToolCategory[] = ["Data", "Encoding", "Text"];
