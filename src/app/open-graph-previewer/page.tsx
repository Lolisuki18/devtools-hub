"use client";

import { OpenGraphPreviewer } from "@/components/tools/open-graph-previewer/open-graph-previewer";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/open-graph-previewer";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "open-graph-previewer")!;

export default function OpenGraphPreviewerPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <OpenGraphPreviewer icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="open-graph-previewer" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
