"use client";

import { EmbeddingsSimilarity } from "@/components/tools/embeddings-similarity/embeddings-similarity";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { TOOL_DOCUMENTATION_MAP } from "@/lib/tool-docs-data";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

export default function EmbeddingsSimilarityPage() {
  const tool = toolsRegistry.find((t) => t.id === "embeddings-similarity");
  const doc = TOOL_DOCUMENTATION_MAP["embeddings-similarity"];

  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <EmbeddingsSimilarity icon={tool?.icon} />
      </div>
      {doc && <ToolDocumentation toolId="embeddings-similarity" {...doc} />}
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
