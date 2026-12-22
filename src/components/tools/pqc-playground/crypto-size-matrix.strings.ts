import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    footprintComparisonClassicalVsPost: "So sánh Kích thước: Mật mã Cổ điển vs Kháng Lượng tử",
    theFundamentalLatticeTradeOff: "Sự đánh đổi cơ bản của Mật mã Mạng lưới (Lattice-based PQC): Được thiết kế để kháng lượng tử nhưng kích thước khóa và chữ ký phình to gấp 15x - 50x lần.",
    quantumSafe: "Kháng Lượng tử",
    brokenByShorS: "Bị Shor bẻ gãy (0-bit)",
    tcpMtuPacketFragmentationSimulator: "Mô phỏng Phân mảnh Gói tin TCP (MTU 1500 Bytes Limit)",
    tcpPackets: "Gói TCP",
    packetSegmentationDistribution: "Cấu trúc Phân bổ trên các Gói tin TCP:",
    spillover: "Gói tràn (Spillover)",
    realWorldNetworkEngineeringImpact: "Tác động Kỹ thuật Mạng Thực tế của Mật mã Kháng Lượng tử (PQC Network Impact)",
    simulatingTransportPacketizationForHandshake: "Đang mô phỏng giao thức truyền tải cho: {name} (Tổng kích thước bắt tay: {uS} bytes)",
    tcpPacket: "Gói TCP #{packetNumber}",
    containsBTlsOverheadB: "Bao gồm {tlsOverhead}B header TLS 1.3 và {tlsOverhead2}B dữ liệu mật mã.",
    extraSegmentRequiredBecausePqc: "Gói tin bổ sung do kích thước khóa PQC vượt ngưỡng TCP MSS {tcpMss}B.",
    withTheHandshakePayloadSpills: "Với {name}, quá trình bắt tay TLS 1.3 ClientHello bị tràn qua {packetCount} gói TCP (vượt ngưỡng MTU 1,500 bytes tiêu chuẩn). Điều này làm tăng độ trễ mạng do phải chờ thêm 1 vòng RTT (Round Trip Time) để nhận đủ các gói tin, đồng thời gây rủi ro packet loss trên giao thức UDP/QUIC (HTTP/3) hoặc bị tường lửa (Middleboxes) chặn do các gói IP bị phân mảnh.",
    classicalCryptographyIsLightweight64: "Với các thuật toán cổ điển ({name}), toàn bộ khóa công khai và chữ ký chỉ chiếm vài chục tới vài trăm bytes, dễ dàng nằm trọn vẹn trong 1 gói tin TCP đơn lẻ mà còn trống tới {percent}% dung lượng.",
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
    simulatingTransportPacketizationForHandshake: "Simulating transport packetization for: {name} (Handshake payload: {uS} bytes)",
    tcpPacket: "TCP Packet #{packetNumber}",
    containsBTlsOverheadB: "Contains {tlsOverhead}B TLS overhead + {tlsOverhead2}B crypto payload.",
    extraSegmentRequiredBecausePqc: "Extra segment required because PQC exceeds TCP MSS {tcpMss}B.",
    withTheHandshakePayloadSpills: "With {name}, the handshake payload spills across {packetCount} TCP packets (exceeding standard 1,500B MTU). This introduces additional latency from extra RTT roundtrips, risks packet loss on UDP/QUIC (HTTP/3), and causes connection failures if middleboxes drop fragmented IP packets.",
    classicalCryptographyIsLightweight64: "Classical cryptography ({name}) is lightweight (64 - 256 bytes) and fits comfortably in a single packet with {percent}% headroom remaining.",
  }
);
