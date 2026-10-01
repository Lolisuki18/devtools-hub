"use client";

import { DockerToCompose } from "@/components/tools/docker-to-compose/docker-to-compose";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { TOOL_DOCUMENTATION_MAP } from "@/lib/tool-docs-data";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

export default function DockerRunToComposePage() {
  const tool = toolsRegistry.find((t) => t.id === "docker-to-compose")!;
  const doc = TOOL_DOCUMENTATION_MAP["docker-to-compose"];

  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <DockerToCompose icon={tool?.icon} />
      </div>
      {doc && <ToolDocumentation toolId="docker-to-compose" {...doc} />}
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
