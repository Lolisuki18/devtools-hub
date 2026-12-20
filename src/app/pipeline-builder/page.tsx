"use client";

import { PipelineBuilder } from "@/components/tools/pipeline-builder/pipeline-builder";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/pipeline-builder";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "pipeline-builder")!;

export default function PipelineBuilderPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <PipelineBuilder icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="pipeline-builder" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
