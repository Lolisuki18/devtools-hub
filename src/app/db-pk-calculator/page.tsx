"use client";

import { DbPkCalculator } from "@/components/tools/db-pk-calculator/db-pk-calculator";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { TOOL_DOCUMENTATION_MAP } from "@/lib/tool-docs-data";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

export default function DbPkCalculatorPage() {
  const tool = toolsRegistry.find((t) => t.id === "db-pk-calculator");
  const doc = TOOL_DOCUMENTATION_MAP["db-pk-calculator"];

  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[640px] shrink-0">
        <DbPkCalculator icon={tool?.icon} />
      </div>
      {doc && <ToolDocumentation toolId="db-pk-calculator" {...doc} />}
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
