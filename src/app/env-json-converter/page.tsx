"use client";

import { EnvJsonConverter } from "@/components/tools/env-json-converter/env-json-converter";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/env-json-converter";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "env-json-converter")!;

export default function EnvJsonConverterPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <EnvJsonConverter icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="env-json-converter" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
