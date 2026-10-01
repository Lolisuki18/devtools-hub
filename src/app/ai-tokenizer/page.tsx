"use client";

import { AITokenizer } from "@/components/tools/ai-tokenizer/ai-tokenizer";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { TOOL_DOCUMENTATION_MAP } from "@/lib/tool-docs-data";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

export default function AITokenizerPage() {
  const tool = toolsRegistry.find((t) => t.id === "ai-tokenizer");
  const doc = TOOL_DOCUMENTATION_MAP["ai-tokenizer"];

  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <AITokenizer icon={tool?.icon} />
      </div>
      {doc && <ToolDocumentation toolId="ai-tokenizer" {...doc} />}
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
