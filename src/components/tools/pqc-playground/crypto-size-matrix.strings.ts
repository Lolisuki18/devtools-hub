import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    footprintComparisonClassicalVsPost: "So sánh Kích thước: Mật mã Cổ điển vs Kháng Lượng tử",
    theFundamentalLatticeTradeOff: "Sự đánh đổi cơ bản của Mật mã Mạng lưới (Lattice-based PQC): Kháng lượng tử tuyệt đối nhưng kích thước khóa và chữ ký phình to gấp 15x - 50x lần.",
    quantumSafe: "Kháng Lượng tử",
    brokenByShorS: "Bị Shor bẻ gãy (0-bit)",
    tcpMtuPacketFragmentationSimulator: "Mô phỏng Phân mảnh Gói tin TCP (MTU 1500 Bytes Limit)",
    tcpPackets: "Gói TCP",
    packetSegmentationDistribution: "Cấu trúc Phân bổ trên các Gói tin TCP:",
    spillover: "Gói tràn (Spillover)",
    realWorldNetworkEngineeringImpact: "Tác động Kỹ thuật Mạng Thực tế của Mật mã Kháng Lượng tử (PQC Network Impact)",
  },
  {
    footprintComparisonClassicalVsPost: "Footprint Comparison: Classical vs Post-Quantum",
    theFundamentalLatticeTradeOff: "The fundamental lattice trade-off: Absolute quantum resistance at the cost of 15x - 50x larger keys and signatures.",
    quantumSafe: "Quantum-Safe",
    brokenByShorS: "Broken by Shor's",
    tcpMtuPacketFragmentationSimulator: "TCP MTU Packet Fragmentation Simulator",
    tcpPackets: "TCP Packets",
    packetSegmentationDistribution: "Packet Segmentation Distribution:",
    spillover: "Spillover",
    realWorldNetworkEngineeringImpact: "Real-world Network Engineering Impact of PQC",
  }
);
