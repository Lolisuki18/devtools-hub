#!/usr/bin/env node
// Scaffolds a new tool end-to-end and registers it everywhere a tool must appear.
//
//   npm run new-tool -- --id slug-maker --vi "Tạo slug" --en "Slug Maker" \
//       --desc-vi "Mô tả ngắn" --desc-en "Short description" --category Text --icon Hash [--related json-formatter,regex-tester]
//
// Created:  page, component (+ strings dictionary), utils (+ unit test), docs skeleton.
// Updated:  tools-registry (TOOL_IDS + entry + icon import), translations (vi + en), tool-relations, tool-docs index,
//           share-schemas (validation of the tool's share-link state).
// The docs skeleton contains TODO markers; `npm test` fails until they are replaced with real content.
const fs = require("fs");
const path = require("path");

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}
function die(message) {
  console.error(`new-tool: ${message}`);
  process.exit(1);
}

const id = arg("id");
const titleVi = arg("vi");
const titleEn = arg("en");
const descVi = arg("desc-vi", "TODO: mô tả ngắn bằng tiếng Việt");
const descEn = arg("desc-en", "TODO: short English description");
const category = arg("category", "Data");
const icon = arg("icon", "Wrench");
const related = (arg("related", "") || "").split(",").map((s) => s.trim()).filter(Boolean);

if (!id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) die("--id must be kebab-case, e.g. slug-maker");
if (!titleVi || !titleEn) die('--vi "<Vietnamese title>" and --en "<English title>" are required');
if (!["Data", "Encoding", "Text", "Design", "Security", "AI"].includes(category)) die("--category must be Data|Encoding|Text|Design|Security|AI");
if (!/^[A-Z][A-Za-z0-9]*$/.test(icon)) die("--icon must be a lucide-react icon name, e.g. Wrench");

const pascal = id.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const camel = pascal[0].toLowerCase() + pascal.slice(1);
const q = (s) => JSON.stringify(s);

const read = (f) => fs.readFileSync(f, "utf8");
const write = (f, c) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, c, "utf8");
};
function insertBefore(file, marker, text) {
  const src = read(file);
  const i = src.indexOf(marker);
  if (i < 0) die(`marker ${marker} not found in ${file}`);
  const lineStart = src.lastIndexOf("\n", i) + 1;
  write(file, src.slice(0, lineStart) + text + src.slice(lineStart));
}

if (read("src/lib/tools-registry.ts").includes(`"${id}"`)) die(`tool "${id}" already exists`);

// ---- files -------------------------------------------------------------------------------------
write(
  `src/lib/${id}-utils.ts`,
  `export interface ${pascal}Result {\n  output: string;\n}\n\n/** TODO: replace with the real, pure (UI-free) logic of the tool. */\nexport function run${pascal}(input: string): ${pascal}Result {\n  return { output: input.trim() };\n}\n`
);

write(
  `src/lib/__tests__/${id}.test.ts`,
  `import { describe, expect, it } from "vitest";\nimport { run${pascal} } from "../${id}-utils";\n\ndescribe("${id}-utils", () => {\n  it("trims its input", () => {\n    expect(run${pascal}("  hello ").output).toBe("hello");\n  });\n});\n`
);

write(
  `src/components/tools/${id}/${id}.strings.ts`,
  `import { defineToolStrings } from "@/lib/i18n/tool-strings";\n\nexport const STRINGS = defineToolStrings(\n  {\n    title: ${q(titleVi)},\n    description: ${q(descVi)},\n    input: "Đầu vào",\n    output: "Kết quả",\n  },\n  {\n    title: ${q(titleEn)},\n    description: ${q(descEn)},\n    input: "Input",\n    output: "Output",\n  }\n);\n`
);

write(
  `src/components/tools/${id}/${id}.tsx`,
  `"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, type LucideIcon } from "lucide-react";

import { STRINGS } from "./${id}.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { run${pascal} } from "@/lib/${id}-utils";

interface ${pascal}Props {
  icon: LucideIcon;
}

export function ${pascal}({ icon }: ${pascal}Props) {
  const { dict } = useLanguage();
  const t = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [input, setInput] = useState("");
  const result = useMemo(() => run${pascal}(input), [input]);

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey=${q(id)}
            value={input}
            apply={(s) => {
              if (typeof s === "string") setInput(s);
            }}
          />
          <Button variant="outline" size="sm" onClick={() => copy(result.output)} className="gap-1.5">
            <Copy className="size-3.5" />
            <span className="hidden sm:inline">{dict.common.copy}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput("")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="hidden sm:inline">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={<span className="font-mono">{input.length}</span>}
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex min-h-[200px] flex-col gap-2">
          <label htmlFor="${id}-input" className="text-xs font-semibold text-foreground">{t.input}</label>
          <textarea
            id="${id}-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="min-h-0 flex-1 resize-none rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
          />
        </section>
        <section className="flex min-h-[200px] flex-col gap-2">
          <h3 className="text-xs font-semibold text-foreground">{t.output}</h3>
          <pre className="min-h-0 flex-1 overflow-auto rounded-lg border border-border/80 bg-muted/20 p-3 font-mono text-xs">{result.output}</pre>
        </section>
      </div>
    </ToolLayout>
  );
}
`
);

