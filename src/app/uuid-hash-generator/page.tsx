"use client";

import { UuidHashContainer } from "@/components/tools/uuid-hash/uuid-hash-container";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "uuid-hash-generator")!;

export default function UuidHashGeneratorPage() {
  return <UuidHashContainer icon={tool?.icon} />;
}
