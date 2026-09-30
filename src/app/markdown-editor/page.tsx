"use client";

import { MarkdownEditor } from "@/components/tools/markdown-editor/markdown-editor";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "markdown-editor")!;

export default function MarkdownEditorPage() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <MarkdownEditor icon={tool.icon} />
    </div>
  );
}
