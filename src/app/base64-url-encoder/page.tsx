"use client";

import { Base64UrlEncoder } from "@/components/tools/base64-url-encoder/base64-url-encoder";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { TOOL_DOCUMENTATION_MAP } from "@/lib/tool-docs-data";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "base64-url-encoder")!;
const doc = TOOL_DOCUMENTATION_MAP["base64-url-encoder"];

export default function Base64UrlEncoderPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <Base64UrlEncoder icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="base64-url-encoder" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
