"use client";

import { HtmlEntityUnicode } from "@/components/tools/html-entity-unicode/html-entity-unicode";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/html-entity-unicode";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "html-entity-unicode")!;

export default function HtmlEntityUnicodePage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <HtmlEntityUnicode icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="html-entity-unicode" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