write(
  `src/app/${id}/page.tsx`,
  `"use client";

import { ${pascal} } from "@/components/tools/${id}/${id}";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/${id}";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === ${q(id)})!;

export default function ${pascal}Page() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <${pascal} icon={tool.icon} />
      </div>
      <ToolDocumentation toolId=${q(id)} {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
`
);

write(
  `src/app/${id}/layout.tsx`,
  `import { toolMetadata } from "@/lib/seo";

// Gives this tool its own title, description, canonical URL and social-share tags (its page is a client component, which cannot export metadata).
export const metadata = toolMetadata(${q(id)});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
`
);

write(
  `src/lib/tool-docs/${id}.ts`,
  `import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: ${q(`${titleVi} (${titleEn})`)},
  category: "TODO: Nhóm ... (${category})",
  overview: "TODO: tổng quan — công cụ giải quyết vấn đề gì và hoạt động ra sao.",
  features: [
    { title: "TODO: tính năng 1", description: "TODO: mô tả." },
    { title: "TODO: tính năng 2", description: "TODO: mô tả." },
    { title: "TODO: tính năng 3", description: "TODO: mô tả." },
  ],
  cheatsheet: {
    title: "TODO: bảng tra cứu",
    description: "TODO: mô tả bảng.",
    headers: ["TODO", "TODO"],
    rows: [["TODO", "TODO"]],
  },
  faqs: [
    { question: "TODO: câu hỏi 1?", answer: "TODO: trả lời." },
    { question: "TODO: câu hỏi 2?", answer: "TODO: trả lời." },
  ],
};
`
);

// ---- registrations -----------------------------------------------------------------------------
insertBefore("src/lib/tools-registry.ts", "// @new-tool-id", `  ${q(id)},\n`);
insertBefore(
  "src/lib/tools-registry.ts",
  "// @new-tool-entry",
  `  {\n    id: ${q(id)},\n    href: ${q("/" + id)},\n    icon: ${icon},\n    category: ${q(category)},\n  },\n`
);
let reg = read("src/lib/tools-registry.ts");
const importMatch = reg.match(/import \{([\s\S]*?)\} from "lucide-react";/);
if (importMatch && !new RegExp(`\\b${icon}\\b`).test(importMatch[1])) {
  reg = reg.replace(importMatch[0], importMatch[0].replace("  type LucideIcon,", `  ${icon},\n  type LucideIcon,`));
  write("src/lib/tools-registry.ts", reg);
}
insertBefore("src/lib/i18n/translations.ts", "// @new-tool-vi", `    ${q(id)}: {\n      title: ${q(titleVi)},\n      description:\n        ${q(descVi)},\n    },\n`);
insertBefore("src/lib/i18n/translations.ts", "// @new-tool-en", `    ${q(id)}: {\n      title: ${q(titleEn)},\n      description:\n        ${q(descEn)},\n    },\n`);
insertBefore(
  "src/lib/tool-relations.ts",
  "// @new-tool-relation",
  `  ${q(id)}: [${(related.length ? related : ["json-formatter"]).map(q).join(", ")}],\n`
);
insertBefore("src/lib/share-schemas.ts", "// @new-tool-schema", `  ${q(id)}: text,\n`);
insertBefore("src/lib/tool-docs/index.ts", "// @new-tool-import", `import { doc as ${camel} } from "./${id}";\n`);
insertBefore("src/lib/tool-docs/index.ts", "// @new-tool-doc", `  ${q(id)}: ${camel},\n`);

console.log(`Created tool "${id}". Next steps:
  1. Implement src/lib/${id}-utils.ts and its test, then the UI in src/components/tools/${id}/${id}.tsx
  2. Replace every TODO in src/lib/tool-docs/${id}.ts (npm test fails until you do)
  3. Optionally add reverse links in src/lib/tool-relations.ts, then run: npm run lint && npm test && npm run build`);
