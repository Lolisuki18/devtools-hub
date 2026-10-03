import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    resetToDefault: "Đã khôi phục cấu hình mặc định",
    contentSecurityPolicyCspBuilder: "Trình tạo Content Security Policy (CSP Builder)",
    visuallyGenerateSecureContentSecurity: "Thiết lập các chỉ thị CSP an toàn, ngăn chặn tấn công XSS, Clickjacking và sinh code chuẩn xác cho Next.js, Nginx và Header HTTP.",
    presets: "Cấu hình mẫu",
    selectCspPreset: "Chọn mẫu chính sách bảo mật",
    activeDirectives: "chỉ thị đang bật",
    customDomains: "domain tùy chỉnh",
    all: "Tất cả",
    resources: "Tài nguyên",
    clear: "Xóa",
    add: "Thêm",
  },
  {
    resetToDefault: "Reset to default",
    contentSecurityPolicyCspBuilder: "Content Security Policy (CSP) Builder",
    visuallyGenerateSecureContentSecurity: "Visually generate secure Content Security Policy headers without syntax errors. Outputs raw headers, next.config.js, and Nginx formats.",
    presets: "Presets",
    selectCspPreset: "Select CSP Preset",
    activeDirectives: "active directives",
    customDomains: "custom domains",
    all: "All",
    resources: "Resources",
    clear: "Clear",
    add: "Add",
  }
);
