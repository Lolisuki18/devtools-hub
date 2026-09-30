"use client";

import { TextDiffChecker } from "@/components/tools/text-diff/text-diff-checker";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "text-diff-checker")!;

export default function TextDiffCheckerPage() {
  return <TextDiffChecker icon={tool.icon} />;
}

