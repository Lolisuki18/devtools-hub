"use client";

import { CssToTailwind } from "@/components/tools/css-to-tailwind/css-to-tailwind";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { TOOL_DOCUMENTATION_MAP } from "@/lib/tool-docs-data";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "css-to-tailwind")!;
const doc = TOOL_DOCUMENTATION_MAP["css-to-tailwind"];

export default function CssToTailwindPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <CssToTailwind icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="css-to-tailwind" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
