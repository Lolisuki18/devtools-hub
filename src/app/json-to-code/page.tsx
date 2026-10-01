"use client";

import { JsonToCode } from "@/components/tools/json-to-code/json-to-code";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "json-to-code")!;

export default function JsonToCodePage() {
  return <JsonToCode icon={tool?.icon} />;
}
