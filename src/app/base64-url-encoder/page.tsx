"use client";

import { Base64UrlEncoder } from "@/components/tools/base64-url-encoder/base64-url-encoder";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "base64-url-encoder")!;

export default function Base64UrlEncoderPage() {
  return (
    <div className="h-full">
      <Base64UrlEncoder icon={tool.icon} />
    </div>
  );
}
