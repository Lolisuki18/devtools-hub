import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    secureStandard: "Đạt chuẩn an toàn (Secure)",
    needsAttention: "Cần cải thiện (Warning)",
    criticalRisk: "Nguy hiểm (High Risk)",
    tokenSecurityAudit: "Đánh giá bảo mật Token (Security Audit)",
    noCriticalVulnerabilitiesDetected: "Không phát hiện lỗ hổng nghiêm trọng nào.",
    noExpClaim: "Không có trường exp",
    all: "Tất cả",
    critical: "Nghiêm trọng",
    warnings: "Cảnh báo",
    passed: "Đạt chuẩn",
    action: "Khuyến nghị: ",
    foundCriticalVulnerabilitiesToFix: "Phát hiện {criticalCount} vấn đề nghiêm trọng cần khắc phục ngay.",
  },
  {
    secureStandard: "Secure Standard",
    needsAttention: "Needs Attention",
    criticalRisk: "Critical Risk",
    tokenSecurityAudit: "Token Security Audit",
    noCriticalVulnerabilitiesDetected: "No critical vulnerabilities detected.",
    noExpClaim: "No exp claim",
    all: "All",
    critical: "Critical",
    warnings: "Warnings",
    passed: "Passed",
    action: "Action: ",
    foundCriticalVulnerabilitiesToFix: "Found {criticalCount} critical vulnerabilities to fix immediately.",
  }
);
