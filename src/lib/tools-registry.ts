import {
  Activity,
  ArrowRightLeft,
  Atom,
  Binary,
  CalendarCog,
  BrainCircuit,
  Calculator,
  Clock,
  Code2,
  Container,
  Contrast,
  Database,
  FileDiff,
  FileJson2,
  FileLock,
  FileText,
  Fingerprint,
  GitCompareArrows,
  Globe,
  Image,
  ImageDown,
  KeyRound,
  Link,
  Network,
  Paintbrush,
  Palette,
  Regex,
  Ruler,
  ScanText,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Timer,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory = "Data" | "Encoding" | "Text" | "Design" | "Security" | "AI";
/** Every tool id. Add new tools here (the `new-tool` script does it for you) — ToolId is derived from this list. */
export const TOOL_IDS = [
  "json-formatter",
  "base64-url-encoder",
  "markdown-editor",
  "regex-tester",
  "text-diff-checker",
  "jwt-decoder",
  "json-to-code",
  "curl-to-code",
  "uuid-hash-generator",
  "json-to-zod",
  "shadcn-theme",
  "framer-spring",
  "css-to-tailwind",
  "cron-visualizer",
  "svg-to-tsx",
  "open-graph-previewer",
  "docker-to-compose",
  "csp-builder",
  "ef-core-to-sql",
  "embeddings-similarity",
  "ai-tokenizer",
  "image-ocr",
  "sql-explain-visualizer",
  "jwt-security-audit",
  "db-pk-calculator",
  "pqc-playground",
  "timestamp-converter",
  "contrast-checker",
  "data-format-converter",
  "image-compressor",
  "http-reference",
  "url-parser",
  "json-diff",
  "unit-converter",
  "cron-generator",
  "chmod-calculator",
  // @new-tool-id
] as const;

export type ToolId = (typeof TOOL_IDS)[number];

export interface ToolDefinition {
  id: ToolId;
  href: string;
  icon: LucideIcon;
  category: ToolCategory;
  /** Digit shown as a ⌘-prefixed shortcut hint (1-9, 0); also wired to a global Cmd/Ctrl+<digit> navigation shortcut. */
  shortcut?: string;
  isNew?: boolean;
}

export const toolsRegistry: ToolDefinition[] = [
  // 1. Nhóm Dữ liệu (Data - 7 công cụ)
  {
    id: "json-formatter",
    href: "/json-formatter",
    icon: FileJson2,
    category: "Data",
    shortcut: "1",
    isNew: true,
  },
  {
    id: "json-to-code",
    href: "/json-to-code",
    icon: Code2,
    category: "Data",
    shortcut: "2",
    isNew: true,
  },
  {
    id: "curl-to-code",
    href: "/curl-to-code",
    icon: Terminal,
    category: "Data",
    shortcut: "3",
    isNew: true,
  },
  {
    id: "uuid-hash-generator",
    href: "/uuid-hash-generator",
    icon: Fingerprint,
    category: "Data",
    shortcut: "4",
    isNew: true,
  },
  {
    id: "json-to-zod",
    href: "/json-to-zod",
    icon: ShieldCheck,
    category: "Data",
    shortcut: "5",
    isNew: true,
  },
  {
    id: "cron-visualizer",
    href: "/cron-visualizer",
    icon: Clock,
    category: "Data",
    isNew: true,
  },
  {
    id: "docker-to-compose",
    href: "/docker-run-to-compose",
    icon: Container,
    category: "Data",
    isNew: true,
  },
  {
    id: "ef-core-to-sql",
    href: "/ef-core-to-sql",
    icon: Database,
    category: "Data",
    isNew: true,
  },
  {
    id: "sql-explain-visualizer",
    href: "/sql-explain-visualizer",
    icon: Network,
    category: "Data",
    isNew: true,
  },
  {
    id: "db-pk-calculator",
    href: "/db-pk-calculator",
    icon: Database,
    category: "Data",
    isNew: true,
  },

  // 2. Nhóm Mã hóa (Encoding - 2 công cụ)
  {
    id: "base64-url-encoder",
    href: "/base64-url-encoder",
    icon: Binary,
    category: "Encoding",
    shortcut: "6",
  },
  {
    id: "jwt-decoder",
    href: "/jwt-decoder",
    icon: KeyRound,
    category: "Encoding",
    shortcut: "7",
    isNew: true,
  },

  // 3. Nhóm Văn bản (Text - 4 công cụ)
  {
    id: "markdown-editor",
    href: "/markdown-editor",
    icon: FileText,
    category: "Text",
    shortcut: "8",
  },
  {
    id: "regex-tester",
    href: "/regex-tester",
    icon: Regex,
    category: "Text",
    shortcut: "9",
  },
  {
    id: "text-diff-checker",
    href: "/text-diff-checker",
    icon: GitCompareArrows,
    category: "Text",
    shortcut: "0",
  },
  {
    id: "open-graph-previewer",
    href: "/open-graph-previewer",
    icon: Share2,
    category: "Text",
    isNew: true,
  },

  // 4. Nhóm Thiết kế (Design - 4 công cụ)
  {
    id: "shadcn-theme",
    href: "/shadcn-theme-builder",
    icon: Palette,
    category: "Design",
    isNew: true,
  },
  {
    id: "framer-spring",
    href: "/framer-motion-visualizer",
    icon: Activity,
    category: "Design",
    isNew: true,
  },
  {
    id: "css-to-tailwind",
    href: "/css-to-tailwind",
    icon: Paintbrush,
    category: "Design",
    isNew: true,
  },
  {
    id: "svg-to-tsx",
    href: "/svg-to-tsx",
    icon: Image,
    category: "Design",
    isNew: true,
  },

  // 5. Nhóm Bảo mật (Security - 1 công cụ)
  {
    id: "csp-builder",
    href: "/csp-builder",
    icon: ShieldAlert,
    category: "Security",
    isNew: true,
  },
  {
    id: "jwt-security-audit",
    href: "/jwt-security-audit",
    icon: ShieldCheck,
    category: "Security",
    isNew: true,
  },
  {
    id: "pqc-playground",
    href: "/pqc-playground",
    icon: Atom,
    category: "Security",
    isNew: true,
  },

  // 6. Nhóm Trí tuệ nhân tạo (AI - 2 công cụ)
  {
    id: "embeddings-similarity",
    href: "/embeddings-similarity",
    icon: BrainCircuit,
    category: "AI",
    isNew: true,
  },
  {
    id: "ai-tokenizer",
    href: "/ai-tokenizer",
    icon: Calculator,
    category: "AI",
    isNew: true,
  },
  {
    id: "image-ocr",
    href: "/image-ocr",
    icon: ScanText,
    category: "AI",
    isNew: true,
  },

  // Bổ sung v1.2.0
  {
    id: "timestamp-converter",
    href: "/timestamp-converter",
    icon: Timer,
    category: "Data",
    isNew: true,
  },
  {
    id: "data-format-converter",
    href: "/data-format-converter",
    icon: ArrowRightLeft,
    category: "Data",
    isNew: true,
  },
  {
    id: "http-reference",
    href: "/http-reference",
    icon: Globe,
    category: "Data",
    isNew: true,
  },
  {
    id: "contrast-checker",
    href: "/contrast-checker",
    icon: Contrast,
    category: "Design",
    isNew: true,
  },
  {
    id: "image-compressor",
    href: "/image-compressor",
    icon: ImageDown,
    category: "Design",
    isNew: true,
  },
  {
    id: "json-diff",
    href: "/json-diff",
    icon: FileDiff,
    category: "Data",
    isNew: true,
  },
  {
    id: "unit-converter",
    href: "/unit-converter",
    icon: Ruler,
    category: "Data",
    isNew: true,
  },
  {
    id: "cron-generator",
    href: "/cron-generator",
    icon: CalendarCog,
    category: "Data",
    isNew: true,
  },
  {
    id: "url-parser",
    href: "/url-parser",
    icon: Link,
    category: "Text",
    isNew: true,
  },
  {
    id: "chmod-calculator",
    href: "/chmod-calculator",
    icon: FileLock,
    category: "Security",
    isNew: true,
  },
  // @new-tool-entry
];

export const toolCategories: ToolCategory[] = ["Data", "Encoding", "Text", "Design", "Security", "AI"];
