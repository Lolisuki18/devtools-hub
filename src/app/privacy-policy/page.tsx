import type { Metadata } from "next";

import { PrivacyContent } from "./privacy-content";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description:
    "Chính sách bảo mật của Verdbench: Cam kết bảo mật 100% Client-Side, không lưu trữ dữ liệu người dùng, cùng điều khoản minh bạch tuân thủ Google AdSense.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPolicyPage() {
  return <PrivacyContent />;
}
