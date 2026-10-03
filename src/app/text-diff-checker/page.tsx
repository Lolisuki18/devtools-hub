"use client";

import { TextDiffChecker } from "@/components/tools/text-diff/text-diff-checker";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/text-diff-checker";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "text-diff-checker")!;

export default function TextDiffCheckerPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <TextDiffChecker icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="text-diff-checker" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
