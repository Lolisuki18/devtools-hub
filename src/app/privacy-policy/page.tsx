import type { Metadata } from "next";

import { pageMetadata } from "@/lib/seo";

import { PrivacyContent } from "./privacy-content";

export const metadata: Metadata = pageMetadata({
  title: "Chính sách bảo mật",
  description:
    "Chính sách bảo mật của Verdbench: Cam kết bảo mật 100% Client-Side, không lưu trữ dữ liệu người dùng, cùng điều khoản minh bạch tuân thủ Google AdSense.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return <PrivacyContent />;
}
