"use client";

import React, { useState } from "react";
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
import { KemSandbox } from "./kem-sandbox";
import { DsaSandbox } from "./dsa-sandbox";
import { CryptoSizeMatrix } from "./crypto-size-matrix";
import { QuantumThreatCard } from "./quantum-threat-card";

interface PqcPlaygroundProps {
  icon?: LucideIcon;
}

export function PqcPlayground({ icon: Icon = Atom }: PqcPlaygroundProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";

  const [activeTab, setActiveTab] = useState<"kem" | "dsa" | "matrix" | "threat">("kem");

  return (
    <ToolLayout
      title={
        isVi
          ? "Sân chơi Mật mã Kháng Lượng tử (Post-Quantum Cryptography)"
          : "Post-Quantum Cryptography Playground"
      }
      description={
        isVi
          ? "Mô phỏng và thực thi thuật toán NIST FIPS 203 (ML-KEM / Kyber) và FIPS 204 (ML-DSA / Dilithium) 100% trong RAM trình duyệt"
          : "Interactive sandbox for NIST FIPS 203 (ML-KEM / Kyber) & FIPS 204 (ML-DSA / Dilithium) running 100% client-side"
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
            <span>{isVi ? "Thực thi 100% Client RAM (0 Network Calls)" : "100% In-Memory RAM (0 Calls)"}</span>
          </span>
          <span className="text-muted-foreground">•</span>
          <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
            <ShieldCheck className="size-3" />
            <span>{isVi ? "Shor-Resistant Lattice" : "Shor-Resistant Lattice"}</span>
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
                <span>{isVi ? "Đóng gói Khóa (ML-KEM / Kyber)" : "Key Encapsulation (ML-KEM)"}</span>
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
                <span>{isVi ? "Chữ ký Số (ML-DSA / Dilithium)" : "Digital Signatures (ML-DSA)"}</span>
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
                <span>{isVi ? "So sánh Kích thước & Phân mảnh Gói tin" : "Size Matrix & MTU Fragmentation"}</span>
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
                <span>{isVi ? "Mối đe dọa HNDL & Shor" : "Quantum Threats & HNDL"}</span>
              </button>
            </div>
          </div>

          {/* Active Tab View */}
          {activeTab === "kem" && <KemSandbox isVi={isVi} />}
          {activeTab === "dsa" && <DsaSandbox isVi={isVi} />}
          {activeTab === "matrix" && <CryptoSizeMatrix isVi={isVi} />}
          {activeTab === "threat" && <QuantumThreatCard isVi={isVi} />}
        </div>
      </div>
    </ToolLayout>
  );
}
