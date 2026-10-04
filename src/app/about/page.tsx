import type { Metadata } from "next";

import { pageMetadata } from "@/lib/seo";

import { AboutContent } from "./about-content";

export const metadata: Metadata = pageMetadata({
  title: "Giới thiệu và sứ mệnh",
  description:
    "Verdbench là nền tảng tiện ích lập trình viên hiện đại, chạy 100% Client-Side trong trình duyệt với cam kết không thu thập dữ liệu và bảo mật tuyệt đối.",
  path: "/about",
});

export default function AboutPage() {
  return <AboutContent />;
}
