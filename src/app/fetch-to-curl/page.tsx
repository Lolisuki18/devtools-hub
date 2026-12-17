"use client";

import { FetchToCurl } from "@/components/tools/fetch-to-curl/fetch-to-curl";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/fetch-to-curl";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "fetch-to-curl")!;

export default function FetchToCurlPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <FetchToCurl icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="fetch-to-curl" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
