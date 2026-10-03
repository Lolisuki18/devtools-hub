"use client";

import { STRINGS } from "./quantum-threat-card.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import {
ShieldAlert,
Clock,
Sparkles,Cpu
} from "lucide-react";
import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface QuantumThreatCardProps {
  isVi: boolean;
}

export function QuantumThreatCard({ isVi }: QuantumThreatCardProps) {
  const ui = useToolStrings(STRINGS);
  return (
    <div className="flex flex-col gap-6">
      {/* HNDL Critical Alert Card */}
      <Card className="border-rose-500/30 bg-gradient-to-br from-rose-500/10 via-card to-card">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-md bg-rose-500/20 text-rose-800 dark:text-rose-400">
                <ShieldAlert className="size-4" />
              </div>
              <CardTitle className="text-base font-bold text-foreground">
                {ui.immediateThreatHarvestNowDecrypt}
              </CardTitle>
            </div>
            <Badge variant="destructive" className="text-xs">
              {ui.activeThreat}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          <p>
            {ui.nationStateAdversariesAndThreat}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            <div className="rounded-lg border bg-background/60 p-3">
              <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <Clock className="size-4 text-amber-700 dark:text-amber-400" />
                <span>{ui.informationShelfLife}</span>
              </div>
              <p className="text-xs">
                {ui.healthcareFinancialAndStateSecrets}
              </p>
            </div>

            <div className="rounded-lg border bg-background/60 p-3">
              <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <Cpu className="size-4 text-rose-700 dark:text-rose-400" />
                <span>{ui.shorSAlgorithm1994}</span>
              </div>
              <p className="text-xs">
                {ui.solvesIntegerFactorizationAndDiscrete}
              </p>
            </div>

            <div className="rounded-lg border bg-background/60 p-3">
              <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <Sparkles className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span>{ui.groverSAlgorithm1996}</span>
              </div>
              <p className="text-xs">
                {ui.providesQuadraticSpeedupForBrute}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quantum Timeline & Migration Roadmap */}
      <Card className="border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Clock className="size-4 text-primary" />
            <span>
              {ui.pqcMigrationRoadmap}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <div className="relative border-l border-border pl-6 ml-2 space-y-6">
            <div className="relative">
              <div className="absolute -left-[31px] top-0 size-4 rounded-full border-2 border-emerald-500 bg-background" />
              <div className="font-bold text-foreground">
                {ui.text2024NistReleasesOfficialFips}
              </div>
              <p className="text-muted-foreground mt-0.5">
                {isVi ? (
                  <>
                    NIST hoàn tất chuẩn hóa <strong>FIPS 203 (ML-KEM)</strong>, <strong>FIPS 204 (ML-DSA)</strong> và <strong>FIPS 205 (SLH-DSA)</strong>. Các trình duyệt như Chrome và Firefox bắt đầu hỗ trợ chế độ lai (Hybrid X25519 + ML-KEM-768).
                  </>
                ) : (
                  <>
                    NIST finalized standards for <strong>FIPS 203 (ML-KEM)</strong>, <strong>FIPS 204 (ML-DSA)</strong>, and <strong>FIPS 205 (SLH-DSA)</strong>. Browsers such as Chrome and Firefox roll out hybrid key exchange (Hybrid X25519 + ML-KEM-768).
                  </>
                )}
              </p>
            </div>

            <div className="relative">
              <div className="absolute -left-[31px] top-0 size-4 rounded-full border-2 border-sky-500 bg-background" />
              <div className="font-bold text-foreground">
                {ui.text20262028MandatesForGovernment}
              </div>
              <p className="text-muted-foreground mt-0.5">
                {isVi ? (
                  <>
                    Chỉ thị của Nhà Trắng (NSM-10) và cơ quan an ninh ANSSI (Pháp), BSI (Đức) yêu cầu các hệ thống an ninh mạng trọng yếu chuyển sang cơ chế lai (Hybrid PQC) trong TLS 1.3 và SSH.
                  </>
                ) : (
                  <>
                    White House directives (NSM-10), French ANSSI, and German BSI mandate critical cybersecurity infrastructure to transition to hybrid post-quantum cryptography in TLS 1.3 and SSH.
                  </>
                )}
              </p>
            </div>

            <div className="relative">
              <div className="absolute -left-[31px] top-0 size-4 rounded-full border-2 border-amber-500 bg-background" />
              <div className="font-bold text-foreground">
                {ui.text2030DeprecationOfClassical128}
              </div>
              <p className="text-muted-foreground mt-0.5">
                {isVi ? (
                  <>
                    NIST chính thức khai tử RSA-2048, 3DES, SHA-1 và khuyến nghị ngừng sử dụng ECC đơn lẻ. Các chứng chỉ số TLS không dùng PQC sẽ bị trình duyệt cảnh báo không an toàn.
                  </>
                ) : (
                  <>
                    NIST formally disallows RSA-2048, 3DES, and SHA-1, while strongly deprecating standalone ECC. Non-PQC TLS certificates begin triggering insecure warnings in modern browsers.
                  </>
                )}
              </p>
            </div>

            <div className="relative">
              <div className="absolute -left-[31px] top-0 size-4 rounded-full border-2 border-rose-500 bg-background" />
              <div className="font-bold text-foreground">
                {ui.text2035QDayEmergenceOf}
              </div>
              <p className="text-muted-foreground mt-0.5">
                {isVi ? (
                  <>
                    Thời điểm dự báo các siêu máy tính lượng tử đạt ngưỡng hàng nghìn logical qubits với khả năng sửa lỗi (Fault-Tolerant Quantum Computing), đủ sức bẻ gãy mọi khóa RSA và ECC chỉ trong vài phút.
                  </>
                ) : (
                  <>
                    Anticipated arrival of fault-tolerant quantum computers with thousands of stable logical qubits, capable of compromising classical RSA and ECC keypairs in minutes.
                  </>
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
