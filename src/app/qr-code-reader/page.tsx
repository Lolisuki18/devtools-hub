"use client";

import { QrCodeReader } from "@/components/tools/qr-code-reader/qr-code-reader";
import { ToolDocumentation } from "@/components/shared/tool-documentation";
import { doc } from "@/lib/tool-docs/qr-code-reader";
import { SiteFooter } from "@/components/layout/site-footer";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "qr-code-reader")!;

export default function QrCodeReaderPage() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="h-[calc(100vh-3.5rem)] min-h-[580px] shrink-0">
        <QrCodeReader icon={tool.icon} />
      </div>
      <ToolDocumentation toolId="qr-code-reader" {...doc} />
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8">
        <SiteFooter />
      </div>
    </div>
  );
}
