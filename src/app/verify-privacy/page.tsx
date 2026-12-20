import type { Metadata } from "next";

import { pageMetadata } from "@/lib/seo";

import { VerifyPrivacyContent } from "./verify-privacy-content";

export const metadata: Metadata = pageMetadata({
  title: "Kiểm chứng quyền riêng tư",
  description:
    "Tự kiểm tra rằng dữ liệu bạn nhập vào Verdbench không bị gửi đi: hướng dẫn dùng tab Network của DevTools, đọc chính sách CSP và ba phép thử chạy ngay trên trang.",
  path: "/verify-privacy",
});

export default function VerifyPrivacyPage() {
  return <VerifyPrivacyContent />;
}
