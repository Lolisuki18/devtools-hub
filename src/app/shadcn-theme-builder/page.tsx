"use client";

import { ShadcnThemeBuilder } from "@/components/tools/shadcn-theme-builder/shadcn-theme-builder";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/shadcn-theme";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "shadcn-theme")!;

export default function ShadcnThemeBuilderPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <ShadcnThemeBuilder icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="shadcn-theme" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
