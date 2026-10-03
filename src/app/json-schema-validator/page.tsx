"use client";

import { JsonSchemaValidator } from "@/components/tools/json-schema-validator/json-schema-validator";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/json-schema-validator";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "json-schema-validator")!;

export default function JsonSchemaValidatorPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <JsonSchemaValidator icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="json-schema-validator" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
