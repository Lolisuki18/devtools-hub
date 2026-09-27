"use client";

import { ToolPlaceholder } from "@/components/tools/tool-placeholder";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "base64-url-encoder")!;

export default function Base64UrlEncoderPage() {
  return <ToolPlaceholder toolId={tool.id} icon={tool.icon} />;
}
