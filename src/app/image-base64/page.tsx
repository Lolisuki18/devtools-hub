"use client";

import { ImageBase64 } from "@/components/tools/image-base64/image-base64";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/image-base64";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "image-base64")!;

export default function ImageBase64Page() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <ImageBase64 icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="image-base64" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
