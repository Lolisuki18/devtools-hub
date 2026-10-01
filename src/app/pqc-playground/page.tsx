"use client";

import { PqcPlayground } from "@/components/tools/pqc-playground/pqc-playground";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { TOOL_DOCUMENTATION_MAP } from "@/lib/tool-docs-data";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

export default function PqcPlaygroundPage() {
  const tool = toolsRegistry.find((t) => t.id === "pqc-playground");
  const doc = TOOL_DOCUMENTATION_MAP["pqc-playground"];

  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[640px] shrink-0">
        <PqcPlayground icon={tool?.icon} />
      </div>
      {doc && <ToolDocumentation toolId="pqc-playground" {...doc} />}
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
