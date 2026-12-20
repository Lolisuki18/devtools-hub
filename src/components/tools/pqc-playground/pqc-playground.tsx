"use client";

import { STRINGS } from "./pqc-playground.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useState } from "react";
import {
Atom,
Key,
FileSignature,
Layers,
ShieldAlert,
Cpu,
ShieldCheck,
type LucideIcon,
} from "lucide-react";
import { ToolLayout } from "@/components/layout/tool-layout";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import dynamic from "next/dynamic";

// The ML-KEM / ML-DSA library is only downloaded when its tab is opened.
const KemSandbox = dynamic(() => import("./kem-sandbox").then((m) => m.KemSandbox), { ssr: false });
const DsaSandbox = dynamic(() => import("./dsa-sandbox").then((m) => m.DsaSandbox), { ssr: false });
import { CryptoSizeMatrix } from "./crypto-size-matrix";
import { QuantumThreatCard } from "./quantum-threat-card";

interface PqcPlaygroundProps {
  icon?: LucideIcon;
}

export function PqcPlayground({ icon: Icon = Atom }: PqcPlaygroundProps) {
  const ui = useToolStrings(STRINGS);
  const { language } = useLanguage();
  const isVi = language === "vi";

  const [activeTab, setActiveTab] = useState<"kem" | "dsa" | "matrix" | "threat">("kem");

  return (
    <ToolLayout
      title={
        ui.postQuantumCryptographyPlayground
      }
      description={
        ui.interactiveSandboxForNistFips
      }
      icon={Icon}
      actions={
        <div className="flex items-center gap-2">
          <Badge className="bg-emerald-700 text-white dark:bg-emerald-700 text-xs">
            NIST Standard 2024
          </Badge>
        </div>
      }
      statusBar={
        <>
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <Atom className="size-3 text-emerald-700 dark:text-emerald-400" />
            <span>FIPS 203 (ML-KEM) &amp; FIPS 204 (ML-DSA)</span>
          </span>
          <span className="text-muted-foreground">•</span>
          <span className="flex items-center gap-1.5 text-sky-700 dark:text-sky-400">
            <Cpu className="size-3" />
            <span>{ui.text100InMemoryRam0}</span>
          </span>
          <span className="text-muted-foreground">•</span>
          <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
            <ShieldCheck className="size-3" />
            <span>{ui.shorResistantLattice}</span>
          </span>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 sm:p-6">
          {/* Tab Navigation */}
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex flex-wrap rounded-lg border bg-muted/30 p-1 gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("kem")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === "kem"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Key className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{ui.keyEncapsulationMlKem}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("dsa")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === "dsa"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FileSignature className="size-3.5 text-sky-700 dark:text-sky-400" />
                <span>{ui.digitalSignaturesMlDsa}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("matrix")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === "matrix"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Layers className="size-3.5 text-indigo-700 dark:text-indigo-400" />
                <span>{ui.sizeMatrixMtuFragmentation}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("threat")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === "threat"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <ShieldAlert className="size-3.5 text-rose-700 dark:text-rose-400" />
                <span>{ui.quantumThreatsHndl}</span>
              </button>
            </div>
          </div>

          {/* Active Tab View */}
          {activeTab === "kem" && <KemSandbox />}
          {activeTab === "dsa" && <DsaSandbox />}
          {activeTab === "matrix" && <CryptoSizeMatrix isVi={isVi} />}
          {activeTab === "threat" && <QuantumThreatCard isVi={isVi} />}
        </div>
      </div>
    </ToolLayout>
  );
}
