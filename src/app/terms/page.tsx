import type { Metadata } from "next";

import { pageMetadata } from "@/lib/seo";

import { TermsContent } from "./terms-content";

export const metadata: Metadata = pageMetadata({
  title: "Điều khoản dịch vụ",
  description:
    "Điều khoản dịch vụ của Verdbench: Quy định sử dụng, miễn trừ trách nhiệm bảo đảm và quyền sở hữu trí tuệ đối với các tiện ích lập trình viên 100% Client-Side.",
  path: "/terms",
});

export default function TermsOfServicePage() {
  return <TermsContent />;
}
