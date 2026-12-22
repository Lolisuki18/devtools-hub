import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    immediateThreatHarvestNowDecrypt: "Mối đe dọa Cấp bách: Thu thập Ngay, Giải mã Sau (Harvest Now, Decrypt Later - HNDL)",
    activeThreat: "Mối đe dọa Hiện tại (Active Threat)",
    nationStateAdversariesAndThreat: "Nhiều tổ chức an ninh quốc gia và tin tặc đang tích cực lưu trữ lượng lớn lưu lượng truy cập Internet được mã hóa ngày nay (bí mật nhà nước, hồ sơ y tế, tài chính doanh nghiệp). Mặc dù dữ liệu này hiện an toàn với RSA-2048 hoặc ECC, nhưng ngay khi Máy tính Lượng tử có liên quan mật mã (CRQC) ra đời trong tương lai, toàn bộ dữ liệu đã lưu trữ sẽ bị giải mã hồi tố.",
    informationShelfLife: "Thời hạn Bí mật (Shelf Life)",
    healthcareFinancialAndStateSecrets: "Dữ liệu y tế, tài chính, quân sự cần được bảo mật từ 20 đến 50 năm. Nếu CRQC xuất hiện năm 2035, dữ liệu mã hóa từ năm 2015-2025 đã gặp nguy hiểm.",
    shorSAlgorithm1994: "Thuật toán Shor (1994)",
    solvesIntegerFactorizationAndDiscrete: "Bẻ gãy hoàn toàn RSA, ECC, Diffie-Hellman trong thời gian đa thức O(log³ N). Nhân thừa số nguyên và logarit rời rạc không còn là rào cản.",
    groverSAlgorithm1996: "Thuật toán Grover (1996)",
    providesQuadraticSpeedupForBrute: "Tăng tốc tìm kiếm căn bậc 2 O(√N). Giảm độ an toàn của AES-128 xuống 64-bit (không an toàn). AES-256 giảm xuống 128-bit (vẫn được coi là an toàn).",
    pqcMigrationRoadmap: "Lộ trình Chuyển dịch Sang Mật mã Kháng Lượng tử (PQC Migration)",
    text2024NistReleasesOfficialFips: "2024: NIST Ban hành Tiêu chuẩn FIPS Chính thức",
    text20262028MandatesForGovernment: "2026 - 2028: Áp dụng Bắt buộc cho Hạ tầng Chính phủ & Ngân hàng",
    text2030DeprecationOfClassical128: "2030: Loại bỏ Hoàn toàn Thuật toán Cổ điển 128-bit",
    text2035QDayEmergenceOf: "2035+: Ngày 'Q-Day' (Sự xuất hiện của CRQC)",
  },
  {
    immediateThreatHarvestNowDecrypt: "Immediate Threat: Harvest Now, Decrypt Later (HNDL)",
    activeThreat: "Active Threat",
    nationStateAdversariesAndThreat: "Nation-state adversaries and threat actors are actively recording encrypted traffic today. Even though it is currently secure against classical brute-force, once a Cryptographically Relevant Quantum Computer (CRQC) emerges, all archived ciphertext will be decrypted retroactively.",
    informationShelfLife: "Information Shelf Life",
    healthcareFinancialAndStateSecrets: "Healthcare, financial, and state secrets require 20-50 years of confidentiality, making current traffic vulnerable to future quantum interception.",
    shorSAlgorithm1994: "Shor's Algorithm (1994)",
    solvesIntegerFactorizationAndDiscrete: "Solves integer factorization and discrete logarithms in polynomial time, completely destroying RSA, ECC, and classical Diffie-Hellman.",
    groverSAlgorithm1996: "Grover's Algorithm (1996)",
    providesQuadraticSpeedupForBrute: "Provides quadratic speedup for brute-force searches. Halves symmetric key security (AES-128 drops to 64-bit; AES-256 retains 128-bit safe security).",
    pqcMigrationRoadmap: "PQC Migration Roadmap",
    text2024NistReleasesOfficialFips: "2024: NIST Releases Official FIPS Standards",
    text20262028MandatesForGovernment: "2026 - 2028: Mandates for Government & Financial Infrastructure",
    text2030DeprecationOfClassical128: "2030: Deprecation of Classical 128-bit Algorithms",
    text2035QDayEmergenceOf: "2035+: 'Q-Day' (Emergence of CRQCs)",
  }
);
