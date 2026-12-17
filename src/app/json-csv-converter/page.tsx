"use client";

import { JsonCsvConverter } from "@/components/tools/json-csv-converter/json-csv-converter";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/json-csv-converter";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "json-csv-converter")!;

export default function JsonCsvConverterPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <JsonCsvConverter icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="json-csv-converter" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
