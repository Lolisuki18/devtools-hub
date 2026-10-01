"use client";

import { CurlToCode } from "@/components/tools/curl-to-code/curl-to-code";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { TOOL_DOCUMENTATION_MAP } from "@/lib/tool-docs-data";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "curl-to-code")!;
const doc = TOOL_DOCUMENTATION_MAP["curl-to-code"];

export default function CurlToCodePage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <CurlToCode icon={tool?.icon} />
      </div>
      <ToolDocumentation toolId="curl-to-code" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
