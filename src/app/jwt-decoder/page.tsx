"use client";

import { JwtDecoder } from "@/components/tools/jwt-decoder/jwt-decoder";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "jwt-decoder")!;

export default function JwtDecoderPage() {
  return <JwtDecoder icon={tool.icon} />;
}

