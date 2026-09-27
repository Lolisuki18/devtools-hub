import {
  Binary,
  FileJson2,
  FileText,
  GitCompareArrows,
  Regex,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory = "Data" | "Encoding" | "Text";
export type ToolId =
  | "json-formatter"
  | "base64-url-encoder"
  | "markdown-editor"
  | "regex-tester"
  | "text-diff-checker";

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
];

export const toolCategories: ToolCategory[] = ["Data", "Encoding", "Text"];
