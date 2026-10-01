"use client";

import React from "react";
import {
  ShieldAlert,
  Clock,
  Sparkles,
  Lock,
  Cpu,
  Database,
  ArrowRight,
  AlertOctagon,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface QuantumThreatCardProps {
  isVi: boolean;
}

export function QuantumThreatCard({ isVi }: QuantumThreatCardProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* HNDL Critical Alert Card */}
      <Card className="border-rose-500/30 bg-gradient-to-br from-rose-500/10 via-card to-card">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-md bg-rose-500/20 text-rose-600 dark:text-rose-400">
                <ShieldAlert className="size-4" />
              </div>
              <CardTitle className="text-base font-bold text-foreground">
                {isVi
                  ? "Mối đe dọa Cấp bách: Thu thập Ngay, Giải mã Sau (Harvest Now, Decrypt Later - HNDL)"
                  : "Immediate Threat: Harvest Now, Decrypt Later (HNDL)"}
              </CardTitle>
            </div>
            <Badge variant="destructive" className="text-xs">
              {isVi ? "Mối đe dọa Hiện tại (Active Threat)" : "Active Threat"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          <p>
            {isVi
              ? "Nhiều tổ chức an ninh quốc gia và tin tặc đang tích cực lưu trữ lượng lớn lưu lượng truy cập Internet được mã hóa ngày nay (bí mật nhà nước, hồ sơ y tế, tài chính doanh nghiệp). Mặc dù dữ liệu này hiện an toàn với RSA-2048 hoặc ECC, nhưng ngay khi Máy tính Lượng tử có liên quan mật mã (CRQC) ra đời trong tương lai, toàn bộ dữ liệu đã lưu trữ sẽ bị giải mã hồi tố."
              : "Nation-state adversaries and threat actors are actively recording encrypted traffic today. Even though it is currently secure against classical brute-force, once a Cryptographically Relevant Quantum Computer (CRQC) emerges, all archived ciphertext will be decrypted retroactively."}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            <div className="rounded-lg border bg-background/60 p-3">
              <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <Clock className="size-4 text-amber-500" />
                <span>{isVi ? "Thời hạn Bí mật (Shelf Life)" : "Information Shelf Life"}</span>
              </div>
              <p className="text-xs">
                {isVi
                  ? "Dữ liệu y tế, tài chính, quân sự cần được bảo mật từ 20 đến 50 năm. Nếu CRQC xuất hiện năm 2035, dữ liệu mã hóa từ năm 2015-2025 đã gặp nguy hiểm."
                  : "Healthcare, financial, and state secrets require 20-50 years of confidentiality, making current traffic vulnerable to future quantum interception."}
              </p>
            </div>

            <div className="rounded-lg border bg-background/60 p-3">
              <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <Cpu className="size-4 text-rose-500" />
                <span>{isVi ? "Thuật toán Shor (1994)" : "Shor's Algorithm (1994)"}</span>
              </div>
              <p className="text-xs">
                {isVi
                  ? "Bẻ gãy hoàn toàn RSA, ECC, Diffie-Hellman trong thời gian đa thức O(log³ N). Nhân thừa số nguyên và logarit rời rạc không còn là rào cản."
                  : "Solves integer factorization and discrete logarithms in polynomial time, completely destroying RSA, ECC, and classical Diffie-Hellman."}
              </p>
            </div>

            <div className="rounded-lg border bg-background/60 p-3">
              <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <Sparkles className="size-4 text-emerald-500" />
                <span>{isVi ? "Thuật toán Grover (1996)" : "Grover's Algorithm (1996)"}</span>
              </div>
              <p className="text-xs">
                {isVi
                  ? "Tăng tốc tìm kiếm căn bậc 2 O(√N). Giảm độ an toàn của AES-128 xuống 64-bit (không an toàn). AES-256 giảm xuống 128-bit (vẫn an toàn tuyệt đối)."
                  : "Provides quadratic speedup for brute-force searches. Halves symmetric key security (AES-128 drops to 64-bit; AES-256 retains 128-bit safe security)."}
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
              {isVi ? "Lộ trình Chuyển dịch Sang Mật mã Kháng Lượng tử (PQC Migration)" : "PQC Migration Roadmap"}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <div className="relative border-l border-border pl-6 ml-2 space-y-6">
            <div className="relative">
              <div className="absolute -left-[31px] top-0 size-4 rounded-full border-2 border-emerald-500 bg-background" />
              <div className="font-bold text-foreground">
                {isVi ? "2024: NIST Ban hành Tiêu chuẩn FIPS Chính thức" : "2024: NIST Releases Official FIPS Standards"}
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
                {isVi ? "2026 - 2028: Áp dụng Bắt buộc cho Hạ tầng Chính phủ & Ngân hàng" : "2026 - 2028: Mandates for Government & Financial Infrastructure"}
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
                {isVi ? "2030: Loại bỏ Hoàn toàn Thuật toán Cổ điển 128-bit" : "2030: Deprecation of Classical 128-bit Algorithms"}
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
                {isVi ? "2035+: Ngày 'Q-Day' (Sự xuất hiện của CRQC)" : "2035+: 'Q-Day' (Emergence of CRQCs)"}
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
