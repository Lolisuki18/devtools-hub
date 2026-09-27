"use client";

import { ToolPlaceholder } from "@/components/tools/tool-placeholder";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "text-diff-checker")!;

export default function TextDiffCheckerPage() {
  return <ToolPlaceholder toolId={tool.id} icon={tool.icon} />;
}
