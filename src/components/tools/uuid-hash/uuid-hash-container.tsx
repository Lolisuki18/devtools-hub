"use client";

import { useState } from "react";
import {
  Fingerprint,
  Hash,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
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
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<"uuid" | "hash">("uuid");

  const isWebCryptoAvailable = typeof crypto !== "undefined" && Boolean(crypto.subtle);

  return (
    <ToolLayout
      title={
        language === "vi"
          ? "Tạo UUID / ULID & Mã băm"
          : "UUID / ULID & Hash Generator"
      }
      description={
        language === "vi"
          ? "Tạo định danh duy nhất (v4, v7, ULID) và tính toán mã băm (MD5, SHA-256, HMAC) an toàn trên trình duyệt."
          : "Generate unique identifiers (UUID v4/v7, ULID) and compute cryptographic hashes (MD5, SHA-256, HMAC) locally in-browser."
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
            <span>{language === "vi" ? "Tạo UUID / ULID" : "UUID / ULID"}</span>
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
            <span>{language === "vi" ? "Mã băm & Checksum" : "Hashes & Checksums"}</span>
          </button>
        </div>
      }
      statusBar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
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
              {language === "vi"
                ? "Môi trường bảo mật 100% Client-Side"
                : "100% Client-Side Secure Environment"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Engine:</span>
            <Badge
              variant="outline"
              className={cn(
                "h-5 px-1.5 font-mono text-[10px] font-bold",
                isWebCryptoAvailable
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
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
