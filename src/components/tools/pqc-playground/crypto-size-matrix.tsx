"use client";

import React, { useState } from "react";
import {
  Layers,
  Network,
  AlertTriangle,
  CheckCircle2,
  HardDrive,
  Cpu,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  Server,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import {
  CRYPTO_COMPARISON_SPECS,
  calculatePacketFragmentation,
  type CryptoAlgorithmSpec,
} from "@/lib/pqc-utils";

interface CryptoSizeMatrixProps {
  isVi: boolean;
}

export function CryptoSizeMatrix({ isVi }: CryptoSizeMatrixProps) {
  const [selectedAlgoId, setSelectedAlgoId] = useState<string>("ml_kem_768");
  const [mtuSize, setMtuSize] = useState<number>(1500); // 1500 standard ethernet
  const [tlsOverhead, setTlsOverhead] = useState<number>(250); // bytes

  const selectedAlgo =
    CRYPTO_COMPARISON_SPECS.find((a) => a.id === selectedAlgoId) || CRYPTO_COMPARISON_SPECS[2];

  // Total transmission payload for a handshake: Public Key + Ciphertext/Signature
  const totalTransmissionBytes = selectedAlgo.publicKeyBytes + selectedAlgo.ciphertextOrSigBytes;
  const tcpMss = mtuSize - 40; // 20B IPv4 + 20B TCP
  const fragmentationModel = calculatePacketFragmentation(totalTransmissionBytes, tcpMss, tlsOverhead);

  // Maximum size among all algorithms to compute relative bar percentages
  const maxKeySize = Math.max(...CRYPTO_COMPARISON_SPECS.map((a) => a.publicKeyBytes));
  const maxPayloadSize = Math.max(...CRYPTO_COMPARISON_SPECS.map((a) => a.ciphertextOrSigBytes));

  return (
    <div className="flex flex-col gap-6">
      {/* Visual Bar Comparison Section */}
      <Card className="border bg-card">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                <Layers className="size-4 text-emerald-500" />
                <span>
                  {isVi
                    ? "So sánh Kích thước: Mật mã Cổ điển vs Kháng Lượng tử"
                    : "Footprint Comparison: Classical vs Post-Quantum"}
                </span>
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isVi
                  ? "Sự đánh đổi cơ bản của Mật mã Mạng lưới (Lattice-based PQC): Kháng lượng tử tuyệt đối nhưng kích thước khóa và chữ ký phình to gấp 15x - 50x lần."
                  : "The fundamental lattice trade-off: Absolute quantum resistance at the cost of 15x - 50x larger keys and signatures."}
              </p>
            </div>
            <Badge variant="outline" className="text-xs font-mono">
              NIST PQC Standardization
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-col gap-4">
            {CRYPTO_COMPARISON_SPECS.map((algo) => {
              const isPqc = algo.family.includes("Post-Quantum");
              const isSelected = algo.id === selectedAlgoId;
              const pkPercent = Math.max(4, (algo.publicKeyBytes / maxKeySize) * 100);
              const sigPercent = Math.max(4, (algo.ciphertextOrSigBytes / maxPayloadSize) * 100);

              return (
                <div
                  key={algo.id}
                  onClick={() => setSelectedAlgoId(algo.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-all hover:border-primary/50 ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-500/5 shadow-sm ring-1 ring-emerald-500/20"
                      : "bg-muted/10 hover:bg-muted/20"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-foreground">{algo.name}</span>
                      <Badge
                        variant={isPqc ? "default" : "secondary"}
                        className={isPqc ? "bg-emerald-600 text-white dark:bg-emerald-500 text-[10px]" : "text-[10px]"}
                      >
                        {algo.standard}
                      </Badge>
                      <span className="text-xs text-muted-foreground hidden sm:inline">
                        • {algo.primitive}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isPqc ? (
                        <span className="flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          <ShieldCheck className="size-3" />
                          <span>{isVi ? "Kháng Lượng tử" : "Quantum-Safe"}</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 rounded bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-600 dark:text-rose-400 border border-rose-500/20">
                          <ShieldAlert className="size-3" />
                          <span>{isVi ? "Bị Shor bẻ gãy (0-bit)" : "Broken by Shor's"}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Dual Bar: Public Key & Ciphertext/Signature */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {/* Public key bar */}
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-muted-foreground">Public Key:</span>
                        <span className="font-mono font-bold text-foreground">
                          {algo.publicKeyBytes.toLocaleString("en-US")} bytes
                        </span>
                      </div>
                      <div className="h-3 w-full rounded bg-muted/60 overflow-hidden">
                        <div
                          className={`h-full rounded transition-all duration-300 ${
                            isPqc ? "bg-emerald-500" : "bg-sky-500"
                          }`}
                          style={{ width: `${pkPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Ciphertext / Signature bar */}
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-muted-foreground">Ciphertext / Signature:</span>
                        <span className="font-mono font-bold text-foreground">
                          {algo.ciphertextOrSigBytes.toLocaleString("en-US")} bytes
                        </span>
                      </div>
                      <div className="h-3 w-full rounded bg-muted/60 overflow-hidden">
                        <div
                          className={`h-full rounded transition-all duration-300 ${
                            isPqc ? "bg-indigo-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${sigPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <p className="mt-2 text-[11px] text-muted-foreground">
                    {isVi ? algo.descriptionVi : algo.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* TCP MTU Packet Fragmentation Visualizer */}
      <Card className="border bg-card">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                <Network className="size-4 text-sky-500" />
                <span>
                  {isVi
                    ? "Mô phỏng Phân mảnh Gói tin TCP (MTU 1500 Bytes Limit)"
                    : "TCP MTU Packet Fragmentation Simulator"}
                </span>
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isVi
                  ? `Đang mô phỏng giao thức truyền tải cho: ${selectedAlgo.name} (Tổng kích thước bắt tay: ${totalTransmissionBytes.toLocaleString("en-US")} bytes)`
                  : `Simulating transport packetization for: ${selectedAlgo.name} (Handshake payload: ${totalTransmissionBytes.toLocaleString("en-US")} bytes)`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Badge
                variant={fragmentationModel.packetCount > 1 ? "destructive" : "secondary"}
                className="text-xs font-mono"
              >
                {fragmentationModel.packetCount} {isVi ? "Gói TCP" : "TCP Packets"}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* MTU Slider Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border bg-muted/20 p-4">
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Ethernet MTU (Maximum Transmission Unit):</span>
                <span className="font-mono font-bold text-primary">{mtuSize} bytes</span>
              </div>
              <Slider
                value={mtuSize}
                onValueChange={(val) => setMtuSize(val as number)}
                min={1200}
                max={9000}
                step={50}
              />
              <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                <span>1200 (IPv6 Min)</span>
                <span>1500 (Standard)</span>
                <span>9000 (Jumbo)</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs font-medium">
                <span>TLS 1.3 Overhead (SNI, Extensions, ALPN):</span>
                <span className="font-mono font-bold text-primary">{tlsOverhead} bytes</span>
              </div>
              <Slider
                value={tlsOverhead}
                onValueChange={(val) => setTlsOverhead(val as number)}
                min={100}
                max={500}
                step={25}
              />
              <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                <span>100 B</span>
                <span>250 B (Typical)</span>
                <span>500 B</span>
              </div>
            </div>
          </div>

          {/* Packets Visualization Grid */}
          <div className="flex flex-col gap-3">
            <div className="text-xs font-semibold text-foreground">
              {isVi ? "Cấu trúc Phân bổ trên các Gói tin TCP:" : "Packet Segmentation Distribution:"}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {fragmentationModel.packets.map((pkt) => (
                <div
                  key={pkt.packetNumber}
                  className={`flex flex-col gap-2 rounded-xl border p-4 transition-all ${
                    pkt.isSpillover
                      ? "border-amber-500/40 bg-amber-500/5 dark:bg-amber-950/10"
                      : "border-sky-500/40 bg-sky-500/5 dark:bg-sky-950/10"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground">
                      {isVi ? `Gói TCP #${pkt.packetNumber}` : `TCP Packet #${pkt.packetNumber}`}
                    </span>
                    <Badge variant={pkt.isSpillover ? "outline" : "secondary"} className="text-[10px]">
                      {pkt.isSpillover ? (isVi ? "Gói tràn (Spillover)" : "Spillover") : "Initial Packet"}
                    </Badge>
                  </div>

                  {/* Progress bar representing packet capacity */}
                  <div className="h-4 w-full rounded bg-muted overflow-hidden relative">
                    <div
                      className={`h-full transition-all duration-300 ${
                        pkt.isSpillover ? "bg-amber-500" : "bg-sky-500"
                      }`}
                      style={{ width: `${pkt.percent}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] font-bold text-foreground">
                      {pkt.filledBytes} / {pkt.maxBytes} B ({pkt.percent}%)
                    </span>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    {pkt.packetNumber === 1
                      ? isVi
                        ? `Bao gồm ${tlsOverhead}B header TLS 1.3 và ${pkt.filledBytes - tlsOverhead}B dữ liệu mật mã.`
                        : `Contains ${tlsOverhead}B TLS overhead + ${pkt.filledBytes - tlsOverhead}B crypto payload.`
                      : isVi
                      ? `Gói tin bổ sung do kích thước khóa PQC vượt ngưỡng TCP MSS ${tcpMss}B.`
                      : `Extra segment required because PQC exceeds TCP MSS ${tcpMss}B.`}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Network Engineering Insights */}
          <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-4 text-xs text-muted-foreground leading-relaxed">
            <div className="font-semibold text-foreground flex items-center gap-1.5 mb-1.5">
              <Zap className="size-4 text-sky-500" />
              <span>
                {isVi
                  ? "Tác động Kỹ thuật Mạng Thực tế của Mật mã Kháng Lượng tử (PQC Network Impact)"
                  : "Real-world Network Engineering Impact of PQC"}
              </span>
            </div>
            {selectedAlgo.family.includes("Post-Quantum") ? (
              <p>
                {isVi
                  ? `Với ${selectedAlgo.name}, quá trình bắt tay TLS 1.3 ClientHello bị tràn qua ${fragmentationModel.packetCount} gói TCP (vượt ngưỡng MTU 1,500 bytes tiêu chuẩn). Điều này làm tăng độ trễ mạng do phải chờ thêm 1 vòng RTT (Round Trip Time) để nhận đủ các gói tin, đồng thời gây rủi ro packet loss trên giao thức UDP/QUIC (HTTP/3) hoặc bị tường lửa (Middleboxes) chặn do các gói IP bị phân mảnh.`
                  : `With ${selectedAlgo.name}, the handshake payload spills across ${fragmentationModel.packetCount} TCP packets (exceeding standard 1,500B MTU). This introduces additional latency from extra RTT roundtrips, risks packet loss on UDP/QUIC (HTTP/3), and causes connection failures if middleboxes drop fragmented IP packets.`}
              </p>
            ) : (
              <p>
                {isVi
                  ? `Với các thuật toán cổ điển (${selectedAlgo.name}), toàn bộ khóa công khai và chữ ký chỉ chiếm vài chục tới vài trăm bytes, dễ dàng nằm trọn vẹn trong 1 gói tin TCP đơn lẻ mà còn trống tới ${100 - fragmentationModel.packets[0].percent}% dung lượng.`
                  : `Classical cryptography (${selectedAlgo.name}) is lightweight (64 - 256 bytes) and fits comfortably in a single packet with ${100 - fragmentationModel.packets[0].percent}% headroom remaining.`}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
