import type { Metadata } from "next";

import { TermsContent } from "./terms-content";

export const metadata: Metadata = {
  title: "Điều khoản dịch vụ",
  description:
    "Điều khoản dịch vụ của Verdbench: Quy định sử dụng, miễn trừ trách nhiệm bảo đảm và quyền sở hữu trí tuệ đối với các tiện ích lập trình viên 100% Client-Side.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsOfServicePage() {
  return <TermsContent />;
}
