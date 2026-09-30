"use client";

import { MarkdownEditor } from "@/components/tools/markdown-editor/markdown-editor";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "markdown-editor")!;

export default function MarkdownEditorPage() {
  return (
    <div className="h-full">
      <MarkdownEditor icon={tool.icon} />
    </div>
  );
}
