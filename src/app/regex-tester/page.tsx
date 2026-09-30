"use client";

import { RegexTester } from "@/components/tools/regex-tester/regex-tester";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "regex-tester")!;

export default function RegexTesterPage() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <RegexTester icon={tool.icon} />
    </div>
  );
}
