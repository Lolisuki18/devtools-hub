"use client";

import { JwtSecurityAudit } from "@/components/tools/jwt-security-audit/jwt-security-audit";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { TOOL_DOCUMENTATION_MAP } from "@/lib/tool-docs-data";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

export default function JwtSecurityAuditPage() {
  const tool = toolsRegistry.find((t) => t.id === "jwt-security-audit");
  const doc = TOOL_DOCUMENTATION_MAP["jwt-security-audit"];

  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <JwtSecurityAudit icon={tool?.icon} />
      </div>
      {doc && <ToolDocumentation toolId="jwt-security-audit" {...doc} />}
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
