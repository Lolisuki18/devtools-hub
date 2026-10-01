"use client";

import { CurlToCode } from "@/components/tools/curl-to-code/curl-to-code";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "curl-to-code")!;

export default function CurlToCodePage() {
  return <CurlToCode icon={tool?.icon} />;
}
