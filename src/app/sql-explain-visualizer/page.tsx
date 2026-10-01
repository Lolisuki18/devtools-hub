"use client";

import { SqlExplainVisualizer } from "@/components/tools/sql-explain/sql-explain";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { TOOL_DOCUMENTATION_MAP } from "@/lib/tool-docs-data";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

export default function SqlExplainVisualizerPage() {
  const tool = toolsRegistry.find((t) => t.id === "sql-explain-visualizer");
  const doc = TOOL_DOCUMENTATION_MAP["sql-explain-visualizer"];

  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <SqlExplainVisualizer icon={tool?.icon} />
      </div>
      {doc && <ToolDocumentation toolId="sql-explain-visualizer" {...doc} />}
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
