"use client";

import { STRINGS } from "./uuid-hash-container.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useState } from "react";
import {
Fingerprint,
Hash,
ShieldCheck,type LucideIcon
} from "lucide-react";

import { ToolLayout } from "@/components/layout/tool-layout";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import { UuidGeneratorTab } from "@/components/tools/uuid-hash/uuid-generator-tab";
import { HashCalculatorTab } from "@/components/tools/uuid-hash/hash-calculator-tab";
import { cn } from "@/lib/utils";

interface UuidHashContainerProps {
  icon: LucideIcon;
}

export function UuidHashContainer({ icon }: UuidHashContainerProps) {
  const ui = useToolStrings(STRINGS);
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<"uuid" | "hash">("uuid");

  const isWebCryptoAvailable = typeof crypto !== "undefined" && Boolean(crypto.subtle);

  return (
    <ToolLayout
      title={
        ui.uuidUlidHashGenerator
      }
      description={
        ui.generateUniqueIdentifiersUuidV4
      }
      icon={icon}
      actions={
        <div className="inline-flex rounded-lg border border-border/80 bg-muted/50 p-1 text-xs shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab("uuid")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-all cursor-pointer text-xs",
              activeTab === "uuid"
                ? "bg-card text-foreground shadow-xs border border-border/80 text-emerald-700 dark:text-emerald-400"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
            )}
          >
            <Fingerprint className="size-3.5" />
            <span>{ui.uuidUlid}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("hash")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-all cursor-pointer text-xs",
              activeTab === "hash"
                ? "bg-card text-foreground shadow-xs border border-border/80 text-emerald-700 dark:text-emerald-400"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
            )}
          >
            <Hash className="size-3.5" />
            <span>{ui.hashesChecksums}</span>
          </button>
        </div>
      }
      statusBar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>
                {language === "vi"
                  ? activeTab === "uuid"
                    ? "Sẵn sàng sinh mã ngẫu nhiên"
                    : "Sẵn sàng tính toán mã băm"
                  : "Ready"}
              </span>
            </div>

            <span className="text-muted-foreground/40">•</span>

            <span className="text-muted-foreground font-mono text-[11px]">
              {ui.text100ClientSideSecureEnvironment}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Engine:</span>
            <Badge
              variant="outline"
              className={cn(
                "h-5 px-1.5 font-mono text-[10px] font-bold",
                isWebCryptoAvailable
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                  : "border-amber-500/40 text-amber-700"
              )}
            >
              <ShieldCheck className="size-3 mr-1 inline" />
              Web Crypto API
            </Badge>
          </div>
        </div>
      }
    >
      {activeTab === "uuid" ? <UuidGeneratorTab /> : <HashCalculatorTab />}
    </ToolLayout>
  );
}
