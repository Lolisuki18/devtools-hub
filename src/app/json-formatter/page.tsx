"use client";

import { JsonFormatter } from "@/components/tools/json-formatter/json-formatter";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "json-formatter")!;

export default function JsonFormatterPage() {
  return (
    <div className="h-full">
      <JsonFormatter title={tool.title} description={tool.description} icon={tool.icon} />
    </div>
  );
}
