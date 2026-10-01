"use client";

import { SvgToTsx } from "@/components/tools/svg-to-tsx/svg-to-tsx";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { TOOL_DOCUMENTATION_MAP } from "@/lib/tool-docs-data";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "svg-to-tsx")!;
const doc = TOOL_DOCUMENTATION_MAP["svg-to-tsx"];

export default function SvgToTsxPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <SvgToTsx icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="svg-to-tsx" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
